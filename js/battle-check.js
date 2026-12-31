/* v98.1643 · battle-check.html: every fighter, move, weapon and effect of the battle, taken frame by frame from the REAL battle page (user 25 Dec 2026: "ขอ tool สำหรับตรวจ animation การต่อสู้ ทั้งหมด").
   The battle runs in a hidden frame of battle-field.html?sandbox=1 (window.__SANDBOX in js/town-battle.js) on a clock this page turns (js/check-clock.js), over a copy of the browser's storage
   (window.__AG_BENCH, js/bench-probe.js): the save and the settings are read, never written.
     ท่าถืออาวุธ = a table: one row per direction, one column per moment of the pictures
     จัดฉากต่อสู้ = a fighter, one of his moves and an opponent, chosen by hand or thrown together by สุ่มฉาก · the place and the opponent can be chosen in every tab
     เหตุการณ์ = ready-made events with many fighters (js/battle-presets.js): one click sets the place, the people and what they do
     ดูรวม = everybody of one group moving at once, drawn live from the pictures the game uses now; who has no picture of the pose is marked (js/check-live.js)
     ดูทุกท่า = one fighter, lead or job through all the poses, one after the other
     the other tabs = one move, taken from its first moment until its last effect has gone, then played back from the pictures at any speed
   judge() is the automatic check. It can tell where the weapon is, not whether the move is beautiful: that is what the marks are for.
   ?tab= &item= &move= &foe= &place= &weapon= &dir= &lead= open one view · BattleCheck.sweep() runs a tab (tools/test-battle-check.cjs). */
(function (root) {
  'use strict';
  /* ---------- the automatic check (no DOM: tools/test-battle-check.cjs runs it alone) ---------- */
  const AIMED = ['staff', 'spear', 'knife', 'oldKnife', 'rapier'], RIGHT = d => d === 'SE' || d === 'NE';
  function hold(w) {   /* one picture → what is wrong with the weapon in it */
    const out = []; if (!w || w.how === 'painted' || w.how === 'stow') return out;
    if (w.how === 'float') return ['อาวุธลอยอยู่ข้างตัว ไม่ได้อยู่ในมือ'];
    if (w.on === false) out.push('จุดจับไม่โดนตัวละคร อาวุธหลุดมือ');
    if (w.pose === 'strike' && AIMED.includes(w.wk) && (w.tip.x - w.fist.x) * (RIGHT(w.dir) ? 1 : -1) <= 0) out.push('ปลายอาวุธชี้หนีเป้าหมาย');
    return out;
  }
  /* cell: { pose, wp } of the table */
  function judgePose(pose, wp, armed) { if (!armed || !['windup', 'strike', 'guard'].includes(pose)) return hold(wp && wp.how !== 'float' ? wp : null); return !wp || wp.how === 'stow' ? ['ไม่มีอาวุธในมือในท่านี้'] : hold(wp) }
  /* frames: [{ t, look }] of one move → [{ text, at: [frame numbers] }] */
  function judge(frames, armed) {
    const found = new Map(), add = (text, i) => { if (!found.has(text)) found.set(text, []); found.get(text).push(i) }; let out = false;
    frames.forEach(({ look }, i) => {
      if (!look || look.hp <= 0) return; const w = look.wp;
      if (look.charging && !look.palm && ['windup', 'strike', 'cast', 'guard'].includes(look.pose) && i) add('แสงชาร์จไม่มีจุดเกิดที่มือ ปาก หรือปลายอาวุธ', i);
      if (!armed) return;
      if (w?.how === 'hand' && ['windup', 'strike', 'guard'].includes(w.pose)) out = true;
      if (out && look.fx && !look.walking && (!w || w.how === 'stow')) add('เก็บอาวุธก่อนเอฟเฟกต์จบ', i);
      for (const t of hold(w)) add(t, i);
    });
    return [...found].filter(([, at]) => at.length > 1).map(([text, at]) => ({ text, at }));   /* a single picture between two poses is not seen in play */
  }
  if (typeof module === 'object' && module.exports) { module.exports = { judge, judgePose, hold }; return }

  /* ---------- what there is to check ---------- */
  const WEAPONS = { sword: 'ดาบ', axe: 'ขวาน', hammer: 'ค้อน', log: 'ท่อนไม้', staff: 'ไม้เท้า', spear: 'หอก', knife: 'มีด', rapier: 'เรเปียร์', bow: 'ธนู', tome: 'คัมภีร์' };
  const DIRS = { SW: 'ซ้ายล่าง', SE: 'ขวาล่าง', NW: 'ซ้ายบน', NE: 'ขวาบน' }, STEP = { SE: [1, 0], NW: [-1, 0], SW: [0, 1], NE: [0, -1] };
  const MOMENTS = [['idle', 60, 'ยืน'], ['walk', 200, 'เดิน'], ['windup', 80, 'เริ่มง้าง'], ['windup', 400, 'ง้างสุด'], ['strike', 80, 'เริ่มฟาด'], ['strike', 400, 'ฟาดสุด'], ['guard', 300, 'กัน'], ['hit', 200, 'โดนตี'], ['down', 900, 'ล้ม'], ['victory', 400, 'ดีใจ']];   /* the cheer is last: monsters have none, their row ends before it */
  const TABS = { live: 'ดูรวม', loop: 'ดูทุกท่า', job: 'อาชีพ', duel: 'จัดฉากต่อสู้', scene: 'เหตุการณ์', pose: 'ท่าถืออาวุธ', skill: 'โจมตีและสกิล', monster: 'มอนสเตอร์', card: 'การ์ด', vfx: 'VFX' };
  /* v98.1700 · ดูทุกท่า: the poses in the order of a fight, and how long each is watched */
  const CYCLE = [['idle', 1600, 'ยืน'], ['walk', 1920, 'เดิน'], ['windup', 600, 'ง้าง'], ['strike', 720, 'ฟาด'], ['guard', 720, 'กัน'], ['hit', 560, 'โดนตี'], ['down', 1400, 'ล้ม'], ['victory', 1600, 'ดีใจ']];
  const JOB_ARMS = { warrior: 'axe', ranger: 'bow', mage: 'staff', cleric: 'tome', rogue: 'knife', guardian: 'sword' };
  const FXN = { sword: 'ดาบ', knife: 'มีด', blunt: 'ทุบ', spear: 'หอก', rapier: 'เรเปียร์', arrow: 'ธนู', shield: 'โล่', parry: 'ปัดป้อง', fire: 'ไฟ', ice: 'น้ำแข็ง', lightning: 'สายฟ้า', wind: 'ลม', water: 'น้ำ', earth: 'ดิน', holy: 'แสงศักดิ์สิทธิ์', dark: 'ความมืด', arcane: 'อาร์เคน', nature: 'ธรรมชาติ', chaos: 'เคออส', heal: 'รักษา', impact: 'แรงปะทะ', death: 'ล้ม' };
  const STS = { burn: 'ไหม้', poison: 'พิษ', freeze: 'แช่แข็ง', shock: 'ช็อต', weak: 'อ่อนแรง', silence: 'ใบ้', sleep: 'หลับ', bind: 'เถาวัลย์รัด' };
  const BOSS = { frostQueen: ['พายุน้ำแข็ง'], byrexael: ['ลมหายใจไฟดำ', 'เสียงคร่ำครวญ', 'หางฟาด'], hunger: ['กลืนกิน', 'หนวดกวาด'] }, BIG = ['golem', 'yeti', 'pumpkinBoss', 'treant', 'gladeStag', 'bogMother', 'stoneScorpion'];
  const LANDS = { grass: 'ทุ่งหญ้า', forest: 'ป่า', hills: 'เนินเขา', swamp: 'บึง', snow: 'ทุ่งหิมะ', sand: 'หาดทราย', ash: 'ทุ่งเถ้า', 'grass+town': 'ถนนในเมือง', 'hills+mine': 'ในเหมือง', 'hills+ruin': 'ซากวิหาร', 'grass+patch': 'ไร่ฟักทอง' };   /* biome + what stands on it (?poi=) · the fixed scenes join them once js/set-pieces.js is there */
  const PROPS = ['dummy', 'mineProp', 'soulCore', 'alarmHorn', 'oldRoot', 'hungerRoot'], FAR = ['luna', 'olwen', 'ren', 'berg'];

  const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search), PLAIN = navigator.webdriver && Q.get('plain') === '1' /* a sweep by a test machine without a graphics chip; people always see the 3D field */, KEY = 'battle-check-v1';
  const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { return {} } })(); const MARK = saved.mark || {}, AUTO = saved.auto || {}, NAMES = saved.names || {};
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ mark: MARK, auto: AUTO, names: NAMES })) } catch (e) { say('พื้นที่เก็บของเบราว์เซอร์เต็ม ผลที่จดจะหายเมื่อปิดหน้านี้') } };
  const S = { tab: TABS[Q.get('tab')] ? Q.get('tab') : Q.get('item') || Q.get('move') ? 'duel' : 'live', item: null, show: 'all', frames: [], at: 0, playing: false, cell: null }; let W = null, items = {}, job = 0, line = Promise.resolve();
  let sayT = 0; function say(t) { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(sayT); sayT = setTimeout(() => { $('toast').hidden = true }, 3200) }
  const busy = (t, s = '') => { $('busy').classList.toggle('on', !!t); if (t) { $('busy').firstElementChild.textContent = t; $('busy').lastElementChild.textContent = s } };
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- the battle in its hidden frame ---------- */
  async function open() {
    const lead = $('lead').value, [biome, poi] = LANDS[$('place').value] ? $('place').value.split('+') : [], where = biome ? '&biome=' + biome + '&seed=5' + (poi ? '&poi=' + poi : '') : '&scene=' + $('place').value; W = null; primed.clear(); const over = new Map([['projectA.heroVariant', lead]]); root.__AG_BENCH = { local: over, session: new Map(), errors: [], clock: true };
    const f = document.createElement('iframe'); f.tabIndex = -1; f.src = 'battle-field.html?battle=1&embed=1&sandbox=1&nosave=1&dbg=1&cine=0&r=7&night=0&noflee=1&ms=dummy' + where + (PLAIN ? '' : '&look=r19'); $('stage').replaceChildren(f);
    for (let i = 0; ; i++) { await sleep(100); const w = f.contentWindow; if (w?.CheckClock && w.__SANDBOX?.ready() && w.WeaponAnchors && w.VfxKit && w.FlatBattle && w.CompanionAttacks && (PLAIN || w.FieldLive?.on)) { W = w; break } if (w?.Only3D?.failed) throw Error('โหลดสนาม 3D ไม่ได้ ลองโหลดหน้านี้ใหม่'); if (i > 1800) throw Error('โหลดนานเกินไป ลองโหลดหน้านี้ใหม่') }
    const B = W.__SANDBOX; W.TownBattle.floatText = () => { }; B.probe(true); W.__FB?.endTalk?.(); { const all = units(), lead = W.FlatBattle.hero(B.state()); all.length = 0; all.push(lead) } Object.assign(B.state(), { rules: null, obj: null, flee: null, outcome: null }); B.clear();   /* no goal of the scene ends the fight halfway through a move */ B.god(true); await sleep(600); if (!PLAIN) W.FieldLive.view($('cam').value === W.FieldLive.mode ? '' : $('cam').value); await sleep(900); W.CheckClock.hold(); findRoom(); B.mark(); return W;
  }
  const units = () => W.TownBattle.units(), unit = id => units().find(u => u.id === id);
  /* a cell with four free, level cells on every side: the move can be turned to all four directions */
  let mid = { u: 0, v: 0 };
  function findRoom() {
    const st = W.__SANDBOX.state(), F = W.FlatBattle, h = units()[0], b = st.bounds; let best = null;
    for (let u = b.u0; u <= b.u1; u++) for (let v = b.v0; v <= b.v1; v++) { let n = 0; const L = F.lv(st, u, v), ok = (a, c) => F.free(st, a, c, h) && F.lv(st, a, c) === L; if (!ok(u, v)) continue; for (const [x, y] of Object.values(STEP)) for (let k = 1; k <= 4 && ok(u + x * k, v + y * k); k++) n++; const sc = n - Math.hypot(u, v) * .05; if (!best || sc > best.sc) best = { u, v, sc } }
    mid = best || { u: h.u, v: h.v }; put(h, mid.u, mid.v);
  }
  function put(u, a, b) { u.vu += a - u.u; u.vv += b - u.v; u.u = a; u.v = b }
  async function pictures() { const C = W.CheckClock; for (let i = 0; i < 80; i++) { C.draw(); await sleep(i ? 60 : 20); if (!C.loading()) { C.draw(); if (!C.loading()) return } } }
  async function calm() { const C = W.CheckClock, B = W.__SANDBOX; for (const u of units()) if (u.hp <= 0 || u.walking) { u.hp = u.shown = u.maxHp; u.deadAt = 0; u.walking = false } for (let i = 0; i < 80 && B.running(); i++) await C.step(100); B.clear(); B.rewind(); B.clear(); B.heal(); const h = units()[0]; put(h, mid.u, mid.v); B.state().mp = 0; h.sts = {}; h.pose = 'idle'; h.guard = 0; h._keep = null; wear(h); return h }
  /* companions come here with every piece of their job on, whatever their level (js/job-look.js ally) */
  const dressed = (B, key, u, v) => { const r = B.spawnAlly(key, u, v), x = r && units().find(q => q.id === r.id); if (x) { x.tier = 2; W.JobLook?.preloadAlly(key, 2) } return r };
  /* the lead puts on the pieces of these job lines (tier 0-2); no lines = takes them off */
  function wear(h, lines, tier = 0) { const J = root.Progression?.JOBS?.[lines?.[0]]; h.lines = J ? lines : null; h.tier = J ? tier : 0; h.look = J ? { ...J.look, lines, tier } : null; if (J) W.JobLook?.preload(h.look, $('lead').value) }
  const armedOf = u => u.side === 'hero' && !!u.weapon;

  /* ---------- ready-made events (js/battle-presets.js) ---------- */
  const EVENTS = root.BattlePresets.LIST;
  /* the middle of the scene: where most of its cells are free and level */
  function clearing(cast) {
    const st = W.__SANDBOX.state(), F = W.FlatBattle, b = st.bounds, h = units()[0]; let best = { u: 0, v: 0, cost: 1e9 };
    for (let u = -4; u <= 4; u++) for (let v = -4; v <= 4; v++) { const L = F.lv(st, u, v); let cost = Math.hypot(u, v) * .1; for (const [, a, c] of cast) { const x = u + a, y = v + c; if (x < b.u0 || x > b.u1 || y < b.v0 || y > b.v1) cost += 4; else if (!F.free(st, x, y, h) || F.lv(st, x, y) !== L) cost += 1 } for (let a = -4; a <= 4; a++) for (let c = -3; c <= 3; c++) if (!F.free(st, u + a, v + c, h) || F.lv(st, u + a, v + c) !== L) cost += .3; if (cost < best.cost) best = { u, v, cost } }
    return best;
  }
  function sceneOf(it, o, h, live) {
    const E = EVENTS[it.id.slice(6)], B = W.__SANDBOX, c = clearing(E.cast), id = new Map(), here = m => { if (!live()) throw Error('หยุดแล้ว'); return unit(id.get(m)) }, each = (m, f) => [].concat(m).map(x => { const u = here(x); return u && u.hp > 0 ? f(u, x) : null }), b = B.state().bounds, inside = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
    for (const [who, u, v, dir, mark] of E.cast) { const at = [inside(c.u + u, b.u0, b.u1), inside(c.v + v, b.v0, b.v1)]; let x = h; if (who === 'hero') put(h, ...at); else x = who.startsWith('ally:') ? dressed(B, who.slice(5), ...at) : B.spawnMon(who, ...at, 1); if (!x) continue; id.set(mark, x.id); x = unit(x.id); x.dir = x.face = x.frontDir = dir }
    B.god(true); const later = p => p.then(r => { if (!live()) throw Error('หยุดแล้ว'); return r }), to = (u, a, d, s) => later(B.walk(u.id, inside(a, b.u0, b.u1), inside(d, b.v0, b.v1), s));
    const K = { wait: ms => later(new Promise(r => W.setTimeout(r, ms))), walk: (m, du, dv, s) => Promise.all(each(m, u => to(u, u.u + du, u.v + dv, s))), go: (m, u, v, s) => Promise.all(each(m, x => to(x, c.u + u, c.v + v, s))), hit: (list, gap) => later(B.clash(list.map(([a, t, d]) => [id.get(a), id.get(t), d]), gap)),
      pose: (m, p) => { each(m, u => { u.pose = p }) }, face: (m, d) => { each(m, u => { u.dir = u.face = u.frontDir = d }) }, fx: (k, t, a, level) => { here(t); B.fx(k, id.get(t), id.get(a), { level, pose: 'strike' }) }, skill: (m, t) => later(B.skill(id.get(m), id.get(t))), boss: async (m, n = 0) => { await later(B.charge(id.get(m), 900)); const r = await later(B.boss(id.get(m), n)); if (/^no/.test(r)) throw Error('บอสใช้ท่าไม่ได้'); return r }, fell: m => { each(m, u => { B.fell(u.id) }) }, all: p => E.cast.map(x => x[4]).filter(m => m.startsWith(p) && id.has(m)) };
    B.aim([...id.values()], E.zoom); return { actor: h, target: null, run: () => E.run(K), watch: false };
  }
  /* puts the fighters of a move on the field → { actor, target, run } */
  async function stageOf(it, o, live) {
    const B = W.__SANDBOX, h = await calm(); if (it.id.startsWith('scene:')) return sceneOf(it, o, h, live); const F = W.FlatBattle, [du, dv] = STEP[o.dir], at = k => [mid.u + du * k, mid.v + dv * k], park = () => put(h, mid.u - dv * 4, mid.v - du * 4);
    const foe = (n, kind = 'dummy') => { const m = B.spawnMon(o.foe || kind, ...at(n), 60); m.passive = false; return m.id }, ally = key => { park(); const u = unit(dressed(B, key, ...at(0)).id); if (o.weapon) u.weapon = o.weapon; B.god(true); return u }, hurtAll = () => { for (const u of units()) if (u.side === 'hero') u.hp = u.shown = Math.ceil(u.maxHp * .5) };
    const face = u => { u.dir = u.face = u.frontDir = o.dir }, [type, id, sub] = it.id.split(':'); let actor = h, target = null, run;
    if (type === 'loop') {
      const lead = id === 'lead' || id === 'job', K = sub?.split('+'); if (!lead) put(h, mid.u + 4, mid.v - 3);
      if (id === 'job') wear(h, K, +it.id.split(':')[3]); if (lead) arm(B, o.weapon || it.weapon || 'sword', o); else actor = unit((id === 'ally' ? dressed(B, sub, mid.u, mid.v) : B.spawnMon(sub, mid.u, mid.v, 1)).id); if (id === 'ally' && o.weapon) actor.weapon = o.weapon;
      B.aim([actor.id], ['byrexael', 'hunger', 'shadowWolf', 'treant'].includes(sub) ? .9 : 1.45);
      return { actor, run: async () => { for (const [p, ms] of CYCLE) { if (!live()) return 'หยุดแล้ว'; if (p === 'victory' && actor.side !== 'hero') continue; B.pose(actor.id, p, o.dir); await new Promise(r => W.setTimeout(r, ms)) } B.pose(actor.id, 'idle', o.dir) }, watch: false };
    }
    if (type === 'strike') { actor = ally(id); target = foe(FAR.includes(id) || ['bow', 'tome', 'staff'].includes(actor.weapon) ? 3 : 1); run = () => B.strike(actor.id, target) }
    else if (type === 'skill') { W.FlatBattle.setSignature(2, o.lead === 'female'); actor = ally(id); target = foe(FAR.includes(id) ? 3 : 1, 'wolf'); hurtAll(); run = () => B.skill(actor.id, target) }
    else if (type === 'card') { const R = F.cardRule(id), TD = W.TacticsDecks, JL = TD.mixLines(id) || (TD.JOB_LINE[id]?.[1] ? [TD.JOB_LINE[id][0]] : null); if (JL) wear(h, JL, JL.length > 1 ? 1 : 2);   /* a card of a job line only works for one who wears it */ arm(B, o.weapon || it.weapon, o); const up = R.high && highPlace(R.range); if (up) { put(h, up.a.u, up.a.v); target = B.spawnMon(o.foe || 'wolf', up.b.u, up.b.v, 60).id } else target = foe(Math.max(1, Math.min(R.range || 1, R.range > 1 ? 3 : 1)), 'wolf'); hurtAll(); run = () => B.play(id, target) }
    else if (type === 'mon' || type === 'boss' || type === 'evolve') {
      const u = B.spawnMon(id, ...at(0), 1), rival = o.foe ? unit(dressed(B, o.foe, mid.u + 4, mid.v - 3).id) : h; if (rival !== h) { park(); B.god(true) } { const far = type === 'boss' ? 2 : u.range > 1 ? 3 : 1; for (let n = 1; n < 7; n++) { const was = [rival.u, rival.v]; put(rival, u.u + du * n, u.v + dv * n); if (n > 1 && F.dist(rival, u) > far) { put(rival, ...was); break } } } /* a big one covers more than its own cell */ actor = u; target = rival.id; u.hp = u.maxHp *= 60;
      run = type === 'mon' ? () => B.strike(u.id, target) : type === 'evolve' ? () => B.evolve(u.id) : async () => { await B.charge(u.id, 900); return B.boss(u.id, +sub || 0) };
    }
    else if (type === 'fx') { B.setWeapon('staff'); const self = ['heal', 'shield', 'parry'].includes(id); target = self ? h.id : foe(['sword', 'knife', 'blunt', 'rapier', 'spear'].includes(id) ? 1 : 3, 'wolf'); run = async () => { B.fx(id, target, h.id, { level: o.level, pose: self ? 'guard' : 'strike' }) } }
    else { put(h, mid.u - du * 3, mid.v - dv * 3); target = foe(0, 'wolf'); actor = unit(target); run = async () => { B.status(target, id) } }
    face(actor); const t = unit(target); if (t && t !== actor) t.dir = t.face = t.frontDir = { SE: 'NW', NW: 'SE', SW: 'NE', NE: 'SW' }[o.dir];
    B.aim([actor.id, target], type === 'boss' || type === 'fx' && o.level > 3 ? 0 : 1.5); return { actor, target, run, watch: type !== 'fx' && type !== 'status', still: type === 'status' };
  }
  /* a card thrown from above needs a step down in front of it */
  function highPlace(range) { const F = W.FlatBattle, st = W.__SANDBOX.state(), b = st.bounds, all = []; for (let u = b.u0; u <= b.u1; u++) for (let v = b.v0; v <= b.v1; v++) if (F.free(st, u, v, units()[0])) all.push({ u, v, l: F.lv(st, u, v) });
    let best = null; for (const a of all) for (const c of all) { const d = F.dist(a, c); if (a.l > c.l && d > 1 && d <= range && (!best || d > best.d)) best = { a, b: c, d } } return best }
  const TICK = 40, LONGEST = 220, SCENE_LONG = 350;
  const primed = new Set(); let takes = 0;
  /* plays a move once → frames with the note of the actor · picture(canvas, frame) is called on every frame when given */
  async function take(it, o, mine, picture) {
    const C = W.CheckClock, B = W.__SANDBOX, cv = W.document.getElementById('world'), id = it.key + JSON.stringify(o);
    for (const real of primed.has(id) ? [true] : [false, true]) {   /* the first time it is played once unseen, so every picture it needs is there */
      const my = ++takes, T = await stageOf(it, o, () => my === takes && mine === job), long = it.tab === 'scene' ? SCENE_LONG : LONGEST; await C.step(300); await pictures(); let done = false, res = 'ok'; B.state().onceUsed = {};   /* the unseen first time used up the cards that work once in a battle */ T.run().then(v => { res = v ?? 'ok'; done = true }, e => { res = 'ผิดพลาด: ' + e.message; done = true });
      const frames = [], tick = !real ? 120 : picture ? TICK : TICK * 2, scale = cv.width / cv.clientWidth; let quiet = 0;
      for (let i = 0; i < (real ? long * TICK / tick : long * TICK / 110); i++) {
        if (mine !== job) return null; await C.step(i ? tick : 1); const L = B.look(T.actor.id), f = { t: i * tick, look: L ? { ...L, wp: L.wp && { ...L.wp, fist: norm(L.wp.fist, cv), tip: norm(L.wp.tip, cv) } } : null }; frames.push(f); if (real && picture) await picture(cv, f, i);
        if (done && !B.running() && !(T.still && i < 60)) { if (++quiet > 6) break } else quiet = 0;
      }
      if (real) return { frames, res, armed: T.watch && armedOf(T.actor) }; await pictures(); primed.add(id);
    }
  }
  const norm = (p, cv) => p && { x: p.x / cv.width, y: p.y / cv.height };

  /* ---------- the table of poses ---------- */
  async function takePoses(it, o, mine, cell) {
    const C = W.CheckClock, B = W.__SANDBOX, cv = W.document.getElementById('world'), h = await calm(), [type, id] = it.id.split(':'); let u = h;
    if (type === 'ally') { put(h, mid.u + 4, mid.v - 3); u = unit(dressed(B, id, mid.u, mid.v).id); if (o.weapon) u.weapon = o.weapon } else if (type === 'foe') { put(h, mid.u + 4, mid.v - 3); u = unit(B.spawnMon(id, mid.u, mid.v, 1).id) } else arm(B, o.weapon || 'sword', o);
    const armed = armedOf(u); B.aim([u.id], type === 'foe' ? 1.1 : 1.9);
    const set = (p, d) => { B.pose(u.id, p, d) };
    try {
    for (const d in DIRS) for (const p of ['idle', 'walk', 'windup', 'strike', 'guard', 'hit', 'victory', 'down']) { set(p, d); await C.step(40) } await pictures();
    for (const d in DIRS) for (const [p, ms, name] of MOMENTS) {
      if (mine !== job) return; if (p === 'victory' && type === 'foe') continue; set('idle', d); await C.step(320); set(p, d); C.draw(); for (let e = ms; e > 0; e -= 80) await C.step(Math.min(80, e));
      const wp = B.look(u.id)?.wp, k = cv.width / cv.clientWidth, side = 400 * k, feet = B.screen(u.id), x = feet.x * k - side / 2, y = feet.y * k - side * .76, at = q => q && { x: (q.x - x) / side, y: (q.y - y) / side };
      cell({ dir: d, pose: p, ms, name, cv, x, y, side, bad: judgePose(p, wp, armed), wp: wp?.how === 'hand' ? { fist: at(wp.fist), tip: at(wp.tip) } : null });
    }
    } finally { B.pose(u.id, 'idle', 'SW'); await calm() }
  }

  /* ---------- the list ---------- */
  function build() {
    const B = W.__SANDBOX, allies = B.allyKeys(), kinds = B.kinds().filter(k => k.key !== 'dummy'), R = W.FlatBattle, mk = (tab, id, name, head, more) => ({ tab, id, key: tab + '/' + id, name, head, ...more });
    const boss = k => (BOSS[k] || ['ทุบพื้น']).map((n, i) => [k, i, n]), nm = k => kinds.find(x => x.key === k)?.name || k;
    const P = root.Progression, line = k => P.JOBS[k].name, loops = [mk('loop', 'loop:lead:hero', 'ตัวเอก', 'ฝ่ายเรา', { arms: true }), ...allies.map(a => mk('loop', 'loop:ally:' + a.key, a.name, 'ฝ่ายเรา', { arms: true })), ...kinds.map(k => mk('loop', 'loop:foe:' + k.key, k.name, 'มอนสเตอร์'))];
    const jobs = Object.keys(JOB_ARMS).filter(k => P.JOBS[k]).flatMap(k => P.RANK_TH.map((T, n) => mk('job', `loop:job:${k}:${n}`, line(k) + ' · ' + T, line(k), { arms: true, weapon: JOB_ARMS[k] }))).concat(Object.values(P.MIX).map(M => mk('job', `loop:job:${M.lines.join('+')}:${M.lines.length > 2 ? 0 : 1}`, M.name, 'ผสม ' + M.lines.length + ' สาย', { arms: true, weapon: JOB_ARMS[M.lines[0]], about: M.lines.map(line).join(' + ') })));
    items = {
      live: root.CheckLive.groups().map(([id, name, head]) => mk('live', id, name, head)), loop: loops, job: jobs,
      scene: Object.entries(EVENTS).map(([k, E]) => mk('scene', 'scene:' + k, E.name, 'เหตุการณ์สำเร็จรูป', { place: E.place, about: E.about })),
      pose: [mk('pose', 'lead:hero', 'ตัวเอก', 'ฝ่ายเรา', { arms: true }), ...allies.map(a => mk('pose', 'ally:' + a.key, a.name, 'ฝ่ายเรา', { arms: true })), ...kinds.map(k => mk('pose', 'foe:' + k.key, k.name, 'มอนสเตอร์'))],
      duel: [mk('duel', 'who:hero', 'ตัวเอก', 'ฝ่ายเรา'), ...allies.map(a => mk('duel', 'who:' + a.key, a.name, 'ฝ่ายเรา')), mk('duel', 'who:sib', 'พี่น้อง', 'ฝ่ายเรา'), ...kinds.filter(k => !PROPS.includes(k.key)).map(k => mk('duel', 'who:' + k.key, k.name, 'มอนสเตอร์'))],
      skill: [...allies.map(a => mk('skill', 'strike:' + a.key, a.name + ' · โจมตี', 'โจมตีธรรมดา', { arms: true })), ...[...allies, { key: 'sib', name: 'พี่น้อง' }].map(a => mk('skill', 'skill:' + a.key, a.name + ' · ' + (a.key === 'sib' ? 'ท่าประจำตัว' : R.ALLY_SKILL[a.key]?.name || 'สกิล'), 'สกิล', { arms: true }))],
      monster: [...kinds.filter(k => !PROPS.includes(k.key)).map(k => mk('monster', 'mon:' + k.key, k.name, 'โจมตี')), ...[...Object.keys(BOSS), ...BIG].flatMap(boss).map(([k, i, n]) => mk('monster', 'boss:' + k + ':' + i, nm(k) + ' · ' + n, 'ท่าบอส')), ...B.evolves().map(k => mk('monster', 'evolve:' + k, nm(k) + ' · กลายร่าง', 'กลายร่าง'))],
      card: B.cardList().filter(c => c.group === 'combat').map(c => { const r = R.cardRule(c.id) || {}, w = r.weapon?.[0] || (R.isSpell(c.id) ? 'staff' : 'sword'); return mk('card', 'card:' + c.id, c.name, r.weapon ? 'การ์ดเฉพาะอาวุธ' : R.isSpell(c.id) ? 'การ์ดเวท' : 'การ์ดทั่วไป', { arms: true, weapon: w, only: r.weapon }) }).sort((a, b) => a.head.localeCompare(b.head, 'th')),
      vfx: [...new Set([...W.VfxKit.kinds, 'nature', 'chaos'])].map(k => mk('vfx', 'fx:' + k, FXN[k] || k, 'เอฟเฟกต์', { levels: true })).concat(Object.entries(STS).map(([k, n]) => mk('vfx', 'status:' + k, n, 'สถานะติดตัว')))
    };
  }
  /* the moves of one fighter are the entries of the other tabs · real(it) = the move that is being looked at */
  const movesOf = it => { const k = it.id.slice(4); return k === 'hero' ? items.card : [...items.skill, ...items.monster].filter(x => x.id.split(':')[1] === k) };
  const real = it => it.tab === 'duel' ? movesOf(it).find(x => x.id === $('move').value) || movesOf(it)[0] : it;
  const mine = it => /^(mon|boss|evolve)/.test(it.id);
  const opt = it => ({ place: $('place').value, foe: ['pose', 'live', 'loop', 'job'].includes(it.tab) || it.tab === 'vfx' || $('foeL').hidden ? '' : $('foe').value, lead: $('lead').value, dir: it.tab === 'scene' ? 'SE' : $('dir').value, weapon: it.arms ? $('weapon').value : '', off: $('offL').hidden ? '' : $('off').value, level: it.levels ? +$('level').value : 0 });
  /* v98.1673 · the lead's weapon and what the left hand holds: only beside a one-handed weapon, as in the game */
  const arm = (B, w, o) => { B.setWeapon(w); if (o.off && ['sword', 'knife', 'rapier'].includes(w)) { const [hold, wk] = o.off.split(':'); B.setOffhand({ hold, wk: wk || hold, art: null }) } };
  const viewKey = (it, o) => [it.key, o.lead === 'female' && (/^(lead|card|fx|scene|loop:(lead|job))/.test(it.id) || it.id === 'skill:sib') ? 'female' : '', o.weapon, it.levels ? 'lv' + o.level : '', it.tab === 'pose' ? '' : o.dir].join('|') + (o.off ? '|off:' + o.off : '') + (o.foe || o.place !== 'grass' ? '|' + o.place + '|' + o.foe : '');   /* place and opponent: only when they are not the usual ones */
  const of = (T, it) => Object.keys(T).filter(k => k.startsWith(it.key + '|')).map(k => T[k]);
  const badge = it => { if (it.tab === 'duel') { const all = movesOf(it).map(badge).filter(Boolean); return all.find(b => b[0] === 'fix') || all.find(b => b[0] === 'warn') || all[0] || null } const m = of(MARK, it), fix = m.filter(x => x.m === 'fix').length, n = of(AUTO, it).reduce((s, x) => s + x.length, 0); return fix ? ['fix', 'ต้องแก้ ' + fix] : n ? ['warn', 'ธง ' + n] : m.some(x => x.m === 'ok') ? ['ok', 'ผ่าน'] : null };
  const seen = () => { const q = $('find').value.trim().toLowerCase(); return items[S.tab].filter(it => { const b = badge(it)?.[0]; return (!q || (it.name + ' ' + it.id).toLowerCase().includes(q)) && (S.show === 'all' || (S.show === 'left' ? !b : b === 'fix' || b === 'warn')) }) };
  function drawList() {
    $('tabs').replaceChildren(...Object.entries(TABS).map(([k, n]) => { const b = document.createElement('button'); b.textContent = n; b.role = 'tab'; b.ariaSelected = String(k === S.tab); b.onclick = () => { S.tab = k; drawList(); pick(seen()[0] || items[k][0]) }; return b }));
    $('filt').replaceChildren(...[['all', 'ทั้งหมด'], ['left', 'ยังไม่ดู'], ['bad', 'มีปัญหา']].map(([k, n]) => { const b = document.createElement('button'); b.textContent = n; b.ariaPressed = String(S.show === k); b.onclick = () => { S.show = k; drawList() }; return b }));
    let head = ''; const rows = []; for (const it of seen()) {
      if (it.head !== head) { head = it.head; const h = document.createElement('li'); h.className = 'h'; h.textContent = head; rows.push(h) }
      const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('span'), g = badge(it); s.textContent = it.name; b.append(s); if (g) { const i = document.createElement('i'); i.className = g[0]; i.textContent = g[1]; b.append(i) } b.ariaCurrent = String(it === S.item); b.title = it.id; b.onclick = () => pick(it); li.append(b); rows.push(li) }
    if (!rows.length) { const li = document.createElement('li'); li.className = 'h'; li.textContent = 'ไม่มีรายการ'; rows.push(li) }
    $('list').replaceChildren(...rows); const all = items[S.tab], n = all.filter(i => i.tab === 'duel' ? movesOf(i).some(x => of(MARK, x).length) : of(MARK, i).length).length; $('runAll').hidden = S.tab === 'duel' || S.tab === 'live'; $('count').textContent = `ดูแล้ว ${n} จาก ${all.length}`;
  }

  /* ---------- one view ---------- */
  const names = list => list.map(([k, n]) => new Option(n, k));
  function fill(sel, groups) { const was = sel.value; sel.replaceChildren(...groups.map(([n, list]) => { if (!n) return names(list); const g = document.createElement('optgroup'); g.label = n; g.append(...names(list)); return g }).flat()); if ([...sel.options].some(x => x.value === was)) sel.value = was; else sel.selectedIndex = 0 }
  let shownScene = null;   /* an event goes to its own place when it is chosen; the place can be changed after that */
  function pick(who, move) {
    if (!who) return; S.item = who; S.cell = null; const duel = who.tab === 'duel'; $('moveL').hidden = !duel;
    if (duel) { const by = new Map(); for (const m of movesOf(who)) { if (!by.has(m.head)) by.set(m.head, []); by.get(m.head).push([m.id, m.name.replace(who.name + ' · ', '')]) } fill($('move'), [...by]); if (move) $('move').value = move; if (!$('move').value) $('move').selectedIndex = 0 }
    const it = real(who), arms = $('weapon'), was = arms.value, B = W.__SANDBOX; $('foeL').hidden = ['pose', 'live', 'loop', 'job'].includes(it.tab) || it.tab === 'vfx' || it.tab === 'scene' || /^evolve/.test(it.id);
    fill($('foe'), mine(it) ? [['', [['', 'ตัวเอก']]], ['สหาย', B.allyKeys().map(a => [a.key, a.name])]] : [['', [['', 'ตามปกติ']]], ['มอนสเตอร์', B.kinds().filter(k => !PROPS.includes(k.key) || k.key === 'dummy').map(k => [k.key, k.name])]]);
    const own = it.tab === 'card' ? 'ตามการ์ด (' + (WEAPONS[it.weapon] || it.weapon) + ')' : it.tab === 'job' ? 'ตามสาย (' + WEAPONS[it.weapon] + ')' : /lead:hero$/.test(it.id) ? 'ดาบ' : 'ประจำตัว', list = it.only || Object.keys(WEAPONS);
    arms.replaceChildren(new Option(own, ''), ...list.map(k => new Option(WEAPONS[k] || k, k)), ...(it.tab === 'pose' && it.arms ? [new Option('ทุกอาวุธ', '*')] : [])); arms.value = [...arms.options].some(x => x.value === was) ? was : '';
    arms.parentElement.hidden = !it.arms; $('offL').hidden = !/^(lead|card|loop:lead|loop:job):/.test(it.id) || !['pose', 'card', 'loop', 'job'].includes(it.tab); $('dirL').hidden = it.tab === 'pose' || it.tab === 'scene'; $('levelL').hidden = !it.levels; if (S.hush) { shownScene = undefined; return } drawList(); document.querySelector('#list [aria-current=true]')?.scrollIntoView({ block: 'nearest' }); if (it.place && it !== shownScene && it.place !== $('place').value && !(shownScene === null && Q.get('place'))) { shownScene = it; $('place').value = it.place; another('กำลังไปสถานที่ของเหตุการณ์') } else { shownScene = it.place ? it : undefined; show() }
  }
  /* one take at a time: a new choice ends the running one (job) and waits for it to let go of the battle */
  function show() { const mine = ++job, it = real(S.item), o = opt(it); stop(); root.CheckLive.stop(); $('live').hidden = it.tab !== 'live'; document.body.classList.toggle('alive', it.tab === 'live'); return line = line.then(() => mine === job && (it.tab === 'live' ? crowd(it, o, mine) : it.tab === 'pose' ? table(it, o, mine) : film(it, o, mine))).catch(e => { console.error(e); busy('ถ่ายท่านี้ไม่สำเร็จ', e.message) }) }
  const setAuto = (k, list, name) => { if (list.length) { AUTO[k] = list; NAMES[k] = name } else delete AUTO[k] };
  const label = (it, o, more) => [it.name, o.weapon && WEAPONS[o.weapon], it.levels && 'ระดับ ' + o.level, /^(lead|card|fx|loop:(lead|job))/.test(it.id) && (o.lead === 'female' ? 'ตัวเอกหญิง' : 'ตัวเอกชาย'), o.foe && 'สู้กับ' + [...$('foe').options].find(x => x.value === o.foe)?.text, o.place !== 'grass' && $('place').selectedOptions[0].text, more].filter(Boolean).join(' · ');

  async function table(it, o, mine) {
    $('play').hidden = true; $('grid').hidden = false; $('grid').replaceChildren(); busy('กำลังถ่ายท่า', it.name); const cells = []; S.cells = cells;
    for (const w of o.weapon === '*' ? Object.keys(WEAPONS) : [o.weapon]) {
      const oo = { ...o, weapon: w }, T = document.createElement('table'), cap = T.createCaption(); cap.textContent = label(it, oo); const hr = T.insertRow(); hr.append(document.createElement('th'), ...MOMENTS.map(m => { const th = document.createElement('th'); th.textContent = m[2]; return th })); const row = {};
      await takePoses(it, oo, mine, c => {
        if (!row[c.dir]) { row[c.dir] = T.insertRow(); const th = document.createElement('th'); th.textContent = DIRS[c.dir]; row[c.dir].append(th) }
        const b = document.createElement('button'), pic = document.createElement('canvas'), big = document.createElement('canvas'); big.width = big.height = 420; big.getContext('2d').drawImage(c.cv, c.x, c.y, c.side, c.side, 0, 0, 420, 420); pic.width = pic.height = 256; b.append(pic);
        const key = viewKey(it, oo) + '|' + c.dir + '|' + c.name, C = { key, b, pic, big, bad: c.bad, wp: c.wp, name: label(it, oo, c.name + ' · ' + DIRS[c.dir]), sub: c.name + ' · หัน' + DIRS[c.dir] }; cells.push(C); setAuto(key, c.bad, C.name); b.title = C.sub; b.ariaLabel = C.name; b.onclick = () => choose(C); row[c.dir].insertCell().append(b); paint(C);
        busy('กำลังถ่ายท่า', label(it, oo) + ' ' + cells.length + ' ภาพ');
      });
      if (mine !== job) return; $('grid').append(T);
    }
    keep(); busy(''); choose(cells.find(c => c.bad.length) || cells[0]); drawList();
  }
  function dots(g, wp, s, h = s) { if (!wp?.fist || !$('marks').checked) return; const a = [wp.fist.x * s, wp.fist.y * h], b = [wp.tip.x * s, wp.tip.y * h]; g.save(); g.lineWidth = Math.max(2, s / 260); g.strokeStyle = '#00e5ff'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.fillStyle = '#ff2bd6'; g.beginPath(); g.arc(...a, s / 90 + 1, 0, 7); g.fill(); g.fillStyle = '#ffe600'; g.beginPath(); g.arc(...b, s / 110 + 1, 0, 7); g.fill(); g.restore() }
  function paint(C) { const g = C.pic.getContext('2d'); g.drawImage(C.big, 0, 0, 256, 256); dots(g, C.wp, 256); C.b.className = MARK[C.key]?.m || (C.bad.length ? 'warn' : ''); C.b.ariaPressed = String(C === S.cell) }
  function choose(C) { if (!C) return; const was = S.cell; S.cell = C; if (was) paint(was); paint(C); side() }
  /* the panel on the right belongs to the chosen picture (table) or to the move */
  const target = () => S.item.tab === 'pose' ? S.cell && { key: S.cell.key, name: S.cell.name, bad: S.cell.bad } : { key: S.key, name: S.name, bad: (S.bad || []).map(b => b.text) };
  function side() {
    const it = S.item, t = target(); $('name').textContent = it.tab === 'duel' ? real(it).name : it.name; if (!t?.key) return; const pose = it.tab === 'pose', M = MARK[t.key];
    $('what').textContent = pose ? S.cell.sub : S.res; $('big').hidden = !pose; $('allOk').hidden = !pose; if (pose) { const g = $('big').getContext('2d'); g.drawImage(S.cell.big, 0, 0); dots(g, S.cell.wp, 420) }
    const w = $('warn'); w.className = t.bad.length ? 'bad' : 'good'; w.textContent = t.bad.length ? 'ระบบเห็นว่า' : S.armed || pose ? 'ระบบไม่พบสิ่งผิดปกติ' : 'รายการนี้ต้องดูด้วยตา'; if (t.bad.length) { const ul = document.createElement('ul'); for (const b of t.bad) { const li = document.createElement('li'); li.textContent = b; ul.append(li) } w.append(ul) }
    document.querySelectorAll('[data-m]').forEach(b => { b.ariaPressed = String(M?.m === b.dataset.m) }); $('note').value = M?.note || '';
  }
  function mark(m) { const t = target(); if (!t?.key) return; const M = MARK[t.key]; if (M?.m === m) delete MARK[t.key]; else MARK[t.key] = { m, note: M?.note || '' }; NAMES[t.key] = t.name; keep(); if (S.cell) paint(S.cell); side(); drawList() }

  /* ---------- everybody at once ---------- */
  function crowd(it, o) { $('play').hidden = $('grid').hidden = true; S.key = null; S.frames.forEach(f => URL.revokeObjectURL(f.pic.src)); S.frames = []; busy(''); $('name').textContent = it.name; $('what').textContent = 'วาดสดจากภาพที่เกมใช้อยู่ตอนนี้' + (it.head === 'คนในเมือง' ? '' : ' กดที่ตัวเพื่อดูทุกท่าในสนามจริง');
    const w = $('warn'); w.className = 'good'; w.textContent = ''; root.CheckLive.start({ W, id: it.id, dir: o.dir, kinds: W.__SANDBOX.kinds().filter(k => k.key !== 'dummy'), speed: () => +$('liveSpeed').value, box: $('live').querySelector('div'),
      open: k => { const t = items.loop.find(x => x.id === k); if (t) { S.tab = 'loop'; pick(t) } }, lacks: n => { w.className = n.length ? 'bad' : 'good'; w.textContent = n.length ? 'ไม่มีภาพของท่านี้ เกมใช้ภาพอื่นแทน ' + n.length + ' ตัว: ' + n.join(', ') : 'ทุกตัวมีภาพของท่านี้' } }) }

  /* ---------- a move: take it, then play the pictures ---------- */
  async function film(it, o, mine) {
    $('grid').hidden = true; $('play').hidden = false; S.key = null; busy('กำลังถ่ายท่า', label(it, o)); const pics = [], near = /^loop/.test(it.id) ? .56 : 1, closer = p => p && { x: (p.x - (1 - near) / 2) / near, y: p.y / near };   /* one fighter alone: the part of the field he stands in */
    const r = await take(it, o, mine, async (cv, f, i) => { const c = document.createElement('canvas'); c.width = 960; c.height = 720; c.getContext('2d').drawImage(cv, cv.width * (1 - near) / 2, 0, cv.width * near, cv.height * near, 0, 0, 960, 720); const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .9)), img = new Image(); img.src = URL.createObjectURL(blob); await img.decode(); pics.push(img); if (i % 5 === 0) busy('กำลังถ่ายท่า', label(it, o) + ' ' + (f.t / 1000).toFixed(1) + ' วินาที') });
    if (!r || mine !== job) { pics.forEach(p => URL.revokeObjectURL(p.src)); return }
    S.frames.forEach(f => URL.revokeObjectURL(f.pic.src)); if (near < 1) for (const f of r.frames) if (f.look?.wp) Object.assign(f.look.wp, { fist: closer(f.look.wp.fist), tip: closer(f.look.wp.tip) }); S.frames = r.frames.map((f, i) => ({ ...f, pic: pics[i] })); S.bad = judge(r.frames, r.armed); S.armed = r.armed; S.key = viewKey(it, o); S.name = label(it, o, it.tab === 'scene' ? '' : DIRS[o.dir]);
    const okd = !/^(no|busy|ผิดพลาด|ต้อง|ไม่)/.test(r.res), secs = (r.frames.length * TICK / 1000).toFixed(1); S.res = okd ? `${it.about || 'หัน' + DIRS[o.dir]} · ยาว ${secs} วินาที` : 'เล่นท่านี้ไม่ได้: ' + r.res; if (!okd) S.bad = [{ text: 'เล่นท่านี้ไม่ได้ (' + r.res + ')', at: [] }];
    setAuto(S.key, S.bad.map(b => b.text), S.name); keep(); busy('');
    const bad = new Set(S.bad.flatMap(b => b.at)), n = Math.max(1, Math.round(S.frames.length / 16)); $('strip').replaceChildren(...S.frames.flatMap((f, i) => { if (i % n) return []; const c = document.createElement('canvas'); c.width = 256; c.height = 192; c.getContext('2d').drawImage(f.pic, 0, 0, 256, 192); c.dataset.i = i; c.title = f.t + ' ms'; for (let k = i; k < i + n; k++) if (bad.has(k)) c.className = 'bad'; c.onclick = () => { stop(); see(i) }; return [c] }));
    $('at').max = S.frames.length - 1; see(S.bad[0]?.at[0] || 0); side(); drawList(); if (!S.bad.length) start();
  }
  function see(i) { const f = S.frames[S.at = Math.max(0, Math.min(S.frames.length - 1, i))]; if (!f) return; const g = $('screen').getContext('2d'); g.drawImage(f.pic, 0, 0); if (f.look?.wp?.how === 'hand') dots(g, f.look.wp, 960, 720); $('at').value = S.at; { let e = f.t, p = ''; if (/^loop/.test(S.item?.id)) for (const [, ms, n] of CYCLE) { p = n + ' · '; if (e < ms) break; e -= ms } $('time').textContent = p + (f.t / 1000).toFixed(2) + ' วินาที' } let on = null; for (const c of $('strip').children) { c.classList.remove('on'); if (+c.dataset.i <= S.at) on = c } on?.classList.add('on') }
  function stop() { S.playing = false; root.CheckCapture.stop(); $('go').textContent = 'เล่น' }
  function start() { if (!S.frames.length || S.playing) return; S.playing = true; $('go').textContent = 'หยุด'; let last = performance.now(), acc = 0; const go = t => { if (!S.playing) return; acc += (t - last) * +$('speed').value; last = t; const n = Math.floor(acc / TICK); if (n) { acc -= n * TICK; see(S.at + n >= S.frames.length ? 0 : S.at + n) } requestAnimationFrame(go) }; requestAnimationFrame(go) }

  /* ---------- the whole tab, without pictures ---------- */
  let sweeping = false; const size = k => { const f = $('stage').firstElementChild; f.style.width = 960 * k + 'px'; f.style.height = 720 * k + 'px'; W.dispatchEvent(new W.Event('resize')) };   /* nobody looks at a sweep: a small screen is drawn faster */
  async function sweep(ids) {
    if (sweeping) { sweeping = false; job++; return } sweeping = true; stop(); const mine = ++job, list = ids ? items[S.tab].filter(i => ids.includes(i.id)) : seen(), dirs = S.tab === 'scene' ? ['SE'] : ids || S.tab !== 'vfx' ? Object.keys(DIRS) : [$('dir').value], out = []; $('runAll').textContent = 'หยุดตรวจ'; await line; let n = 0;
    line = (async () => { size(.5); try { for (const it of list) {
      const o = opt(it); if (o.weapon === '*') o.weapon = ''; busy(`ตรวจอัตโนมัติ ${++n} จาก ${list.length}`, it.name);
      if (it.tab === 'pose') await takePoses(it, o, mine, c => { setAuto(viewKey(it, o) + '|' + c.dir + '|' + c.name, c.bad, label(it, o, c.name + ' · ' + DIRS[c.dir])); if (c.bad.length) out.push([it.id, c.dir, c.name, ...c.bad]) });
      else for (const dir of dirs) { const oo = { ...o, dir }, r = await take(it, oo, mine); if (!r) break; const bad = /^(no|busy|ผิดพลาด|ต้อง|ไม่)/.test(r.res) ? [{ text: 'เล่นท่านี้ไม่ได้ (' + r.res + ')' }] : judge(r.frames, r.armed); setAuto(viewKey(it, oo), bad.map(b => b.text), label(it, oo, DIRS[dir])); if (bad.length) out.push([it.id, dir, ...bad.map(b => b.text + (b.at ? ' @' + b.at.length : ''))]) }
      if (mine !== job) break; keep(); drawList();
    } } finally { size(1); sweeping = false; $('runAll').textContent = 'ตรวจอัตโนมัติทั้งหมวด'; busy(''); drawList() } })(); await line;
    if (mine === job) { say(out.length ? `ตรวจครบแล้ว พบ ${out.length} จุดที่ควรดู` : 'ตรวจครบแล้ว ไม่พบสิ่งผิดปกติ'); if (!ids) show() } return out;
  }
  function report() {
    const L = ['รายการแก้แอนิเมชันการต่อสู้']; const fix = Object.entries(MARK).filter(([, x]) => x.m === 'fix'), auto = Object.entries(AUTO).filter(([k]) => MARK[k]?.m !== 'ok' && MARK[k]?.m !== 'fix');
    if (fix.length) L.push('', 'ต้องแก้ (' + fix.length + ')', ...fix.map(([k, x]) => `- ${NAMES[k] || k}${x.note ? ': ' + x.note : ''}${AUTO[k] ? ' (ระบบ: ' + AUTO[k].join(', ') + ')' : ''} [${k}]`)); if (auto.length) L.push('', 'ระบบติดธง ยังไม่ได้ดู (' + auto.length + ')', ...auto.map(([k, x]) => `- ${NAMES[k] || k}: ${x.join(', ')} [${k}]`)); return fix.length || auto.length ? L.join('\n') : '';
  }

  /* ---------- สุ่มฉาก ---------- */
  const any = a => a[Math.floor(Math.random() * a.length)], anyOf = sel => { sel.value = any([...sel.options].filter(o => o.value !== '*')).value };
  function dice() {
    const was = $('place').value; S.tab = 'duel'; S.show = 'all'; $('find').value = ''; anyOf($('place'));
    S.hush = true; try { const who = any(Math.random() < .5 ? items.duel.filter(i => i.head === 'ฝ่ายเรา') : items.duel); pick(who, any(movesOf(who)).id); anyOf($('foe')); anyOf($('weapon')); anyOf($('dir')) } finally { S.hush = false }
    drawList(); document.querySelector('#list [aria-current=true]')?.scrollIntoView({ block: 'nearest' }); if ($('place').value !== was) another('กำลังไปสถานที่ใหม่'); else show();
  }

  /* ---------- a picture or a video of what is shown (js/check-capture.js) ---------- */
  const shown = () => { if (S.item?.tab === 'live') { say('หมวดดูรวมเป็นภาพสด เลือกตัวก่อนแล้วค่อยถ่าย'); return false } if (!$('busy').classList.contains('on') && (S.item?.tab === 'pose' ? S.cells?.length : S.frames.length)) return true; say('รอถ่ายท่านี้ให้เสร็จก่อน แล้วกดอีกครั้ง'); return false };
  /* the whole table as one picture */
  function sheet() {
    const w = 256, side = 96, top = 34, cap = 44, by = [...$('grid').querySelectorAll('table')].map(T => ({ name: T.caption.textContent, rows: [...T.rows].slice(1) })), c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = side + MOMENTS.length * w; c.height = by.reduce((n, T) => n + cap + top + T.rows.length * w, 0); g.fillStyle = '#f3e6c6'; g.fillRect(0, 0, c.width, c.height); g.textBaseline = 'middle'; const font = getComputedStyle(document.body).fontFamily; let y = 0;
    for (const T of by) { g.fillStyle = '#6b2418'; g.textAlign = 'left'; g.font = '700 24px ' + font; g.fillText(T.name, 12, y + cap / 2); y += cap; g.fillStyle = '#4a2e12'; g.textAlign = 'center'; g.font = '700 18px ' + font; MOMENTS.forEach((m, i) => g.fillText(m[2], side + (i + .5) * w, y + top / 2)); y += top;
      for (const r of T.rows) { g.fillText(r.cells[0].textContent, side / 2, y + w / 2); [...r.querySelectorAll('canvas')].forEach((p, i) => g.drawImage(p, side + i * w, y, w, w)); y += w } }
    return c;
  }
  $('still').onclick = async () => { if (!shown()) return; const pose = S.item.tab === 'pose'; if (!pose) stop(); try { say('บันทึกแล้ว ' + await root.CheckCapture.still(pose ? sheet() : $('screen'), pose ? S.item.name + ' · ท่าถืออาวุธ' : S.name + ' · ' + (S.frames[S.at].t / 1000).toFixed(2) + 's')) } catch (e) { say('ถ่ายภาพไม่สำเร็จ: ' + e.message) } };
  $('film').onclick = () => {
    if (root.CheckCapture.on()) { root.CheckCapture.stop(); return } if (!shown()) return; if (S.item.tab === 'pose') return say('ตารางท่าเป็นภาพนิ่ง ใช้ปุ่มถ่ายภาพนิ่ง');
    stop(); const v = +$('speed').value; try { root.CheckCapture.clip({ canvas: $('screen'), ms: S.frames.length * TICK / v, draw: t => see(Math.floor(t * v / TICK)), name: S.name, button: $('film') }).then(n => say('บันทึกแล้ว ' + n), e => say('ถ่ายวิดีโอไม่สำเร็จ: ' + e.message)) } catch (e) { say(e.message) }
  };

  /* ---------- controls ---------- */
  $('runAll').onclick = () => sweep(); $('find').oninput = drawList; $('again').onclick = () => { for (const k of primed) if (k.startsWith(real(S.item).key)) primed.delete(k); show() };
  $('copy').onclick = async () => { const t = report(); if (!t) return say('ยังไม่มีรายการที่ต้องแก้'); try { await navigator.clipboard.writeText(t); say('คัดลอกแล้ว วางส่งในแชตได้เลย') } catch (e) { say('เบราว์เซอร์ไม่ให้คัดลอก ลองคลิกที่หน้านี้แล้วกดอีกครั้ง') } };
  for (const id of ['weapon', 'off', 'dir', 'level', 'foe']) $(id).onchange = show;
  $('move').onchange = () => pick(S.item);
  const another = text => { job++; stop(); busy(text, $('place').selectedOptions[0].text); line = line.then(open).then(() => { show() }, e => busy('เปิดสนามรบไม่สำเร็จ', e.message)) };
  $('lead').onchange = () => another('กำลังเปลี่ยนตัวเอก'); $('place').onchange = () => another('กำลังเปลี่ยนสถานที่');
  $('dice').onclick = dice;
  $('cam').onchange = () => { const mine = ++job; stop(); line = line.then(async () => { if (mine !== job) return; const L = W.FieldLive; if (L?.on && L.mode !== $('cam').value) { L.view($('cam').value); for (let i = 0; i < 12; i++) await W.CheckClock.step(80) } }).then(() => { show() }) };
  $('marks').onchange = () => { if (S.item.tab === 'pose') { S.cells?.forEach(paint); side() } else see(S.at) };
  $('go').onclick = () => S.playing ? stop() : start(); $('prev').onclick = () => { stop(); see(S.at - 1) }; $('next').onclick = () => { stop(); see(S.at + 1) }; $('at').oninput = e => { stop(); see(+e.target.value) };
  document.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => mark(b.dataset.m) }); $('note').onchange = e => { const t = target(); if (!t?.key) return; MARK[t.key] = { m: MARK[t.key]?.m || 'fix', note: e.target.value.trim() }; NAMES[t.key] = t.name; keep(); side(); drawList() };
  $('allOk').onclick = () => { for (const c of S.cells) if (!MARK[c.key]) { MARK[c.key] = { m: 'ok', note: '' }; paint(c) } keep(); side(); drawList() };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || /^(TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.type === 'search') return; const film = S.item?.tab !== 'pose', go = f => { e.preventDefault(); f() }, list = seen(), i = list.indexOf(S.item);
    if (e.code === 'Digit1') go(() => mark('ok')); else if (e.code === 'Digit2') go(() => mark('fix')); else if (e.key === 'ArrowDown') go(() => pick(list[i + 1])); else if (e.key === 'ArrowUp') go(() => pick(list[i - 1]));
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') go(() => { const d = e.key === 'ArrowRight' ? 1 : -1; if (film) { stop(); see(S.at + d) } else { const C = S.cells || []; choose(C[C.indexOf(S.cell) + d]) } }); else if (e.code === 'Space' && film && e.target.tagName !== 'BUTTON') go(() => S.playing ? stop() : start());
  });
  root.BattleCheck = { sweep, dice, report, pick: id => pick(items[S.tab].find(i => i.id === id)), tab: t => { S.tab = t; drawList() }, items: () => items, idle: () => line, state: S, errors: () => root.__AG_BENCH.errors };
  (async () => { busy('กำลังเปิดสนามรบ', 'ครั้งแรกใช้เวลาสักครู่'); if (Q.get('lead') === 'female') $('lead').value = 'female'; if (DIRS[Q.get('dir')]) $('dir').value = Q.get('dir'); try { fill($('place'), [['สนามรบ', Object.entries(LANDS)]]); if (LANDS[Q.get('place')]) $('place').value = Q.get('place'); await open();
    { const seen = new Set(), fixed = Object.entries(W.SetPieces?.SCENES || {}).filter(([, s]) => !seen.has(s.name) && seen.add(s.name)).map(([k, s]) => [k, s.name]); fill($('place'), [['สนามรบ', Object.entries(LANDS)], ['ฉากในเนื้อเรื่อง', fixed]]); if (fixed.some(f => f[0] === Q.get('place'))) { $('place').value = Q.get('place'); await open() } }
    build(); drawList(); const it = items[S.tab].find(i => i.id === Q.get('item')) || items[S.tab][0]; if (Q.get('foe')) { S.hush = true; pick(it, Q.get('move')); S.hush = false; $('foe').value = Q.get('foe') } pick(it, Q.get('move')); if (Q.get('weapon') && it.arms) { $('weapon').value = Q.get('weapon'); show() } if (Q.get('off')) { $('off').value = Q.get('off'); show() } root.BattleCheck.ready = true } catch (e) { console.error(e); busy('เปิดสนามรบไม่สำเร็จ', e.message) } })();
})(typeof window === 'object' ? window : globalThis);
