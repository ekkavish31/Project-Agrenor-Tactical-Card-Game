/* ARPG demo · the real-time fight, inside the 3D town (put into village-3d.html by js/arpg/shell.js; the town page itself is not changed).
   What is borrowed: the town, its camera, collision and paths (V3D) · walking (the town's own step) · monsters (MonsterArt) · attack and cast poses (HeroAttacks, HeroStances, WeaponAnchors)
   · companions' pictures · spell pictures and sounds of the battle (VfxKit, BlastGL, Sfx) · damage numbers (BattleText).
   What is new: one clock with hit stop, aiming with the mouse, cooldowns, monsters that chase, wind up and strike, two companions that fight by themselves.
   The page asks for its people once a frame (TownQuest.sorted) and for its overlay right after the 3D picture (TownQuest.draw): both are answered here, so the fight runs in the town's own frame loop.
   Metres on the ground: x, z as in V3D.H. Every number of the balance is in the tables below; they belong to this demo only, the card game has its own. */
(function (root) {
  'use strict';
  const HERO = { hp: 140, mp: 100, mpRegen: 7, reach: 2.5, arc: 1.05, combo: [[9, 330], [10, 330], [18, 460]], roll: { len: 4.2, ms: 300, cd: 900 } };
  /* rate = how much faster than in the card battle the spell's picture runs · r = radius of the hit · range = how far the aim reaches */
  const SKILLS = [
    { key: '1', name: 'ลูกไฟ', art: 'flame', fx: 'fire', level: 3, dmg: 30, r: 2.4, range: 13, mp: 18, cd: 2600, rate: 1.9 },
    { key: '2', name: 'น้ำแข็ง', art: 'frost', fx: 'ice', level: 2, dmg: 14, r: 2.8, range: 11, mp: 20, cd: 6000, rate: 2.2, freeze: 2600 },
    { key: '3', name: 'สายฟ้า', art: 'thunder', fx: 'lightning', level: 3, dmg: 24, r: 1.6, range: 12, mp: 26, cd: 7000, rate: 2.1, chain: 3 },
    { key: '4', name: 'ผ่าปฐพี', art: 'sigHeavyM', artF: 'sigHeavyF', fx: 'sigHeavyM', fxF: 'sigHeavyF', level: 4, dmg: 58, r: 4.2, range: 3.4, rangeF: 10, mp: 40, cd: 13000, rate: 1.35, push: 1.6, burst: 'earth' },
    { key: 'R', name: 'ฟื้นพลัง', art: 'mend', fx: 'heal', level: 2, heal: 45, mp: 25, cd: 11000, rate: 1.7 }];
  const MOBS = {   /* walk in m/s · wind = warning before the blow (ms) · rest = pause after it */
    wolf: { name: 'หมาป่า', hp: 34, walk: 3.5, reach: 1.5, dmg: 7, wind: 420, rest: 900, scale: .9, fx: 'knife', body: .45 },
    bandit: { name: 'โจรป่า', hp: 52, walk: 2.3, reach: 1.7, dmg: 11, wind: 620, rest: 1100, scale: 1, fx: 'sword', body: .45 },
    straw: { name: 'ทหารฟาง', art: 'straw-soldier', hp: 58, walk: 2.4, reach: 1.7, dmg: 12, wind: 600, rest: 1000, scale: 1, fx: 'sword', body: .45 },
    archer: { name: 'พลธนูฟาง', art: 'straw-archer', hp: 36, walk: 2.1, reach: 9, dmg: 9, wind: 800, rest: 1700, scale: 1, fx: 'arrow', body: .45, keep: 5 },
    captain: { name: 'หัวหน้าหุ่นฟาง', art: 'straw-captain', hp: 620, walk: 2.5, reach: 2.4, dmg: 18, wind: 720, rest: 900, scale: 1.2, fx: 'sword', body: .6, boss: true, slam: { r: 4.4, dmg: 30, wind: 1250, every: 6500 } }
  };
  const WAVES = [{ wolf: 5 }, { bandit: 4, wolf: 3 }, { straw: 4, archer: 3 }, { captain: 1, straw: 2, archer: 2 }];
  const PALS = { kier: { name: 'เคียร์', weapon: 'sword', hp: 130, walk: 3.3, reach: 1.9, dmg: 9, every: 1050, fx: 'sword' }, luna: { name: 'ลูน่า', weapon: 'staff', hp: 90, walk: 3.1, reach: 8.5, dmg: 14, every: 2600, fx: 'arcane', level: 1, rate: 2 } };

  const $ = (t, p, c) => { const e = document.createElement(t); if (c) e.className = c; p?.append(e); return e }, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
  const imgs = {}, im = src => { const i = imgs[src] || (imgs[src] = Object.assign(new Image(), { src })); return i.complete && i.naturalWidth ? i : null };
  const still = k => 'assets/enemies/' + (MOBS[k].art || k) + '.webp';
  const V = () => root.V3D, SH = root.V3DShim;
  let T = 0, lastT = 0, stopT = 0, shakeK = 0, look = 'male', wave = -1, waveAt = 0, phase = 'play', serial = 0, bars = [], texts = [], fx = [], later = [], act = null, combo = 0, comboAt = 0, mouse = { x: innerWidth / 2, y: innerHeight / 2, down: false }, H, me, mobs = [], pals = [], cds = {}, rolling = null, hudAt = 0, right = false, night = .3, frames = 0, fpsAt = 0, muted = false;
  const wait = (ms, f) => later.push({ at: T + ms, f });

  /* ---------- the ground and the camera ---------- */
  const gy = (x, z) => V().W.ground(x, z), clear = (x, z, r = .35) => Math.abs(x) < V().L.half - 3 && Math.abs(z) < V().L.half - 3 && !V().W.hit(x, z, r);
  const px = (x, z, up = 0) => { const q = V().toScreen(x, gy(x, z) + up, z); return { x: q[0], y: q[1] } };
  let RX = 1, RZ = 0, DX = 0, DZ = 1; const basis = () => { const a = Math.PI / 4 + V().view().yawShow; RX = Math.cos(a); RZ = -Math.sin(a); DX = Math.sin(a); DZ = Math.cos(a) };
  const near = (x, z) => { const a = V().toScreen(x - RX, 1, z - RZ), b = V().toScreen(x + RX, 1, z + RZ); return (b[0] - a[0]) / 2 };   /* screen px of one metre at this place */
  const heroM = () => root.CharSize.VILLAGE_HERO_PX * root.VillageAssetEdit.charScale('hero');   /* the hero's canvas in map px */
  const mapPx = () => SH.CELL0 / 31.305;   /* metres per map px */
  const unitPx = (x, z) => heroM() / 1.6 * mapPx() * near(x, z);   /* the battle's UNIT at this place: its pictures are measured in it */
  /* the picture that shows this heading from the camera's side; the last one stays while the heading runs along the border of two */
  const face = (dx, dz, was) => { let sx = dx * RX + dz * RZ, sy = dx * DX + dz * DZ; const l = Math.hypot(sx, sy) || 1; sx /= l; sy /= l; if (was) { sx += was[1] === 'E' ? .18 : -.18; sy += was[0] === 'S' ? .18 : -.18 } return (sy < 0 ? 'N' : 'S') + (sx < 0 ? 'W' : 'E') };
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const lineFree = (a, b) => { const n = Math.ceil(dist(a, b) / .5); for (let i = 1; i < n; i++) if (V().W.hit(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n, .3)) return false; return true };
  function shove(o, dx, dz) { const x = o.x + dx, z = o.z + dz; if (clear(x, z)) { o.x = x; o.z = z } else if (clear(x, o.z)) o.x = x; else if (clear(o.x, z)) o.z = z }
  function aim(range = 99) {
    const g = SH.api().groundAt(mouse.x, mouse.y) || { x: H.x + H.fx, z: H.z + H.fz }; let best = null, bd = 60;   /* the cursor on a monster's body = that monster, not the ground behind it */
    for (const m of mobs) if (m.hp > 0) { const q = px(m.x, m.z, .8), d = Math.hypot(q.x - mouse.x, (q.y - mouse.y) * .7); if (d < bd) { bd = d; best = m } }
    const p = best || g, dx = p.x - H.x, dz = p.z - H.z, d = Math.hypot(dx, dz) || 1, k = Math.min(1, range / d); return { x: H.x + dx * k, z: H.z + dz * k, dx: dx / d, dz: dz / d, mob: best };
  }

  /* ---------- effects: the battle's own pictures and sounds ---------- */
  const sound = (f, g = 1) => { if (!muted) root.Sfx?.recording?.(f, 1, g) };
  /* to, from = anything with x, z · returns the ms after which the picture touches its target */
  function play(kind, to, from, o = {}) {
    if (fx.length > 13) fx.shift(); const K = root.VfxKit, rate = o.rate || 1, tm = K.timingOf(kind, o.level) || { cast: 0, hit: 120, life: 650 }, e = { kind, level: o.level, tier: o.tier, scale: o.scale || 1, seed: Math.random() * 1e6 | 0, color: o.color, duration: tm.life, at: T, rate, dst: { x: to.x, z: to.z, w: to.w }, src: from ? { x: from.x, z: from.z } : null, tall: o.tall || 1.5 };
    if (o.tier) e.duration = 420; fx.push(e); const s = !o.quiet && K.soundOf?.(kind, o.level); if (s) sound(s, o.gain ?? .8); return (tm.hit || 0) / rate;
  }
  const shake = k => { shakeK = Math.max(shakeK, k) }, hold = ms => { stopT = Math.max(stopT, ms) };
  function number(u, t, o) { root.BattleText?.push(texts, u, t, { ...o, t: T }) }

  /* ---------- blows ---------- */
  function hurtMob(m, dmg, from, o = {}) {
    if (m.hp <= 0) return; const crit = Math.random() < .15, d = Math.max(1, Math.round(dmg * rnd(.88, 1.12) * (crit ? 1.7 : 1) * (m.ice > T ? 1.25 : 1))); m.hp -= d; m.flash = T + 90; number(m, '−' + d, { crit });
    const dx = m.x - from.x, dz = m.z - from.z, l = Math.hypot(dx, dz) || 1, p = (o.push ?? .35) * (m.D.boss ? .15 : 1); m.kx = dx / l * p * 9; m.kz = dz / l * p * 9;
    if (!m.D.boss && m.state !== 'strike') { m.hit = T + 260; m.state = 'chase'; if (m.mark) m.mark.visible = false; m.next = Math.max(m.next, T + 380) }
    if (o.melee) play('impact', m, null, { tier: m.hp <= 0 ? 'finisher' : crit ? 'critical' : o.heavy ? 'heavy' : 'light', quiet: true });
    if (o.freeze && m.hp > 0) { m.ice = T + (m.D.boss ? o.freeze * .35 : o.freeze); if (m.mark) m.mark.visible = false; m.state = 'chase'; sound('assets/audio/sfx/vfx/s-freeze.mp3', .6) }
    if (m.hp <= 0) { m.hp = 0; m.dead = T; m.ice = 0; if (m.mark) { V().S.remove(m.mark); m.mark = null } hold(m.D.boss ? 260 : 55); if (m.D.boss) { shake(16); for (const o of mobs) if (o !== m && o.hp > 0) wait(rnd(200, 900), () => hurtMob(o, 999, m)) } }
  }
  function hurtUs(u, dmg, from) {
    if (u.hp <= 0 || phase !== 'play' || u === me && (rolling || u.safe > T)) { if (u === me && rolling) number(u, 'MISS'); return }
    const d = Math.max(1, Math.round(dmg * rnd(.88, 1.12))); u.hp = Math.max(0, u.hp - d); u.flash = T + 110; u.hit = T + 220; number(u, '−' + d); play('impact', u, null, { tier: d > 20 ? 'heavy' : 'light', quiet: true });
    if (u === me) { shake(d > 20 ? 12 : 5); u.hurt = T; if (!u.hp) lose() } else if (!u.hp) u.up = T + 9000;
  }
  const inside = (p, r, f) => mobs.filter(m => m.hp > 0 && dist(m, p) < r + m.D.body && (!f || f(m)));

  /* ---------- the hero ---------- */
  function swing() {
    if (act || rolling || me.hp <= 0) return; const a = aim(), n = T - comboAt < 750 ? combo % 3 : 0, [dmg, ms] = HERO.combo[n]; combo = n + 1; comboAt = T + ms; H.fx = a.dx; H.fz = a.dz;
    act = { kind: 'swing', at: T, ms, wind: 95, n, dx: a.dx, dz: a.dz }; const far = Math.min(2, Math.max(1.1, a.mob ? dist(H, a.mob) : 1.6)), to = { x: H.x + a.dx * far, z: H.z + a.dz * far };
    wait(60, () => play('sword', to, H, { scale: n === 2 ? 1.35 : 1.05, gain: .6 }));
    wait(125, () => { const got = inside(H, HERO.reach, m => { const l = dist(m, H) || 1; return ((m.x - H.x) * a.dx + (m.z - H.z) * a.dz) / l > Math.cos(HERO.arc) || l < .8 }); for (const m of got) hurtMob(m, dmg, H, { melee: true, heavy: n === 2, push: n === 2 ? .9 : .3 }); if (got.length) { hold(n === 2 ? 75 : 35); shake(n === 2 ? 7 : 2.5); sound('assets/audio/sfx/vfx/imp-steel.mp3', n === 2 ? .7 : .4); me.mp = Math.min(HERO.mp, me.mp + 2 * got.length) } });
  }
  function cast(i) {
    const S = SKILLS[i]; if (act?.kind === 'cast' || rolling || me.hp <= 0 || phase !== 'play' || (cds[i] || 0) > T) return; if (me.mp < S.mp) { number(me, 'พลังเวทไม่พอ'); return }
    me.mp -= S.mp; cds[i] = T + S.cd; const F = look === 'female', kind = F && S.fxF || S.fx, a = aim(F && S.rangeF || S.range), to = S.heal ? me : { x: a.x, z: a.z }; if (!S.heal) { H.fx = a.dx; H.fz = a.dz }
    const own = kind === 'sigHeavyM', hit = play(kind, to, S.heal ? me : H, { level: S.level, rate: S.rate, gain: .9 }); act = { kind: 'cast', blade: own, at: T, ms: Math.max(380, Math.min(hit + 160, 760)), wind: own ? 95 : hit * .55, n: 2, dx: a.dx, dz: a.dz };
    wait(hit, () => {
      if (S.heal) { for (const u of [me, ...pals]) if (u.hp > 0 && dist(u, me) < 7) { u.hp = Math.min(u.max, u.hp + S.heal); number(u, '+' + S.heal) } return }
      root.Sfx?.strike && !muted && root.Sfx.strike(own ? 'steel' : S.fx, 0, .3 + S.level * .12); shake(4 + S.level * 3); hold(30 + S.level * 18);
      if (S.burst) play(S.burst, to, H, { level: S.level, rate: 2.2, quiet: true });
      const got = inside(to, S.r); for (const m of got) hurtMob(m, S.dmg, to, { freeze: S.freeze, push: S.push });
      if (S.chain) { let from = got[0] || to; const seen = new Set(got); for (let k = 0; k < S.chain; k++) { const m = mobs.filter(m => m.hp > 0 && !seen.has(m) && dist(m, from) < 7).sort((p, q) => dist(p, from) - dist(q, from))[0]; if (!m) break; seen.add(m); const src = from; from = m; wait(110 * (k + 1), () => { if (m.hp > 0) { const h = play('lightning', m, src, { level: 1, rate: 3, quiet: true, scale: .8 }); wait(h, () => hurtMob(m, S.dmg * .7, src)) } }) } }
    });
  }
  function roll() {
    if (rolling || me.hp <= 0 || (cds.roll || 0) > T) return; cds.roll = T + HERO.roll.cd; const v = keysVec(); let dx = v.x * RX + v.y * 2 * DX, dz = v.x * RZ + v.y * 2 * DZ; if (Math.hypot(dx, dz) < .1) { dx = H.fx; dz = H.fz } const l = Math.hypot(dx, dz) || 1;
    rolling = { at: T, dx: dx / l, dz: dz / l }; H.fx = dx; H.fz = dz; act = null; path = []; if (!muted) root.Sfx?.play?.('cloth', .7);
  }
  let keysVec = () => ({ x: 0, y: 0 });

  /* ---------- moving the others ---------- */
  function go(u, to, speed, dt) {
    const free = lineFree(u, to); let q = to; if (free) u.path = null; else { if (!u.path || T > u.pathAt) { u.path = V().NAV.findPath(u.x, u.z, to.x, to.z); u.pathAt = T + rnd(500, 900) } while (u.path.length && Math.hypot(u.path[0][0] - u.x, u.path[0][1] - u.z) < .35) u.path.shift(); if (u.path.length) q = { x: u.path[0][0], z: u.path[0][1] } }
    let dx = q.x - u.x, dz = q.z - u.z; const l = Math.hypot(dx, dz); if (l < .05) return; dx /= l; dz /= l; const x = u.x, z = u.z; shove(u, dx * speed * dt, dz * speed * dt); u.fx = dx; u.fz = dz; u.walking = Math.hypot(u.x - x, u.z - z) > speed * dt * .2; u.gait = (u.gait || 0) + Math.hypot(u.x - x, u.z - z) / 1.25;
  }
  function apart(all) { for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j], r = (a.D?.body || .4) + (b.D?.body || .4), dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d < r && d > .001) { const k = (r - d) / d * .25; if (a !== H) shove(a, -dx * k, -dz * k); if (b !== H) shove(b, dx * k, dz * k) } } }
  /* the warning on the ground before a blow: drawn by the 3D page itself, so houses and people stand on it */
  function mark(m, r, k) {
    const { THREE } = root.THREE3; if (!m.mark) { const g = new THREE.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2); m.mark = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 q;uniform float k;void main(){float r=length(q);if(r>1.)discard;float rim=smoothstep(.9,.97,r),fill=step(r,k)*.34;gl_FragColor=vec4(.95,.16+.2*rim,.05,max(rim*.85,fill+.13));}' })); m.mark.renderOrder = 1; m.mark.name = 'arpg-mark'; V().S.add(m.mark) }
    m.mark.visible = true; m.mark.position.set(m.x, gy(m.x, m.z) + .16, m.z); m.mark.scale.set(r, 1, r); m.mark.material.uniforms.k.value = k;
  }
  function mobStep(m, dt) {
    if (m.kx || m.kz) { shove(m, m.kx * dt, m.kz * dt); const k = Math.exp(-dt * 11); m.kx *= k; m.kz *= k; if (Math.hypot(m.kx, m.kz) < .05) m.kx = m.kz = 0 }
    m.walking = false; if (m.hp <= 0 || m.ice > T || m.hit > T || m.born > T) return; const D = m.D, foes = [me, ...pals].filter(u => u.hp > 0); if (!foes.length) return;
    if (m.state === 'chase') {
      if (!m.foe || m.foe.hp <= 0 || T > m.think) { m.think = T + 1500; m.foe = foes.sort((a, b) => dist(a, m) * (a === me ? .8 : 1) - dist(b, m) * (b === me ? .8 : 1))[0] } const f = m.foe, d = dist(f, m);
      if (D.slam && T > m.slamAt && d < D.slam.r && m.next < T) { m.state = 'wind'; m.big = true; m.at = T; m.slamAt = T + D.slam.every; return }
      if (d < D.reach && (D.reach < 4 || lineFree(m, f)) && T > m.next) { m.state = 'wind'; m.big = false; m.at = T; m.fx = f.x - m.x; m.fz = f.z - m.z; return }
      if (d > (D.keep ? D.reach * .8 : D.reach * .75)) go(m, f, D.walk, dt); else { m.fx = f.x - m.x; m.fz = f.z - m.z; if (D.keep && d < D.keep) { const l = d || 1; shove(m, -(f.x - m.x) / l * D.walk * .6 * dt, -(f.z - m.z) / l * D.walk * .6 * dt); m.walking = true } }
    } else if (m.state === 'wind') {
      const w = m.big ? D.slam.wind : D.wind, k = cl((T - m.at) / w); if (m.big || D.reach < 4) mark(m, m.big ? D.slam.r : D.reach + .25, k); if (k < 1) return; if (m.mark) m.mark.visible = false; m.state = 'strike'; m.at = T; m.next = T + D.rest;
      if (m.big) { const h = play('earth', m, { x: m.x + .1, z: m.z }, { level: 3, rate: 6 }); shake(13); for (const u of foes) if (dist(u, m) < D.slam.r + .2) hurtUs(u, D.slam.dmg, m); void h }
      else { const f = m.foe, to = { x: f.x, z: f.z }, h = play(D.fx, to, m, { gain: .35, rate: D.reach > 4 ? 1.4 : 1 }); wait(D.reach > 4 ? h : 40, () => { if (m.hp > 0 && (D.reach > 4 ? dist(f, to) < 1 : dist(f, m) < D.reach + .4)) hurtUs(f, D.dmg, m) }) }
    } else if (T - m.at > 420) m.state = 'chase';
  }
  function palStep(p, i, dt) {
    p.walking = false; if (p.hp <= 0) { if (T > p.up) { p.hp = p.max * .6; number(p, '+' + Math.round(p.hp)) } return } if (p.at && T - p.at < 520) return; p.at = 0;
    const D = p.D, m = mobs.filter(m => m.hp > 0 && m.born < T && dist(m, H) < 14).sort((a, b) => dist(a, p) - dist(b, p))[0], home = { x: H.x - RX * (i ? 1.5 : -1.5) + DX * .4, z: H.z - RZ * (i ? 1.5 : -1.5) + DZ * .4 };
    if (!m || dist(p, H) > 13) { if (dist(p, H) > 26) { p.x = H.x; p.z = H.z } if (dist(p, home) > 1.1) go(p, home, dist(p, home) > 4 ? 4.6 : D.walk, dt); return }
    const d = dist(m, p); if (d > D.reach || D.reach > 4 && !lineFree(p, m)) return go(p, m, D.walk, dt); p.fx = m.x - p.x; p.fz = m.z - p.z; if (T < p.next) return;
    p.at = T; p.next = T + D.every * rnd(.9, 1.2); const to = { x: m.x, z: m.z }; wait(150, () => { const h = play(D.fx, to, p, { level: D.level, rate: D.rate, gain: .35 }); wait(D.reach > 4 ? h : 50, () => { if (dist(m, to) < 1.6) hurtMob(m, D.dmg, p, { melee: D.reach < 4 }) }) });
  }

  /* ---------- waves ---------- */
  function big(t, s, ms = 2200) { const b = UI.big; b.replaceChildren(t); if (s) $('small', b).textContent = s; b.classList.add('on'); b.className = ms ? 'on' : 'on pane'; clearTimeout(big.t); if (ms) big.t = setTimeout(() => b.classList.remove('on'), ms) }
  function mob(kind, x, z) { const D = MOBS[kind], m = { id: 'm' + ++serial, side: 'monster', kind, D, x, z, hp: D.hp, max: D.hp, fx: H.x - x, fz: H.z - z, state: 'chase', next: T + 900, slamAt: T + 4000, think: 0, born: T + rnd(0, 500), ice: 0, hit: 0, flash: 0, kx: 0, kz: 0, dir: 'SW' }; vuv(m); mobs.push(m); return m }
  const vuv = u => { Object.defineProperties(u, { vu: { get: () => u.x }, vv: { get: () => u.z } }); return u };   /* BattleText remembers where its fighter stood */
  function spot(from, to) { for (let i = 0; i < 60; i++) { const a = Math.random() * 7, r = rnd(from, to), x = H.x + Math.cos(a) * r, z = H.z + Math.sin(a) * r; if (clear(x, z, .6) && (i > 45 || V().NAV.findPath(x, z, H.x, H.z).length)) return [x, z] } const c = V().NAV.nearestFree(H.x + 8, H.z, 9); return V().NAV.centre(...c) }
  function nextWave() {
    wave++; if (wave >= WAVES.length) { phase = 'won'; waveAt = 0; big('ปกป้องหมู่บ้านสำเร็จ', 'กด Enter เพื่อเล่นอีกครั้ง', 0); return } const W = WAVES[wave]; for (const k in W) for (let i = 0; i < W[k]; i++) mob(k, ...spot(9, 14));
    big(W.captain ? MOBS.captain.name + 'มาแล้ว' : 'ระลอกที่ ' + (wave + 1), W.captain ? 'วงแดงบนพื้นคือจุดที่ต้องกลิ้งหลบ' : ''); if (!muted) root.Sfx?.encounter?.(W.captain ? 'boss' : 'normal');
  }
  function lose() { phase = 'lost'; act = null; big('ล้มแล้ว', 'กด Enter เพื่อลุกขึ้นสู้ใหม่', 0) }
  function reset() {
    for (const m of mobs) if (m.mark) V().S.remove(m.mark); mobs = []; fx = []; texts = []; later = []; cds = {}; act = rolling = null; phase = 'play'; wave = -1; waveAt = T + 1500; Object.assign(me, { hp: HERO.hp, mp: HERO.mp, hurt: -1e9, hit: 0, flash: 0 }); UI.big.classList.remove('on');
    const c = V().NAV.nearestFree(9, 6, 12), q = V().NAV.centre(...c); V().look({ x: q[0], z: q[1] }); pals.forEach((p, i) => Object.assign(p, { x: H.x + (i ? 1.2 : -1.2), z: H.z + .8, hp: p.max, at: 0, next: 0, hit: 0, flash: 0 }));
  }

  /* ---------- one frame ---------- */
  function step(t) {
    const real = cl((t - lastT) / 1000, 0, .1); lastT = t; let dt = real; if (stopT > 0) { stopT -= real * 1000; dt = real * .06 } T += dt * 1000; basis(); frames++;
    for (let i = 0; i < later.length;) if (later[i].at <= T) { const f = later.splice(i, 1)[0].f; f() } else i++;
    if (act && T - act.at > act.ms) act = null;
    if (rolling) { const k = (T - rolling.at) / HERO.roll.ms; if (k >= 1) { rolling = null; me.safe = T + 80 } else shove(H, rolling.dx * HERO.roll.len / HERO.roll.ms * 1000 * dt, rolling.dz * HERO.roll.len / HERO.roll.ms * 1000 * dt) }
    else if (act?.kind === 'swing' && T - act.at < 130) shove(H, act.dx * 3.4 * dt, act.dz * 3.4 * dt);
    if (act) { path = []; H.fx = act.dx; H.fz = act.dz } if (mouse.down && phase === 'play') swing();
    if (me.hp > 0) me.mp = Math.min(HERO.mp, me.mp + HERO.mpRegen * dt);
    for (const m of mobs) mobStep(m, dt); pals.forEach((p, i) => palStep(p, i, dt)); apart([H, ...pals.filter(p => p.hp > 0), ...mobs.filter(m => m.hp > 0)]);
    mobs = mobs.filter(m => m.hp > 0 || T - m.dead < 2600); if (phase === 'play') { if (!mobs.some(m => m.hp > 0)) { if (!waveAt) waveAt = T + 2400 } if (waveAt && T > waveAt) { waveAt = 0; nextWave() } }
  }

  /* ---------- pictures ---------- */
  /* figure height of the still picture against the moving one: js/town-battle.js monNorm */
  const NORM = {}; const fill = (i, sx, sy, sw, sh) => { const w = 96, h = Math.max(1, Math.round(sh * w / sw)), c = $('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, sx, sy, sw, sh, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data; let a = -1, b = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 24) { if (a < 0) a = y; b = y; break } return a < 0 ? 0 : (b - a + 1) / h };
  function norm(kind) { if (NORM[kind]) return NORM[kind]; const s = im(still(kind)), f = root.MonsterArt.frame(kind, 'SW', {}, 1, 0, 'norm-' + kind); if (!s || !f) return 1; const a = fill(s, 0, 0, s.naturalWidth, s.naturalHeight), b = fill(f.image, f.sx, f.sy, f.sw, f.sh); return NORM[kind] = a > .1 && b > .1 ? cl(a / b, .5, 1.6) : 1 }
  function mobPic(g, m, x, y) {
    const pose = m.state === 'wind' ? 'windup' : m.state === 'strike' ? 'strike' : 'idle', af = root.MonsterArt.frame(m.kind, m.dir, { walking: m.walking && m.ice < T, hitUntil: m.ice > T ? 0 : m.hit, pose }, m.hp, m.ice > T ? m.iceT ??= T : (m.iceT = undefined, T), m.id); if (!af) return;
    const A = root.CharScaleAdjust, h = heroM() * .8 * (A?.factor('battle', 'm:' + m.kind) || 1) * norm(m.kind) * (af.renderHeight || 1) * (m.D.boss ? 1.15 : 1), w = h * af.sw / af.sh, pv = af.pivot; m.tall = h * (af.barHeight || .85) * mapPx();
    g.save(); if (m.dead) g.globalAlpha = cl(1 - (T - m.dead - 1500) / 1000); g.translate(x + (m.hit > T ? Math.sin(T * .09) * 2 : 0), y); if (af.flip) g.scale(-1, 1); if (m.ice > T) g.filter = 'saturate(.45) brightness(1.15) sepia(.3) hue-rotate(165deg)';
    const d = () => g.drawImage(af.image, af.sx, af.sy, af.sw, af.sh, -w * pv[0], -h * pv[1], w, h); d(); if (m.flash > T) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .8; d() } g.restore();
  }
  const weapon = (g, char, key, dir, wk, size, l, t, body, flip) => {   /* the weapon in the fist of this picture; returns what is to be drawn after the body */
    const WA = root.WeaponAnchors, def = WA.defFor(wk, typeof TACTICS_SPRITES !== 'undefined' ? TACTICS_SPRITES : null), i = def && im(def.src); let a = WA.get(char, key, dir, wk); if (!a || !i) return () => { }; a = WA.gripped({ ...a, h: def.scale }, def);
    if (a.layer !== 'over') { WA.draw(g, i, def, a, size, l, t); return () => { } } return () => { WA.draw(g, i, def, a, size, l, t); WA.fistDraw(g, body, flip, a, size, l, t) };
  };
  function heroPic(g, x, y, size) {   /* true = drawn here, false = the town's own walking and standing pictures */
    const flash = me.flash > T; let src, flip = false, after = () => { }, st = null, k = 1; const d = face(H.fx, H.fz, me.dir); me.dir = d;
    if (me.hp <= 0) return false;
    if (act && (act.kind === 'swing' || act.blade)) {
      const e = T - act.at, P = { windMs: act.wind, strikeMs: 75, hold: 130 }, S = e < act.wind ? 'windup' : 'strike', p = root.HeroAttacks.pick(look, 'sword', S, S === 'windup' ? e : e - act.wind, P, d, null, act.n === 1 ? 'thrust' : 'slash'); if (!p || !im(p.src)) return false;
      src = p.src; flip = p.flip; k = root.CharScaleAdjust?.frameFactor?.(src) || 1; size *= k; const i = im(src), l = x - size / 2, t = y - size * .9375, more = weapon(g, 'hero-' + look, p.anchorKey, d, 'sword', size, l, t, i, flip); flipDraw(g, i, l, t, size, flip, flash); more(); return true;
    }
    if (act) st = root.HeroStances.action(look, null, 'cast', T - act.at < act.wind ? 1 : 2, d, 'arcane'); else if (!H.walking && mobs.length) st = root.HeroStances.pick(look, 'sword', d);
    if (!st) return false; size *= root.CharScaleAdjust?.frameFactor?.(st.src) || 1; const l = x - size / 2, t = y - size * .9375, HS = root.HeroStances, def = st.anchor && root.WeaponAnchors.defFor('sword', TACTICS_SPRITES), w = def && im(def.src);
    if (w) HS.drawUnder(g, st, w, def, size, l, t); flipDraw(g, st.body, l, t, size, st.flip, flash); if (w) HS.drawOver(g, st, w, def, size, l, t);
    if (st.held) { g.save(); g.translate(x, t); if (st.flip) g.scale(-1, 1); const [a, b] = st.heldOffset || [0, 0]; g.drawImage(st.held, (a - .5) * size, b * size, size, size); g.restore() } return true;
  }
  function flipDraw(g, i, l, t, s, flip, flash) { const d = () => { if (!flip) return g.drawImage(i, l, t, s, s); g.save(); g.translate(l + s, 0); g.scale(-1, 1); g.drawImage(i, 0, t, s, s); g.restore() }; d(); if (flash) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .7; d(); g.restore() } }
  function palPic(g, p, x, y, t) {
    const e = p.at ? T - p.at : 1e9, pose = p.hp <= 0 ? 'down' : p.hit > T ? 'hit' : e < 190 ? 'windup' : e < 480 ? 'strike' : null;
    if (!pose) return root.VillagerDraw(g, { sprite: p.id }, x, y, t, { walking: p.walking, face: p.dir, phase: 0, gait: p.walking ? p.gait : null, poseAdj: true, scale: root.VillageAssetEdit.charScale('npc:' + p.id) });
    const src = `assets/tactics/${p.id}_${p.dir.toLowerCase()}_${pose}.webp`, i = im(src); if (!i) return; const A = root.CharScaleAdjust, size = heroM() / 1.6 * root.CharSize.DRAW.ally * (A?.factor('battle', p.id) || 1) * (A?.frameFactor?.(src) || 1) * (A?.poseFactor(p.id, pose, null, p.dir) || 1), l = x - size / 2, tp = y - size * .94;
    const more = pose === 'down' ? () => { } : weapon(g, p.id, pose, p.dir, p.D.weapon, size, l, tp, i, false); flipDraw(g, i, l, tp, size, false, p.flash > T); more();
  }
  function people(t) {   /* what the town page draws this frame: the same list its villagers come in */
    step(t); const out = [], add = (u, key, draw, look, o) => { const U = SH.toU(u.x), W = SH.toV(u.z), p = root.project(U, W); out.push({ x: p.x, y: p.y, wu: U, wv: W, npc: { u: U, v: W }, key, look, moving: true, draw: g => draw(g, p.x, p.y), ...o }) };
    for (const m of mobs) { m.dir = face(m.fx, m.fz, m.dir); if (m.born < T) add(m, m.id, (g, x, y) => mobPic(g, m, x, y), m.dir + m.state + (m.hp > 0) + (m.flash > T) + (m.ice > T) + m.walking) }
    for (const p of pals) { p.dir = face(p.fx, p.fz, p.dir); add(p, 'pal:' + p.id, (g, x, y) => palPic(g, p, x, y, t), p.dir + p.walking + (p.at ? 'a' : '') + (p.hp > 0), { follower: true }) } return out;
  }
  /* a spell's picture is laid over the scene in a window; the window's outermost dots do not match the scene when it is drawn at another size, and show as a thin frame: leave them out */
  const trim = g => { const d = g.drawImage; g.drawImage = (i, ...a) => { if (a.length < 8 || !(i instanceof HTMLCanvasElement) || i.isConnected) return d.call(g, i, ...a); const [x, y, w, h, X, Y, W, H] = a, e = 2, u = e * w / W, v = e * h / H; return W > 40 && H > 40 ? d.call(g, i, x + u, y + v, w - 2 * u, h - 2 * v, X + e, Y + e, W - 2 * e, H - 2 * e) : d.call(g, i, ...a) }; g.trimmed = true };
  function overlay(g, t) {   /* right after the 3D picture, in the same task: the picture can still be read from its canvas */
    const cv = g.canvas, k = cv.width / innerWidth, w = V().R.domElement; const live = fx.filter(e => (T - e.at) * e.rate < e.duration); fx = live;
    shakeK *= .86; const s = shakeK > .3 ? `translate(${Math.round(rnd(-1, 1) * shakeK)}px,${Math.round(rnd(-1, 1) * shakeK * .7)}px)` : ''; if (w.style.transform !== s) w.style.transform = cv.style.transform = s;
    if (!g.trimmed) trim(g); g.setTransform(k, 0, 0, k, 0, 0);
    if (live.length) {
      g.drawImage(w, 0, 0, innerWidth, innerHeight);   /* the spells bend and light the scene behind them (js/vfx-gl.js): they need it on their own canvas */
      for (const e of live) { const ms = (T - e.at) * e.rate, p = px(e.dst.x, e.dst.z), a = e.src ? px(e.src.x, e.src.z) : p, U = unitPx(e.dst.x, e.dst.z); if (p.x < -600 || p.x > innerWidth + 600 || p.x !== p.x) continue; e.to = p; e.from = e.src ? a : null; e.h = U * 1.3;
        root.VfxGL.mood = root.BlastGL?.mood(e) || null; g.save(); try { root.BattleVFX.draw(e, cl(ms / e.duration), p, a, g, { w: U, h: U / 2 }) } catch (x) { if (!overlay.told) { overlay.told = 1; console.warn('[arpg fx]', e.kind, x) } } g.restore(); if (!e.tier) try { root.BlastGL?.draw(g, e, ms, p, a, U) } catch (x) { } root.VfxGL.mood = null }
    }
    if (texts.length) try { const U = unitPx(H.x, H.z); texts = root.BattleText.draw(g, texts, { t: T, px: U / 84, box: { l: 0, t: 60, r: innerWidth, b: innerHeight }, at: u => { const q = px(u.x, u.z, (u.tall || 1.75) + .25); return q } }) } catch (x) { if (!overlay.txt) { overlay.txt = 1; console.warn('[arpg text]', x) } texts = [] }
    hud(t);
  }

  /* ---------- HUD ---------- */
  const UI = {}; const bar = (p, c) => { const b = $('div', p, 'aBar ' + c), i = $('i', b); return { el: b, i, t: null, set(v, m, txt) { i.style.transform = `scaleX(${cl(v / m)})`; if (txt) { this.t ||= $('b', b); const s = Math.ceil(v) + ' / ' + m; if (this.t.textContent !== s) this.t.textContent = s } } } };
  const portrait = id => `assets/portraits/${id}-neutral.webp`;
  function build() {
    const L = $('link', document.head); L.rel = 'stylesheet'; L.href = 'css/arpg.css?v=1'; document.body.classList.add('arpg'); const R = $('div', document.body); R.id = 'arpg'; UI.root = R; const at = (id, c) => { const e = $('div', R, c); e.id = id; return e };
    UI.hurt = at('aHurt'); UI.tags = $('div', R); const h = at('aHero'); UI.face = $('img', h); UI.face.alt = ''; const hb = $('div', h); UI.hp = bar(hb, 'hp'); UI.mp = bar(hb, 'mp');
    UI.top = at('aTop', 'pane'); UI.h2 = $('h2', UI.top); UI.p = $('p', UI.top); UI.boss = at('aBoss'); $('span', UI.boss).textContent = MOBS.captain.name; UI.bossBar = bar(UI.boss, 'foe'); UI.boss.hidden = true;
    const s = at('aSkills'); UI.skills = [...SKILLS, { key: 'Space', name: 'กลิ้งหลบ', art: 'evade', roll: true }].map(S => { const b = $('div', s, 'aSkill'), u = $('u', b), n = $('s', b); $('kbd', b).textContent = S.key; $('em', b).textContent = S.name; return { S, b, u, n } });
    const help = at('aHelp', 'pane'); for (const [k, v] of [['WASD', 'เดิน'], ['คลิกซ้าย (ค้างได้)', 'ฟันไปทางเมาส์'], ['คลิกขวา', 'เดินไปจุดนั้น'], ['ลากขวา / ล้อเมาส์', 'หมุน / ซูมกล้อง'], ['1–4 R', 'สกิล'], ['Tab', 'สลับพี่ชาย / น้องสาว'], ['N', 'กลางวัน / กลางคืน'], ['H', 'ซ่อนช่องนี้']]) { const d = $('div', help); $('b', d).textContent = k; d.append(' ' + v) } UI.help = help;
    const y = at('aParty'); for (const p of pals) { const d = $('div', y), i = $('img', d), q = $('span', d); i.src = portrait(p.id); i.alt = ''; q.textContent = p.D.name + ' (AI)'; p.bar = bar(q, 'hp') }
    UI.big = at('aBig'); UI.fps = at('aFps');
  }
  function hud(t) {
    let n = 0; for (const u of [...mobs, ...pals]) { if (u.hp <= 0 || u.D.boss || u.born > T) continue; const q = px(u.x, u.z, (u.tall || 1.7) + .12); let b = bars[n++]; if (!b) { const e = $('div', UI.tags, 'aTag'); bars.push(b = { e, n: $('span', e), b: bar(e, '') }) } b.e.hidden = false; const nm = u.side ? '' : u.D.name; if (b.n.textContent !== nm) b.n.textContent = nm; b.b.el.className = 'aBar ' + (u.side ? 'foe' : 'hp'); b.b.set(u.hp, u.max); b.e.style.transform = `translate(${q.x.toFixed(1)}px,${(q.y - (nm ? 22 : 6)).toFixed(1)}px)` }
    for (; n < bars.length; n++) bars[n].e.hidden = true; UI.hurt.style.opacity = Math.max(0, .55 - (T - me.hurt) / 700, me.hp < 35 ? .28 : 0);
    for (const o of UI.skills) { const i = SKILLS.indexOf(o.S), c = (o.S.roll ? cds.roll : cds[i]) || 0, l = Math.max(0, c - T), all = o.S.roll ? HERO.roll.cd : o.S.cd; o.u.style.transform = `scaleY(${l / all})`; const s = l > 300 ? (l / 1000).toFixed(l > 3000 ? 0 : 1) : ''; if (o.n.textContent !== s) o.n.textContent = s; o.b.classList.toggle('no', !o.S.roll && me.mp < o.S.mp) }
    if (t - fpsAt > 1000) { UI.fps.textContent = Math.round(frames / (t - fpsAt) * 1000) + ' fps'; frames = 0; fpsAt = t; if (mobs.length) dispatchEvent(new Event('focus')) }   /* the town rests at half speed when no key is touched: not in a fight */
    if (t - hudAt < 100) return; hudAt = t;
    UI.hp.set(me.hp, HERO.hp, true); UI.mp.set(me.mp, HERO.mp, true); for (const p of pals) p.bar.set(p.hp, p.max); const B = mobs.find(m => m.D.boss && m.hp > 0); UI.boss.hidden = !B; if (B) UI.bossBar.set(B.hp, B.max);
    UI.h2.textContent = 'ศึกป้องกันเฟิร์นเวล'; const left = mobs.filter(m => m.hp > 0).length; UI.p.textContent = phase === 'won' ? 'ชนะแล้ว' : wave < 0 ? 'เตรียมตัว' : `ระลอก ${wave + 1} จาก ${WAVES.length} · เหลือ ${left} ตัว`;
  }
  function lead(id) { look = id; try { localStorage.setItem('projectA.heroVariant', id) } catch (e) { } const m = root.HeroVariant.motionFor(id); if (m) V().setMotion(m); UI.face.src = portrait('hero-' + id); for (const o of UI.skills) o.b.style.backgroundImage = `url(assets/cards/tactic-${id === 'female' && o.S.artF || o.S.art}.webp)` }

  /* ---------- hands ---------- */
  function controls() {
    const world = V().R.domElement, TC = root.TouchControls, vec = TC.vec; keysVec = () => vec(); TC.vec = () => act || rolling || me.hp <= 0 ? { x: 0, y: 0 } : vec(); root.Interactables.nearest = () => null;
    root.TownOrbit.set({ canvas: world, ok: () => right, move: (dx, dy) => { const v = V().view(), k = Math.PI / cl(innerWidth * .5, 300, 700); V().turnTo(v.yaw - dx * k, v.tilt + dy * k * .6) } });
    const only = e => { e.stopImmediatePropagation(); e.preventDefault() };
    addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY }, true);
    addEventListener('pointerdown', e => { if (e.target !== world) return; world.focus(); mouse.x = e.clientX; mouse.y = e.clientY; right = e.button === 2; if (e.button === 0) { only(e); mouse.down = true } }, true);
    addEventListener('pointerup', e => { if (e.button === 0) { mouse.down = false; if (e.target === world) only(e) } }, true); addEventListener('blur', () => { mouse.down = false });
    addEventListener('keydown', e => { const k = e.key.length === 1 ? e.key.toUpperCase() : e.key, c = e.code; if (/^F\d+$/.test(k) || e.ctrlKey || e.metaKey) return;
      const i = c.startsWith('Digit') ? +c[5] - 1 : c === 'KeyR' ? 4 : -1;   /* by the place of the key: a Thai keyboard works too */
      if (/^(Key[WASD]|Arrow)/.test(c)) return; only(e); if (e.repeat) return;
      if (i >= 0 && SKILLS[i]) cast(i); else if (c === 'Space') { if (phase === 'play') roll() } else if (c === 'Tab') lead(look === 'male' ? 'female' : 'male'); else if (c === 'KeyN') { night = night > .6 ? 0 : 1; V().look({ night }) } else if (c === 'KeyH') UI.help.hidden = !UI.help.hidden; else if (c === 'Enter' && phase !== 'play') reset(); }, true);
  }

  async function start() {
    const D = V(); H = D.H; me = vuv({ get x() { return H.x }, get z() { return H.z }, set x(v) { H.x = v }, set z(v) { H.z = v }, id: 'hero', hp: HERO.hp, max: HERO.hp, mp: HERO.mp, hurt: -1e9, hit: 0, flash: 0, safe: 0 });
    pals = Object.entries(PALS).map(([id, D]) => vuv({ id, D, x: 0, z: 0, fx: 0, fz: 1, hp: D.hp, max: D.hp, next: 0, at: 0, hit: 0, flash: 0, dir: 'SW' }));
    root.TownNPC.own(false); root.TownNPC.cancel?.(); D.PLACES.length = 0;   /* the villagers are indoors and the doors are shut */
    root.HeroFollower.objects = () => []; if (root.MipFollower) root.MipFollower.objects = () => [];
    const Q = root.TownQuest; for (const k of ['targets', 'objects']) Q[k] = () => []; Q.sorted = people; Q.draw = overlay; root.TownNPC.drawTop = () => { };
    const hero = root.TownArt.hero; root.TownArt.hero = (g, p, d, t, walking, size, ...a) => { const tilt = rolling ? Math.sin(cl((T - rolling.at) / HERO.roll.ms) * Math.PI) : 0; g.save(); if (tilt) { g.translate(p.x, p.y - tilt * 9); g.rotate((rolling.dx * RX + rolling.dz * RZ < 0 ? -1 : 1) * tilt * .42); g.translate(-p.x, -p.y) } if (me.hp <= 0) { const k = cl((T - me.hurt) / 260), s = H.fx * RX + H.fz * RZ < 0 ? 1 : -1; g.translate(p.x + s * k * size * .2, p.y - k * size * .06); g.rotate(-s * k * 1.4); g.translate(-p.x, -p.y) }   /* fallen */ try { if (!heroPic(g, p.x, p.y, size)) hero(g, p, d, t, walking || !!rolling, size, ...a) } finally { g.restore() } };
    root.HeroStances.preload(); root.HeroStances.preloadActions?.(); root.HeroAttacks.backFiles().forEach(im); root.HeroAttacks.midFiles().forEach(im); for (const s of Object.values(root.HeroAttacks.SETS.male).concat(Object.values(root.HeroAttacks.SETS.female))) if (s.srcs.length > 1) s.srcs.forEach(im); root.BattleText?.preload?.();
    for (const id in PALS) for (const d of ['se', 'sw', 'ne', 'nw']) for (const p of ['windup', 'strike', 'hit', 'down']) im(`assets/tactics/${id}_${d}_${p}.webp`);
    build(); controls(); lead('male'); V().look({ night }); D.R.domElement.dispatchEvent(new WheelEvent('wheel', { deltaY: -223, bubbles: true }));   /* a step nearer than the town's own view */
    lastT = performance.now(); await Promise.all(Object.keys(MOBS).map(k => { im(still(k)); return root.MonsterArt.prepare(k) })); reset();
  }
  /* tests and the console: the state, and a hand on it */
  root.Arpg = { start, cast, swing, roll, reset, mob, play, lead, aimAt: (x, z) => { const q = px(x, z); mouse.x = q.x; mouse.y = q.y }, look: () => ({ T, wave, phase, hp: me.hp, mp: me.mp, x: H.x, z: H.z, mobs: mobs.map(m => ({ kind: m.kind, hp: m.hp, x: m.x, z: m.z, state: m.state, ice: m.ice > T })), pals: pals.map(p => [p.id, p.hp]), fx: fx.map(e => e.kind) }), mute: v => { muted = v }, me: () => me, foes: () => mobs, tune: { HERO, SKILLS, MOBS, WAVES, PALS } };
})(window);
