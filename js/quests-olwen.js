/* v98.1804 · OLWEN'S QUEST — "คืนที่เขาเล่าไม่ตรงกัน", five parts (outline and rewards approved 31 Dec 2026). js/side-quests.js calls this once with its helpers and joins the tables that come back (like js/quests-nadia.js).
     1 "ปีกเดียวที่ไหม้"      sq_olwen1 0 → 2 · sq_olwenNight 'heard' | 'fled' (the copyist who was there spoke, or ran when he heard Olwen's voice)
     2 "จดหมายจากเท็กเซีย"   sq_olwen2 0 → 2 · texiaWay mediate | supply | stay (the flag of the old crossroad texiaLetter, js/crossroads.js, with the same effects: this part replaces it)
     3 "ค้อนของพ่อ"          sq_olwen3 0 → 2 · sq_olwenForge 'sings' | 'cold'
     4 "ขอโทษครูมิรา"        sq_olwen4 0 → 2 · sq_olwenSorry 'truth' | 'half' (a witness in part 1 gives him more courage to lose) · card callOlwen
     5 "ไฟที่นับจังหวะ"      sq_olwen5 0 → 2 · sq_olwenEnd 'all' | 'some' (he fell asleep: no full form) · Texia opens the mountain road (js/deep-mine.js sceneId, PIT_HELP.texia)
   CANON L1: his fire and Mira's half-burned laboratory are the same night. Whether she left the tower because of it is NOT known: nothing here may say so.
   Parts 3 to 5 ask for closeness +7. Every part gives its unlock whichever way it ends (js/progression.js allyLearned), except the full form. Every choice is made by walking. */
(function (root) {
  'use strict';
  const make = h => {
    const { fl, set, at, num, say, tell, sibling, travels, story, MS, hexDist, soon } = h, K = 'olwen', close7 = g => h.close7(g, K);
    const NEAR = 'ความสัมพันธ์กับโอลเวนต้องถึง +7 · คุยกับเขาที่โรงเตี๊ยมหรือให้ของที่เขาชอบ', skip = async () => 'skip', done = (g, k) => num(fl(g, k)) === 2;
    const withO = f => (g, ctx) => travels(g, K) ? f(g, ctx) : (ctx.toast('ต้องพาโอลเวนมาด้วย เรื่องนี้เป็นเรื่องของเขา'), 'skip');
    const UNLOCK = { fourth: ['สถานะ', 'เล่าครั้งที่สี่', 'เริ่มศึก ศัตรูตัวที่ใกล้เขาที่สุดอ่อนแรงลง'], word: ['สกิล', 'คำที่คนฟัง', 'เพื่อนในระยะ 2 ช่องตีแรงขึ้น 20% 1 รอบ'], ember: ['สกิล', 'ไฟไม่ยอมดับ', 'ระเบิดไฟแรงขึ้น 5 และทิ้งไฟไว้บนพื้น 2 รอบ ไหม้ทุกคนที่เริ่มตาบนนั้น รวมถึงเราด้วย'], hammer: ['อุปกรณ์ประจำตัว', 'ค้อนของพ่อ', 'โจมตี +1 เกราะ +1'], emberFull: ['สกิลขั้นเต็ม', 'ไฟไม่ยอมดับ', 'ไฟบนพื้นไม่ไหม้พวกเราอีกแล้ว'] };
    const around = (p, q) => hexDist({ c: p[0], r: p[1] }, q) <= 1;

    /* ---------- 1 · the wing that burned ----------
       WING: Olwen walks one step behind and hiccups on every fourth. The copyist knows that voice: a hiccup within three cells of him, or Olwen beside him, and he is gone. Olwen can be left on the bench. */
    const WING = ['#############', '#...........#', '#.##.#.#.##.#', '#...........#', '.............', '#...........#', '#.##.#.#.##.#', '#...........#', '#############'];
    const SAW = [{ id: 'porter', c: 3, r: 1, icon: '📚', name: 'คนขนหนังสือ', text: '"เขาให้ข้ายกโต๊ะใหญ่ออกให้หมด บอกว่าคืนนี้<b>ต้องใช้พื้นที่มากกว่าทุกครั้ง</b>"' }, { id: 'sweeper', c: 2, r: 7, icon: '🧹', name: 'คนกวาดหอ', text: '"ข้าเห็นเขายืนอยู่หน้าประตู ไฟส่องหน้าเขา เขาไม่ได้วิ่ง ไม่ได้ร้อง <b>แค่ยืนดู</b> … นานเลยล่ะ"' }, { id: 'floor', c: 9, r: 7, icon: '⭕', name: 'รอยไหม้บนพื้นหิน', text: 'วงเวทไหม้ฝังอยู่ในหิน เส้นทุกเส้นเรียบเท่ากัน ยกเว้นเส้นนอกสุด <b>มีคนวาดเพิ่มทีหลัง</b>' }];
    const COPYIST = [10, 1], BENCH = [6, 5], DOOR = [11, 4], HIC = 4;
    async function wing(g, ctx) {
      const T = 'ปีกเดียวที่ไหม้';
      await ctx.scene(T, [tell('ปีกตะวันออกของหอสมุดยังดำอยู่ หลังคาใหม่ทับบนกำแพงเก่า กลิ่นควันยังไม่ยอมไปไหน'), say(K, 'แค่ปีกเดียว … ข้าแค่จุดตะเกียง แล้วมันล้ม ฮึก'), sibling('เมื่อวานบอกว่าลมพัดเทียนไม่ใช่หรือ', 'คราวก่อนเจ้าบอกว่าลมพัดเทียนนะ'), say(K, 'ก็ลมด้วย ตะเกียงด้วย'), say('hero', 'คืนแรกที่เจอกัน เจ้าบอกว่าเจ้าไม่ได้อยู่ที่นี่'), tell('โอลเวนเปิดฝาขวด ดม แล้วปิด'), say(K, '… ถามคนอื่นดูสิ ถ้ามีใครยังอยากพูดถึงมัน')]);
      const v = await ruin(g, ctx); if (v !== 'heard' && v !== 'fled') return 'skip'; set(g, 'olwenNight', v); ctx.passTime(2);
      await ctx.scene(T, [tell('ประตูปีกตะวันออกยังเป็นบานเดิม กลอนหักจากข้างนอก มีรอยค้อนเล็ก ๆ สามรอย ขนาดเท่ากับค้อนที่ห้อยอยู่ข้างเอวเขา'), v === 'heard' ? say('hero', 'คนคัดลอกบอกว่ามีคนพังประตูเข้าไปลากเขาออกมา') : say('hero', 'มีคนพังประตูจากข้างนอก'), say(K, 'ข้าวาดเพิ่มไปหนึ่งเส้น'), tell('คราวนี้เขาไม่สะอึก'), say(K, 'วงมันสวยอยู่แล้ว ข้าแค่อยากเห็นมันใหญ่ขึ้นอีกนิด … แล้วมันก็ใหญ่ ข้ายืนดูมันอยู่ ยืนดูนานเกินไป'), say(K, 'กว่าจะนึกได้ว่าข้างในมีคน')]);
      await ctx.scene(T, v === 'heard' ? [tell('คนคัดลอกเดินตามออกมาถึงหัวมุม เขาไม่ได้เข้ามาใกล้ แต่ก็ไม่ได้หนี'), say('sqOlCopy', 'ท่านเล่าผิดมาตลอดเลยนะ อาจารย์ … ท่านไม่เคยเล่าว่าท่านกลับเข้าไป'), say(K, 'ข้ากลับเข้าไปช้า'), say('sqOlCopy', 'แต่ท่านกลับเข้าไป')] : [tell('เก้าอี้ของคนคัดลอกยังล้มอยู่ เขาวิ่งออกไปตั้งแต่ได้ยินเสียงสะอึก'), say(K, 'เขาจำเสียงข้าได้ … ข้าจะเดินเงียบ ๆ กับเขาไม่ได้หรอก เสียงข้ามันไปถึงก่อนตัวเสมอ'), sibling('เขาอาจยังไม่พร้อมก็ได้', 'ให้เวลาเขาหน่อยนะ')]);
      set(g, 'olwen1', 2); return 'done';
    }
    function ruin(g, ctx) {
      const seen = new Set(); let n = 0, parked = false, night = null, last = { c: 0, r: 4 };
      const flee = (live, why) => { night = 'fled'; live?.drop('copy'); ctx.say('<b>ฮึก</b> … ' + why + ' คนคัดลอกหน้าซีด "เสียงนั้น …" เก้าอี้ล้ม แล้วเขาก็วิ่งหายไป', 5500) };
      return ctx.area({ title: 'ปีกตะวันออกของหอสมุด', sub: 'ถามคนที่อยู่ในคืนนั้น แล้วไปดูประตู · โอลเวนเดินตามและสะอึกทุกสี่ก้าว คนที่จำเสียงเขาได้อาจหนี ให้เขานั่งรอที่ม้านั่งก่อนก็ได้', biome: 'mine', seed: 7851, dang: 0, foes: [], map: WING, lit: true, pace: .01, start: { c: 0, r: 4 },
        status: () => ` · ${parked ? 'โอลเวนนั่งรออยู่' : 'อีก ' + (HIC - n % HIC) + ' ก้าวเขาจะสะอึก'} · รู้แล้ว ${seen.size}/3${night === 'heard' ? ' และคนคัดลอก' : ''}`,
        spots: [...SAW.map(x => ({ id: x.id, c: x.c, r: x.r, icon: x.icon, name: x.name, async run() { seen.add(x.id); ctx.say(x.text, 6500); return 'back' } })),
          { id: 'bench', c: BENCH[0], r: BENCH[1], icon: '🪑', name: 'ม้านั่งที่ไหม้ครึ่งตัว · ให้โอลเวนนั่งรอ หรือเรียกเขาลุก', async run() { parked = !parked; ctx.say(parked ? '<b>โอลเวน</b>: ดี ขาข้าก็แก่กว่าหอนี้แล้ว … ฮึก' : '<b>โอลเวน</b>: ไปต่อหรือ ข้าเพิ่งจะอุ่นเอง', 4500); return 'back' } },
          { id: 'copy', c: COPYIST[0], r: COPYIST[1], icon: '✒️', name: 'คนคัดลอกชรา', async run() { if (!parked) { flee(null, 'โอลเวนโผล่หน้ามาจากข้างหลังคุณ'); return 'gone' } night = 'heard'; ctx.say('"ประตูติดกลอน ข้าทุบจนมือแตก แล้วมีคน<b>ทุบกลับมาจากข้างนอก</b> ด้วยค้อนอันเล็กนิดเดียว เขาลากข้าออกมาแล้วไม่พูดอะไรเลย"', 7500); return 'back' } },
          { id: 'door', c: DOOR[0], r: DOOR[1], icon: '🚪', name: 'ประตูที่กลอนหัก', async run() { if (seen.size < 3) { ctx.say('กลอนหักจากข้างนอก · ยังไม่รู้ว่าแปลว่าอะไร ลองถามให้ครบก่อน', 4500); return 'back' } return 'finish:' + (night || 'fled') } }],
        onStep(pos, live) {
          n++; live.drop('olwen'); const he = parked ? { c: BENCH[0], r: BENCH[1] } : last; if (!parked) live.put('olwen', last.c, last.r, { icon: '🍺', name: 'โอลเวน' }); last = { c: pos.c, r: pos.r };
          if (!parked && !night && n % HIC === 0 && hexDist(he, { c: COPYIST[0], r: COPYIST[1] }) <= 3) flee(live, 'เสียงสะอึกดังก้องไปตามชั้นหนังสือ'); return null } });
    }

    /* ---------- 2 · the letter from Texia ----------
       SLOPE: the recruiter goes up at sunset, there is time for one side of the slope only. A word he will listen to = both things of one side. */
    const SLOPE = ['#############', '#...........#', '#...........#', '#..##.#.##..#', '.............', '#..##.#.##..#', '#...........#', '#...........#', '#############'], SUN = 20;
    const SIGNS = [{ id: 'beacon', way: 'mediate', c: 4, r: 1, icon: '🔥', name: 'กองฟืนสัญญาณบนหน้าผา', text: 'ฟืนแห้งเรียงไว้พร้อมจุด มีคนเปลี่ยนมันทุกวัน <b>คนบนเขาเฝ้าทางนี้อยู่ทั้งปี</b>' }, { id: 'guide', way: 'mediate', c: 8, r: 2, icon: '🐂', name: 'หญิงเท็กเซียจูงเกวียนพ่อค้า', text: '"หิมะลงเมื่อไรก็หลงกันทุกคัน ข้าจูงลงมาให้หมดแหละ <b>ไม่เคยถามว่าคนของใคร</b>"' },
      { id: 'barn', way: 'supply', c: 4, r: 7, icon: '🌾', name: 'ยุ้งหินที่เต็มครึ่งเดียว', text: 'ข้าวเหลือครึ่งยุ้ง แต่กองขนสัตว์กับแร่สูงถึงคาน <b>ของพวกนี้แลกข้าวได้</b>' }, { id: 'sled', way: 'supply', c: 8, r: 6, icon: '🛷', name: 'เลื่อนไม้หกคัน', text: 'รางเลื่อนลื่นวาว ใช้ทุกวัน เด็กสองคนลากคันหนึ่งได้สบาย <b>ของลงจากเขาได้โดยไม่ต้องใช้ผู้ชายสักคน</b>' }];
    const MAN = [11, 4], TURNBACK = [1, 6];
    async function letter(g, ctx) {
      const T = 'จดหมายจากเท็กเซีย';
      await ctx.scene(T, [tell('โอลเวนอ่านจดหมายที่เขียนบนแผ่นหนังแข็ง ๆ จนจบ แล้ววางลงช้า ๆ'), say(K, 'คนของราชสำนักจะขึ้นไปเกณฑ์คนบนเชิงเขาเย็นนี้ ชาวเท็กเซียไม่ได้เป็นศัตรูกับใคร … แค่ไม่เคยเป็นของใคร'), say('hero', 'เขาเขียนมาให้เจ้าช่วยหรือ'), say(K, 'เขาเขียนมาเพราะข้าเคยสอนหนังสือ คนคิดว่าคนสอนหนังสือพูดเป็น'), tell('เขาเคาะค้อนเล็กของพ่อกับโต๊ะเป็นจังหวะ แล้วลุกขึ้นโดยไม่แตะแก้ว')]);
      const v = await slope(g, ctx); if (!['mediate', 'supply', 'stay'].includes(v)) return 'skip';
      MS().set(g, 'texiaWay', v);
      if (v === 'mediate') { ctx.passTime(6); ctx.rep('village', 1, 'ช่วยเท็กเซียต่อรอง') } else if (v === 'supply') { ctx.passTime(3); ctx.rep('crown', 1, 'เสนอเท็กเซียส่งเสบียงแทนคน') } else ctx.passTime(2);
      await ctx.scene(T, v === 'mediate' ? [say(K, 'ท่านขี่ม้าผ่านกองฟืนนั่นมา ท่านรู้ไหมว่าใครเรียงมัน'), say('sqOlRecruit', 'ก็ … คนแถวนี้'), say(K, 'คนแถวนี้เฝ้าทางให้ทุกคน ไม่ใช่ให้ฝ่ายเดียว ถ้าท่านเอาเขาลงไปถือหอก หน้าหนาวนี้ใครจะจูงเกวียนของท่าน'), tell('ผู้เกณฑ์มองขึ้นไปบนหน้าผาอยู่นาน แล้วพับบัญชีรายชื่อเก็บ'), say(K, '… เขาฟังจนจบ ฮึก เจ้าเห็นไหม เขาฟังจนจบ')]
        : v === 'supply' ? [say(K, 'ท่านต้องการคน หรือต้องการให้กองทัพมีของใช้'), say('sqOlRecruit', 'ข้าต้องการตัวเลขไปส่งนาย'), say(K, 'งั้นเอาตัวเลขนี้ไป แร่หกเลื่อน ขนสัตว์หกเลื่อน ทุกเดือน ไม่มีใครต้องร้องไห้ที่หน้าประตู'), tell('ผู้เกณฑ์ขีดฆ่าคำว่าคน แล้วเขียนคำว่าเลื่อนลงไปแทน โอลเวนพยักหน้าแต่ไม่ยิ้ม'), say(K, 'ปีนี้พวกเขาจะหิวหน่อย แต่จะหิวกันครบทุกคน')]
          : [tell('คบไฟของผู้เกณฑ์เลี้ยวขึ้นเขาไปทีละดวง โอลเวนยืนดูจนดวงสุดท้ายลับโค้ง'), say(K, 'มันไม่ใช่เรื่องของเจ้า … ข้ารู้'), say('hero', 'เราหาคำพูดไม่ทัน'), say(K, 'ข้ามีคำพูดเยอะแยะ ไม่มีสักคำที่ใช้ได้'), tell('คืนนั้นเขาเขียนจดหมายตอบสามฉบับ แล้วเผาทิ้งสองฉบับ')]);
      await ctx.scene(T, [sibling('ทีหลังพูดแบบนั้นกับพวกเราบ้างสิ ตอนก่อนสู้น่ะ', 'ข้าชอบตอนเจ้าพูดจริงจังนะ พูดกับพวกเราบ้างสิ'), say(K, 'พูดแบบไหน'), say('hero', 'แบบที่ไม่เมา'), tell('เขาหัวเราะจนไอ แล้วจดอะไรบางอย่างลงบนหลังจดหมาย')]);
      set(g, 'olwen2', 2); return 'done';
    }
    function slope(g, ctx) {
      const seen = new Set(); let n = 0, heard = false; const both = w => SIGNS.filter(x => x.way === w).every(x => seen.has(x.id));
      return ctx.area({ title: 'ทางขึ้นเชิงเขาเท็กเซีย', sub: `ไปพูดกับผู้เกณฑ์ก่อนเขาขึ้นเขา · มีเวลา ${SUN} ก้าว คำที่เขาจะฟังมาจากสิ่งที่เห็นระหว่างทาง ฝั่งละสองอย่าง ดูได้ทันฝั่งเดียว`, biome: 'hills', seed: 7852, dang: 0, foes: [], map: SLOPE, lit: true, pace: .02, start: { c: 0, r: 4 }, status: () => ` · เหลือ ${Math.max(0, SUN - n)} ก้าว · ${both('mediate') ? 'รู้แล้วว่าใครเฝ้าทาง' : both('supply') ? 'รู้แล้วว่ามีของอะไรให้' : 'ยังไม่มีคำพูด'}`,
        spots: [...SIGNS.map(x => ({ id: x.id, c: x.c, r: x.r, icon: x.icon, name: x.name, async run() { seen.add(x.id); ctx.say(x.text + (both(x.way) ? ' · <b>โอลเวน</b>: พอแล้ว ข้ารู้แล้วว่าจะพูดอะไร' : ''), 6000); return 'back' } })),
          { id: 'man', c: MAN[0], r: MAN[1], icon: '🐎', name: 'ผู้เกณฑ์คน', async run() { const w = ['mediate', 'supply'].find(both); if (w) return 'finish:' + w; ctx.say(heard ? '"พูดมาสิ ข้าฟังอยู่" โอลเวนอ้าปาก แล้วก็สะอึก' : '"คนบนนั้นไม่เคยช่วยอะไรใคร แล้วข้าจะยกเว้นให้ทำไม" · โอลเวนยังไม่มีคำตอบ', 5000); heard = true; return 'back' } },
          { id: 'home', c: TURNBACK[0], r: TURNBACK[1], icon: '↩️', name: 'ทางกลับ · บอกโอลเวนว่าเราไม่ควรยุ่ง', run: async () => 'finish:stay' }],
        onStep() { n++; if (n === SUN - 5) ctx.say('แดดเหลือแค่ยอดเขาแล้ว ผู้เกณฑ์รัดสายอานม้า', 3500); return n >= SUN ? 'finish:stay' : null } });
    }

    /* ---------- 3 · his father's forge ---------- */
    async function forge(g, ctx) {
      const T = 'ค้อนของพ่อ', way = story(g, 'texiaWay');
      await ctx.scene(T, [tell('เตาหินก้อนใหญ่จมอยู่ในหญ้าครึ่งตัว ปล่องเอียง ปากเตามีรังนกสองรัง'), say(K, 'พ่อข้าตีเกือกม้าตรงนี้ จนข้าอายุสิบสอง เตานี้ร้องได้ด้วยนะ ถ้าลมเข้าพอดี'), way === 'mediate' || way === 'supply' ? say(K, 'คนบนเขาส่งข่าวมาว่าจะยกให้ข้า ถ้าข้าทำให้มันติดได้อีก เขาว่าติดหนี้ข้าอยู่') : say(K, 'ไม่มีใครใช้มันแล้ว คนที่ใช้เป็นลงเขาไปหมด … ถ้าติดได้อีกสักครั้งก็พอ'), tell('เขาปลดค้อนเล็กจากเอว ยื่นให้คุณ ด้ามเป็นรอยนิ้วของคนที่มือใหญ่กว่าเขา'), say(K, 'ข้าถือไฟ เจ้าถือค้อน อย่าสลับกันเด็ดขาด')]);
      if (await ctx.battle('kobold', .5, { n: 3, obj: '', scene: 'olwenForge' }) !== 'win') { ctx.toast('ทุกคนถอยลงมาถึงโค้งล่าง ในเตายังมีถ่านแดงอยู่ก้อนหนึ่ง กลับขึ้นไปใหม่ได้'); return 'lost' }
      const sings = ctx.last()?.wonBy === 'open'; set(g, 'olwenForge', sings ? 'sings' : 'cold'); ctx.passTime(3);
      await ctx.scene(T, sings ? [tell('ลมลงปล่องพอดี เตาส่งเสียงต่ำยาวเหมือนคนฮัมเพลงในลำคอ โอลเวนยืนฟังจนมันจบ'), say(K, 'พ่อบอกว่าไฟไม่ได้ดื้อ มันแค่ไม่ลืมที่ที่เคยอยู่'), say('hero', 'เลยไม่ยอมดับ'), say(K, 'เลยไม่ยอมดับ')] : [tell('ถ่านเย็นไปแล้วตอนที่ตัวสุดท้ายหนี เตาไม่ร้อง แต่หินข้างในยังอุ่นอยู่'), say(K, 'ไม่เป็นไร … มันอุ่น ข้าลืมไปแล้วว่ามันเคยอุ่น'), say('hero', 'ไฟที่เจ้าทิ้งไว้บนหญ้ายังไม่ดับเลยนะ'), say(K, 'ไฟพ่อข้าก็เป็นแบบนั้น มันไม่ยอมดับ')]);
      await ctx.scene(T, [tell('เขาก้มดูรอยไหม้บนพื้น มันล้อมศัตรูไว้พอดี และล้อมรองเท้าของพวกคุณไว้ด้วย'), sibling('ขอบรองเท้าข้าหายไปครึ่งหนึ่งแล้ว', 'รองเท้าคู่นี้เพิ่งซื้อ'), say(K, 'ข้ายังแยกให้มันไม่เป็น … ว่าใครเป็นใคร ขอเวลาข้าอีกหน่อย')]);
      set(g, 'olwen3', 2); return 'done';
    }

    /* ---------- 4 · to the teacher's door ----------
       LANE: he follows with a handful of courage. Beside an excuse it runs down by one a step, and by one on every eighth step anywhere. A tap of the hammer on the milestone gives two back, once. */
    const LANE = ['#############', '#...........#', '#.#.#...#.#.#', '#...........#', '.............', '#...........#', '#.#.#...#.#.#', '#...........#', '#############'], EVERY = 8;
    const EXCUSES = [{ id: 'inn', c: 3, r: 3, icon: '🍺', name: 'ลังเหล้าหลังโรงเตี๊ยม', say: 'ขอจิบเดียว … เสียงข้าจะได้ไม่แหบ' }, { id: 'well', c: 6, r: 5, icon: '🪣', name: 'บ่อน้ำ', say: 'ล้างหน้าก่อนดีไหม ไปหาครูหน้าเปื้อนแบบนี้' }, { id: 'bag', c: 7, r: 2, icon: '👓', name: 'ม้านั่งที่เขาวางแว่นไว้', say: 'เดี๋ยว ข้าลืมแว่น … ข้าไม่มีแว่นนี่' }, { id: 'kids', c: 9, r: 4, icon: '🐈', name: 'แมวของโรงเรียน', say: 'ดูแมวตัวนี้สิ มันท่าทางมีเรื่องจะเล่า' }];
    const STONE = [2, 7], MIRA = [11, 4], heart = g => fl(g, 'olwenNight') === 'heard' ? 6 : 4;
    async function sorry(g, ctx) {
      const T = 'ขอโทษครูมิรา', heard = fl(g, 'olwenNight') === 'heard';
      await ctx.scene(T, [tell('โอลเวนโกนหนวดไปครึ่งหน้า แล้วลืมอีกครึ่งหนึ่ง เขายืนอยู่ปลายทางหลังโรงเรียนมาตั้งแต่เช้า'), say(K, 'ห้องทดลองของมิราไหม้ไปครึ่งหนึ่ง คืนเดียวกันนั่นแหละ … นางยังเรียกข้าว่าอาจารย์อยู่เลย'), say('hero', 'นางรู้ไหมว่าไฟมาจากไหน'), say(K, 'ข้าเล่าให้นางฟังแล้ว สามแบบ'), heard ? say(K, 'คนคัดลอกฝากมาถามว่าข้าจะเล่าแบบที่สี่ให้นางฟังเมื่อไร ข้าหมดทางเลี่ยงแล้ว ฮึก') : say(K, 'บางทีวันนี้อาจไม่ใช่วันดี เจ้าว่าไหม'), sibling('ไปกันเถอะ เราเดินไปด้วย', 'เราเดินไปด้วยไง')]);
      const v = await lane(g, ctx); if (v !== 'truth' && v !== 'half') return 'skip'; set(g, 'olwenSorry', v); ctx.passTime(2);
      await ctx.scene(T, [tell('ครูมิราวางชอล์กลง เช็ดมือกับผ้ากันเปื้อน ยังไม่ทันได้ทัก'), say('mira', 'อาจารย์โอลเวน มาถึงนี่เลยหรือคะ'), ...(v === 'truth' ? [say(K, 'ข้าวาดวงนั้นเกินไปหนึ่งเส้น ไม่มีลม ไม่มีตะเกียง ข้าอยากเห็นมันใหญ่ แล้วข้าก็ยืนดูมัน ครึ่งห้องของเจ้าอยู่หลังกำแพงนั้น'), tell('ในห้องเรียนมีเสียงเด็กท่องสูตรคูณดังออกมา ไม่มีใครพูดอะไรจนจบแม่สาม'), say('mira', 'หนูรอฟังประโยคนี้มานานมากค่ะ'), say(K, 'เจ้ารู้อยู่แล้ว'), say('mira', 'หนูอ่านวงเวทเป็นนะคะ อาจารย์เป็นคนสอน')] : [say(K, 'เรื่องไฟคืนนั้น … ตะเกียงมันล้ม … ข้าน่าจะเก็บมันให้ดีกว่านี้'), tell('ครูมิรามองเขาอยู่ครู่หนึ่ง เหมือนอ่านการบ้านที่เขียนมาไม่ครบ'), say('mira', 'ค่ะ … ตะเกียง'), say(K, 'ข้าขอโทษนะ'), say('mira', 'หนูรับคำขอโทษไว้ค่ะ ส่วนที่เหลือ … ไว้อาจารย์พร้อมเมื่อไรก็มาเล่าได้')])]);
      await ctx.scene(T, v === 'truth' ? [tell('ขากลับโอลเวนเดินเร็วกว่าขามา เขาเทขวดทิ้งไปครึ่งหนึ่ง คิดดู แล้วเก็บอีกครึ่งไว้'), say(K, 'ถ้าเจ้าเรียก ข้าจะมา ไม่ต้องให้เหตุผลยาว ข้าแก้ตัวมาพอแล้วทั้งชีวิต')] : [tell('ขากลับเขาไม่พูดเลยจนถึงบ่อน้ำ'), say(K, 'ข้าทำได้แค่ครึ่งเดียว'), say('hero', 'เมื่อวานเจ้ายังทำไม่ได้สักส่วนเลย'), say(K, '… ถ้าเจ้าเรียก ข้าจะมา เรื่องนั้นข้าพูดได้เต็มปาก')]);
      set(g, 'olwen4', 2); (g.village.levelUnlocks ||= []).push({ level: 'quest', title: 'เควส · ' + T, cards: [{ group: 'combat', id: 'callOlwen', n: 1 }] }); return 'done';
    }
    /* what a step costs him; tools/test-olwen.cjs walks with the same numbers */
    const costAt = (n, p) => (EXCUSES.some(x => around([x.c, x.r], p)) ? 1 : 0) + (n % EVERY === 0 ? 1 : 0);
    function lane(g, ctx) {
      let n = 0, left = heart(g), tapped = false, told = new Set();
      return ctx.area({ title: 'ทางหลังโรงเรียนเฟิร์นเวล', sub: `พาโอลเวนไปถึงครูมิราตอนที่ใจเขายังเหลือ · ใกล้ข้ออ้างใจลดก้าวละ 1 และทุก ${EVERY} ก้าวลดอีก 1`, biome: 'forest', seed: 7853, dang: 0, foes: [], map: LANE, lit: true, pace: .01, start: { c: 0, r: 4 }, status: () => ` · ใจของโอลเวน ${'●'.repeat(Math.max(0, left))}${left <= 0 ? 'หมดแล้ว' : ''}`,
        spots: [...EXCUSES.map(x => ({ id: x.id, c: x.c, r: x.r, icon: x.icon, name: x.name, async run() { ctx.say('<b>โอลเวน</b>: ' + x.say, 4000); return 'back' } })),
          { id: 'stone', c: STONE[0], r: STONE[1], icon: '🔨', name: 'หลักหินริมทาง · ให้เขาเคาะค้อน', async run() { if (!tapped) { tapped = true; left += 2 } ctx.say(tapped && left > 0 ? 'เขาเคาะค้อนของพ่อกับหลักหินสามที เสียงใสและตรงจังหวะ <b>ใจกลับมา</b>' : 'เสียงเงียบไปแล้ว', 4000); return 'back' } },
          { id: 'mira', c: MIRA[0], r: MIRA[1], icon: '📖', name: 'ครูมิราหน้าห้องเรียน', run: async () => 'finish:' + (left > 0 ? 'truth' : 'half') }],
        onStep(pos) {
          n++; const was = left; left = Math.max(0, left - costAt(n, pos)); const x = EXCUSES.find(x => around([x.c, x.r], pos)); if (x && !told.has(x.id)) { told.add(x.id); ctx.say('<b>โอลเวน</b>: ' + x.say, 3500) }
          if (was > 0 && left <= 0) ctx.say('โอลเวนหยุดเดิน แล้วเดินต่อโดยมองแต่ปลายเท้า <b>ใจเขาหมดแล้ว</b> เขาคงพูดได้ไม่ครบ', 5000); return null } });
    }

    /* ---------- 5 · the fire that keeps time ---------- */
    async function road(g, ctx) {
      const T = 'ไฟที่นับจังหวะ', truth = fl(g, 'olwenSorry') === 'truth';
      await ctx.scene(T, [tell('คนอพยพเดินต่อกันบนถนนเชิงเขายาวจนมองไม่เห็นหัวแถว ข้างบนมีช่องเขาสามช่อง และมีเสียงหอนกำลังลงมา'), say(K, 'เท็กเซียจะเปิดทางเขาให้คนพวกนี้ ถ้ามีใครกันช่องไว้ได้จนแถวผ่าน'), say('hero', 'เจ้าเผาทั้งเขาได้'), truth ? say(K, 'ได้ แล้วข้าก็จะหลับไปอีกหลายวัน กับมีรอยไหม้ใหม่ให้เล่าไม่ตรงกัน … ไม่เอาแล้ว') : say(K, 'นั่นสิ ข้าทำได้ … มันจะง่ายกว่าเยอะเลย'), truth ? say(K, 'บอกจังหวะข้ามา ข้าจะจุดทีละช่อง') : say('hero', 'ลองทีละช่องก่อน เราบอกจังหวะให้')]);
      if (await ctx.battle('blightWolf', .6, { n: 4, obj: '', scene: truth ? 'olwenRoad' : 'olwenRoadShaky' }) !== 'win') { ctx.toast('แถวคนอพยพหยุดรออยู่หลังโขดหิน ฝูงถอยขึ้นไปบนเขา กลับไปกันช่องใหม่ได้'); return 'lost' }
      const all = ctx.last()?.wonBy === 'beat'; set(g, 'olwenEnd', all ? 'all' : 'some'); ctx.passTime(all ? 3 : 8);
      await ctx.scene(T, all ? [tell('ไฟดวงสุดท้ายดับตรงที่เขาบอกให้ดับ หญ้าสองข้างทางยังเขียวอยู่ คนท้ายแถวเดินผ่านไปโดยไม่รู้ว่าเคยมีไฟ'), say(K, 'นับครบ … ฮึก'), say('hero', 'เมื่อกี้เจ้ายืนอยู่กลางไฟกับเราเลยนะ'), say(K, 'แล้วมันไหม้เจ้าไหม'), tell('คุณก้มดูรองเท้า ไม่มีรอยสักนิด'), say(K, 'มันจำพวกเจ้าได้แล้ว')] : [tell('ทั้งเขาสว่างขึ้นพร้อมกัน แล้วมืดลงพร้อมกัน แถวคนอพยพผ่านไปได้ครบ โอลเวนนั่งลงบนหิน หลับตา แล้วไม่ตื่น'), sibling('เขายังหายใจอยู่ แค่ … หลับลึกมาก', 'เขาตัวอุ่นมากเลย แต่ปลุกไม่ตื่น'), tell('พวกคุณหามเขาลงมา เขาตื่นในคืนต่อมา ถามคำแรกว่าไหม้ไปกี่ปีก'), say('hero', 'ไม่มีใครเป็นอะไร'), say(K, '… คราวหน้าข้าจะนับให้ครบ')]);
      await ctx.scene(T, [tell('หญิงเท็กเซียคนหนึ่งเดินลงมาจากช่องเขา เธอไม่ได้ก้มหัวให้ใคร แค่ยกไม้กั้นทางออกวางไว้ข้างถนน'), say('sqOlTexia', 'ทางเปิดแล้ว ใครจะขึ้นมาก็ขึ้นมา … ส่วนพวกเจ้า ตอนลงเหมือง คนของเราจะไปยันปากทางให้'), tell('โอลเวนแขวนค้อนของพ่อกลับที่เอว คราวนี้หันหัวค้อนออกข้างนอก'), say(K, 'พ่อข้าห้อยมันแบบนี้ เวลาจะไปทำงาน')]);
      set(g, 'olwen5', 2); ctx.rep('village', all ? 2 : 1, 'โอลเวนกันช่องเขาให้คนอพยพ'); return 'done';
    }

    /* ---------- when each part is open ---------- */
    const mid = g => !at(g, 'climax'), noEnd = g => !story(g, 'ending'), war = g => MS()?.war?.(g) ?? 0;
    const p3 = g => mid(g) && at(g, 'release') && done(g, 'olwen2') && !fl(g, 'olwen3') && travels(g, K), p4 = g => at(g, 'chase') && noEnd(g) && done(g, 'olwen3') && !fl(g, 'olwen4') && travels(g, K), p5 = g => at(g, 'climax') && noEnd(g) && done(g, 'olwen4') && !fl(g, 'olwen5') && travels(g, K);
    const who = 'โอลเวน', STEPS = [
      { id: 'olwenWing', quest: 'ปีกเดียวที่ไหม้', person: 'ปีกหอสมุดที่ไหม้', town: 'lakenhold', walk: true, on: g => at(g, 'free') && mid(g) && !fl(g, 'olwen1') && travels(g, K), goal: 'ไปดูปีกหอสมุดที่ไหม้ในชอราซากับโอลเวน', hint: 'ลานหอคอยเวทในชอราซา · ' + soon('fourth', UNLOCK, who), play: withO(wing) },
      { id: 'olwenLetter', quest: 'จดหมายจากเท็กเซีย', person: 'ทางขึ้นเชิงเขาเท็กเซีย', town: 'thornwatch', walk: true, on: g => at(g, 'signs') && mid(g) && war(g) >= 2 && done(g, 'olwen1') && !fl(g, 'olwen2') && travels(g, K), goal: 'ไปพูดกับผู้เกณฑ์คนที่เชิงเขากับโอลเวน', hint: 'ประตูชายป่าธอร์นวอตช์ · ' + soon('word', UNLOCK, who), play: withO(letter) },
      { id: 'olwenForgeWait', quest: 'ค้อนของพ่อ', on: g => p3(g) && !close7(g), goal: 'โอลเวนพูดถึงเตาของพ่อ แล้วเปลี่ยนเรื่อง', hint: NEAR, play: skip },
      { id: 'olwenForge', quest: 'ค้อนของพ่อ', person: 'เตาหลอมเก่าเชิงเขา', town: 'thornwatch', walk: true, on: g => p3(g) && close7(g), goal: 'ไปซ่อมเตาหลอมของพ่อโอลเวน', hint: 'ประตูชายป่าธอร์นวอตช์ · ' + soon('ember', UNLOCK, who), play: withO(forge) },
      { id: 'olwenSorryWait', quest: 'ขอโทษครูมิรา', on: g => p4(g) && !close7(g), goal: 'โอลเวนซ้อมพูดอะไรบางอย่างกับแก้วเปล่า', hint: NEAR, play: skip },
      { id: 'olwenSorry', quest: 'ขอโทษครูมิรา', place: 'schoolLane', placeName: 'ทางหลังโรงเรียนเฟิร์นเวล', on: g => p4(g) && close7(g), goal: 'พาโอลเวนไปหาครูมิรา', hint: 'ทางเดินใกล้เฟิร์นเวล · จบตอนนี้ได้การ์ดต่อสู้ "เรียกโอลเวน"', play: withO(sorry) },
      { id: 'olwenRoadWait', quest: 'ไฟที่นับจังหวะ', on: g => p5(g) && !close7(g), goal: 'โอลเวนนั่งนับอะไรในใจอยู่คนเดียวทุกคืน', hint: NEAR, play: skip },
      { id: 'olwenRoad', quest: 'ไฟที่นับจังหวะ', person: 'ช่องเขาที่คนอพยพผ่าน', town: 'thornwatch', walk: true, on: g => p5(g) && close7(g), goal: 'ไปกันช่องเขาให้คนอพยพกับโอลเวน ก่อนลงศึกสุดท้าย', hint: 'ที่พักพรานนำทางในธอร์นวอตช์ · จบตอนนี้โอลเวนได้ค้อนของพ่อ', play: withO(road) }
    ];
    const Q = ['ปีกเดียวที่ไหม้', 'จดหมายจากเท็กเซีย', 'ค้อนของพ่อ', 'ขอโทษครูมิรา', 'ไฟที่นับจังหวะ'];
    return {
      STEPS, UNLOCK, WING, SAW, COPYIST, BENCH, DOOR, HIC, SLOPE, SUN, SIGNS, MAN, TURNBACK, LANE, EXCUSES, STONE, MIRA, heart, costAt,
      TEAM: Object.fromEntries(Q.map(q => [q, who])), TIE: { ...Object.fromEntries(Q.map(q => [q, 'expands'])), 'จดหมายจากเท็กเซีย': 'changes', 'ไฟที่นับจังหวะ': 'changes' }, ASK: {},
      SPEAKERS: { sqOlCopy: { name: 'คนคัดลอกชรา', color: '#d8c8a0' }, sqOlRecruit: { name: 'ผู้เกณฑ์คน', color: '#a8b8d8' }, sqOlTexia: { name: 'หญิงเท็กเซีย', color: '#d0b090' }, olwen: { name: 'โอลเวน', color: '#e0b080' }, mira: { name: 'ครูมิรา', color: '#a8c0e8' } }, PLACES: { schoolLane: [1, 2, 'fernvale'] },
      epilogue(g) {
        if (!done(g, 'olwen5')) return [];
        return [{ who: null, text: fl(g, 'olwenEnd') === 'all' ? 'โอลเวนกลับไปจุดเตาของพ่อทุกฤดูหนาว เด็กเชิงเขามานั่งฟังเรื่องไฟไหม้หอสมุด เขาเล่าเหมือนเดิมทุกครั้ง' : 'โอลเวนยังหลับลึกเป็นบางคืน แต่ทุกครั้งที่ตื่นมา เขาจะถามก่อนว่าทุกคนอยู่ครบไหม แล้วค่อยถามหาขวด' }, ...(fl(g, 'olwenSorry') === 'truth' ? [{ who: null, text: 'ครูมิราแขวนแผ่นวงเวทเก่าไว้หลังห้องเรียน เส้นนอกสุดถูกลบออกแล้ว ใต้นั้นมีลายมือของคนสองคน' }] : [])];
      }
    };
  };
  root.OlwenQuests = make; if (typeof module !== 'undefined' && module.exports) module.exports = make;
})(typeof window !== 'undefined' ? window : globalThis);
