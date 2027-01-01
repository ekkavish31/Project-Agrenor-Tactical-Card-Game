/* v98.1802 · LUNA'S QUEST — "หน้าที่ไม่ควรมีใครอ่าน", five parts (outline and rewards approved 31 Dec 2026). js/side-quests.js calls this once with its helpers and joins the tables that come back (like js/quests-ren-berg.js).
     1 "ซากแห่งแรก"          sq_luna1 0 → 2 · sq_lunaPages 'all' | 'calm' | 'fell' (how the copying in the fight went)
     2 "จดหมายจากสถาบัน"     sq_luna2 0 → 1 (the room is seen) → 2 · sq_lunaSpy 'caught' | 'late' (the wrong person was named first)
     3 "สมุดที่ถูกยึด"         sq_luna3 0 → 2 · sq_lunaBook 'swap' (a wrongly written copy lies in its place) | 'took' (they know it is gone) · as a Rogue she comes in and sees where the guards go next
     4 "ตีพิมพ์หรือเผา"        sq_luna4 0 → 2 · lunaChoice publish | share | hold (takes the place of the crossroad 'luna'; read by js/endings.js, js/village-lines.js) · card callLuna
     5 "อ่านจากข้างใน"        sq_luna5 0 → 2 · sq_lunaHeld (she was taken the night before: two of late, took, publish) · sq_lunaEnd 'free' | 'late' (she fell over the circuit: no full form)
   Parts 3 to 5 ask for closeness +7. Every part gives its unlock whichever way it ends (js/progression.js allyLearned), except the full form. Every choice is made by walking. */
(function (root) {
  'use strict';
  const make = h => {
    const { fl, set, at, num, say, tell, sibling, travels, story, MS, hexDist, soon } = h, K = 'luna', close7 = g => h.close7(g, K);
    const NEAR = 'ความสัมพันธ์กับลูน่าต้องถึง +7 · คุยเรื่องลายกับเธอหรือให้ของที่เธอชอบ', skip = async () => 'skip', done = (g, k) => num(fl(g, k)) === 2;
    const withL = f => (g, ctx) => travels(g, K) ? f(g, ctx) : (ctx.toast('ต้องพาลูน่ามาด้วย มีเธอคนเดียวที่อ่านลายพวกนี้ออก'), 'skip');
    const UNLOCK = { circuit: ['สถานะ', 'อ่านวงจร', 'เห็นแผนตาถัดไปของศัตรูที่แรงที่สุด ว่าจะไปไหนและตีใคร'], glow: ['สกิล', 'แสงจากหน้ากระดาษ', 'ระยะ 4 ช่อง ดาเมจ 12 และใช้ท่าพิเศษไม่ได้ 1 ตา ตัวที่ติดกันโดนด้วย'], flip: ['สกิล', 'หน้าที่สลับ', 'ศัตรู 1 ตัวหันหลังให้คุณทันที'], book: ['อุปกรณ์ประจำตัว', 'สมุดปกใหม่', 'โจมตี +2 HP สูงสุด +2'], circuitFull: ['สกิลขั้นเต็ม', 'อ่านวงจร', 'ยกเลิกท่าที่อ่านเจอได้ 2 ครั้งต่อศึก'] };
    /* what followed her here: with two of these the men of the supply office find her first */
    const trouble = g => [fl(g, 'lunaSpy') === 'late', fl(g, 'lunaBook') === 'took', story(g, 'lunaChoice') === 'publish'].filter(Boolean).length;
    /* is she a Rogue now (any of her class cards)? */
    const rogue = g => { try { const P = root.Progression; return P.jobsOf(P.personOf(g, K)).cards.includes('rogue') } catch (e) { return false } };

    /* ---------- 1 · the first ruin ---------- */
    async function ruin(g, ctx) {
      const T = 'ซากแห่งแรก';
      await ctx.scene(T, [tell('ลูน่าเดินชนต้นไม้เป็นครั้งที่สาม เธออ่านแผนที่กลับหัวอยู่ และไม่ยอมรับว่ามันกลับหัว'), say(K, 'ตรงนี้ ข้างใต้เนินนี้แหละ! สำนักบนผิวดินน่ะมีคนคัดลายไปหมดแล้ว แต่ห้องนี้ไม่มีใครลงมาเลย'), sibling('เพราะมันอันตรายหรือเปล่า', 'ไม่มีใครลงมา … เพราะอะไรล่ะ'), say(K, 'เพราะบันไดมันแคบ!'), tell('บันไดไม่ได้แคบเลย')]);
      if (await ctx.battle('golem', .5, { n: 3, obj: '', scene: 'lunaRuin' }) !== 'win') { ctx.toast('ลูน่ากอดสมุดวิ่งนำทุกคนขึ้นบันไดมาก่อน ลายยังอยู่บนผนัง กลับลงไปใหม่ได้'); return 'lost' }
      const by = ctx.last()?.wonBy, v = by === 'open' ? 'all' : by === 'fell' ? 'fell' : 'calm'; set(g, 'lunaPages', v);
      await ctx.scene(T, [tell(v === 'all' ? 'หินทุกก้อนหยุดกลางก้าว ลูน่ายังเขียนต่ออีกครึ่งบรรทัดกว่าจะเงยหน้าขึ้นมาเห็น' : v === 'fell' ? 'ลูน่าลุกขึ้นนั่ง มีรอยหมึกพาดแก้มเพราะเธอล้มทับสมุดของตัวเอง เธอนับหน้ากระดาษก่อนจะนับแผล' : 'หินล้มหมดก่อนลายจะครบ ลูน่าคัดที่เหลือเงียบ ๆ โดยมีคุณถือตะเกียงให้'),
        say(K, 'ลายมันไม่ใช่ลวดลาย มันเป็นคำสั่ง! เดินไปตรงนี้ หันทางนี้ ฟาดตอนนี้ … ใครเขียนเป็นก็สั่งหินได้ ใครอ่านเป็นก็รู้ก่อนมันขยับ'), say('hero', 'งั้นคราวหน้าเจ้าไปยืนข้างหน้าสิ'),
        tell('ลูน่าก้าวออกไปยืนหน้าสุดจริง ๆ ก้อนหินขนาดกำปั้นหล่นจากเพดานโดนไหล่ เธอล้มลงไปนั่งทันที'), say(K, '… ข้าอ่านออกนะว่ามันจะหล่น'), say('hero', 'แล้วทำไมไม่หลบ'), say(K, 'อ่านออกกับหลบทันมันคนละวิชากัน ข้าขอยืนข้างหลังก็แล้วกัน'),
        tell('หน้าสุดท้ายที่เธอคัดมามีลายหนึ่งที่ไม่เหมือนหน้าอื่น เธอพลิกข้ามไปเร็วมาก'), say(K, 'หน้านั้นข้ายังอ่านไม่ออก … คงไม่มีอะไรหรอก')]);
      set(g, 'luna1', 2); return 'done';
    }

    /* ---------- 2 · the letter of the institute ----------
       ROOM: three marks in her room say what the visitor is like; three people in the inn each show two things. Only one fits all: walk to somebody once to look, again to name them. */
    const ROOM = ['#############', '#.....#.....#', '#.....#.....#', '#.....#.....#', '.............', '#.....#.....#', '#.....#.....#', '#.....#.....#', '#############'];
    const CLUES = [{ id: 'latch', c: 2, r: 1, icon: '🪟', name: 'สลักหน้าต่าง', text: 'รอยงัดเฉียงจากขวาไปซ้าย <b>คนงัดถนัดมือซ้าย</b>' }, { id: 'wax', c: 5, r: 2, icon: '🕯️', name: 'หยดขี้ผึ้งบนโต๊ะ', text: 'ขี้ผึ้งสีน้ำเงินหยดหนึ่ง เทียนของโรงแรมสีเหลืองทุกเล่ม <b>คนนี้พกเทียนมาเอง</b>' }, { id: 'shelf', c: 2, r: 7, icon: '📚', name: 'ชั้นหนังสือ', text: 'เหรียญเงินบนชั้นยังอยู่ครบ หายไปแค่กระดาษคัดลาย <b>ไม่ใช่ขโมย คนนี้รู้ว่ามาหาอะไร</b>' }];
    const GUESTS = [{ id: 'maid', c: 8, r: 1, icon: '🧹', name: 'คนดูแลห้องพัก', text: 'เธอหยิบไม้กวาดด้วย<b>มือขวา</b> ในกระเป๋าผ้ากันเปื้อนมีเทียนสีเหลืองสองเล่ม' }, { id: 'clerk', c: 11, r: 4, icon: '🧾', name: 'เสมียนที่นั่งกินซุป', text: 'เขาตักซุปด้วย<b>มือซ้าย</b> ข้างจานมีตะเกียงน้ำมัน เขาบ่นว่าควันเทียนทำให้จาม' }, { id: 'envoy', c: 8, r: 7, icon: '📜', name: 'คนของสถาบัน', text: 'เขาเซ็นใบเสร็จด้วย<b>มือซ้าย</b> ปลายแขนเสื้อมีขี้ผึ้งสีน้ำเงินแห้งติดอยู่' }];
    async function letter(g, ctx) {
      const T = 'จดหมายจากสถาบัน';
      if (!fl(g, 'luna2')) {
        await ctx.scene(T, [tell('ห้องที่ลูน่าเช่าไว้ในชอราซาเปิดอ้าอยู่ ที่นอนถูกพลิก กระดาษเต็มพื้น เธอยืนอยู่กลางห้องโดยไม่แตะอะไรเลย'), say(K, 'ข้าไม่ได้ทำรกเองนะ … คราวนี้น่ะ'), tell('บนหมอนมีจดหมายตราสถาบันจากเมืองหลวง วางไว้อย่างเรียบร้อยผิดกับทั้งห้อง'), say(K, '"ทุนวิจัยสามปี แลกกับสิทธิ์ในงานทุกหน้า ทั้งที่เขียนแล้วและยังไม่ได้เขียน" … สามปีเชียวนะ! ข้าไม่ต้องกินขนมปังค้างคืนอีกเลย'), say('hero', 'แล้วทำไมต้องค้นห้องก่อนถาม'), tell('ลูน่าอ่านจดหมายอีกรอบ คราวนี้ช้าลง')]);
        set(g, 'luna2', 1);
      }
      const v = await room(g, ctx); if (v !== 'caught' && v !== 'late') return 'skip'; set(g, 'lunaSpy', v); ctx.passTime(2);
      await ctx.scene(T, v === 'caught' ? [tell('คนของสถาบันมองแขนเสื้อตัวเอง แล้วหัวเราะแห้ง ๆ เขาวางกระดาษคัดลายปึกหนึ่งลงบนโต๊ะ'), say('sqEnvoy', 'ข้าได้รับคำสั่งให้ดูก่อนว่างานคุ้มค่าทุนไหม'), say(K, 'แล้วคุ้มไหม'), say('sqEnvoy', '… ข้าอ่านไม่ออกสักหน้า เงินทุนนี้ไม่ได้มาจากสถาบันนะ มาจากสำนักตรวจเสบียงหลวง ข้าเองก็ไม่รู้ว่าคนดูแลข้าวสารจะเอาลายโบราณไปทำอะไร')]
        : [tell('คนที่ถูกชี้ตัวยืนงงอยู่กลางโรงแรม ระหว่างที่คุณขอโทษ มีคนเดินสวนออกประตูหลังไปเงียบ ๆ พื้นตรงนั้นมีขี้ผึ้งสีน้ำเงินหนึ่งหยด'), say(K, 'คนของสถาบัน! … เขาเอาหน้าที่ข้าคัดจากซากไปด้วย'), tell('ในถังขยะมีซองเปล่าที่เขาทิ้งไว้ ตราด้านในไม่ใช่ของสถาบัน แต่เป็นของสำนักตรวจเสบียงหลวง')]);
      await ctx.scene(T, [tell('ลูน่าพับจดหมายเป็นนก แล้ววางไว้บนขอบหน้าต่างที่ถูกงัด'), say(K, 'ข้าอยากให้ใครสักคนอ่านงานข้ามาตลอด … ไม่คิดว่าคนแรกที่อ่านจะเข้ามาทางหน้าต่าง'), say(K, 'ข้าไม่ตอบจดหมาย แต่ขอเก็บตราไว้ มันเรืองแสงด้วยนะ ดูสิ!')]);
      set(g, 'luna2', 2); return 'done';
    }
    function room(g, ctx) {
      const seen = new Set(), met = new Set();
      return ctx.area({ title: 'ห้องของลูน่าในโรงแรม', sub: 'ดูร่องรอยสามจุดในห้องทางซ้าย แล้วเดินไปดูแขกทางขวาทีละคน · เดินไปหาคนเดิมอีกครั้งคือชี้ตัว', biome: 'mine', seed: 7831, dang: 0, foes: [], map: ROOM, lit: true, pace: .01, start: { c: 0, r: 4 }, status: () => ` · ร่องรอย ${seen.size}/3 · ดูแขกแล้ว ${met.size}/3`,
        spots: [...CLUES.map(x => ({ id: x.id, c: x.c, r: x.r, icon: x.icon, name: x.name, async run() { seen.add(x.id); ctx.say(x.text, 6500); return 'back' } })),
          ...GUESTS.map(x => ({ id: x.id, c: x.c, r: x.r, icon: x.icon, name: x.name, async run() {
            if (!met.has(x.id)) { met.add(x.id); ctx.say(x.text + (seen.size === 3 ? ' · เดินไปหาอีกครั้งเพื่อชี้ตัว' : ''), 6500); return 'back' }
            if (seen.size < 3) { ctx.say('<b>ลูน่า</b>: ยังดูในห้องข้าไม่ครบเลย ข้าไม่อยากชี้ผิดคน · ' + x.text, 5500); return 'back' }
            return x.id === 'envoy' ? 'finish:caught' : 'finish:late' } }))], onStep: () => null });
    }

    /* ---------- 3 · the book that was taken ----------
       ARCHIVE: two guards walk a cell for every step of ours; the cell they stand on and the next one are seen. Three times seen = out.
       the shelf (upper right) has the book; with the stamp of the desk (lower right) first, the false copy can stand in its place. Then back to the door. */
    const ARCHIVE = ['#############', '#...........#', '#.##.###.##.#', '#...........#', '..##.....##.#', '#...........#', '#.##.###.##.#', '#...........#', '#############'], SHELF = [11, 1], STAMP = [11, 7], DOOR = [0, 4], LIVES = 3;
    const line = (r, a, b) => { const L = []; for (let c = a; c <= b; c++) L.push([c, r]); for (let c = b - 1; c > a; c--) L.push([c, r]); return L }, WATCH = [line(3, 2, 10), [...line(5, 2, 10).slice(8), ...line(5, 2, 10).slice(0, 8)]], where = (i, n) => WATCH[i][n % WATCH[i].length];
    async function archive(g, ctx) {
      const T = 'สมุดที่ถูกยึด', in_ = rogue(g);
      await ctx.scene(T, [tell('ลูน่ากลับมาจากตลาดมือเปล่า ปกติเธอไม่เคยเดินโดยไม่มีสมุดหนีบอยู่ใต้แขน'), say(K, 'ทหารสองคน มีหมายประทับตราด้วย "ยึดเพื่อความปลอดภัยของเสบียง" สมุดข้าเกี่ยวอะไรกับเสบียง!'), say(K, 'เขาเก็บไว้ในห้องเอกสารของชอราซา รอส่งขึ้นเกวียนพรุ่งนี้'), tell('เธอหยิบสมุดอีกเล่มออกมาจากก้นกระเป๋า ปกเหมือนกันทุกอย่าง'),
        say(K, 'เล่มนี้ข้าคัดเมื่อคืน ผิดทุกหน้า หน้าละเส้นเดียว ใครเอาไปใช้ หินจะเดินชนกำแพงทั้งวัน'), say('hero', 'เจ้าเตรียมไว้ก่อนเขามายึดหรือ'), say(K, 'ข้าอ่านออกนี่ ว่าเขาจะมา'),
        in_ ? say(K, 'ข้าเข้าไปด้วย ฝึกเดินเบามาทั้งสัปดาห์แล้ว ข้าจะบอกเองว่ายามจะก้าวไปไหน') : say(K, 'ข้าเดินชนเก้าอี้แน่ ๆ ข้ารออยู่ใต้หน้าต่างนะ แบบแปลนห้องอยู่นี่ ชั้นเก็บของยึดอยู่ขวาบน โต๊ะตราประทับอยู่ขวาล่าง')]);
      const v = await sneak(g, ctx, in_); if (v === 'out') { ctx.toast('ยามพาคุณเดินออกมาส่งถึงประตู สมุดยังอยู่ข้างใน รอให้เปลี่ยนเวรแล้วเข้าไปใหม่ได้'); return 'skip' } if (v !== 'swap' && v !== 'took') return 'skip';
      set(g, 'lunaBook', v); ctx.passTime(4);
      await ctx.scene(T, v === 'swap' ? [tell('เช้าวันรุ่งขึ้น เกวียนออกจากชอราซาตรงเวลา บนเกวียนมีสมุดปกเก่าเล่มหนึ่งห่อผ้าอย่างดี มียามเฝ้าสองคน'), say(K, 'ลาก่อนนะ เล่มที่ผิดทุกหน้า'), tell('เธอโบกมือให้เกวียนจนลับตา')] : [tell('เช้าวันรุ่งขึ้น ระฆังหน้าห้องเอกสารดังไม่หยุด ยามค้นกระเป๋าทุกคนที่ผ่านประตูเมือง'), say(K, 'เขารู้แล้วว่าหาย … ก็ได้เล่มจริงคืนมานี่นา ใช่ไหม'), tell('สมุดเล่มจริงอยู่ในเสื้อคลุมของเธอ เธอเดินหลังตรงผิดปกติตลอดทาง')]);
      await ctx.scene(T, [tell('คืนนั้นเธอเปิดสมุดไปที่หน้าสุดท้าย หน้าที่เธอเคยพลิกข้าม มีคนอื่นเขียนตัวเลขไว้ที่มุมกระดาษด้วยดินสอ'), say(K, 'เป็นความลึก นับเป็นขั้นบันได … มีคนอ่านหน้านี้ออกก่อนข้า')]);
      set(g, 'luna3', 2); return 'done';
    }
    function sneak(g, ctx, in_) {
      let n = 0, seen = 0, calm = 0, stamp = false, book = '';
      return ctx.area({ title: 'ห้องเอกสารของชอราซา', sub: 'เอาสมุดจากชั้นขวาบนแล้วกลับออกประตูซ้าย · ประทับตราที่โต๊ะขวาล่างก่อน จะวางเล่มปลอมแทนได้ · ยามเห็นช่องที่ยืนและช่องถัดไป' + (in_ ? ' · ลูน่าชี้ให้ดูว่ายามจะก้าวไปไหน' : ''), biome: 'mine', seed: 7832, dang: 0, foes: [], map: ARCHIVE, lit: true, pace: .01, start: { c: DOOR[0], r: DOOR[1] }, status: () => ` · ${book ? 'ได้สมุดแล้ว กลับไปที่ประตู' : stamp ? 'ประทับตราแล้ว ไปที่ชั้นขวาบน' : 'ยังไม่ได้สมุด'} · ถูกเห็น ${seen}/${LIVES}`,
        spots: [{ id: 'stamp', c: STAMP[0], r: STAMP[1], icon: '🖋️', name: 'โต๊ะตราประทับ', async run() { if (book) { ctx.say('ได้สมุดมาแล้ว ไม่ต้องใช้ตราอีก'); return 'back' } stamp = true; ctx.say('ตราของห้องเอกสารอยู่บนปกเล่มปลอมแล้ว <b>วางแทนที่ได้เลย</b>', 4500); return 'back' } },
          { id: 'shelf', c: SHELF[0], r: SHELF[1], icon: '📕', name: 'ชั้นของที่ยึดมา', async run() { if (book) { ctx.say('ได้สมุดมาแล้ว รีบกลับประตู'); return 'back' } book = stamp ? 'swap' : 'took'; ctx.say(stamp ? 'หยิบเล่มจริงออก เลื่อนเล่มปลอมเข้าไป ฝุ่นยังอยู่ที่เดิมทุกเม็ด' : 'หยิบเล่มจริงออกมา บนชั้นเหลือช่องว่างรูปสมุดอยู่กลางฝุ่น', 4500); return 'back' } }],
        onStep(pos, live) {
          n++; if (book && pos.c === DOOR[0] && pos.r === DOOR[1]) return 'finish:' + book;
          let hit = false; for (let i = 0; i < WATCH.length; i++) live.drop('n' + i); for (let i = 0; i < WATCH.length; i++) { const a = where(i, n), b = where(i, n + 1); live.put('g' + i, a[0], a[1], { icon: '💂', name: 'ยาม' }); if (in_) live.put('n' + i, b[0], b[1], { icon: '👁️', name: 'ถัดไป' }); if ([a, b].some(x => x[0] === pos.c && x[1] === pos.r)) hit = true }
          if (calm > 0) { calm--; return null }
          if (hit) { seen++; if (seen >= LIVES) return 'finish:out'; calm = 3; ctx.say(in_ ? 'ยามหันมา <b>ลูน่า</b>ทำสมุดเปล่าหล่นอีกฝั่งห้อง เขาเดินไปดู · รีบหลบใน 3 ก้าว' : 'ยามหันมา เสียงไอดังมาจากใต้หน้าต่าง <b>ลูน่า</b>ไอเหมือนคนไม่เคยไอมาก่อน · รีบหลบใน 3 ก้าว', 4500) } return null } });
    }

    /* ---------- 4 · print it or burn it ----------
       HALL: three places to bring the only fair copy to. Whoever gets it, gets it from our own hand. */
    const HALL = ['#############', '#...........#', '#.#.......#.#', '#...........#', '.............', '#...........#', '#.#.......#.#', '#...........#', '#############'];
    async function copy(g, ctx) {
      const T = 'ตีพิมพ์หรือเผา', D = { publish: [11, 4], share: [6, 1], hold: [6, 7] };
      await ctx.scene(T, [tell('ลูน่าปูกระดาษเต็มพื้นพิพิธภัณฑ์ คนเข้าชมต้องเดินอ้อม เธอไม่ได้นอนมาสองคืน'), say(K, 'ซากทุกแห่งในหุบเป็นหน้าเดียวกัน! เหมือนสมุดที่ถูกฉีกออกแล้วเอาไปซ่อนคนละที่ เลขขั้นบันไดบอกว่าหน้าสุดท้ายอยู่ไหน'), tell('เธอวางนิ้วลงตรงกลางแผนที่ ใต้เหมืองดีปแคร์น'), say(K, 'มันไม่ได้เขียนไว้ให้คนอ่านด้วยซ้ำ … มันเขียนไว้ให้คนหยุดอ่าน'),
        say(K, 'ข้าคัดฉบับสมบูรณ์ไว้ฉบับเดียว ข้าถือมันไม่ไหวแล้ว เจ้าเอาไปให้คนที่ควรได้หน่อย คนของโรงพิมพ์รออยู่ ผู้เฝ้าแสงก็รออยู่ … เตาผิงก็ติดไฟอยู่'), say('hero', 'เจ้าอยากให้ข้าเลือกหรือ'), say(K, 'ข้าอยากให้คนที่ไม่ได้เขียนมันเป็นคนเลือก')]);
      const v = await ctx.area({ title: 'โถงพิพิธภัณฑ์ชอราซา', sub: 'ถือสำเนาฉบับเดียวไปให้คนที่คุณเลือก หรือเดินไปที่เตาผิง', biome: 'mine', seed: 7833, dang: 0, foes: [], map: HALL, lit: true, pace: 0, start: { c: 0, r: 4 }, status: () => ' · สำเนาอยู่ในมือคุณ',
        spots: [{ id: 'press', c: D.publish[0], r: D.publish[1], icon: '🖨️', name: 'คนของโรงพิมพ์ · ให้ทุกคนได้อ่าน (ได้ 30 เหรียญ)', run: async () => 'finish:publish' }, { id: 'light', c: D.share[0], r: D.share[1], icon: '🏮', name: 'ผู้เฝ้าแสง · ให้คนที่ไว้ใจได้ช่วยกันอ่าน', run: async () => 'finish:share' }, { id: 'fire', c: D.hold[0], r: D.hold[1], icon: '🔥', name: 'เตาผิง · ไม่ให้ใครได้อ่าน', run: async () => 'finish:hold' }, { id: 'luna', c: 3, r: 4, icon: '📖', name: 'ลูน่า นั่งกอดเข่าอยู่กลางกระดาษ', async run() { ctx.say('<b>ลูน่า</b>: อย่าถามข้า ข้าจะตอบว่าทั้งสามอย่างเลย'); return 'back' } }], onStep: () => null });
      if (!['publish', 'share', 'hold'].includes(v)) return 'skip';
      MS().set(g, 'lunaChoice', v); const lean = k => MS().set(g, 'lean_' + k, num(story(g, 'lean_' + k)) + 1);
      if (v === 'publish') { ctx.S.gold = num(ctx.S.gold) + 30; ctx.rep('crown', 1, 'ลูน่าตีพิมพ์ผลวิจัย'); ctx.rep('supply', 1, 'ลูน่าตีพิมพ์ผลวิจัย'); lean('crown') } if (v === 'share') { MS().set(g, 'mineInfo', num(story(g, 'mineInfo')) + 1); ctx.rep('light', 1, 'แบ่งผลวิจัยกับผู้เฝ้าแสง'); lean('light') } if (v === 'hold') ctx.rep('light', 1, 'ลูน่าเก็บผลวิจัยไว้');
      await ctx.scene(T, v === 'publish' ? [tell('คนของโรงพิมพ์อ่านบรรทัดแรก แล้วรีบวางถุงเงินก่อนที่ใครจะเปลี่ยนใจ เย็นวันนั้นมีคนยืนอ่านหน้าร้านจนล้นออกมาถึงถนน'), say(K, 'เขาอ่านกันอยู่ … คนแปลกหน้าทั้งนั้นเลย'), tell('เธอยิ้มจนถึงตอนที่เห็นทหารเสบียงหลวงต่อแถวซื้ออยู่ด้วยสามคน')] : v === 'share' ? [tell('ผู้เฝ้าแสงรับกระดาษด้วยสองมือ อ่านจนจบโดยไม่พูด แล้วหยิบดินสอเติมเส้นที่ขาดไปเส้นหนึ่ง'), say('sqLight', 'สำนักข้าเก็บครึ่งหลังของหน้านี้ไว้ร้อยปีแล้ว ไม่มีใครเคยเห็นครึ่งแรก'), tell('ลูน่าร้องออกมาดังจนกระดาษปลิว เธอกอดผู้เฝ้าแสงก่อนจะนึกได้ว่ายังไม่รู้ชื่อกัน')]
        : [tell('กระดาษม้วนตัวช้า ๆ ในเตา ลายสว่างขึ้นครั้งหนึ่งก่อนจะเป็นเถ้า ลูน่ายืนดูจนไม่เหลือสีแดง'), say(K, 'สามปี หายไปในสามลมหายใจ'), say(K, '… ข้ายังจำได้ทุกเส้นนะ แต่ตอนนี้มีที่เดียวที่เขาจะมาหามันได้ คือในหัวข้า')]);
      await ctx.scene(T, [tell('คืนนั้นลูน่าฉีกมุมกระดาษเปล่าให้คุณแผ่นหนึ่ง มีเส้นเดียวลากอยู่กลางแผ่น'), say(K, 'เส้นนี้แปลว่า "มานี่" ลากนิ้วตามแล้วข้าจะรู้ … เมื่อวานข้าลองกับคนขายซุป เขาเดินมาถามว่าใครเรียก')]);
      set(g, 'luna4', 2); (g.village.levelUnlocks ||= []).push({ level: 'quest', title: 'เควส · ' + T, cards: [{ group: 'combat', id: 'callLuna', n: 1 }] }); return 'done';
    }

    /* ---------- 5 · read from the inside ---------- */
    async function inside(g, ctx) {
      const T = 'อ่านจากข้างใน'; if (!fl(g, 'lunaHeld')) set(g, 'lunaHeld', trouble(g) >= 2 ? 'held' : 'free'); const held = fl(g, 'lunaHeld') === 'held', c = story(g, 'lunaChoice');
      await ctx.scene(T, held ? [tell('เช้านี้ที่นอนของลูน่าว่าง สมุดหายไป แต่บนพื้นมีเส้นหมึกเส้นหนึ่งลากไปทางปากเหมือง แล้วก็มีอีกเส้น'), sibling('เธอวาดทางไว้ให้เราตาม!', 'พวกนั้นพาเธอไป … แต่เธอทำหมึกหกมาตลอดทาง'), tell(c === 'publish' ? 'ข้างเส้นหมึกมีหนังสือที่เพิ่งพิมพ์หล่นอยู่เล่มหนึ่ง มีคนขีดเส้นใต้ชื่อคนเขียนไว้' : 'รอยรองเท้าบูตสามคู่เดินขนาบรอยเท้าเล็ก ๆ คู่เดียว ตราบนกระดุมที่ตกอยู่เป็นของสำนักตรวจเสบียงหลวง'), tell('เส้นหมึกหยุดที่ผนังซึ่งไม่มีประตู คุณลากนิ้วตามเส้นที่เธอเคยสอน ผนังเลื่อนออก')]
        : [say(K, 'บันไดนี้ไม่มีในแผนที่ของเหมือง แต่มีในสมุดของข้า สองร้อยสิบสองขั้น'), tell('ลูน่านับทุกขั้นออกเสียง ถึงขั้นที่สองร้อยเธอเริ่มกระซิบ'), say(K, fl(g, 'lunaBook') === 'swap' ? 'ข้างล่างมีคนของคอร์วิน เขาใช้เล่มที่ข้าเขียนผิดอยู่ … ได้ยินไหม เสียงหินเดินชนกำแพง' : 'ข้างล่างมีคนของคอร์วินอยู่แล้ว เขาเริ่มปลุกวงจรโดยไม่รู้ว่ามันสั่งอะไร'), say(K, 'ข้าต้องอ่านจากข้างใน อ่านให้จบ แล้วมันจะไม่มีหน้าถัดไป')]);
      if (await ctx.battle('soldier', .6, { n: 3, obj: '', scene: held ? 'lunaVaultHeld' : 'lunaVault' }) !== 'win') { ctx.toast('ทุกคนถอยขึ้นมาถึงบันไดขั้นแรก แสงข้างล่างยังไม่ดับ กลับลงไปใหม่ได้'); return 'lost' }
      const end = ctx.last()?.wonBy === 'fell' ? 'late' : 'free'; set(g, 'lunaEnd', end); ctx.passTime(3);
      await ctx.scene(T, end === 'free' ? [tell('แสงบนผนังดับลงทีละเส้น จนเหลือเส้นสุดท้ายใต้ปลายนิ้วของลูน่า เธอค้างอยู่อย่างนั้น'), say('hero', 'อ่านจบแล้วหรือ'), say(K, 'เหลือคำเดียว … มันแปลว่า "ลืม"'), tell('เธออ่านคำนั้นออกเสียง ห้องมืดสนิท มีแต่เสียงเธอหัวเราะ'), say(K, 'ข้ายังจำได้หมดเลย! มันใช้กับหินเท่านั้น!')]
        : [tell('ลูน่าลืมตาขึ้นมาบนบันได มือขวาพันผ้าไว้หนา เธอถามถึงวงจรก่อนถามถึงมือ'), say('hero', 'มันดับแล้ว เจ้าอ่านไปได้เกือบหมด'), say(K, 'เกือบ … แปลว่ามันยังเหลืออยู่บรรทัดหนึ่ง'), tell('เธอลองขยับนิ้ว เส้นที่เธอลากในอากาศสั่นจนอ่านไม่ออก'), say(K, 'เจ้าช่วยเขียนแทนข้าไปก่อนได้ไหม ข้าจะบอกทีละเส้น')]);
      await ctx.scene(T, [tell('สมุดเล่มเก่าถูกน้ำหมึกซึมจนเปิดไม่ได้อีก คุณยื่นเล่มใหม่ให้ หน้าแรกยังว่าง'), say(K, 'ปกใหม่ … ข้าไม่เคยมีสมุดที่ไม่ได้ใช้ต่อจากใครเลย'), tell('เธอเขียนชื่อทุกคนในทีมลงหน้าแรก แล้วเขียนต่อท้ายว่า "หน้านี้ใครอ่านก็ได้"')]);
      set(g, 'luna5', 2); ctx.rep('light', end === 'free' ? 2 : 1, 'ลูน่าดับวงจรใต้เหมือง'); return 'done';
    }

    /* ---------- when each part is open ---------- */
    const mid = g => !at(g, 'climax'), noEnd = g => !story(g, 'ending');
    const p3 = g => mid(g) && at(g, 'release') && done(g, 'luna2') && !fl(g, 'luna3') && travels(g, K), p4 = g => at(g, 'chase') && noEnd(g) && done(g, 'luna3') && !fl(g, 'luna4') && travels(g, K), p5 = g => at(g, 'climax') && noEnd(g) && done(g, 'luna4') && !fl(g, 'luna5') && travels(g, K);
    const who = 'ลูน่า', STEPS = [
      { id: 'lunaRuin', quest: 'ซากแห่งแรก', place: 'lunaMound', placeName: 'ซากใต้เนิน', on: g => at(g, 'free') && mid(g) && !fl(g, 'luna1') && travels(g, K), goal: 'ลงไปคัดลายในซากใต้เนินกับลูน่า', hint: 'เนินใกล้ธอร์นวอตช์ · ' + soon('circuit', UNLOCK, who), play: withL(ruin) },
      { id: 'lunaLetter', quest: 'จดหมายจากสถาบัน', person: 'ห้องพักของลูน่า', town: 'lakenhold', walk: true, on: g => at(g, 'signs') && mid(g) && done(g, 'luna1') && num(fl(g, 'luna2')) < 2 && travels(g, K), goal: 'ไปดูห้องพักของลูน่าที่ชอราซา', hint: 'โรงแรมในชอราซา · ' + soon('glow', UNLOCK, who), play: withL(letter) },
      { id: 'lunaArchiveWait', quest: 'สมุดที่ถูกยึด', on: g => p3(g) && !close7(g), goal: 'ลูน่าหาอะไรบางอย่างในกระเป๋าซ้ำ ๆ แต่ยังไม่พูด', hint: NEAR, play: skip },
      { id: 'lunaArchive', quest: 'สมุดที่ถูกยึด', person: 'ห้องเอกสารของชอราซา', town: 'lakenhold', walk: true, on: g => p3(g) && close7(g), goal: 'เอาสมุดของลูน่าคืนจากห้องเอกสารในชอราซา', hint: 'ศาลาว่าการชอราซา · ถ้าลูน่าใส่การ์ดคลาส Rogue อยู่ เธอจะเข้าไปด้วย · ' + soon('flip', UNLOCK, who), play: withL(archive) },
      { id: 'lunaCopyWait', quest: 'ตีพิมพ์หรือเผา', on: g => p4(g) && !close7(g), goal: 'ลูน่าคัดอะไรบางอย่างทั้งคืน แล้วปิดสมุดทุกครั้งที่คุณเดินผ่าน', hint: NEAR, play: skip },
      { id: 'lunaCopy', quest: 'ตีพิมพ์หรือเผา', person: 'ลูน่ากลางกองกระดาษ', town: 'lakenhold', walk: true, on: g => p4(g) && close7(g), goal: 'ไปหาลูน่าที่พิพิธภัณฑ์ชอราซา', hint: 'พิพิธภัณฑ์ในชอราซา · จบตอนนี้ได้การ์ดต่อสู้ "เรียกลูน่า"', play: withL(copy) },
      { id: 'lunaInsideWait', quest: 'อ่านจากข้างใน', on: g => p5(g) && !close7(g), goal: 'ลูน่านับขั้นบันไดในฝัน', hint: NEAR, play: skip },
      { id: 'lunaInside', quest: 'อ่านจากข้างใน', person: 'เส้นหมึกที่ปากเหมือง', town: 'deepcairn', walk: true, on: g => p5(g) && close7(g), goal: 'ลงบันไดที่ไม่มีในแผนที่ ก่อนลงศึกสุดท้าย', hint: 'ปากเหมืองดีปแคร์น · จบตอนนี้ลูน่าได้สมุดปกใหม่', play: withL(inside) }
    ];
    const Q = ['ซากแห่งแรก', 'จดหมายจากสถาบัน', 'สมุดที่ถูกยึด', 'ตีพิมพ์หรือเผา', 'อ่านจากข้างใน'];
    return {
      STEPS, UNLOCK, ROOM, CLUES, GUESTS, ARCHIVE, SHELF, STAMP, DOOR, WATCH, where, HALL, trouble, rogue,
      TEAM: Object.fromEntries(Q.map(q => [q, who])), TIE: { ...Object.fromEntries(Q.map(q => [q, 'expands'])), 'ตีพิมพ์หรือเผา': 'changes' }, ASK: {},
      SPEAKERS: { sqEnvoy: { name: 'คนของสถาบัน', color: '#a8b0d8' }, sqLight: { name: 'ผู้เฝ้าแสง', color: '#e8d8a0' }, luna: { name: 'ลูน่า', color: '#b8a8e8' } },
      PLACES: { lunaMound: [5, -3, 'thornwatch'] },
      epilogue(g) {
        if (!done(g, 'luna5')) return [];
        return [{ who: null, text: fl(g, 'lunaEnd') === 'free' ? 'ลูน่าเปิดห้องเรียนเล็ก ๆ ในหอสมุดเมืองหลวง บทเรียนแรกคือวิธีรู้ว่าหน้าไหนไม่ควรอ่านต่อ มีคนมาเรียนจนต้องยืนนอกหน้าต่าง' : 'ลูน่าหัดเขียนด้วยมือซ้าย สมุดปกใหม่ของเธอมีลายมือสองแบบสลับกัน แบบหนึ่งเป็นของคุณ' }];
      }
    };
  };
  root.LunaQuests = make; if (typeof module !== 'undefined' && module.exports) module.exports = make;
})(typeof window !== 'undefined' ? window : globalThis);
