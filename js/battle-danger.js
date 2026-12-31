/* v98.1734 · DANGER GROUND (user, 28 Dec 2026: the battle should say beforehand where it is dangerous, like the big tactics games)
     1) the ground every enemy could strike in its next turn (key T or the button beside the grid button; off until asked for, so the field is not covered in colour)
     2) where a boss's announced great skill would take someone — always on from "กำลังรวบรวมพลัง" until it fires
     3) every cell a card strikes, while the card is pointed at (splash, sweep, pierce, burning / icy ground, team auras)
     4) a small count over the cell under the pointer: how many enemies could strike whoever stands there
   Rules half (no page needed, tools/test-battle-danger.cjs): threat(FB, st) · boss(FB, st, u) · card(FB, st, index). All of it is read from js/flat-battle.js itself (reach, bossPlan, pickTarget …), nothing is guessed twice.
   Drawing half: one WebGL picture of all marked cells, laid on the field cell by cell so that higher ground in front still covers it (FieldOcc). Without WebGL nothing is drawn; the count stays. */
(function (root) {
  'use strict';
  const key = (u, v) => u + ',' + v, DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const ground = (FB, st) => { const B = st.bounds, out = []; for (let u = B.u0; u <= B.u1; u++) for (let v = B.v0; v <= B.v1; v++) if (FB.kind(st, u, v) !== 'blocked') out.push({ u, v }); return out };
  const put = (st, units, fn) => { const all = st.units; st.units = units; try { return fn() } finally { st.units = all } };
  const fighters = st => st.units.filter(u => u.side === 'monster' && u.hp > 0 && !u.prop && !u.passive);
  const mover = st => st.turn === 'ally' && st.cur ? st.cur : st.units.find(u => u.side === 'hero' && !u.ai) || st.units[0];

  /* 'u,v' → the enemies that could strike a person standing there in their next turn.
     The one who is moving now does not stand in anybody's way (he may walk off), neither do the other enemies (they move first); companions do, where they stand. One that is stunned or asleep loses that turn. */
  function threat(FB, st) {
    const out = new Map(), cells = ground(FB, st), me = mover(st), stand = st.units.filter(u => u.hp > 0 && (u.side === 'hero' ? u !== me : u.prop)), people = st.units.filter(u => u.side === 'hero' && u.hp > 0);
    for (const m of fighters(st)) {
      if (m.stun || m.sts?.sleep) continue;
      const rage = m.boss && !m.enraged && m.hp <= m.maxHp * .5 && m.move !== 0 ? 1 : 0, far = (m.move || 0) + rage, move = m.slowed ? Math.max(1, far - 2) : far, range = m.range || 1, home = { u: m.u, v: m.v, fp: m.fp };
      const asleep = m.hold && !m.woke && m.hp >= m.maxHp && !people.some(o => FB.dist(o, m) <= m.hold), still = m.stay && !(m.hold && !asleep);
      const from = still ? [home] : [...put(st, [m, ...stand], () => FB.reach(st, m, move)).values()], hits = (e, c) => FB.dist(e, c) <= range && (range > 1 || Math.abs(FB.lv(st, e.u, e.v) - FB.lv(st, c.u, c.v)) <= (m.fly ? 3 : 1));
      for (const c of cells) {
        if (!(asleep && FB.dist(m, c) > m.hold ? hits(home, c) : from.some(e => hits(e, c)))) continue;
        const k = key(c.u, c.v), l = out.get(k); if (l) l.push(m); else out.set(k, [m]);
      }
    }
    return out;
  }
  /* the great skill a boss has announced: { boss, name, cells: where any of us would be taken by it, hits: who is taken as things stand } · null = nothing announced */
  const charged = u => u.boss && u.side === 'monster' && u.hp > 0 && (u.bossT || 0) % 3 === 2;
  function boss(FB, st, u) {
    if (!charged(u)) return null; const T = u.bossT + 1, now = FB.bossPlan(st, u, T), cells = new Set(), people = st.units.filter(o => o.side === 'hero' && o.hp > 0);
    for (const o of people) { const a = o.u, b = o.v; try { for (const c of ground(FB, st)) { const k = key(c.u, c.v); if (cells.has(k)) continue; o.u = c.u; o.v = c.v; if (FB.bossPlan(st, u, T).hits.includes(o)) cells.add(k) } } finally { o.u = a; o.v = b } }
    return { boss: u, name: now.name, cells, hits: now.hits };
  }
  /* the cells combat card `index` strikes when it is played now: { cells, hits, help } · help = a card for our own people · null = one cell only, or nobody in range */
  function card(FB, st, index) {
    const c = st.deck?.combat.hand[index], r = c && FB.cardRule(c.id); if (!r) return null;
    const h = FB.hero(st), all = ground(FB, st), set = list => new Set(list.map(x => key(x.u, x.v)));
    if (r.self) { const R = r.aura?.r ?? (r.ward ? 1 : 0); return R ? { help: true, cells: set(all.filter(x => FB.dist(x, h) <= R)), hits: st.units.filter(u => u.side === h.side && u.hp > 0 && FB.dist(u, h) <= R) } : null }
    const t = FB.pickTarget(st, r); if (!t) return null; let me = { u: h.u, v: h.v, fp: h.fp };
    if (r.leap) me = { ...me, ...(FB.leapSpot(st, h, t) || {}) };
    if (r.through) { const du = t.u - me.u, dv = t.v - me.v, su = Math.abs(du) >= Math.abs(dv) ? Math.sign(du) : 0, sv = su ? 0 : Math.sign(dv); if (FB.free(st, t.u + su, t.v + sv, h) && Math.abs(FB.lv(st, t.u + su, t.v + sv) - FB.lv(st, t.u, t.v)) <= 1) me = { ...me, u: t.u + su, v: t.v + sv } }
    const body = all.filter(x => FB.dist(x, t) === 0), cells = set(body), foes = FB.opponents(st, h), hits = new Set([t]);
    if (r.aoe) { const mid = r.aoe === 'self' ? me : t, ok = x => FB.dist(x, mid) <= 1 && !(r.aoe === 'splash' && FB.gap(st, me, x) <= -2);
      for (const x of all) if (ok(x) && FB.dist(x, me) > 0) cells.add(key(x.u, x.v)); for (const o of foes) if (ok(o)) hits.add(o) }
    if (r.pierce) { const flat = Math.abs(t.u - me.u) >= Math.abs(t.v - me.v), du = flat ? Math.sign(t.u - me.u) : 0, dv = du ? 0 : Math.sign(t.v - me.v);
      for (let k = 1; k <= r.pierce; k++) { const u = t.u + du * k, v = t.v + dv * k, o = foes.find(x => x !== t && x.u === u && x.v === v); if (all.some(x => x.u === u && x.v === v)) cells.add(key(u, v)); if (o) { hits.add(o); if (!r.pierceAll) break } } }
    if (r.tile) for (const x of all) if (Math.abs(x.u - t.u) + Math.abs(x.v - t.v) <= (r.tileR || 0)) cells.add(key(x.u, x.v));
    return cells.size > body.length ? { cells, hits: [...hits] } : null;
  }

  /* ---------- on the page ---------- */
  const SAVE = 'project-a-battle-danger'; let on = false, memo = { sig: '' }, aim = null, over = null, B = null;
  try { on = root.localStorage?.getItem(SAVE) === '1' } catch (e) { }
  const sigOf = st => st.turn + '|' + (st.cur?.id || '') + '|' + st.units.map(u => [u.id, u.u, u.v, u.hp, u.move, u.range, u.stun | 0, u.slowed | 0, u.bossT | 0, u.woke ? 1 : 0, u.enraged ? 1 : 0, u.sts?.bind | 0, u.sts?.sleep | 0].join()).join(';') + '|' + Object.entries(st.tiles || {}).map(([k, T]) => k + T.k).join() + '|' + (st.tide?.high ? 1 : 0);
  function read(FB, st) { const sig = sigOf(st); if (memo.sig !== sig || memo.st !== st) memo = { sig, st, threat: threat(FB, st), boss: st.units.map(u => boss(FB, st, u)).filter(Boolean) }; return memo }
  /* v98.1802 · what Luna reads (FB.foeRead): the strongest foe's next turn, marked on the ground and written over it */
  let seen = { sig: '' }, tell = null; function foresee(FB, st) { const sig = sigOf(st) + st.units.map(u => u.guard | 0).join(); if (seen.sig !== sig || seen.st !== st) { let R = null; try { R = FB.foeRead?.(st) || null } catch (e) { console.warn('foeRead', e) } seen = { sig, st, R } } return seen.R }
  function tellText(R) { const w = R.target ? R.target.name + ' −' + R.damage : ''; return R.idle ? 'จะอยู่นิ่ง' : R.great ? 'จะใช้ ' + R.great + (w ? ' ใส่ ' + w : '') : R.target ? (R.to ? 'จะเดินมาตี ' : 'จะตี ') + w : R.charge ? 'จะรวบรวมพลัง' : 'จะเดินเข้ามา' }

  /* kinds of cell: 0 an enemy can come here · 1 the great skill lands here · 2 this card strikes here · 3 this card helps here · 4 who could strike the cell under the pointer */
  const GL = (() => {
    let gl = null, cv = null, pic = null, pg = null, dead = false, buf = null, U = {}; const N = 12;
    const VS = 'attribute vec2 p,q;attribute vec4 e,k;varying vec2 c;varying vec4 ed,kd;uniform vec2 size;void main(){c=q;ed=e;kd=k;gl_Position=vec4(p.x/size.x*2.-1.,1.-p.y/size.y*2.,0.,1.);}';
    const FS = `precision mediump float;varying vec2 c;varying vec4 ed,kd;uniform float t;
void main(){float d=1.;if(ed.x>.5)d=min(d,c.x);if(ed.y>.5)d=min(d,c.y);if(ed.z>.5)d=min(d,1.-c.x);if(ed.w>.5)d=min(d,1.-c.y);
 float line=1.-smoothstep(.030,.062,d),glow=exp(-d*7.),pul=.5+.5*sin(t*4.2),s=kd.z+kd.w+c.x+c.y;vec3 col,rim;float a;
 if(kd.x<.5){float h=abs(fract(s*2.)-.5)*2.,n=min(kd.y,4.);col=vec3(.86,.13,.10);rim=vec3(1.,.46,.36);a=.085+.035*n+.10*smoothstep(.70,.92,h)+.22*glow;a=max(a,line*.92);}
 else if(kd.x<1.5){float h=abs(fract(s*1.5-t*.45)-.5)*2.;col=mix(vec3(.95,.22,.04),vec3(1.,.55,.10),.5*h);rim=vec3(1.,.84,.46);a=.20+.12*pul+.20*smoothstep(.45,.75,h)+.30*glow;a=max(a,line);}
 else if(kd.x<2.5){col=vec3(1.,.42,.12);rim=vec3(1.,.90,.62);a=.34+.08*pul+.30*glow;a=max(a,line);}
 else if(kd.x<3.5){col=vec3(.20,.80,.52);rim=vec3(.80,1.,.86);a=.24+.06*pul+.26*glow;a=max(a,line);}
 else{col=vec3(1.,.24,.16);rim=vec3(1.,.80,.70);a=.14+.40*glow*(.6+.4*pul);a=max(a,line);}
 a=clamp(a,0.,1.);gl_FragColor=vec4(mix(col,rim,line)*a,a);}`;
    function init() {
      if (gl || dead || typeof document === 'undefined') return !!gl;
      try {
        cv = document.createElement('canvas'); pic = document.createElement('canvas'); gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true }); if (!gl) throw 0;
        const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o };
        pg = gl.createProgram(); gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg); if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) throw gl.getProgramInfoLog(pg); gl.useProgram(pg);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf = gl.createBuffer()); [['p', 2, 0], ['q', 2, 2], ['e', 4, 4], ['k', 4, 8]].forEach(([n, s, o]) => { const l = gl.getAttribLocation(pg, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, N * 4, o * 4) });
        for (const n of ['size', 't']) U[n] = gl.getUniformLocation(pg, n); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); cv.addEventListener('webglcontextlost', () => { gl = null; dead = true }); return true;
      } catch (e) { gl = null; dead = true; console.warn('battle-danger', e); return false }
    }
    const PATH = { pts: [], beginPath() { this.pts = [] }, moveTo(x, y) { this.pts.push([x, y]) }, lineTo(x, y) { this.pts.push([x, y]) }, closePath() { } };
    /* layers = [[kind, Map or Set of 'u,v']] · poly(g, u, v) writes the outline of a cell · OV(u, v, fn) draws behind higher ground */
    return { ok: init, draw(g, layers, poly, OV, t) {
      if (!init()) return; const m = g.getTransform(), W = g.canvas.width, H = g.canvas.height, data = [], boxes = new Map(), shape = new Map(); if (Math.abs(m.b) + Math.abs(m.c) > 1e-6) return;
      const cell = k => { if (!shape.has(k)) { const [u, v] = k.split(',').map(Number); PATH.pts = []; poly(PATH, u, v); const q = PATH.pts.slice(0, 4).map(([x, y]) => [x * m.a + m.e, y * m.d + m.f]); shape.set(k, q.length === 4 && { u, v, q }) } return shape.get(k) };
      for (const [kind, cells] of layers) for (const k of cells.keys()) {
        const c = cell(k); if (!c) continue; const { u, v, q } = c, no = (a, b) => cells.has(key(a, b)) && kind !== 4 ? 0 : 1, e = [no(u - 1, v), no(u, v - 1), no(u + 1, v), no(u, v + 1)], lv = cells.get?.(k)?.length || 1, xs = q.map(p => p[0]), ys = q.map(p => p[1]);
        const x0 = Math.floor(Math.min(...xs)) - 1, y0 = Math.floor(Math.min(...ys)) - 1, x1 = Math.ceil(Math.max(...xs)) + 1, y1 = Math.ceil(Math.max(...ys)) + 1; if (x1 < 0 || y1 < 0 || x0 > W || y0 > H) continue; boxes.set(k, [x0, y0, x1, y1]);
        const P = [[0, 0], [1, 0], [1, 1], [0, 1]]; for (const i of [0, 1, 2, 0, 2, 3]) data.push(...q[i], ...P[i], ...e, kind, lv, u, v);
      }
      if (!data.length || !gl) return; let X0 = W, Y0 = H, X1 = 0, Y1 = 0; for (const b of boxes.values()) { X0 = Math.min(X0, b[0]); Y0 = Math.min(Y0, b[1]); X1 = Math.max(X1, b[2]); Y1 = Math.max(Y1, b[3]) } X0 = Math.max(0, X0); Y0 = Math.max(0, Y0); X1 = Math.min(W, X1); Y1 = Math.min(H, Y1);
      if (cv.width !== W || cv.height !== H) { cv.width = pic.width = W; cv.height = pic.height = H } gl.viewport(0, 0, W, H); gl.uniform2f(U.size, W, H); gl.uniform1f(U.t, t / 1000 % 1000);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, data.length / N);
      const x = pic.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(cv, 0, 0);
      for (const [k, b] of boxes) { const c = shape.get(k), a0 = Math.max(0, b[0]), b0 = Math.max(0, b[1]), w = Math.min(W, b[2]) - a0, h = Math.min(H, b[3]) - b0; if (w < 1 || h < 1) continue;
        OV(c.u, c.v, () => { g.save(); poly(g, c.u, c.v); g.clip(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(pic, a0, b0, w, h, a0, b0, w, h); g.restore() }) }
    } };
  })();

  /* from js/town-battle.js, after the walking range: X = { FB, st, t, busy, OV, poly, walk (cells the one on turn can walk to) } */
  function draw(g, X) {
    const { FB, st } = X; if (st.outcome) return; const layers = [], calm = !X.busy; let R = null;
    if (st.units.some(charged)) { R = read(FB, st); for (const b of R.boss) if (b.cells.size) layers.push([1, b.cells]) }
    if (calm && on) { R = R || read(FB, st); layers.unshift([0, R.threat]) }
    if (calm && aim) layers.push([aim.help ? 3 : 2, aim.cells]);
    B = null;
    if (calm && over && (st.turn === 'hero' || st.turn === 'ally') && !aim && (on || X.walk(key(over.u, over.v)))) {
      R = R || read(FB, st); const k = key(over.u, over.v), who = R.threat.get(k) || [], big = R.boss.filter(b => b.cells.has(k)); if (FB.kind(st, over.u, over.v) !== 'blocked') B = { ...over, n: who.length, big };
      if (who.length) { const at = new Set(); for (const m of who) for (let i = 0; i < (m.fp || 1); i++) for (let j = 0; j < (m.fp || 1); j++) at.add(key(m.u + i, m.v + j)); layers.push([4, at]) }
    }
    tell = calm && (st.turn === 'hero' || st.turn === 'ally') ? foresee(FB, st) : null;
    if (tell && !tell.idle) { const at = new Set(); if (tell.to) at.add(key(tell.to.u, tell.to.v)); if (tell.target) at.add(key(tell.target.u, tell.target.v)); if (at.size) layers.push([4, at]) }
    if (layers.length) GL.draw(g, layers, X.poly, X.OV, X.t);
  }
  /* the count over the pointed cell: words, so they lie over the people · project(u, v) → px */
  function label(g, project, UNIT) {
    if (tell && tell.foe.hp > 0) { const p = project(tell.foe.vu ?? tell.foe.u + .5, tell.foe.vv ?? tell.foe.v + .5), k = p.s || 1, s = tellText(tell), y = p.y - UNIT * 2.05 * k; g.save(); g.font = '700 14px AgThai,system-ui,sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 4.5; g.strokeStyle = 'rgba(16,10,8,.9)'; g.strokeText(s, p.x, y); g.fillStyle = '#cfe6ff'; g.fillText(s, p.x, y); g.restore() }
    if (!B) return; const p = project(B.u + .5, B.v + .5), k = p.s || 1, s = B.big.length ? 'ท่าใหญ่ลงช่องนี้' + (B.n ? ' · ศัตรูถึง ' + B.n : '') : B.n ? 'ศัตรูตีถึง ' + B.n + ' ตัว' : 'ศัตรูตีไม่ถึง', col = B.big.length ? '#ffcf7a' : B.n ? '#ffb3a4' : '#bdf3cb';
    g.save(); g.font = '700 14px AgThai,system-ui,sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 4.5; g.strokeStyle = 'rgba(16,10,8,.9)'; const y = p.y + UNIT * .34 * k + 6; g.strokeText(s, p.x, y); g.fillStyle = col; g.fillText(s, p.x, y); g.restore();
  }
  const sync = () => { const b = document.getElementById('dangerBtn'); if (b) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.dataset.fbtip = (on ? 'ซ่อน' : 'แสดง') + 'ช่องอันตราย|ช่องที่ศัตรูเดินมาตีถึงในตาหน้า (T)' } };
  const toggle = v => { on = v ?? !on; try { root.localStorage.setItem(SAVE, on ? '1' : '0') } catch (e) { } sync() };
  /* the button: the grid button's picture with its tiles coloured red */
  function mount(acts) {
    if (!acts || document.getElementById('dangerBtn')) return; const b = document.createElement('button'); b.id = 'dangerBtn'; b.type = 'button'; b.setAttribute('aria-label', 'ช่องอันตราย (T)'); acts.append(b);
    if (root.BattleHudArt) root.BattleHudArt.skinButton(b, 'grid', 'อันตราย'); else b.textContent = 'อันตราย'; b.insertAdjacentHTML('beforeend', '<i class="bd-red" aria-hidden="true"></i>'); b.onclick = () => { toggle(); b.blur() }; sync();
  }
  if (typeof document !== 'undefined') {
    root.addEventListener('keydown', e => { if (e.code !== 'KeyT' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,textarea,select') || !document.getElementById('dangerBtn')) return; toggle() });
    root.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; if (typeof cv === 'undefined' || e.target !== cv || !document.getElementById('dangerBtn')) { over = null; return } const w = world(e), c = inv(w.x, w.y); over = c ? { u: Math.floor(c.u), v: Math.floor(c.v) } : null }, { passive: true });
  }
  const api = { threat, boss, card, tellText, charged, draw, label, mount, toggle, get on() { return on }, aim: a => { aim = a }, over: c => { over = c } };
  root.BattleDanger = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
