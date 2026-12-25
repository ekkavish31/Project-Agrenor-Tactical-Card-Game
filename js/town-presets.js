/* v98.1655 · ready-made events of the town simulator (town-life.html; user, 25 Dec 2026: "ขอปุ่ม preset event ตายตัว เช่น งานเทศกาล, รวมพลทหารก่อนไปรบ, การเดินทัพ, event อื่นๆ").
   One button = the town, the time, who is there, what stands there and what they do. Nothing is random: the same town gives the same picture every time. Preview only: nothing here is part of the story or of a quest.
   LIST[id] = { name, about, town, time, room?, build(K) → { cast, props, eye, wide } }
     cast   [{ pic, name, drill(t) }]   pic = a picture set (js/village-life.js · folk<n> of js/town-folk.js) · drill: see drillStep in js/town-npcs.js · without drill he strolls about
     props  [{ model, x, z, rot, s }]   models of the town's own clay kind only (PIECES of js/town3d/clay-sculpt.js) → V3D.stage
     eye    [x, z], or t → [x, z] when the camera goes with the people · wide = metres that must be seen across
   To add one: a new entry; places are written as [right, forward] in metres from the middle of an open ground, which site() looks for in the town that is open.
   API: TownPresets.{ LIST, build(id, w) }  (w = the window of village-3d.html) */
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, folk = i => 'folk' + (i * 7 % 27), SOLDIER = 'guard', mix = (a, b, k) => a + (b - a) * k;

  function kit(w) {
    const V = w.V3D, { W, NAV, PLACES } = V, lim = V.L.half - 2.5, S = w.V3DShim, bad = (x, z, r) => Math.abs(x) > lim || Math.abs(z) > lim || W.hit(x, z, r) || !!W.raised?.(x, z, .3);
    const door = w.door(w.locations.find(o => o.id === 'square')), heart = [S.toX(door.u), S.toZ(door.v)], still = p => () => p;
    const free = (x, z) => { if (!bad(x, z, .32)) return [x, z]; const c = NAV.nearestFree(x, z, 5); return c ? NAV.centre(...c) : [x, z] };
    /* an open ground for these spots: [[right, forward, room], …] → { at(r, f), way(r, f) } · it faces the camera (toward +x or +z), so faces are seen */
    const veils = new Map(), veil = (cx, cz) => { const k = cx + ',' + cz; if (veils.has(k)) return veils.get(k); let n = 0; for (const a of [-6, -4, -2, 0, 2, 4, 6]) for (let d = 3; d <= 17; d += 2) if (W.hit(cx + (a + d) * .707, cz + (d - a) * .707, 1.1)) { n += d < 13 ? 1 : .5; break } veils.set(k, n); return n };   /* houses and trees between the camera and the scene */
    function site(spots, far = 32) {
      let best = null;
      for (const [fx, fz] of [[0, 1], [1, 0]]) for (let i = -far; i <= far; i++) for (let j = -far; j <= far; j++) {
        const cx = heart[0] + i, cz = heart[1] + j; let cost = Math.hypot(i, j) * .05 + veil(cx, cz) * 1.6; if (best && cost >= best.cost) continue;
        for (const [r, f, q] of spots) { if (bad(cx - fz * r + fx * f, cz + fx * r + fz * f, q || .35)) { cost += q > 1 ? 4 : 1.5; if (best && cost >= best.cost) break } } if (!best || cost < best.cost) best = { cost, cx, cz, fx, fz };
      }
      const { cx, cz, fx, fz } = best; return { side: fx ? 1 : -1, middle: [cx, cz], at: (r, f) => [cx - fz * r + fx * f, cz + fx * r + fz * f], way: (r, f) => [-fz * r + fx * f, fx * r + fz * f] };
    }
    /* a scene written in [right, forward] → world: people [pic, name, r, f, [look r, look f], say] and things [model, r, f, [front r, front f], room, s]; a thing that has no room there is left out */
    const lay = (people, things, more = []) => {
      const T = site([...things.map(([, r, f, , q]) => [r, f, q || .6]), ...people.map(p => [p[2], p[3], .32]), ...more]), taken = [];
      const props = things.flatMap(([model, r, f, front, q = .6, s = 1]) => { const [x, z] = T.at(r, f); if (bad(x, z, q)) return []; const [dx, dz] = T.way(...(front || [0, 1])); return [{ model, x, z, rot: Math.atan2(dx, dz), s }] });
      const cast = people.map(([pic, name, r, f, look, say]) => { let [x, z] = free(...T.at(r, f)); for (let k = 0; k < 24 && (taken.some(p => Math.hypot(p[0] - x, p[1] - z) < .5) || props.some(p => Math.hypot(p.x - x, p.z - z) < .7)); k++) { const a = k * 2.4, d = .5 + k * .1;[x, z] = free(x + Math.cos(a) * d, z + Math.sin(a) * d) } taken.push([x, z]); const [dx, dz] = T.way(...look), p = { x, z, dx, dz }; return { pic, name, drill: say ? t => ({ ...p, say: words(say, t) }) : still(p) } });
      return { T, cast, props };
    };
    /* [[from second, words], …] */
    const words = (say, t) => { let out = null; for (const [at, text] of say) if (t >= at && t < at + 4) out = text; return out };

    /* the way from the town's gate over its square to the place farthest from there: along(s) = the spot s metres from its start */
    function road() {
      const gate = PLACES.find(p => p.gate) || PLACES[0], len = P => P.reduce((n, p, i) => i ? n + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0, 0);
      const a = [gate.stand, ...NAV.findPath(...gate.stand, ...heart)]; let b = [heart], far = 0; for (const p of PLACES) { if (p === gate) continue; const q = [heart, ...NAV.findPath(...heart, ...p.stand)], n = len(q); if (n > far && n < 60) { far = n; b = q } }
      const raw = [...a, ...b.slice(1)], pts = []; for (let i = 1; i < raw.length; i++) { const [x0, z0] = raw[i - 1], [x1, z1] = raw[i], n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / .5)); for (let k = 0; k < n; k++) pts.push([mix(x0, x1, k / n), mix(z0, z1, k / n)]) } pts.push(raw.at(-1));
      const soft = pts.map((p, i) => { let x = 0, z = 0, n = 0; for (let k = Math.max(0, i - 4); k <= Math.min(pts.length - 1, i + 4); k++) { x += pts[k][0]; z += pts[k][1]; n++ } x /= n; z /= n; return bad(x, z, .3) ? p : [x, z] });   /* round the corners */
      const at = [0]; for (let i = 1; i < soft.length; i++) at.push(at[i - 1] + Math.hypot(soft[i][0] - soft[i - 1][0], soft[i][1] - soft[i - 1][1]));
      const L = at.at(-1), spot = s => { s = Math.max(0, Math.min(L, s)); let i = 1; while (i < at.length - 1 && at[i] < s) i++; const k = (s - at[i - 1]) / Math.max(.001, at[i] - at[i - 1]); return [mix(soft[i - 1][0], soft[i][0], k), mix(soft[i - 1][1], soft[i][1], k)] };
      const dir = s => { const a = spot(s - .8), b = spot(s + .8), n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / n, (b[1] - a[1]) / n] };
      const tight = []; for (let s = 0; s <= L + 1; s += .5) { const [x, z] = spot(s), [dx, dz] = dir(s); tight.push(bad(x - dz * .8, z + dx * .8, .25) || bad(x + dz * .8, z - dx * .8, .25) ? .25 : 1) }   /* where a wall is near, the files close up */
      const wide = s => { let n = 0, k = 0; const i = Math.round(Math.max(0, Math.min(L, s)) / .5); for (let j = i - 3; j <= i + 3; j++) if (tight[j]) { n += tight[j]; k++ } return n / (k || 1) };
      const heartAt = at.reduce((b, s, i) => Math.hypot(soft[i][0] - heart[0], soft[i][1] - heart[1]) < Math.hypot(soft[b][0] - heart[0], soft[b][1] - heart[1]) ? i : b, 0);
      /* where a column of this length starts: the stretch of its first half minute with the fewest houses before the camera, near the square when all are alike */
      const open = (long, speed) => { let best = null; for (let s = long + .5; s < Math.max(long + 1, L - 12); s += 1.5) { let cost = Math.abs(s - at[heartAt] + 16) * .04; for (let k = 0; k <= 30; k += 3) cost += veil(...spot(Math.min(L, s + speed * k) - long / 2).map(Math.round)) * (k < 13 ? 1 : .5) + (s + speed * k > L ? 1 : 0); if (!best || cost < best.cost) best = { cost, s } } return best.s };
      return { L, spot, dir, wide, open, heart: at[heartAt] };
    }
    /* people who walk the road one behind another. rows = [[person, person], …] front first · → { cast, eye } */
    function column(R, rows, { gap = 1.25, speed = 1.35, from = null, hold = 1.5, abreast = 1.05, loose = 0 } = {}) {
      const long = (rows.length - 1) * gap, s0 = Math.max(long + .5, from ?? R.open(long, speed)), head = t => Math.min(R.L - .5, s0 + speed * Math.max(0, t - hold));
      const cast = rows.flatMap((row, i) => row.map(([pic, name, say], k) => { const bent = loose ? Math.sin(i * 5.1 + k * 2.3) * loose : 0; return { pic, name, phase: loose ? i * 1.7 + k : 0, drill: t => {
        const s = head(t) - i * gap + bent, [x, z] = R.spot(s), [dx, dz] = R.dir(s), side = ((k - (row.length - 1) / 2) * abreast + bent * .3) * R.wide(s); return { x: x - dz * side, z: z + dx * side, dx, dz, walk: t > hold && head(t) < R.L - .5, say: say && words(say, t) } } } }));
      return { cast, s0, eye: t => R.spot(head(t) - long / 2) };
    }
    /* people along both sides of the road, looking at it */
    function crowd(R, n, from, pic = folk, name = 'ชาวเมือง', say = {}) {
      const out = [], put = []; for (let s = from; s < R.L - 1 && out.length < n; s += .85) for (const side of [1, -1]) { if (out.length >= n) break; const [x, z] = R.spot(s), [dx, dz] = R.dir(s), i = out.length;
        for (const d of [1.9 + (i % 3) * .35, 2.6, 3.3]) { const px = x - dz * d * side, pz = z + dx * d * side; if (bad(px, pz, .3) || put.some(q => Math.hypot(q[0] - px, q[1] - pz) < .75)) continue; let near = 9; for (let q = s - 6; q < s + 6; q += .5) { const c = R.spot(q); near = Math.min(near, Math.hypot(c[0] - px, c[1] - pz)) } if (near < 1.5) continue;
          put.push([px, pz]); const p = { x: px, z: pz, dx: x - px, dz: z - pz }; out.push({ pic: pic(i), name, drill: say[i] ? t => ({ ...p, say: words(say[i], t) }) : still(p) }); break } }
      return out;
    }
    /* a ring of dancers round [x, z] */
    const ring = (c, r, n, first, speed = .9) => Array.from({ length: n }, (_, i) => ({ pic: folk(first + i), name: 'คนเต้นรำ', drill: t => { const a = i / n * TAU + t * speed / r, x = c[0] + Math.cos(a) * r, z = c[1] + Math.sin(a) * r; return { x, z, dx: -Math.sin(a), dz: Math.cos(a), walk: true } } }));
    return { site, lay, road, column, crowd, ring, words, free, bad, heart };
  }
  const soldiers = (rows, files, name = 'ทหาร') => Array.from({ length: rows }, () => Array.from({ length: files }, () => [SOLDIER, name]));
  const around = (n, r, from = 0, to = TAU) => Array.from({ length: n }, (_, i) => { const a = from + (to - from) * (i + .5) / n; return [Math.cos(a) * r, Math.sin(a) * r] });

  const LIST = {
    festival: { name: 'งานเทศกาล', about: 'รำรอบเสาริบบิ้น แผงขายของสองข้าง ธงราว และคนยืนดู', town: 'fernvale', time: 1095, build(K) {
      const ringOf = around(8, 2.6), watch = around(14, 4.7);
      const O = K.lay([...watch.map(([r, f], i) => [folk(i + 8), 'ชาวเมือง', r, f, [-r, -f], i === 3 ? [[2, 'รำสวยจัง!']] : i === 9 ? [[7, 'มาเร็ว เริ่มแล้ว!']] : null]), [folk(22), 'คนขายของ', -7.6, 1.2, [1, 0], [[4, 'ขนมร้อน ๆ จ้า!']]], [folk(23), 'คนขายของ', 7.6, 1.2, [-1, 0], [[10, 'ผลไม้สด ๆ จ้า!']]]],
        [['decor-festival-ribbon-pole', 0, 0, null, .5], ['decor-festival-pennant-line', -3.6, -6, [0, 1], 1], ['decor-festival-pennant-line', 3.6, -6, [0, 1], 1], ['street-market-stall-red', -7, 1.2, [1, 0], 1.4], ['street-market-stall-blue', 7, 1.2, [-1, 0], 1.4], ['market-stall-goods', -7, -3, [1, 0], 1.3], ['market-stall-produce', 7, -3, [-1, 0], 1.3], ['shop-flower-barrel', -5.4, 3.6], ['shop-flower-barrel', 5.4, 3.6], ['market-barrel', 5.4, -4.9], ['market-barrel', -5.4, -4.9]], ringOf.map(([r, f]) => [r, f, .32]));
      return { cast: [...K.ring(O.T.middle, 2.6, 8, 0), ...O.cast], props: O.props, eye: O.T.middle, wide: 19 } } },
    muster: { name: 'รวมพลทหารก่อนไปรบ', about: 'ทหารสี่แถวหน้าธง นายกองให้โอวาท เต็นท์และเสบียงด้านหลัง ชาวเมืองมายืนส่ง', town: 'northgate', time: 405, build(K) {
      const rows = [0, 1, 2, 3].flatMap(i => [-2, -1, 0, 1, 2].map(k => [SOLDIER, 'ทหาร', k * 1.15, -i * 1.25, [0, 1], i === 0 && k === 0 ? [[6, 'พร้อม!']] : i === 1 && k === 1 ? [[14, 'เพื่อบ้านเมือง!']] : null]));
      const things = [['decor-banner-pole', -4, -2, [0, 1], .4], ['decor-banner-pole', 4, -2, [0, 1], .4], ['war-army-tent', -4.2, -7, [0, 1], 1.7], ['war-army-tent', 0, -7.4, [0, 1], 1.7], ['war-army-tent', 4.2, -7, [0, 1], 1.7], ['war-supply-crates', -5.4, -4.2, [1, 0], .9], ['war-spear-stack', 5.2, -4.2, null, .6], ['war-weapon-rack', 6, -1.4, [-1, 0], 1]];
      const make = side => K.lay([...rows, ['darren', 'นายกอง', -4 * side, 2.6, [side, 0], [[1.5, 'ทหารทุกคน ฟังทางนี้!'], [10, 'รุ่งเช้านี้เราจะออกเดินทัพ!'], [18, 'ตรวจอาวุธให้พร้อม!']]], ...[0, 1, 2, 3, 4, 5].map(i => [folk(i + 3), 'ชาวเมือง', (5.6 + i % 2 * .8) * side, .6 + i * .75, [-side, -.4]])], things);
      let O = make(1); if (O.T.side < 0) O = make(-1); return { cast: O.cast, props: O.props, eye: O.T.at(0, -1.2), wide: 17 } } },   /* the officer has front pictures only: he stands where he is seen from the front */
    march: { name: 'การเดินทัพ', about: 'กองทหารยี่สิบนาย แถวเรียงสอง เดินจากประตูเมืองผ่านลานกลาง ชาวเมืองหลีกทางให้', town: 'thornwatch', time: 510, build(K) {
      const R = K.road(), rows = soldiers(10, 2); rows[0][0][2] = [[1, 'หน้า เดิน!'], [16, 'รักษาแถว!']]; const C = K.column(R, rows); return { cast: [...C.cast, ...K.crowd(R, 10, C.s0 + 2)], props: [], eye: C.eye, wide: 17 } } },
    victory: { name: 'ต้อนรับทัพกลับเมือง', about: 'ทหารเดินกลับเข้าเมือง ชาวเมืองออกมารับแน่นสองข้างทาง', town: 'lakenhold', time: 1000, build(K) {
      const R = K.road(), C = K.column(R, soldiers(7, 2), { speed: 1.1 }); return { cast: [...C.cast, ...K.crowd(R, 24, C.s0 - 4, i => folk(i), 'ชาวเมือง', { 2: [[2, 'กลับมาแล้ว!']], 5: [[6, 'ขอบคุณนะ!']], 9: [[11, 'ไชโย!']], 14: [[16, 'เก่งมาก!']] })], props: [], eye: C.eye, wide: 16 } } },
    market: { name: 'วันตลาดนัด', about: 'แผงหกแผงหันหน้าเข้าหากัน คนขาย คนซื้อ และคนเดินผ่าน', town: 'brookmere', time: 555, build(K) {
      const stalls = ['street-market-stall-red', 'market-stall-goods', 'street-market-stall-blue', 'market-stall-produce', 'market-stall-cloth', 'trade-veg-stand'], P = [], T = [], call = ['เชิญเลือกได้เลยจ้า!', 'ผักเพิ่งเก็บเช้านี้!', 'ผ้าทอมือ ลดให้!'];
      stalls.forEach((m, i) => { const side = i % 2 ? 1 : -1, f = (Math.floor(i / 2) - 1) * 4; T.push([m, side * 3.6, f, [-side, 0], 1.4]); P.push([folk(i), 'คนขายของ', side * 4.9, f, [-side, 0], i % 2 ? null : [[2 + i * 4, call[i / 2]]]], [folk(i + 6), 'ลูกค้า', side * 1.9, f - .4, [side, 0]], [folk(i + 12), 'ลูกค้า', side * 1.8, f + .6, [side, .3]]) });
      T.push(['market-barrel', 5.2, 2, null, .5], ['market-grain-sacks', -5.2, -2, null, .7], ['street-cart', 0, 7.2, [1, 0], 1.3]); const O = K.lay(P, T); return { cast: [...O.cast, ...Array.from({ length: 9 }, (_, i) => ({ pic: folk(i + 18), name: 'ชาวเมือง' }))], props: O.props, eye: O.T.middle, wide: 16 } } },
    bonfire: { name: 'คืนรอบกองไฟ', about: 'กองไฟกลางคืน วงเต้นรำ ขอนไม้นั่ง และคนล้อมวง', town: 'lakenhold', time: 1240, build(K) {
      const O = K.lay(around(12, 5.6).map(([r, f], i) => [folk(i + 9), 'ชาวเมือง', r, f, [-r, -f], i === 2 ? [[3, 'คืนนี้อุ่นดีจัง']] : i === 7 ? [[9, 'ร้องอีกเพลงสิ!']] : null]), [['scape-bonfire', 0, 0, null, 1.9], ...around(4, 6.9, .4, TAU + .4).map(([r, f]) => ['scape-log-seat', r, f, [-r, -f], .8]), ['market-barrel', 7.4, -2], ['market-barrel', 7.4, -1]], around(9, 3.7).map(([r, f]) => [r, f, .32]));
      return { cast: [...K.ring(O.T.middle, 3.7, 9, 0, 1.1), ...O.cast], props: O.props, eye: O.T.middle, wide: 16 } } },
    wedding: { name: 'งานแต่งงาน', about: 'บ่าวสาวเดินผ่านแขกสองข้าง ไปหาผู้ทำพิธีใต้ธงราว', town: 'lakenhold', time: 630, build(K) {
      /* two rows on the far side, one loose row on the camera's side: the pair is seen over their shoulders */
      const make = near => { const guests = [-1, 1].flatMap(s => (s === near ? [0, 1, 2] : [0, 1, 2, 3, 4]).flatMap(i => (s === near ? [0] : [0, 1]).map(k => [folk(i * 4 + k * 2 + (s > 0 ? 1 : 0)), 'แขก', s * (2.1 + k * .95), s === near ? -3 + i * 2.4 : -3.4 + i * 1.25, [-s, -.35], i === 2 && !k ? [[s > 0 ? 6 : 12, s > 0 ? 'ยินดีด้วยนะ!' : 'น่ารักจังเลย']] : null])));
        return K.lay([...guests, ['oren', 'ผู้ทำพิธี', 0, -6, [0, 1], [[15, 'ขอให้ทั้งสองมีความสุข']]]], [['decor-festival-pennant-line', 0, -7.2, [0, 1], 1.2], ['shop-flower-barrel', -1.5, 3.6, null, .5], ['shop-flower-barrel', 1.5, 3.6, null, .5], ['shop-flower-barrel', -2.6, -5.8, null, .5], ['shop-flower-barrel', 2.6, -5.8, null, .5]], [-4, -2, 0, 2, 4, 6].map(f => [0, f, 1.05])) };
      let O = make(1); if (O.T.side < 0) O = make(-1);
      const walk = (pic, name, r) => ({ pic, name, phase: 0, drill: t => { const k = Math.min(1, Math.max(0, t - 1.5) * .8 / 11), [x, z] = O.T.at(r, mix(6.4, -4.6, k)), [dx, dz] = O.T.way(0, -1); return { x, z, dx, dz, walk: t > 1.5 && k < 1 } } }); return { cast: [walk('folk26', 'เจ้าสาว', .45), walk('folk5', 'เจ้าบ่าว', -.45), ...O.cast], props: O.props, eye: O.T.at(0, -1), wide: 15 } } },
    speech: { name: 'ประกาศกลางเมือง', about: 'ผู้ประกาศหน้าป้าย ทหารยามสี่นาย และชาวเมืองยืนฟังเต็มลาน', town: 'palasa', time: 720, build(K) {
      const hear = [0, 1, 2].flatMap(i => around(6 + i, 4.2 + i * 1.15, .45, Math.PI - .45).map(([r, f], k) => [folk(i * 8 + k), 'ชาวเมือง', r, f - 1, [-r, -f], i === 1 && k === 3 ? [[7, 'จริงหรือนี่?']] : i === 0 && k === 1 ? [[13, 'เห็นด้วย!']] : null]));
      const O = K.lay([['graven', 'ผู้ประกาศ', 0, -.8, [0, 1], [[1.5, 'ชาวเมืองทั้งหลาย!'], [9, 'ฟังประกาศจากสภาเมือง!'], [17, 'ตลาดจะเปิดเพิ่มอีกหนึ่งวัน!']]], ...[-3.4, -2.2, 2.2, 3.4].map(r => [SOLDIER, 'ทหารยาม', r, -1.4, [0, 1]]), ...hear], [['gov-proclamation-board', 0, -2.6, [0, 1], .9], ['decor-banner-pole', -4.6, -2.2, [0, 1], .4], ['decor-banner-pole', 4.6, -2.2, [0, 1], .4]]); return { cast: O.cast, props: O.props, eye: O.T.at(0, 1.6), wide: 15 } } },
    caravan: { name: 'กองคาราวานมาถึง', about: 'เกวียนสองเล่ม เต็นท์พ่อค้า ลูกหาบขนของไปกลับ และทหารคุ้มกัน', town: 'nolasa', time: 960, build(K) {
      const O = K.lay([['graven', 'หัวหน้าคาราวาน', 0, 2.6, [0, 1], [[2, 'ขนลงเบา ๆ หน่อย!'], [12, 'ของครบแล้ว!']]], [folk(4), 'คนจดบัญชี', 1.3, 2.8, [-1, 0]], [SOLDIER, 'ทหารคุ้มกัน', -6.6, 1.6, [0, 1]], [SOLDIER, 'ทหารคุ้มกัน', 6.6, 1.6, [0, 1]], ...[0, 1, 2, 3, 4, 5].map(i => [folk(i + 10), 'ชาวเมือง', -3.75 + i * 1.5, 5.6 + i % 2 * .6, [0, -1], i === 2 ? [[7, 'มีของอะไรมาบ้าง?']] : null])], [['trade-caravan-wagon', -3.4, -3, [0, 1], 1.8], ['trade-caravan-wagon', 3.4, -3, [0, 1], 1.8], ['trade-merchant-tent', 0, -6, [0, 1], 1.7], ['trade-goods-pallet', -3.6, 2.6, null, .9], ['trade-crates-barrel', 3.8, 2.6, null, .9], ['trade-sack-pile', 5.2, 1.4, null, .8]], [[-2, 0, .5], [2, 0, .5]]);
      const carry = (i, r) => ({ pic: folk(i + 17), name: 'ลูกหาบ', phase: i, drill: t => { const len = 3, k = (t * .95 + i * 1.6) % (len * 2 + 3), out = k < len, stand = k >= len && k < len + 1.5 || k >= len * 2 + 1.5, f = out ? k : k < len + 1.5 ? len : Math.max(0, len * 2 + 1.5 - k), [x, z] = O.T.at(r, -1.4 + f), [dx, dz] = O.T.way(0, out || stand && k < len + 1.5 ? 1 : -1); return { x, z, dx, dz, walk: !stand } } });
      return { cast: [...[-4.4, -2.6, 2.6, 4.4].map((r, i) => carry(i, r)), ...O.cast], props: O.props, eye: O.T.middle, wide: 16 } } },
    refugees: { name: 'ผู้อพยพเข้าเมือง', about: 'ขบวนคนเดินช้า ๆ ห่าง ๆ กัน เข้ามาทางประตู มีทหารยืนรับสองข้าง', town: 'northgate', time: 1050, build(K) {
      const R = K.road(), rows = Array.from({ length: 9 }, (_, i) => i % 3 === 1 ? [[folk(i * 2), 'ผู้อพยพ']] : [[folk(i * 2), 'ผู้อพยพ', i === 0 ? [[3, 'ถึงแล้ว ในที่สุด…']] : null], [folk(i * 2 + 1), 'ผู้อพยพ', i === 5 ? [[10, 'เดินอีกนิดนะลูก']] : null]]), C = K.column(R, rows, { gap: 1.6, speed: .75, loose: .3, abreast: 1.2 });
      return { cast: [...C.cast, ...K.crowd(R, 4, C.s0 + 1, () => SOLDIER, 'ทหารยาม', { 0: [[6, 'ทางนี้ มีที่พักให้']] }), ...K.crowd(R, 8, C.s0 + 5, i => folk(i + 16))], props: [], eye: C.eye, wide: 16 } } },
    patrol: { name: 'ลาดตระเวนกลางคืน', about: 'ทหารยามหกนายเดินตรวจเมืองตอนดึก', town: 'fernvale', time: 1320, build(K) {
      const rows = soldiers(3, 2, 'ทหารยาม'); rows[0][1][2] = [[4, 'เงียบดี ไปต่อ']]; const C = K.column(K.road(), rows, { speed: 1.1, gap: 1.4 }); return { cast: C.cast, props: [], eye: C.eye, wide: 12 } } },
    tavern: { name: 'คืนครึกครื้นในโรงแรม', about: 'แขกเต็มห้องโถงโรงแรม จับคู่คุยกัน', town: 'fernvale', time: 1200, room: 'inn' }
  };
  /* a room: pairs who talk, on the free floor nearest the middle */
  function indoors(w, n = 12) {
    const B = w.Place25D, h = B.getHero(), spots = []; for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const u = h.u + i * .8, v = h.v + j * .8; if (!B.blocked(u, v) && !B.blocked(u + .8, v)) spots.push([Math.hypot(i, j), u, v]) } spots.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
    const cast = [], put = []; for (const [d, u, v] of spots) { if (cast.length >= n) break; if (d < 1.5 || put.some(p => Math.hypot(p[0] - u, p[1] - v) < 3.2)) continue; put.push([u, v]); const i = cast.length; cast.push({ pic: folk(i), name: 'แขก', at: { u, v }, face: 'SE' }, { pic: folk(i + 1), name: 'แขก', at: { u: u + .8, v }, face: 'NW' }) } return { cast, props: [] };
  }
  root.TownPresets = { LIST, build: (id, w) => LIST[id].room ? indoors(w) : LIST[id].build(kit(w)) };
})(window);
