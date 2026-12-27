/* v98.1682 · CROSSROADS YOU WALK — five choices of js/crossroads.js that are no longer picked from a list: the talk ends, a small place opens, and what you do there IS the choice.
     convoy          follow the carts before dawn: they roll on with every step you take. Too close = seen, too far = they are gone. When the guard is about to turn, be off the road.
     lightPass       lead Mierris to the side gate past two sentries who walk their round (unseen = nobody has to fight)
     refugeeShelter  before dark: a shelter on the right spot, a wagon, three doors to knock on, or a place by the fire
     armor           forge three sample pieces: strike while the metal is orange (cold = a hidden crack), or stall, or hand the order back
     gusOrders       carry three bundles of scythes to the forge before the fire dies, write the letter for him, or look at the ore
   play(id, { g, S, ctx, why, marks }) → { v: index of the choice, seen, clean, note } | null (walked away: nothing is decided, it can be met again).
   The results, prices, flags and leanings stay where they were (js/crossroads.js) — this file only finds out WHICH choice it was. The caller (js/world-map.js crossroadsAt) hands `seen` / `clean` to Crossroads.begin.
   ctx = { area, scene, ask, say, passTime, toast }. Pure, no DOM (tools/test-story-walks.cjs). Texts are PROPOSALS until the creator approves them. */
(function (root) {
  'use strict';
  const MS = () => root.MainStory, fl = (g, k) => MS()?.flag(g, k), set = (g, k, v) => MS()?.set(g, k, v);
  const tell = text => ({ who: null, text }), say = (who, text) => ({ who, text });
  const NB = [[[1, 0], [-1, 0], [0, -1], [-1, -1], [0, 1], [-1, 1]], [[1, 0], [-1, 0], [1, -1], [0, -1], [1, 1], [0, 1]]];
  /* hex distance on the area's odd-row grid */
  const cube = (c, r) => { const x = c - (r - (r & 1)) / 2; return [x, r, -x - r] };
  const dist = (a, b) => { const p = cube(a.c, a.r), q = cube(b.c, b.r); return Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2])) };
  /* a spot that means choice i: it tells what stands there, says why when it is closed, else asks once */
  const way = (p, i, o) => ({ c: o.c, r: o.r, icon: o.icon, name: o.name, async run() {
    const no = p.why(i); if (no) { await p.ctx.scene(o.name, [tell(o.text), tell('ตอนนี้ยังทำไม่ได้ · ' + no)]); return 'back' }
    return await p.ctx.ask(o.name, { who: o.who || null, text: o.text, options: [{ label: o.label, desc: o.desc || '', value: 'yes', marks: p.marks?.(i) || [] }, { label: 'ยังก่อน', value: null, quiet: true }] }) === 'yes' ? 'finish:' + i : 'back' } });
  const num = r => /^\d$/.test(String(r)) ? +r : null;

  /* ---------- ขบวนนักโทษ ---------- */
  const ROAD = ['#############', '#############', '##.##########', '#...#..#..#.#', '.............', '#..#.##.##.##', '##.##########', '#############', '#############'];
  const TURN = 4, FAR = 7;
  async function convoy(p) {
    let cart = 3, n = 0;
    const onStep = (pos, live) => {
      if (pos.r !== 4 && pos.c <= 2) return null;   /* still among the people at the gate */
      n++; cart++; if (cart <= 12) live.put('cart', cart, 4, { icon: '🛒', name: 'ขบวนเกวียน' }); else live.drop('cart');
      const d = dist(pos, { c: Math.min(cart, 12), r: 4 });
      if (cart <= 12 && d <= 1) return 'finish:seen'; if (cart <= 12 && d > FAR) return 'finish:lost';
      if (n % TURN === 0 && pos.r === 4 && cart <= 12) return 'finish:seen';
      if (n % TURN === TURN - 1 && cart <= 12) { p.ctx.say?.('👁 ผู้คุมท้ายขบวนกำลังจะหันมา · ก้าวถัดไปต้องไม่อยู่บนถนน', 4200); return 'stop' }
      if (n % TURN === 0) p.ctx.say?.('🌑 เขามองมาทางนี้อยู่นาน แล้วหันกลับไป'); return null;
    };
    const r = await p.ctx.area({ title: 'ถนนหลังด่าน ก่อนรุ่งสาง', sub: 'เกวียนเดินทุกก้าวที่คุณเดิน · อย่าใกล้เกิน อย่าห่างเกิน', biome: 'hills', seed: 7131, dang: .7, foes: ['bandit'], map: ROAD, lit: true, onStep,
      spots: [{ id: 'cart', kind: 'mark', c: 3, r: 4, icon: '🛒', name: 'ขบวนเกวียน' }, way(p, 0, { c: 2, r: 2, icon: '🙏', name: 'เฮลกา', who: 'helga', text: '"ถ้าเจ้าจะยืนดูพวกเขาผ่านไปกับข้า ข้าก็ไม่ว่าอะไร"', label: 'ยืนอยู่กับเธอ ปล่อยขบวนผ่านไป' }), way(p, 2, { c: 2, r: 6, icon: '🛡', name: 'ทหารเวร', text: 'ทหารเวรยืนหันหลังให้ถนน เหมือนคนที่เลือกแล้วว่าจะไม่เห็นอะไร', label: 'บอกเขาว่ามีคนไม่เต็มใจอยู่ในเกวียน' }),
        { c: 12, r: 4, icon: '⛰', name: 'เนินสูง', run: async () => 'finish:1' }] });
    if (r === 'seen') return { v: 1, seen: true }; if (r === 'lost') { await p.ctx.scene('ขบวนนักโทษ', [tell('เสียงล้อเบาลงจนแยกไม่ออกจากเสียงลม คุณยืนอยู่กลางถนนที่ไม่มีใครแล้ว')]); return { v: 0 } }
    return num(r) == null ? null : { v: num(r), seen: false };
  }

  /* ---------- ผู้เฝ้าแสงขอทางผ่าน ---------- */
  const CAMP = ['#############', '##...###...##', '#.....#.....#', '#..#.....#..#', '....#...#....', '#..#.....#..#', '#.....#.....#', '##...###...##', '#############'];
  const ROUND = [[[4, 2], [5, 2], [5, 3], [6, 3], [5, 3], [5, 2]], [[8, 6], [7, 6], [7, 5], [6, 5], [7, 5], [7, 6]]];
  async function lightPass(p) {
    let n = 0; const at = i => { const L = ROUND[i], q = L[n % L.length]; return { c: q[0], r: q[1] } };
    const onStep = (pos, live) => { const near = i => dist(pos, at(i)) <= 1; if (near(0) || near(1)) return 'finish:seen'; n++; for (const i of [0, 1]) live.put('guard' + i, at(i).c, at(i).r, { icon: '👁', name: 'ยาม' });
      if (near(0) || near(1)) return 'finish:seen'; if ([0, 1].some(i => dist(pos, at(i)) === 2)) p.ctx.say?.('เมียร์ริสจับแขนคุณไว้เบาๆ ยามอยู่ใกล้มาก'); return null };
    const r = await p.ctx.area({ title: 'ค่ายธอร์นวอตช์ ยามค่ำ', sub: 'ยามเดินทุกก้าวที่คุณเดิน · พาเมียร์ริสไปถึงประตูข้างโดยไม่เข้าใกล้ยาม', biome: 'forest', seed: 7132, dang: .6, foes: ['shadowWolf'], map: CAMP, lit: true, onStep,
      spots: [...[0, 1].map(i => ({ id: 'guard' + i, kind: 'mark', ...at(i), icon: '👁', name: 'ยาม' })), way(p, 1, { c: 2, r: 2, icon: '👤', name: 'เรนัลด์', text: 'เรนัลด์ยืนพิงเสารั้ว ถือกุญแจประตูข้างไว้แต่ยังไม่ได้ก้าวไปไหน "ถ้าเจ้าไม่แน่ใจ บอกข้าตอนนี้ก็ยังทัน"', label: 'บอกเขาว่าอย่าให้ผ่าน' }),
        way(p, 2, { c: 2, r: 6, icon: '🏚', name: 'ทางไปสำนักชายป่า', who: 'mierris', text: 'เมียร์ริสหยุดมองทางแคบที่หายเข้าไปในต้นไม้ "ทางนี้มีคนเดินมานานมาก แล้วก็ไม่มีใครเดินอีก"', label: 'พาเธอไปดูที่นั่นก่อน' }), { c: 12, r: 4, icon: '🚪', name: 'ประตูข้าง', run: async () => 'finish:0' }] });
    if (r === 'seen') { await p.ctx.scene('ผู้เฝ้าแสงขอทางผ่าน', [tell('"ใครน่ะ" ยามยกตะเกียงขึ้น แสงกับเสียงทำให้บางอย่างนอกรั้วขยับตาม')]); return { v: 0 } }
    return num(r) == null ? null : { v: num(r), clean: r === '0', note: r === '0' ? 'ไม่มียามคนไหนเงยหน้า จนประตูข้างปิดลงแล้วก็ยังไม่มี' : '' };
  }

  /* ---------- ที่พักผู้อพยพ ---------- */
  const YARD = ['#############', '#...#...#...#', '#...........#', '#..........##', '.............', '#..........##', '#...........#', '#...#...#...#', '#############'];
  const SITES = [
    { id: 'floor', c: 6, r: 3, name: 'กลางลานนวด', text: 'พื้นเรียบและแห้ง โล่งรอบด้าน ลมจากช่องเขาพัดผ่านตรงนี้พอดี', bad: 'เพิงเสร็จเร็ว แต่พอมืดลมก็ยกหลังคาขึ้นทั้งแผ่น ต้องลุกมาผูกใหม่กันกลางดึก' },
    { id: 'barn', c: 10, r: 6, name: 'หลังยุ้งข้าว', right: true, text: 'กำแพงยุ้งบังลมจากช่องเขาไว้ทั้งแถบ พื้นมีฟางเก่าปูอยู่ แคบไปนิดเดียว' },
    { id: 'well', c: 6, r: 6, name: 'ข้างบ่อน้ำ', text: 'มีพุ่มไม้บังลม ใกล้น้ำ แต่เหยียบแล้วรองเท้าจมลงไปครึ่งนิ้ว', bad: 'กลางดึกน้ำซึมขึ้นมาใต้ผ้าห่ม ทุกคนช่วยกันยกพื้นขึ้นใหม่ด้วยไม้ที่เหลือ' }
  ];
  const DOORS = [{ c: 3, r: 1, name: 'บ้านหลังแรก', text: 'หญิงชราเปิดประตูแค่คืบเดียว มองเด็กที่ยืนข้างหลังคุณ แล้วเปิดกว้างจนสุด "สองคน… ไม่ สาม เบียดกันได้"' }, { c: 7, r: 1, name: 'บ้านหลังที่สอง', text: 'ชายเจ้าของบ้านเกาหัวอยู่นาน "ข้านอนกรนนะ บอกพวกเขาด้วย" แล้วเดินไปยกเก้าอี้หลบทางให้' }, { c: 11, r: 1, name: 'บ้านหลังสุดท้าย', text: 'ไม่มีใครตอบเสียงเคาะ แต่พอคุณหันหลังกลับ ไฟในบ้านก็ติด แล้วกลิ่นซุปก็ลอยออกมา' }];
  async function refugeeShelter(p) {
    let doors = 0, site = null;
    const spots = SITES.map(s => ({ c: s.c, r: s.r, icon: '🪵', name: s.name, async run() {
      const no = p.why(0); if (no) { await p.ctx.scene(s.name, [tell(s.text), tell('ตอนนี้ยังสร้างไม่ได้ · ' + no)]); return 'back' }
      if (await p.ctx.ask(s.name, { text: s.text, options: [{ label: 'สร้างเพิงตรงนี้', desc: 'ใช้ไม้ 3 ท่อน', value: 'yes', marks: p.marks?.(0) || [] }, { label: 'ยังก่อน', value: null, quiet: true }] }) !== 'yes') return 'back'; site = s; return 'finish:0' } }));
    for (const d of DOORS) spots.push({ c: d.c, r: d.r, icon: '🚪', name: d.name, async run() { await p.ctx.scene(d.name, [tell(d.text)]); if (++doors >= DOORS.length) return 'finish:2'; p.ctx.toast('มีบ้านรับแล้ว ' + doors + ' หลัง · ยังมีคนไม่มีที่นอน'); return 'gone' } });
    spots.push(way(p, 1, { c: 11, r: 4, icon: '🐎', name: 'เกวียนพ่อค้า', text: 'คนขับกำลังผูกม้า "ข้าผ่านวิลโลว์ชอร์พอดี ถ้าจะฝากคนไปเรือนพยาบาลก็ต้องออกก่อนมืด"', label: 'ฝากพวกเขาไปเรือนพยาบาล', desc: 'ค่าเกวียน 15 เหรียญ' }), way(p, 3, { c: 3, r: 5, icon: '🔥', name: 'กองไฟกลางลาน', text: 'พวกเขานั่งล้อมไฟกองเล็กเกินไป มีที่ว่างพอให้คุณนั่ง ยังไม่มีใครถามพวกเขาสักคนว่าอยากไปที่ไหน', label: 'นั่งลง แล้วถาม', desc: 'ใช้เวลาทั้งคืน' }),
      { c: 3, r: 3, icon: '💨', name: 'ควันจากปล่องไฟ', async run() { p.ctx.say?.('💨 ควันทุกสายเอนไปทางเดียวกัน ลมลงมาจากช่องเขา คืนนี้คงแรงกว่านี้อีก', 4200); return 'stay' } });
    const r = await p.ctx.area({ title: 'ลานหมู่บ้าน ก่อนค่ำ', sub: 'คนสิบกว่าคนยังไม่มีที่นอน', biome: 'grass', seed: 7133, dang: 0, foes: ['wolf'], map: YARD, lit: true, spots });
    if (num(r) == null) return null; let note = '';
    if (r === '0' && site) { if (site.right) { set(p.g, 'shelterWarm', true); note = 'หลังยุ้งไม่มีลมสักนิด เด็กๆ หลับก่อนที่เพิงจะเสร็จด้วยซ้ำ' } else { p.ctx.passTime(3); note = site.bad } }
    return { v: num(r), note };
  }

  /* ---------- เตาของกัสไม่ว่าง ---------- */
  const FORGE = ['#############', '###..###..###', '##.........##', '#...........#', '......#......', '#...........#', '##.........##', '###..###..###', '#############'];
  const FIRE = 14;   /* 36 or fewer steps in all: no coal = the fire dies at least once, coal at the right time = never */
  async function gusOrders(p) {
    let fire = FIRE, hand = false, done = 0;
    const onStep = () => { if (--fire === 4) p.ctx.say?.('🔥 ไฟในเตาเริ่มแดงคล้ำ · เติมถ่านก่อนมันดับ'); if (fire > 0) return null; fire = FIRE; p.ctx.passTime(2); p.ctx.say?.('เตาดับ กัสจุดใหม่โดยไม่บ่นสักคำ ซึ่งแย่กว่าบ่น · เสียไป 2 ชั่วโมง', 4200); return 'stop' };
    const pile = (c, r, name) => ({ c, r, icon: '🌾', name, async run() { if (hand) { p.ctx.say?.('มือคุณเต็มแล้ว เอามัดนี้ไปที่เตาก่อน'); return 'stay' } hand = true; p.ctx.say?.('คุณแบกเคียวหนึ่งมัดขึ้นบ่า · เอาไปที่เตา'); return 'gone' } });
    const r = await p.ctx.area({ title: 'โรงตีเหล็กของกัส', sub: 'เคียวสามมัดของชาวบ้านยังไม่ได้ซ่อม · ทุกก้าวไฟในเตามอดลง', biome: 'hills', seed: 7134, dang: 0, foes: ['wolf'], map: FORGE, lit: true, onStep, status: () => ' · ไฟ ' + fire + '/' + FIRE + ' · ซ่อมแล้ว ' + done + '/3 มัด' + (hand ? ' · แบกอยู่ 1 มัด' : ''),
      spots: [pile(3, 1, 'เคียวหลังกองเกราะ'), pile(11, 3, 'เคียวข้างประตู'), pile(8, 7, 'เคียวใต้ผ้าใบ'),
        { c: 6, r: 3, icon: '🔥', name: 'เตา', async run() { if (!hand) { p.ctx.say?.('กัสยื่นมือมารอโดยไม่ละสายตาจากเหล็ก · ยังไม่มีเคียวในมือคุณ'); return 'stay' } hand = false; done++; if (done >= 3) return 'finish:0'; p.ctx.say?.('⚒ เสียงค้อนสามที เคียวกลับมาคมเหมือนใหม่ · อีก ' + (3 - done) + ' มัด'); return 'stay' } },
        { c: 9, r: 1, icon: '⚫', name: 'กองถ่าน', async run() { fire = FIRE; p.ctx.say?.('⚫ คุณโยนถ่านเข้าเตา ไฟกลับมาสว่างจนเห็นหน้ากัสชัด เขาหลับตาอยู่'); return 'stay' } },
        way(p, 1, { c: 1, r: 3, icon: '✉', name: 'โต๊ะเขียนหนังสือ', who: 'gus', text: 'กระดาษของฝ่ายเสบียงวางรอคำตอบอยู่ กัสไม่ได้แตะมันมาสามวัน "ข้าเขียนไม่เก่ง"', label: 'ช่วยเขาเขียนว่ารับได้แค่ครึ่งเดียว' }), way(p, 2, { c: 4, r: 7, icon: '💎', name: 'เศษแร่สีหม่น', who: 'gus', text: 'เศษแร่ในถังไม้เย็นทั้งที่อยู่ใกล้เตา กัสเห็นคุณมอง "อยากดูไหม ข้าเองก็อยากให้มีคนช่วยดู"', label: 'ขอดูว่าเขาผสมมันอย่างไร', desc: 'กัสจะเสียเวลางาน' })] });
    return num(r) == null ? null : { v: num(r) };
  }

  /* ---------- เกราะ Xyriel ---------- */
  const ANVIL = ['#############', '##...###...##', '#...........#', '#...........#', '.....#.#.....', '#...........#', '#...........#', '##...###...##', '#############'];
  const HOT = 9, GOOD = [3, 5];   /* straight from the hearth it is too hot: walk it round the yard until the glow is right */
  async function armor(p) {
    let heat = 0, done = 0, flaw = 0; const glow = () => heat > GOOD[1] ? 'ขาว' : heat >= GOOD[0] ? 'ส้ม' : 'คล้ำ';
    const onStep = () => { if (!heat) return null; heat--; if (heat === GOOD[1]) p.ctx.say?.('🟠 เหล็กเปลี่ยนจากขาวเป็นส้มแล้ว · ตีตอนนี้ได้'); else if (heat === GOOD[0] - 1) p.ctx.say?.('⚫ เหล็กเริ่มคล้ำ · ถ้าตีตอนนี้มันจะร้าวข้างใน'); return null };
    const strike = async () => {
      if (!heat) { p.ctx.say?.('ทั่งเย็นเฉียบ · ยังไม่มีเหล็กร้อนในคีม'); return 'stay' }
      if (heat > GOOD[1]) { p.ctx.say?.('⚪ ร้อนเกินไป แร่สีหม่นไหลหนีค้อน · รอให้เป็นสีส้มก่อน'); return 'stay' }
      const bad = heat < GOOD[0]; heat = 0; done++; if (bad) flaw++;
      if (done >= 3) return 'finish:0'; p.ctx.say?.(bad ? '⚒ เสียงค้อนแห้ง มีรอยร้าวเส้นผมอยู่ข้างใน มองจากข้างนอกไม่เห็น · เหลืออีก ' + (3 - done) + ' ชิ้น' : '⚒ เสียงค้อนใส แผ่นเกราะเบาจนน่าตกใจ และเย็นลงเร็วเกินไป · เหลืออีก ' + (3 - done) + ' ชิ้น'); return 'stay' };
    const r = await p.ctx.area({ title: 'ลานตีเหล็กหลวง เลคเอนโฮลด์', sub: 'ตีเกราะตัวอย่างสามชิ้น · ทุกก้าวเหล็กในคีมเย็นลง ตีตอนมันเป็นสีส้ม', biome: 'hills', seed: 7135, dang: 0, foes: ['wolf'], map: ANVIL, lit: true, onStep, status: () => ' · เสร็จ ' + done + '/3 ชิ้น' + (heat ? ' · เหล็กสี' + glow() + ' (' + heat + ')' : ''),
      spots: [{ c: 9, r: 1, icon: '🔥', name: 'เตาหลวง', async run() { const no = p.why(0); if (no) { await p.ctx.scene('เตาหลวง', [tell('นายเตามองกระเป๋าของคุณก่อนมองหน้า "แร่ราชสำนักออกให้ แต่เหล็กกับถ่านต้องเอามาเอง"'), tell('ตอนนี้ยังทำไม่ได้ · ' + no)]); return 'back' } heat = HOT; p.ctx.say?.('🔥 คุณคีบเหล็กผสมแร่ออกจากเตา มันขาวจนแสบตา'); return 'stay' } },
        { c: 8, r: 3, icon: '⚒', name: 'ทั่ง', run: strike }, way(p, 1, { c: 3, r: 1, icon: '👤', name: 'หญิงชุดสีอ่อน', text: 'เธอยืนอยู่ในเงาของกำแพง มองเหล็กในเตาเหมือนมองคนป่วย "ถ้ามันไปถึงช้าสักหน่อย จะมีคนได้นอนหลับเพิ่มอีกหลายคืน" แล้วเธอก็ไม่พูดอะไรอีก', label: 'บอกทหารว่าวัตถุดิบไม่พอ' }),
        way(p, 2, { c: 3, r: 7, icon: '📋', name: 'โต๊ะรับงาน', text: 'ใบสั่งสองร้อยชุดวางรออยู่ ช่องลงชื่อช่างยังว่าง ทหารฝ่ายเสบียงหมุนปากกาเล่นอยู่ข้างๆ', label: 'คืนใบสั่ง ไม่รับงานนี้' })] });
    if (num(r) == null) return null; let note = '';
    if (r === '0' && flaw >= 2) { set(p.g, 'armorFlaw', true); note = 'นายตรวจเคาะเกราะตัวอย่างทีละชิ้น แล้วขมวดคิ้ว สูตรที่ส่งไปถูกแก้ให้ใส่แร่น้อยลงครึ่งหนึ่ง ไม่มีใครรู้ว่าคุณตั้งใจหรือเปล่า' }
    return { v: num(r), note };
  }

  const PLAYS = { armor, convoy, lightPass, refugeeShelter, gusOrders };
  const has = id => !!PLAYS[id];
  async function play(id, p) { return PLAYS[id] ? PLAYS[id](p) : null }
  /* what the people you sheltered give you before you go down (js/world-map.js finaleScene, once) */
  function gift(g) { const s = fl(g, 'shelter'); if (!s || s === 'none' || fl(g, 'shelterGift')) return null; set(g, 'shelterGift', true); const warm = !!fl(g, 'shelterWarm');
    return { food: 2, potions: warm ? 2 : 1, pages: [tell('ที่หัวบันไดมีห่อผ้าวางอยู่ ข้างในเป็นขนมปังแบน' + (warm ? 'กับยาสองขวด' : 'กับยาหนึ่งขวด') + ' และตุ๊กตาไม้แกะตัวหนึ่ง คนที่ฝากมาบอกอัศวินแค่ว่า "ให้คนที่หาที่นอนให้เรา"')] } }
  const api = { PLAYS, has, play, gift, dist, NB, ROAD, CAMP, YARD, FORGE, ANVIL, HOT, GOOD, ROUND, SITES, DOORS, TURN, FAR, FIRE };
  root.StoryWalks = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
