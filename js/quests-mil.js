/* v98.1806 · MIL'S QUEST — "เรื่องที่ไม่กล้าจด", five parts (outline and rewards approved 31 Dec 2026). js/side-quests.js calls this once with its helpers and joins the tables that come back (like js/quests-orla.js).
     1 "หน้าแรก"              sq_mil1 0 → 2 · sq_milFirst 'mil' | 'kept' (whose blow opened the page) · sq_milTale 'true' | 'tall' (we caught the rumour before the inn, or not)
     2 "เรื่องเล่าเกินจริง"      sq_mil2 0 → 2 · sq_milFold 'alive' | 'fell'
     3 "วีรบุรุษของอาจารย์"    sq_mil3 0 → 2 · sq_milHero 'true' | 'kept' (the names of the three who stayed are cut in the stone, or the tale is left as the teacher told it)
     4 "เงินปิดปาก"           sq_mil4 0 → 2 · sq_milPage 'posted' | 'sold' · card callMil
     5 "หน้าของมิล"           sq_mil5 0 → 2 · sq_milEnd 'own' | 'ours' (he felled the captain himself: the full form)
   Parts 3 to 5 ask for closeness +7. Every part gives its unlock whichever way it ends (js/progression.js allyLearned), except the full form. Every choice is made by walking. */
(function (root) {
  'use strict';
  const make = h => {
    const { fl, set, at, num, say, tell, sibling, travels, story, hexDist, soon } = h, K = 'mil', close7 = g => h.close7(g, K);
    const NEAR = 'ความสัมพันธ์กับมิลต้องถึง +7 · คุยกับเขาที่โรงเตี๊ยมหรือให้ของที่เขาชอบ', skip = async () => 'skip', done = (g, k) => num(fl(g, k)) === 2;
    const withM = f => (g, ctx) => travels(g, K) ? f(g, ctx) : (ctx.toast('ต้องพามิลมาด้วย เรื่องนี้เขาเป็นคนจด'), 'skip');
    const UNLOCK = { noted: ['สกิล', 'จดไว้แล้ว', 'มิลใช้ท่าพิเศษล่าสุดของเพื่อนซ้ำ แรง 90%'], tale: ['สถานะ', 'เรื่องเล่าเกินจริง', 'ศัตรูที่แรงที่สุดตีครั้งแรกเบาลง 50%'], watch: ['สกิล', 'คนเฝ้าประตู', 'มิลกับเพื่อนที่ยืนติดกัน 1 คน ได้ป้องกัน 12'], pen: ['อุปกรณ์ประจำตัว', 'ปากกาหัวเหล็ก', 'พลังโจมตี +1 HP +4'], notedFull: ['สกิลขั้นเต็ม', 'จดไว้แล้ว', 'ครั้งแรกของศึกแรงเท่าต้นฉบับ'] };

    /* ---------- 1 · the first page ----------
       MARKET: the tale of the fight goes from mouth to mouth, one person every HOP steps, and grows each time. Reach the one who is telling it before it gets to the inn. */
    const MARKET = ['#############', '#...........#', '#.##.....##.#', '#...........#', '.............', '#...........#', '#.##.....##.#', '#...........#', '#############'];
    const MOUTHS = [{ c: 4, r: 1, icon: '🧺', name: 'คนขายไข่', tale: 'โจรสิบคน! เขาไล่ไปด้วยมือเปล่า!' }, { c: 8, r: 7, icon: '🪣', name: 'คนตักน้ำ', tale: 'โจรสามสิบคน กับหมีหนึ่งตัว!' }, { c: 5, r: 7, icon: '🪡', name: 'ช่างเย็บผ้า', tale: 'หมีสามตัว! แล้วโจรขี่หมีมา!' }, { c: 9, r: 1, icon: '🎣', name: 'คนขายปลา', tale: 'เขาแค่มอง หมาป่าทั้งฝูงก็หมอบ!' }];
    const HOP = 6, INN1 = [11, 4], tellerAt = n => Math.floor(n / HOP);
    async function page(g, ctx) {
      const T = 'หน้าแรก';
      await ctx.scene(T, [tell('มิลเดินถอยหลังนำหน้าทีม เพื่อจะได้มองหน้าทุกคนพร้อมกัน สมุดในมือเขาใหม่จนสันยังไม่แตก'), say(K, 'อาจารย์บอกให้ข้าหาคนที่มีเรื่องควรค่าแก่การจด ข้าหามาสองปี จดไปแล้วศูนย์หน้า'), sibling('ศูนย์เลยหรือ', 'สองปีไม่ได้สักหน้าเลยหรือ'), say(K, 'คนอื่นน่าเบื่อหมดเลย! … ขอจดศึกของพวกเจ้าสักศึกได้ไหม ศึกเดียว ข้าจะเขียนตามจริงทุกตัวอักษร'), tell('พุ่มไม้ข้างทางขยับ เขาตาเป็นประกาย')]);
      if (await ctx.battle('bandit', .3, { n: 3, obj: '', scene: 'milRoad' }) !== 'win') { ctx.toast('มิลลากทุกคนถอยออกมา "หน้านี้ฉีกทิ้งก่อน! เริ่มใหม่!" กลับไปที่ทางป่าได้อีก'); return 'lost' }
      const mine = ctx.last()?.wonBy === 'mil';
      await ctx.scene(T, [mine ? say(K, 'ข้าลงมือก่อนใช่ไหม เจ้าเห็นใช่ไหม! … เดี๋ยวนะ แล้วใครเป็นคนจด') : say(K, 'ช้าลงหน่อยสิ! ข้าจดได้แค่ "แล้วเขาก็" แล้วโจรก็ล้มหมดแล้ว'), tell('เขาเขียนไปเดินไปจนถึงตลาดเฟิร์นเวล พอถึงบ่อน้ำ เขาอ่านให้คนขายไข่ฟังหนึ่งรอบ แล้วเรื่องนั้นก็ออกเดินไปเองโดยไม่รอใคร')]);
      const v = await market(g, ctx); if (v !== 'true' && v !== 'tall') return 'skip'; set(g, 'milFirst', mine ? 'mil' : 'kept'); set(g, 'milTale', v); ctx.passTime(2);
      await ctx.scene(T, v === 'true' ? [say(K, 'สามคน … ก็ได้ สามคน แต่ข้าขอเขียนว่าคนหนึ่งตัวใหญ่ ใหญ่จริงนะ!'), tell('คนฟังพยักหน้า แล้วกลับไปขายปลาต่อ มิลมองตามอย่างผิดหวัง แต่เขาไม่ได้ขีดเลขสามทิ้ง')] : [tell('ในโรงเตี๊ยมมีคนลุกให้คุณนั่ง สองโต๊ะ เด็กคนหนึ่งถามว่าหมีตัวที่สามหนีไปทางไหน'), say(K, 'ข้าไม่ได้พูดว่าหมีนะ! ข้าพูดว่า "หนี" … เขาฟังผิด แล้วมันก็ดีกว่าของข้าอีก')]);
      await ctx.scene(T, [tell('คืนนั้นเขานั่งคัดหน้าแรกใหม่ข้างกองไฟ ข้างตัวหนังสือมีรูปเท้าเล็ก ๆ บอกว่าใครก้าวไปทางไหนก่อนฟัน'), say(K, 'พอจดแล้วข้าทำตามได้ด้วยนะ ดูสิ เท้าซ้ายก่อน แล้วบิดแบบนี้ … ของพวกเจ้าทุกท่าเลย')]);
      set(g, 'mil1', 2); return 'done';
    }
    function market(g, ctx) {
      let n = 0, was = 0;
      const spot = (m, i) => ({ id: 'm' + i, c: m.c, r: m.r, icon: m.icon, name: m.name, async run() { const t = tellerAt(n); if (i === t) return 'finish:true'; ctx.say(i < t ? `<b>${m.name}</b>: เล่าไปแล้วสิ! ป่านนี้ถึง${MOUTHS[Math.min(t, MOUTHS.length - 1)].name}แล้วมั้ง` : `<b>${m.name}</b>: เรื่องอะไรหรือ ข้ายังไม่ได้ยินอะไรเลย`, 3500); return 'back' } });
      return ctx.area({ title: 'ตลาดเฟิร์นเวล', sub: `ตามเรื่องเล่าให้ทันก่อนถึงโรงเตี๊ยม ไปหาคนที่กำลังเล่าอยู่ (📣) · ทุก ${HOP} ก้าวมันจะไปถึงคนถัดไป เดาทางไปดักก็ได้`, biome: 'forest', seed: 7871, dang: 0, foes: [], map: MARKET, lit: true, pace: .01, start: { c: 0, r: 4 }, status: () => ` · ตอนนี้: "${MOUTHS[Math.min(tellerAt(n), MOUTHS.length - 1)].tale}" · อีก ${HOP - n % HOP} ก้าวไปถึงคนถัดไป`,
        spots: [...MOUTHS.map(spot), { id: 'inn', c: INN1[0], r: INN1[1], icon: '🍺', name: 'โรงเตี๊ยม · ปล่อยให้เขาเล่ากันไป', async run() { return 'finish:tall' } }],
        onStep(pos, live) { n++; const t = tellerAt(n); if (t >= MOUTHS.length) return 'finish:tall'; if (n === 1 || t !== was) { was = t; MOUTHS.forEach((m, i) => { live.drop('m' + i); live.add({ ...spot(m, i), icon: i === t ? '📣' : m.icon, name: m.name + (i === t ? ' · กำลังเล่าอยู่' : '') }) }); ctx.say(`<b>${MOUTHS[t].name}</b>: ${MOUTHS[t].tale}`, 3500) } return null } });
    }

    /* ---------- 2 · the tall tale ---------- */
    async function fold(g, ctx) {
      const T = 'เรื่องเล่าเกินจริง', tall = fl(g, 'milTale') === 'tall';
      await ctx.scene(T, [tell('หญิงเลี้ยงแกะเดินข้ามเนินมาครึ่งวันเพื่อมาหาคุณ เธอมองคุณตั้งแต่หัวจรดเท้า แล้วมองข้ามไหล่ เหมือนรอให้คนตัวใหญ่กว่านี้เดินตามมา'), say('sqMiShepherd', tall ? 'ท่านคือคนที่ปราบหมีสามตัวด้วยสายตาใช่ไหม หมาป่าฝูงใหญ่มาวนที่คอกข้า ข้าจ้างคนอื่นไม่ไหวแล้ว' : 'เขาว่าท่านล้มโจรได้สามคน แต่มีคนเล่าต่อว่าสามสิบ ข้าขอจ้างแบบสามสิบได้ไหม หมาป่ามาทั้งฝูงเลย'), sibling('ทั้งฝูงนี่กี่ตัว', 'ฝูงใหญ่แค่ไหน'), say('sqMiShepherd', 'ลูกชายข้านับได้ถึงสิบ แล้วเขาก็เลิกนับ'), say(K, 'ไม่มีปัญหา! เจ้าของเรื่องอยู่นี่แล้ว!'), say('hero', 'มิล')]);
      if (await ctx.battle('wolf', .4, { n: 4, obj: '', scene: 'milFold' }) !== 'win') { ctx.toast('ทุกคนต้อนแกะหนีขึ้นเนินไปก่อน หมาป่ายังวนอยู่รอบคอก กลับไปใหม่ได้'); return 'lost' }
      const ok = ctx.last()?.wonBy !== 'fell'; set(g, 'milFold', ok ? 'alive' : 'fell'); ctx.passTime(3);
      await ctx.scene(T, ok ? [tell('แกะยังอยู่ครบ หนุ่มเลี้ยงแกะนั่งพิงประตูคอกที่เปิดอ้าอยู่ทั้งบาน มือกำไม้เท้าแน่นจนต้องค่อย ๆ แกะออก'), say('sqMiBoy', 'คนถือสมุดบอกว่าจะยืนตรงนี้ … แล้วเขาก็วิ่งไป')] : [tell('คอกว่างไปครึ่งหนึ่ง หนุ่มเลี้ยงแกะถูกหามเข้าไปในบ้าน ขาพันผ้าไว้ เขาจะเดินได้ แต่ไม่ทันหน้าหนาวนี้'), say('sqMiShepherd', 'ประตูเปิดอยู่ ทำไมประตูถึงเปิดอยู่')]);
      await ctx.scene(T, [say('hero', 'ข้าให้เจ้าเฝ้าประตู'), say(K, 'ข้าแค่ไปดูนิดเดียว ตอนเจ้ากระโดดข้ามตัวที่สอง ถ้าไม่มีใครเห็น แล้วใครจะจดล่ะ'), tell('ไม่มีใครตอบ เขาเปิดสมุด ในหน้านั้นมีคำว่า "และประตูก็" เขานั่งมองช่องว่างข้างหลังมันอยู่นาน'), say(K, '… ข้าข้ามบรรทัดนี้ไปก่อนได้ไหม'), sibling('ได้ แต่บรรทัดมันก็ยังอยู่ตรงนั้นนะ', 'เจ้าข้ามได้ แต่มันจะรออยู่')]);
      await ctx.scene(T, [tell('ข่าวลงจากเนินเร็วกว่าคุณ คราวนี้หมาป่ามีสี่สิบตัว ริมทางมีคนแปลกหน้าสองคนเห็นคุณแล้วเปลี่ยนใจ เดินอ้อมไปอีกทาง'), say(K, 'เห็นไหม! อย่างน้อยมันก็มีประโยชน์นิดหนึ่ง')]);
      set(g, 'mil2', 2); ctx.rep('village', ok ? 1 : 0, 'งานคอกแกะเหนือเฟิร์นเวล'); return 'done';
    }

    /* ---------- 3 · the teacher's hero ----------
       BRIDGE: three leaves of the teacher's tale. Each has to be laid at the place that shows what really happened; then either cut the names in the stone or close the book. */
    const BRIDGE = ['#############', '#...........#', '#.##..#..##.#', '#.....#.....#', '.............', '#.....#.....#', '#.##..#..##.#', '#...........#', '#############'];
    const LEAVES = [{ id: 'alone', name: '"วีรบุรุษยืนเฝ้าสะพานเพียงลำพัง"' }, { id: 'stood', name: '"เขาไม่ถอยแม้แต่ก้าวเดียว"' }, { id: 'none', name: '"คืนนั้นไม่มีใครต้องตาย"' }];
    const SITES = [{ id: 'fire', c: 3, r: 1, icon: '🔥', name: 'หลุมกองไฟเก่า', need: 'alone', text: 'หินล้อมกองไฟวางไว้สำหรับหม้อใบใหญ่ มี<b>ถ้วยดินเผาสี่ใบ</b>คว่ำเรียงกันอยู่ใต้ดิน', ok: 'สี่คน ไม่ใช่คนเดียว มิลนับถ้วยซ้ำอีกรอบ เหมือนหวังว่ามันจะน้อยลง' },
      { id: 'track', c: 9, r: 7, icon: '👣', name: 'ทางเดินเก่าลงลำธาร', need: 'stood', text: 'รอยเท้าในโคลนที่แห้งแข็งมาหลายสิบปี <b>คนเดียว วิ่ง</b> ก้าวยาวมาก หันหลังให้สะพาน มีฝักดาบตกอยู่ข้างทาง สลักตราของสำนักดาบ', ok: 'มิลหยิบฝักดาบขึ้นมา ตราเดียวกับที่อยู่บนเข็มขัดของเขา อาจารย์บอกว่าทำฝักหายในทะเล' },
      { id: 'mound', c: 3, r: 7, icon: '🪨', name: 'กองหินสามกอง', need: 'none', text: 'หินวางซ้อนกันอย่างตั้งใจ <b>สามกองเท่ากัน</b> บนกองกลางมีหมวกเหล็กที่ขึ้นสนิมจนบาง', ok: 'สามคนอยู่ตรงนี้ คนที่สี่กลับบ้าน แล้วเล่าเรื่องได้ดีมาก' }];
    const STONE = [11, 3], BOOK = [11, 5];
    async function hero3(g, ctx) {
      const T = 'วีรบุรุษของอาจารย์';
      await ctx.scene(T, [tell('มิลเล่าเรื่องนี้ได้โดยไม่ต้องเปิดสมุด วีรบุรุษหนึ่งคน สะพานหนึ่งแห่ง กับทหารร้อยคนที่ข้ามไม่ได้'), say(K, 'อาจารย์เล่าให้ข้าฟังทุกปีตั้งแต่ข้าหกขวบ ข้าขอมาดูที่จริงสักครั้ง แค่มาดูเฉย ๆ'), sibling('วีรบุรุษคนนั้นชื่ออะไรล่ะ', 'แล้วเขาชื่ออะไร'), say(K, 'อาจารย์บอกว่าวีรบุรุษตัวจริงไม่บอกชื่อ … ข้าว่ามันเท่มากเลย'), tell('เขาหยิบกระดาษสามแผ่นที่คัดมาจากคำของอาจารย์ ส่งให้คุณถือทีละแผ่น')]);
      const v = await bridge(g, ctx); if (v !== 'true' && v !== 'kept') return 'skip'; set(g, 'milHero', v); ctx.passTime(4);
      await ctx.scene(T, [say(K, 'คนที่วิ่งคืออาจารย์'), tell('เขาพูดเหมือนกำลังอ่านให้คนอื่นฟัง'), say(K, 'ข้านึกว่าเขาเล่าเพราะเขาภูมิใจ เขาเล่าทุกปี ปีละหน เล่าดังมาก … เหมือนกลัวว่าจะมีใครถาม'), v === 'true' ? tell('บนหมวกเหล็กทั้งสามใบมีชื่อเจ้าของตอกไว้ข้างใน มิลใช้ปลายดาบสลักลงบนแท่นหินทีละชื่อ จนดาบบิ่นไปหนึ่งเล่ม') : tell('เขาวางฝักดาบกลับลงไปในโคลนที่เดิม แล้วปิดสมุดอย่างเบามือที่สุดเท่าที่คุณเคยเห็นเขาทำอะไร'), v === 'true' ? say(K, 'พวกเขาแค่ยืนเฝ้าสะพาน ทั้งคืน ไม่มีใครเห็นเลยสักคน … นี่แหละเรื่องที่ควรจด') : say(K, 'ข้าจะถามเขาเอง ตอนกลับไป ข้าอยากให้เขาเป็นคนเล่า')]);
      await ctx.scene(T, [tell(fl(g, 'milFold') === 'fell' ? 'ขากลับเขาแวะที่คอกแกะ ซ่อมบานประตูจนมืด แล้วนั่งเฝ้ามันอยู่ทั้งคืนโดยไม่มีใครจ้าง' : 'ขากลับเขาแวะที่คอกแกะ ปิดประตูที่ปิดอยู่แล้วอีกครั้งหนึ่ง แล้วลองดึงดูว่าแน่นไหม'), say(K, 'ถ้าข้ามัวยืนเฝ้าประตู แล้วใครจะจดเรื่อง … ข้าเคยพูดแบบนั้นใช่ไหม'), say('hero', 'เคย'), say(K, 'ขีดทิ้งให้ข้าที')]);
      set(g, 'mil3', 2); return 'done';
    }
    function bridge(g, ctx) {
      const laid = new Set(), seen = new Set(); let i = 0; const left = () => LEAVES.filter(l => !laid.has(l.id)), hand = () => left()[i % Math.max(1, left().length)];
      return ctx.area({ title: 'สะพานเก่าของอาจารย์', sub: 'ดูแต่ละที่ก่อน แล้วกลับไปวางกระดาษในที่ที่บอกว่าความจริงเป็นอย่างไร · เปลี่ยนแผ่นในมือได้ที่มิล', biome: 'forest', seed: 7873, dang: 0, foes: [], map: BRIDGE, lit: true, pace: .01, start: { c: 0, r: 4 }, status: () => left().length ? ` · ในมือ: ${hand().name} · วางแล้ว ${laid.size}/3` : ' · วางครบแล้ว เลือกที่แท่นหินหรือที่สมุดของมิล',
        spots: [...SITES.map(x => ({ id: x.id, c: x.c, r: x.r, icon: x.icon, name: x.name, async run() { if (laid.has(x.need)) { ctx.say('กระดาษแผ่นนั้นอยู่ใต้หินแล้ว ลมพัดไม่ไป', 2500); return 'back' } if (!seen.has(x.id)) { seen.add(x.id); ctx.say(x.text, 7000); return 'back' }
            if (hand().id !== x.need) { ctx.say(`<b>มิล</b>: ${hand().name} … ที่นี่ไม่ได้พูดเรื่องนี้นะ ลองแผ่นอื่นไหม`, 4000); return 'back' } laid.add(x.need); i = 0; ctx.say(x.ok + (left().length ? '' : ' · <b>ครบสามแผ่นแล้ว</b>'), 7000); return 'back' } })),
          { id: 'mil', c: 5, r: 3, icon: '📖', name: 'มิล · เปลี่ยนแผ่นที่ถืออยู่', async run() { if (!left().length) { ctx.say('<b>มิล</b>: … หมดแล้ว ไม่มีแผ่นไหนเหลือเลย', 3000); return 'back' } i++; ctx.say('ตอนนี้ถือ: <b>' + hand().name + '</b>', 3000); return 'back' } },
          ...[['true', STONE, '🪦', 'แท่นหินว่างหัวสะพาน · สลักชื่อสามคนที่อยู่จนจบ'], ['kept', BOOK, '📕', 'สมุดของมิล · ปิดมัน แล้วให้อาจารย์เป็นคนเล่าเอง']].map(([v, p, icon, name]) => ({ id: v, c: p[0], r: p[1], icon, name, async run() { if (left().length) { ctx.say('<b>มิล</b>: ยังก่อน ข้ายังไม่เข้าใจว่าคืนนั้นเกิดอะไรขึ้น', 3500); return 'back' } return 'finish:' + v } }))] });
    }

    /* ---------- 4 · money to be quiet ----------
       SQUARE: night. Two of the buyer's men walk their rounds, one step for each of ours. Beside one of them = he stops us (back to the gate, HOLD steps gone). Pin the page on three walls before the crier goes round at dawn, or hand it to the buyer. */
    const SQUARE = ['#############', '#...........#', '#.##.....##.#', '#...........#', '.............', '#...........#', '#.##.....##.#', '#...........#', '#############'];
    const WALLS = [{ id: 'wall0', c: 2, r: 1, name: 'ประตูวิหาร' }, { id: 'wall1', c: 10, r: 1, name: 'กำแพงโรงโม่' }, { id: 'wall2', c: 10, r: 7, name: 'เสาหน้าสมาคม' }], BUYER = [2, 7], DAWN4 = 46, HOLD = 5;
    const ROUND = [[[5, 1], [6, 1], [7, 1], [7, 2], [8, 3], [7, 3], [6, 3], [5, 3], [5, 2], [4, 2]], [[8, 5], [8, 6], [8, 7], [7, 7], [6, 7], [5, 7], [5, 6], [5, 5], [6, 5], [7, 5]]], manAt = (i, n) => ROUND[i][n % ROUND[i].length];
    async function money(g, ctx) {
      const T = 'เงินปิดปาก', cv = story(g, 'cr_convoy');
      await ctx.scene(T, [tell('ชายแต่งตัวดีนั่งรออยู่ที่โต๊ะของมิลในโรงเตี๊ยม บนโต๊ะมีถุงเงินหนึ่งถุง ใหญ่กว่าสมุดทั้งเล่ม'), say('sqMiBuyer', 'หน้าที่เขียนเรื่องขบวนนักโทษ มีเกวียนกี่คัน ออกตอนไหน ใครคุม ข้าขอซื้อแค่หน้าเดียว ที่เหลือเก็บไว้เถอะ เรื่องหมีสนุกดี'), say(K, 'ท่าน … อ่านแล้วหรือ'), say('sqMiBuyer', 'คนที่จ้างข้าอ่านแล้ว คืนนี้ข้าจะรออยู่ที่จัตุรัสจนฟ้าสาง'), tell('เขาทิ้งถุงเงินไว้บนโต๊ะ เหมือนมั่นใจว่ามันจะไม่หายไปไหน')]);
      await ctx.scene(T, [say(K, 'ถามหน่อยสิ มีเรื่องไหนที่เจ้าเคยทำ แล้วไม่อยากให้ข้าจดไหม'), ...(cv === 1 ? [tell('คุณนึกถึงขบวนที่ด่านเหนือ คืนที่คุณปล่อยให้พวกเขาผ่านไป'), say('hero', 'มี ข้าเห็นขบวนนั้น แล้วข้าไม่ได้ทำอะไรเลย')] : cv === 3 ? [tell('คุณนึกถึงขบวนที่ด่านเหนือ และชื่อที่คุณบอกกับทหาร'), say('hero', 'มี ข้าเป็นคนไปแจ้งทหารเรื่องขบวนนั้นเอง')] : cv === 2 ? [tell('คุณนึกถึงขบวนที่ด่านเหนือ และปากเหมืองที่มันหายลงไป'), say('hero', 'ข้าตามไปดูถึงปากเหมือง แล้วข้าก็กลับมา ข้าไม่เคยเล่าว่าข้ากลับมา')] : [tell('คุณคิดอยู่นานกว่าที่มิลคาดไว้'), say('hero', 'มี ทุกคนที่เราไปไม่ทัน')]), tell('มิลไม่ได้ยกปากกาขึ้นมา เป็นครั้งแรก'), say(K, 'ข้าก็มี … ประตูคอกแกะไง ข้ายังเว้นบรรทัดนั้นไว้อยู่เลย')]);
      const v = await square(g, ctx); if (v !== 'posted' && v !== 'sold') return 'skip'; set(g, 'milPage', v); ctx.passTime(5);
      await ctx.scene(T, v === 'posted' ? [tell('ตอนเช้ามีคนยืนอ่านอยู่หน้าประตูวิหาร คนที่อ่านออกอ่านให้คนที่อ่านไม่ออกฟัง เกวียนกี่คัน ออกตอนไหน ใครคุม หญิงคนหนึ่งขอให้อ่านซ้ำตรงจำนวนคน'), say(K, 'ข้าไม่ได้เติมอะไรเลยนะ ไม่มีหมีสักตัว … แล้วพวกเขาก็ยังฟังกันจนจบ'), tell('ถุงเงินถูกวางคืนไว้บนโต๊ะเดิม ไม่ได้เปิดเลย')] : [tell('ชายคนนั้นอ่านหน้ากระดาษจนจบหนึ่งรอบ พับมันสี่ทบ แล้วจ่อกับตะเกียง'), say('sqMiBuyer', 'เขียนดีนะ น่าเสียดาย'), tell('มิลถือถุงเงินออกมา เดินไปถึงวิหาร แล้วเทลงกล่องบริจาคทั้งถุง มันเสียงดังมาก'), say(K, 'ข้าจำได้ทุกตัว ข้าเขียนใหม่ได้ … แต่มันจะไม่ใช่หน้านั้นแล้วใช่ไหม')]);
      await ctx.scene(T, [tell('คืนนั้นเขาเติมคำหลัง "และประตูก็" จนจบบรรทัด แล้วหันสมุดให้คุณอ่าน'), say('hero', '"และประตูก็เปิดอยู่ เพราะข้าวิ่งไป"'), say(K, 'ต่อไปนี้ข้าจะยืนใกล้กว่านี้ จะได้จดทัน แล้วก็จะได้ช่วยทันด้วย เรียกข้านะ')]);
      set(g, 'mil4', 2); (g.village.levelUnlocks ||= []).push({ level: 'quest', title: 'เควส · ' + T, cards: [{ group: 'combat', id: 'callMil', n: 1 }] }); return 'done';
    }
    function square(g, ctx) {
      let n = 0, left = DAWN4, caught = 0; const up = new Set();
      return ctx.area({ title: 'จัตุรัสตอนกลางคืน', sub: `ติดหน้านั้นบนกำแพงให้ครบ 3 แห่งก่อนฟ้าสาง หรือเอาไปขายให้คนที่รออยู่ · คนของเขา (🕵️) เดินหนึ่งก้าวทุกครั้งที่คุณเดิน อย่าให้อยู่ติดกัน`, biome: 'mine', seed: 7874, dang: 0, foes: [], map: SQUARE, lit: true, pace: .01, start: { c: 0, r: 4 }, status: () => ` · ติดแล้ว ${up.size}/3 · เหลือ ${Math.max(0, left)} ก้าวก่อนฟ้าสาง`,
        spots: [...WALLS.map(x => ({ id: x.id, c: x.c, r: x.r, icon: '📜', name: x.name, async run() { if (up.has(x.id)) { ctx.say('หมึกยังไม่แห้งดีเลย', 2000); return 'back' } up.add(x.id); if (up.size === WALLS.length) return 'finish:posted'; ctx.say(['<b>มิล</b>: ข้าคัดไว้สามแผ่นพอดี … ลายมือแผ่นหลัง ๆ สั่นหน่อยนะ', '<b>มิล</b>: อีกแผ่นเดียว อย่าเพิ่งพูดอะไร ข้ากลัวจะตะโกน'][up.size - 1], 4000); return 'back' } })),
          { id: 'buyer', c: BUYER[0], r: BUYER[1], icon: '💰', name: 'ชายที่รออยู่ในเงามืด · ขายหน้านั้นให้เขา', async run() { return 'finish:sold' } }],
        onStep(pos, live) { n++; left--; const men = [0, 1].map(i => manAt(i, n)); men.forEach((p, i) => live.put('man' + i, p[0], p[1], { icon: '🕵️', name: 'คนของผู้ซื้อ' }));
          if (men.some(p => hexDist({ c: p[0], r: p[1] }, pos) <= 1)) { caught++; left -= HOLD; ctx.say(caught < 2 ? '"ดึกแล้วนะ ไปไหนกัน" มิลเล่าเรื่องหมีให้เขาฟังจนเขารำคาญแล้วปล่อยไป <b>เสียไป ' + HOLD + ' ก้าว</b>' : '"พวกเจ้าอีกแล้วหรือ" มิลเริ่มเรื่องหมีตัวที่สอง <b>เสียไป ' + HOLD + ' ก้าว</b>', 4500) }
          if (left <= 0) { ctx.say('ฟ้าสางแล้ว คนของเขาเดินมาล้อมไว้ มิลมองถุงเงิน แล้วยื่นกระดาษให้', 4000); return 'finish:sold' } return null } });
    }

    /* ---------- 5 · Mil's own page ---------- */
    async function pen(g, ctx) {
      const T = 'หน้าของมิล', posted = fl(g, 'milPage') === 'posted';
      await ctx.scene(T, [tell('เกวียนขบวนสุดท้ายกำลังขึ้นมาตามทางหน้าเหมือง ตรงตามที่มิลจดไว้ทุกอย่าง จำนวนคัน เวลา และหน้าของคนคุม'), ...(posted ? [tell('ตลอดแนวรั้วมีคนยืนอยู่ คนที่เคยยืนอ่านหน้าประตูวิหาร ไม่มีใครถืออาวุธ พวกเขาแค่ยืนขวางเกวียนคันหลังไว้ไม่ให้ตามมา'), say(K, 'พวกเขา … อ่านแล้วก็มากันเอง')] : [sibling('มีแค่พวกเรานะ', 'ไม่มีใครมาช่วยเลย'), say(K, 'ไม่มีใครรู้ว่ามีเกวียน เพราะข้าขายหน้านั้นไป')]), say('hero', 'เจ้าจะจดตรงไหน บนเนินเห็นชัดนะ'), say(K, 'ข้าไม่ได้จะไปบนเนิน')]);
      if (await ctx.battle('soldier', .5, { n: 4, obj: '', scene: posted ? 'milPen' : 'milPenAlone' }) !== 'win') { ctx.toast('ทุกคนถอยลงมาหลังโค้ง เกวียนยังติดอยู่บนทางชัน กลับขึ้นไปใหม่ได้'); return 'lost' }
      const own = ctx.last()?.wonBy === 'led'; set(g, 'milEnd', own ? 'own' : 'ours'); ctx.passTime(3);
      await ctx.scene(T, own ? [tell('หัวหน้าขบวนล้มลงตรงหน้ามิล เขายืนนิ่งอยู่ครู่หนึ่ง หันซ้ายหันขวา เหมือนหาว่าใครเป็นคนทำ'), say(K, 'ข้าหรือ'), say('hero', 'เจ้านั่นแหละ'), say(K, '… เจ้าจดทันไหม')] : [tell('เกวียนหยุดแล้ว คนข้างในค่อย ๆ ปีนลงมา มิลนั่งลงข้างล้อเกวียน ดาบทั้งสองเล่มยังอยู่ในมือ'), say(K, 'ข้าไปไม่ถึงเขา แต่ข้าอยู่ตรงนี้ตลอดเลยนะ ข้าไม่ได้วิ่งไปดูใคร'), say('hero', 'ข้าจดไว้แล้ว')]);
      await ctx.scene(T, [tell('คุณยื่นสมุดคืนให้ ลายมือคุณแย่กว่าของเขามาก มีอยู่บรรทัดเดียว เขาอ่านมันสามรอบ'), own ? say('hero', '"มิลเปิดประตูเกวียน แล้วไม่มีใครต้องกลับเข้าไปอีก"') : say('hero', '"มิลยืนเฝ้าประตูเกวียนไว้ จนคนสุดท้ายลงมา"'), say(K, 'ไม่มีหมีเลย'), say('hero', 'ไม่มี'), tell('เขาถอดหัวปากกาอันเก่าออก แล้วใส่หัวเหล็กที่ช่างตีเหล็กคนหนึ่งในขบวนตีให้จากโซ่ของตัวเอง มันเขียนเสียงดังไปหน่อย แต่ลบไม่ออก'), say(K, 'ข้าจะจดต่อนะ ทั้งเรื่องที่ไม่กล้าจดด้วย')]);
      set(g, 'mil5', 2); ctx.rep('village', own ? 2 : 1, 'เกวียนขบวนสุดท้าย'); return 'done';
    }

    /* ---------- when each part is open ---------- */
    const mid = g => !at(g, 'climax'), noEnd = g => !story(g, 'ending');
    const p3 = g => mid(g) && at(g, 'release') && done(g, 'mil2') && !fl(g, 'mil3') && travels(g, K), p4 = g => at(g, 'chase') && noEnd(g) && done(g, 'mil3') && !fl(g, 'mil4') && travels(g, K), p5 = g => at(g, 'climax') && noEnd(g) && done(g, 'mil4') && !fl(g, 'mil5') && travels(g, K);
    const who = 'มิล', STEPS = [
      { id: 'milPageOne', quest: 'หน้าแรก', place: 'milLane', placeName: 'ทางป่าที่มิลอยากให้มีโจร', on: g => at(g, 'free') && mid(g) && !fl(g, 'mil1') && travels(g, K), goal: 'ให้มิลจดศึกของเราหนึ่งศึก', hint: 'ทางป่าใกล้เฟิร์นเวล · ' + soon('noted', UNLOCK, who), play: withM(page) },
      { id: 'milFold', quest: 'เรื่องเล่าเกินจริง', place: 'milSheep', placeName: 'คอกแกะบนเนิน', on: g => at(g, 'signs') && mid(g) && done(g, 'mil1') && !fl(g, 'mil2') && travels(g, K), goal: 'ไปเฝ้าคอกแกะของคนที่เชื่อเรื่องที่มิลเล่า', hint: 'คอกแกะบนเนินใกล้เฟิร์นเวล · ' + soon('tale', UNLOCK, who), play: withM(fold) },
      { id: 'milHeroWait', quest: 'วีรบุรุษของอาจารย์', on: g => p3(g) && !close7(g), goal: 'มิลมีเรื่องของอาจารย์ที่อยากไปดูที่จริง แต่ยังไม่กล้าชวน', hint: NEAR, play: skip },
      { id: 'milHero', quest: 'วีรบุรุษของอาจารย์', place: 'milBridge', placeName: 'สะพานเก่าในเรื่องของอาจารย์', on: g => p3(g) && close7(g), goal: 'ตามรอยวีรบุรุษในเรื่องของอาจารย์มิล', hint: 'สะพานเก่ากลางป่าใกล้เฟิร์นเวล · ' + soon('watch', UNLOCK, who), play: withM(hero3) },
      { id: 'milMoneyWait', quest: 'เงินปิดปาก', on: g => p4(g) && !close7(g), goal: 'มิลซ่อนสมุดไว้ใต้หมอน ไม่ยอมบอกว่าทำไม', hint: NEAR, play: skip },
      { id: 'milMoney', quest: 'เงินปิดปาก', person: 'โต๊ะของมิลในโรงเตี๊ยม', town: 'lakenhold', walk: true, on: g => p4(g) && close7(g), goal: 'มีคนนัดมิลที่โรงเตี๊ยมในชอราซา เรื่องหน้าหนึ่งในสมุด', hint: 'โรงเตี๊ยมในชอราซา · จบตอนนี้ได้การ์ดต่อสู้ "เรียกมิล"', play: withM(money) },
      { id: 'milPenWait', quest: 'หน้าของมิล', on: g => p5(g) && !close7(g), goal: 'มิลลับดาบทั้งสองเล่มมาสามคืนแล้ว', hint: NEAR, play: skip },
      { id: 'milPen', quest: 'หน้าของมิล', person: 'ทางเกวียนหน้าเหมือง', town: 'deepcairn', walk: true, on: g => p5(g) && close7(g), goal: 'ไปหยุดเกวียนขบวนสุดท้ายกับมิล ก่อนลงศึกสุดท้าย', hint: 'ปากเหมืองดีปแคร์น · จบตอนนี้มิลได้ปากกาหัวเหล็ก', play: withM(pen) }
    ];
    const Q = ['หน้าแรก', 'เรื่องเล่าเกินจริง', 'วีรบุรุษของอาจารย์', 'เงินปิดปาก', 'หน้าของมิล'];
    return {
      STEPS, UNLOCK, MARKET, MOUTHS, HOP, INN1, tellerAt, BRIDGE, LEAVES, SITES, STONE, BOOK, SQUARE, WALLS, BUYER, ROUND, manAt, DAWN4, HOLD,
      TEAM: Object.fromEntries(Q.map(q => [q, who])), TIE: { ...Object.fromEntries(Q.map(q => [q, 'expands'])), 'หน้าของมิล': 'changes' }, ASK: {},
      SPEAKERS: { sqMiShepherd: { name: 'หญิงเลี้ยงแกะ', color: '#d8c8a8' }, sqMiBoy: { name: 'หนุ่มเลี้ยงแกะ', color: '#c8b890' }, sqMiBuyer: { name: 'ชายแต่งตัวดี', color: '#a8a0b8' }, sqMlHunter: { name: 'หัวหน้านักล่าค่าหัว', color: '#b89a80' }, mil: { name: 'มิล', color: '#e0b070' } }, PLACES: { milLane: [2, 5, 'fernvale'], milSheep: [-3, -5, 'fernvale'], milBridge: [6, 4, 'fernvale'] },
      epilogue(g) {
        if (!done(g, 'mil5')) return [];
        return [{ who: null, text: 'หลายปีต่อมา คนที่ไม่เคยเจอคุณเล่าเรื่องของคุณได้คนละแบบ บางคนว่าคุณสูงสองเมตร บางคนว่ามีหมี แต่ในเล่มจริงที่มิลเก็บไว้ไม่มีหมีเลยสักตัว' }, { who: null, text: fl(g, 'milEnd') === 'own' ? 'ในสมุดเล่มนั้นมีอยู่หน้าหนึ่งที่ลายมือไม่ใช่ของมิล มีบรรทัดเดียว เวลามีคนขอดู เขาจะเปิดหน้านั้นให้ดูก่อน' : 'หน้าสุดท้ายของสมุดเล่มนั้นเขียนว่า "ข้าอยู่ตรงนั้น ข้าไม่ได้วิ่งไปไหน"' }, ...(fl(g, 'milHero') === 'true' ? [{ who: null, text: 'ที่หัวสะพานเก่ามีชื่อสามชื่อสลักอยู่บนแท่นหิน ทุกปีมีชายชราจากสำนักดาบเดินมานั่งอยู่ตรงนั้นทั้งคืน' }] : [])];
      }
    };
  };
  root.MilQuests = make; if (typeof module !== 'undefined' && module.exports) module.exports = make;
})(typeof window !== 'undefined' ? window : globalThis);
