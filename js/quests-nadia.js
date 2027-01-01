/* v98.1803 · NADIA'S QUEST — "คนที่เชื่อโดยไม่มีหลักฐาน", five parts (outline and rewards approved 31 Dec 2026). js/side-quests.js calls this once with its helpers and joins the tables that come back (like js/quests-luna.js).
     1 "แหวนเจ้าเมือง"      sq_nadia1 0 → 2 · sq_nadiaBox 'kept' | 'opened' (she knows either way). CANON: the mayor's ring stays a rumour, nothing here says it is or is not hers
     2 "คนซื้อข่าว"         sq_nadia2 0 → 1 (he was followed) → 2 · sq_nadiaTail 'near' | 'far' (we heard the deal, or not)
     3 "สามคำให้การ"       sq_nadia3 0 → 2 · sq_nadiaWord 'trust' (believed with nothing to show) | 'proof' (the real one was named) | 'doubt' (she was called to swear, and would not)
     4 "ขึ้นเกวียนเกรเวน"    sq_nadia4 0 → 2 · nadiaChoice spy | stay | along (spy / along open Graven's book: r1Ledger, mineInfo) · card callNadia
     5 "เชือกเส้นเดียว"      sq_nadia5 0 → 2 · sq_nadiaRope 'told' | 'cold' (two of kept, trust or proof, not stay = she says beforehand where the rope will hang) · sq_nadiaEnd 'all' | 'some' (no full form)
   Parts 3 to 5 ask for closeness +7. Every part gives its unlock whichever way it ends (js/progression.js allyLearned), except the full form. Every choice is made by walking. */
(function (root) {
  'use strict';
  const make = h => {
    const { fl, set, at, num, say, tell, sibling, travels, story, MS, hexDist, soon } = h, K = 'nadia', close7 = g => h.close7(g, K);
    const NEAR = 'ความสัมพันธ์กับนาเดียต้องถึง +7 · คุยกับเธอตอนกลางคืนหรือให้ของที่เธอชอบ', skip = async () => 'skip', done = (g, k) => num(fl(g, k)) === 2;
    const withN = f => (g, ctx) => travels(g, K) ? f(g, ctx) : (ctx.toast('ต้องพานาเดียมาด้วย เรื่องนี้เป็นเรื่องของเธอ'), 'skip');
    const UNLOCK = { box: ['สถานะ', 'ไม่เปิดกล่อง', 'เริ่มศึก ศัตรูเล็งเธอไม่ได้จนกว่าเธอจะลงมือครั้งแรก ไม่เกิน 1 รอบ'], vanish: ['สกิล', 'หายตัว', 'แทงจากข้างหลังสำเร็จ ศัตรูเล็งเธอไม่ได้ 1 รอบ'], trust: ['สกิล', 'เชื่อก่อนถาม', 'สลับที่กับเพื่อนที่โดนล้อมในระยะ 4 ช่อง'], ring: ['อุปกรณ์ประจำตัว', 'แหวนที่คืนแล้ว', 'คริติคอล +5% HP สูงสุด +2'], vanishFull: ['สกิลขั้นเต็ม', 'หายตัว', 'เพื่อนที่ยืนติดเธอหายไปด้วย'] };
    const faith = g => [fl(g, 'nadiaBox') === 'kept', ['trust', 'proof'].includes(fl(g, 'nadiaWord')), !!story(g, 'nadiaChoice') && story(g, 'nadiaChoice') !== 'stay'].filter(Boolean).length;
    const around = (c, r, p) => hexDist({ c, r }, p) <= 1;

    /* ---------- 1 · the box ----------
       LANE: every lamp burns for one step out of three and lights the cells round it. The next to burn is shown a step before. Three times in the light = out. A bench under a lamp is the only place bright enough to look into the box. */
    const LANE = ['#############', '#...#...#...#', '#...........#', '#...#...#...#', '.............', '#...#...#...#', '#...........#', '#...#...#...#', '#############'], LAMPS = [[3, 3, 0], [6, 2, 1], [6, 6, 2], [9, 5, 1]], BENCH = [6, 4], SILL = [12, 4], LIVES = 3;
    const burns = (l, n) => (n + l[2]) % 3 === 0, litAt = (n, p) => LAMPS.some(l => burns(l, n) && around(l[0], l[1], p));
    async function box(g, ctx) {
      const T = 'แหวนเจ้าเมือง';
      await ctx.scene(T, [tell('นาเดียวางกล่องไม้ใบเล็กลงบนโต๊ะ แล้วเอามือกดฝาไว้ก่อนที่คุณจะเอื้อมถึง'), say(K, 'เอาไปวางบนขอบหน้าต่างบ้านเจ้าเมืองให้หน่อย คืนนี้ ข้าไปเองไม่ได้ คนทั้งเมืองจำหน้าข้าได้หมดแล้ว'), sibling('ข้างในมีอะไร', 'ของใครน่ะ … แล้วทำไมต้องกลางคืน'), say(K, 'สองคำถามแล้วนะ ข้านับอยู่'), say(K, 'ไม่ต้องถาม ไม่ต้องเปิด ทำได้ไหม'), tell('คนที่โต๊ะข้าง ๆ กระซิบคำว่าแหวน แล้วหยุดกระซิบเมื่อนาเดียหันไปยิ้มให้')]);
      const v = await lane(g, ctx); if (v === 'out') { ctx.toast('คนจุดตะเกียงเดินมาส่งคุณถึงปากซอย พร้อมบ่นเรื่องคนนอนไม่หลับ รอให้เขาเดินรอบใหม่แล้วลองอีกครั้งได้'); return 'skip' } if (v !== 'kept' && v !== 'opened') return 'skip';
      set(g, 'nadiaBox', v); ctx.passTime(2);
      await ctx.scene(T, v === 'kept' ? [tell('นาเดียนั่งอยู่บนหลังคาฝั่งตรงข้ามมาตั้งแต่ต้น เธอโรยตัวลงมาเดินข้างคุณโดยไม่มีเสียง'), say(K, 'เจ้าไม่ได้เปิด'), say('hero', 'รู้ได้ยังไง'), say(K, 'ข้าหนีบเส้นผมไว้ที่ฝาเส้นหนึ่ง มันยังอยู่'), tell('เธอเดินต่ออีกหลายก้าวกว่าจะพูดประโยคต่อไป'), say(K, '… ไม่เคยมีใครเหลือเส้นผมไว้ให้ข้าเลยนะ')]
        : [tell('นาเดียนั่งอยู่บนหลังคาฝั่งตรงข้ามมาตั้งแต่ต้น เธอไม่ได้ลงมาทันที'), say(K, 'กำมะหยี่สวยดีไหม'), say('hero', 'มันว่างเปล่า มีแต่รอยบุ๋มเป็นวง'), say(K, 'ข้าไม่ได้โกรธ ใคร ๆ ก็เปิด … ข้าแค่จดไว้'), tell('เธอเดินนำหน้าคุณสองก้าวตลอดทางกลับ ปกติเธอเดินข้าง ๆ')]);
      await ctx.scene(T, [tell('เช้าวันรุ่งขึ้น กล่องหายไปจากขอบหน้าต่าง เจ้าเมืองไม่ประกาศอะไรสักคำ ข่าวลือในตลาดมีสองแบบแล้ว แบบหนึ่งว่าแหวนกลับมา อีกแบบว่าไม่เคยหาย'), say('hero', 'ตกลงมันคืออะไร'), say(K, 'สามคำถาม')]);
      set(g, 'nadia1', 2); return 'done';
    }
    function lane(g, ctx) {
      let n = 0, seen = 0, calm = 0, opened = false;
      return ctx.area({ title: 'ซอยหลังบ้านเจ้าเมือง', sub: 'เอากล่องไปวางที่ขอบหน้าต่างขวาสุด · ตะเกียงติดเป็นจังหวะ ทุกสามก้าวครั้งหนึ่ง 🕯️ คือดวงที่กำลังจะติด อย่าอยู่ติดมันตอนนั้น', biome: 'mine', seed: 7841, dang: 0, foes: [], map: LANE, lit: true, pace: .01, start: { c: 0, r: 4 }, status: () => ` · ${opened ? 'เปิดกล่องดูแล้ว' : 'กล่องยังปิดอยู่'} · ถูกแสงจับ ${seen}/${LIVES}`,
        spots: [{ id: 'bench', c: BENCH[0], r: BENCH[1], icon: '🪑', name: 'ม้านั่งใต้แสงจันทร์ · แอบเปิดกล่องดู', async run() { if (opened) { ctx.say('ปิดฝากลับไปแล้ว มันไม่สนิทเหมือนเดิม'); return 'back' } opened = true; ctx.say('ข้างในมีแต่กำมะหยี่สีเข้ม กับรอยบุ๋มเป็นวงเล็ก ๆ <b>ไม่มีอะไรอยู่ในนั้นเลย</b> มีเส้นผมเส้นหนึ่งปลิวหล่นจากฝา', 5500); return 'back' } },
          { id: 'sill', c: SILL[0], r: SILL[1], icon: '🪟', name: 'ขอบหน้าต่างบ้านเจ้าเมือง · วางกล่อง', run: async () => 'finish:' + (opened ? 'opened' : 'kept') }],
        onStep(pos, live) {
          n++; LAMPS.forEach((l, i) => { live.drop('l' + i); live.put('l' + i, l[0], l[1], burns(l, n) ? { icon: '🔆', name: 'ติดอยู่' } : burns(l, n + 1) ? { icon: '🕯️', name: 'กำลังจะติด' } : { icon: '🌑', name: 'ดับ' }) });
          if (calm > 0) { calm--; return null }
          if (litAt(n, pos)) { seen++; if (seen >= LIVES) return 'finish:out'; calm = 2; ctx.say('แสงจับที่รองเท้าคุณพอดี มีแมวร้องจากหลังคา คนจุดตะเกียงหันไปดูแมว <b>แมวตัวนั้นเสียงเหมือนนาเดียมาก</b>', 4500) } return null } });
    }

    /* ---------- 2 · the man who buys news ----------
       HARBOUR: he walks a cell a step and stops on every fourth to look back. Within 5 cells of him, and behind something when he looks. Seen twice or left behind = 'far'. */
    const HARBOUR = ['#############', '#...........#', '#...........#', '#..#..#..#..#', '.............', '#..#..#..#..#', '#...........#', '#...........#', '#############'];
    const WALK = [[3, 4], [4, 4], [5, 4], [5, 3], [5, 2], [6, 2], [7, 2], [7, 3], [7, 4], [7, 5], [7, 6], [8, 6], [9, 6], [10, 6], [10, 5], [10, 4], [11, 4]], STALLS = [[1, 4], [2, 3], [2, 5], [4, 3], [4, 5], [5, 1], [6, 4], [5, 6], [8, 3], [8, 5], [8, 7], [10, 7], [11, 5]], LOOK = 4;
    const looks = n => n % LOOK === 0, whereHe = n => WALK[Math.min(WALK.length - 1, n - Math.floor(n / LOOK))], hid = p => STALLS.some(s => s[0] === p.c && s[1] === p.r);
    async function buyer(g, ctx) {
      const T = 'คนซื้อข่าว';
      if (!fl(g, 'nadia2')) {
        await ctx.scene(T, [tell('นาเดียไม่ได้นั่งมุมเดิม เธอนั่งหันหน้าออกหน้าต่าง มองท่าเรือที่เริ่มมืด'), say(K, 'เห็นคนหมวกเขียวนั่นไหม เขาซื้อข่าว ข่าวเรือ ข่าวเสบียง ข่าวว่าใครนอนที่ไหน จ่ายดีด้วย'), say('hero', 'เจ้าเคยขายให้เขาหรือ'), say(K, 'ถามว่าเคยไหม หรือถามว่าขายอะไร'), tell('เธอดึงฮู้ดขึ้น แล้วลุกโดยเก้าอี้ไม่ขยับสักนิด'), say(K, 'ตามเขาไปดูว่าเขาเอาข่าวไปให้ใคร เดินเบา ๆ ถ้าเขาหันมา ให้เป็นถัง')]);
        const v = await tail(g, ctx); if (v !== 'near' && v !== 'far') return 'skip'; set(g, 'nadiaTail', v); set(g, 'nadia2', 1);
        await ctx.scene(T, v === 'near' ? [tell('คนหมวกเขียวหยุดที่ปลายท่า มีคนรออยู่ในเงา คุณอยู่ใกล้พอจะได้ยินทุกคำ'), say('sqNdBuyer', '"เกวียนเปล่าขาไป เต็มขากลับ อย่าให้ใครนับ" นายเกรเวนฝากมาแค่นี้'), say('sqNdBuyer', '… แล้วเรื่องเด็กของขุนนางคนนั้นล่ะ นายอยากรู้ว่าอยู่ที่ไหน'), tell('นาเดียเลิกยิ้ม เธอก้าวออกไปกลางแสงโคม')] : [tell('คนหมวกเขียวถึงปลายท่าก่อนคุณ เขาหันมารออยู่แล้ว ข้างหลังมีคนอีกสามคน'), say('sqNdBuyer', 'เดินตามกันมาตั้งไกล เหนื่อยไหม'), tell('นาเดียก้าวออกไปกลางแสงโคมก่อนที่คุณจะขยับ')]);
      }
      if (await ctx.battle('bandit', .5, { n: 3, obj: '', scene: 'nadiaQuay', night: 1 }) !== 'win') { ctx.toast('นาเดียลากทุกคนลงเรือพายลำหนึ่งแล้วตัดเชือก พวกนั้นยังอยู่ที่ท่า กลับไปใหม่ได้'); return 'lost' }
      ctx.passTime(2);
      await ctx.scene(T, [tell('คนหมวกเขียวนั่งพิงถัง หมวกหายไปแล้ว นาเดียสวมมันอยู่'), say('sqNdBuyer', 'ข้ารับเงินจากพ่อค้าเกรเวน เขาอยากรู้ก่อนคนอื่น ก็แค่นั้น'), say(K, 'ก็แค่นั้น'), fl(g, 'nadiaTail') === 'near' ? say('hero', 'เกวียนเปล่าขาไป เต็มขากลับ … มันขนอะไรกลับมา') : say('hero', 'เขาอยากรู้เรื่องอะไร'), say('sqNdBuyer', 'ข้าขายหู ไม่ได้ขายตา'), tell('ระหว่างเดินกลับ คุณถามว่าเธอหายไปตอนไหน'), say(K, 'ข้ายืนอยู่ที่เดิม พวกเขาแค่เลิกมอง … คนเราเลิกมองกันง่ายจะตาย')]);
      set(g, 'nadia2', 2); return 'done';
    }
    function tail(g, ctx) {
      let n = 0, seen = 0, lost = false;
      return ctx.area({ title: 'ย่านท่าเรือชอราซา', sub: 'ตามคนหมวกเขียวไปให้ห่างไม่เกิน 5 ช่อง · ทุกก้าวที่สี่เขาหันมามอง ตอนนั้นต้องยืนหลังถัง 🛢️', biome: 'mine', seed: 7842, dang: 0, foes: [], map: HARBOUR, lit: true, pace: .01, start: { c: 0, r: 4 }, status: () => ` · ${lost ? 'ตามไม่ทันแล้ว' : 'อีก ' + (LOOK - n % LOOK) + ' ก้าวเขาจะหัน'} · ถูกเห็น ${seen}/2`, spots: [],
        onStep(pos, live) {
          n++; const q = whereHe(n), he = { c: q[0], r: q[1] }; live.drop('he'); STALLS.forEach((s, i) => live.put('b' + i, s[0], s[1], { icon: '🛢️', name: '' })); live.put('he', he.c, he.r, looks(n) ? { icon: '👀', name: 'หันมามอง' } : { icon: '🎩', name: (n + 1) % LOOK === 0 ? 'ชะลอฝีเท้า' : 'คนหมวกเขียว' });
          if (!lost && hexDist(he, pos) > 5) { lost = true; ctx.say('หมวกเขียวหายไปหลังกองเชือก <b>นาเดีย</b>: ไม่เป็นไร ข้ารู้ว่าท่าเรือมันจบตรงไหน', 4500) }
          if (looks(n) && !hid(pos) && hexDist(he, pos) <= 5) { seen++; ctx.say(seen < 2 ? 'เขาหันมาเห็นคุณ นาเดียคว้าแขนคุณแล้วหัวเราะเสียงดังเหมือนคนเมา <b>เขาหันกลับไป</b>' : 'เขาหันมาเห็นคุณอีกครั้ง คราวนี้เขาเดินเร็วขึ้นโดยไม่หันกลับมาอีก', 4500) }
          if (q[0] === WALK[WALK.length - 1][0] && q[1] === WALK[WALK.length - 1][1]) return 'finish:' + (seen >= 2 || lost ? 'far' : 'near'); return null } });
    }

    /* ---------- 3 · three testimonies ----------
       SQUARE: four people and two things. All three clues point to the clerk. She can be believed at any time before that; the temple can make her swear. */
    const SQUARE = ['#############', '#...........#', '#...........#', '#....#.#....#', '.............', '#....#.#....#', '#...........#', '#...........#', '#############'];
    const PROOF = [{ id: 'note', c: 3, r: 1, icon: '📜', name: 'กระดาษข่าวที่รั่ว', text: 'เส้นทางของเราทั้งสัปดาห์ เขียนด้วย<b>หมึกสีน้ำเงิน</b> ลงเวลาไว้ว่าระฆังที่สาม' }, { id: 'groom', c: 3, r: 7, icon: '🐴', name: 'คนเลี้ยงม้า', text: 'ระฆังที่สามหรือ เธอนั่งเล่นไพ่กับข้าอยู่ในคอก <b>ข้าเสียไปหกเหรียญ</b> จำได้แม่นเลย' }, { id: 'cloak', c: 6, r: 6, icon: '🧥', name: 'เสื้อคลุมของนาเดียที่ตากไว้', text: 'ฝนตกหนักตั้งแต่ระฆังที่สองถึงเช้า แต่<b>ชายเสื้อแห้งสนิท</b> ไม่มีโคลนสักจุด' }];
    const CLERK = [9, 1], PRIEST = [9, 7], HER = [11, 4];
    async function words(g, ctx) {
      const T = 'สามคำให้การ';
      await ctx.scene(T, [tell('คนของเกรเวนรออยู่ที่ทางแยกก่อนเราทุกครั้งในสัปดาห์นี้ มีคนขายเส้นทางของเรา และที่ลานจัตุรัสทุกนิ้วชี้ไปทางเดียวกัน'), say('sqNdClerk', 'ข้าเห็นเธอเดินตากฝนผ่านหน้าต่างสำนักงาน ตอนระฆังที่สามพอดี ในมือมีกระดาษ'), sibling('เธออยู่กับเราทั้งคืนนะ … ใช่ไหม', 'ข้าไม่เห็นเธอตอนระฆังที่สาม … ขอโทษนะ ข้าต้องพูดตามจริง'), tell('นาเดียนั่งอยู่บนขอบน้ำพุ แกว่งเท้า ไม่แก้ตัวแม้แต่คำเดียว'), say(K, 'ถามมาสิ อยากฟังคำตอบแบบไหนล่ะ')]);
      const v = await square(g, ctx); if (!['trust', 'proof', 'doubt'].includes(v)) return 'skip'; set(g, 'nadiaWord', v); ctx.passTime(2);
      await ctx.scene(T, v === 'trust' ? [tell('คุณเดินผ่านทุกคนไปนั่งลงข้างเธอบนขอบน้ำพุ ไม่ได้ถามอะไร'), say(K, 'เจ้ายังไม่ได้ฟังใครครบเลย'), say('hero', 'ข้าไม่ต้องฟัง'), tell('เท้าของเธอหยุดแกว่ง'), say(K, '… โง่จริง ๆ'), tell('ตอนค่ำเสมียนเก็บของหนีออกจากเมือง เขาทิ้งขวดหมึกสีน้ำเงินไว้บนโต๊ะ นาเดียวางมันลงตรงหน้าคุณโดยไม่บอกว่ารู้มานานแค่ไหน')]
        : v === 'proof' ? [tell('คุณยกมือขวาของเสมียนขึ้นให้ทุกคนดู ปลายนิ้วเป็นสีน้ำเงิน'), say('sqNdClerk', 'ข้า … ข้ามีลูกสามคน เขาจ่ายค่าข่าวแพงกว่าเงินเดือนข้าทั้งปี'), tell('คนที่เคยชี้นิ้วใส่นาเดียพากันมองพื้น เธอโค้งให้พวกเขาทีละคนอย่างสวยงาม'), say(K, 'เจ้าหาหลักฐานให้ข้า ไม่มีใครเคยเสียเวลาขนาดนั้น')]
          : [tell('นักบวชเปิดประตูวิหารรอ ขอแค่เธอวางมือบนแท่นแล้วพูดประโยคเดียว'), say(K, 'ข้าไม่สาบานกับวิหารไหนทั้งนั้น'), say('sqNdPriest', 'ถ้าเจ้าไม่ได้ทำ ก็ไม่มีอะไรต้องกลัว'), say(K, 'คนที่ขอให้สาบานน่ะ เขาตัดสินไปแล้ว … ไม่ใช่ท่าน ข้าหมายถึงคนข้างหลังท่าน'), tell('เธอมองคุณอยู่ครู่หนึ่ง สองวันต่อมาเสมียนถูกจับได้พร้อมหมึกสีน้ำเงินเต็มมือ ไม่มีใครขอโทษเธอ')]);
      await ctx.scene(T, [say(K, v === 'doubt' ? 'ไม่ต้องทำหน้าแบบนั้น คราวหน้าถ้าเจ้าล้ม ข้าก็ยังจะไปยืนแทนอยู่ดี' : 'คราวหน้าถ้าเจ้าโดนล้อม ไม่ต้องเรียกนะ ข้าจะไปยืนตรงนั้นเอง'), v === 'doubt' ? say(K, 'ข้าไม่ได้ทำเพราะเจ้าเชื่อข้า … ข้าแค่ไม่ชอบเป็นหนี้') : say('hero', 'แล้วเจ้าล่ะ'), ...(v === 'doubt' ? [] : [say(K, 'ก็ตอนนั้นเจ้าไม่อยู่ตรงนั้นแล้วไง')])]);
      set(g, 'nadia3', 2); return 'done';
    }
    function square(g, ctx) {
      const seen = new Set(); let asked = false, heard = false;
      return ctx.area({ title: 'ลานจัตุรัสชอราซา', sub: 'หาหลักฐานสามอย่างแล้วไปชี้ตัวคนที่ขายข่าว หรือเดินไปนั่งข้างนาเดียโดยไม่ต้องมีหลักฐาน', biome: 'mine', seed: 7843, dang: 0, foes: [], map: SQUARE, lit: true, pace: 0, start: { c: 0, r: 4 }, status: () => ` · หลักฐาน ${seen.size}/3`,
        spots: [...PROOF.map(x => ({ id: x.id, c: x.c, r: x.r, icon: x.icon, name: x.name, async run() { seen.add(x.id); ctx.say(x.text + (seen.size === 3 ? ' · ครบสามอย่างแล้ว ใครกันที่นิ้วเปื้อนหมึก' : ''), 6500); return 'back' } })),
          { id: 'clerk', c: CLERK[0], r: CLERK[1], icon: '🧾', name: 'เสมียนที่บอกว่าเห็นเธอ', async run() { if (seen.size === 3 && heard) return 'finish:proof'; heard = true; ctx.say(seen.size === 3 ? '"ข้าเห็นเธอจริง ๆ นะ" ปลายนิ้วของเขาเป็น<b>สีน้ำเงิน</b> · เดินไปหาอีกครั้งเพื่อชี้ตัว' : '"ข้าเห็นเธอตากฝนตอนระฆังที่สาม" เขาพูดเร็ว และซ่อนมือขวาไว้ใต้โต๊ะ', 6000); return 'back' } },
          { id: 'priest', c: PRIEST[0], r: PRIEST[1], icon: '⛪', name: 'นักบวช · ให้นาเดียสาบานต่อหน้าแท่น', async run() { if (asked) return 'finish:doubt'; asked = true; ctx.say('"ให้เธอวางมือบนแท่นแล้วสาบานว่าไม่ได้ทำ ทุกคนจะเชื่อ" · เดินมาหาอีกครั้งถ้าจะเรียกเธอมาสาบาน', 6000); return 'back' } },
          { id: 'nadia', c: HER[0], r: HER[1], icon: '⛲', name: 'นาเดีย · นั่งลงข้างเธอ', async run() { if (seen.size < 3) return 'finish:trust'; ctx.say('<b>นาเดีย</b>: เจ้ารู้แล้วนี่ว่าใคร ไปบอกพวกเขาสิ ไม่ใช่ข้า', 5000); return 'back' } }], onStep: () => null });
    }

    /* ---------- 4 · up on Graven's cart ----------
       YARD: three places to stand while the cart waits. */
    const YARD = ['#############', '#...........#', '#.#.......#.#', '#...........#', '.............', '#...........#', '#.#.......#.#', '#...........#', '#############'], STANDS = { spy: [11, 1], stay: [9, 4], along: [11, 7] };
    async function cart(g, ctx) {
      const T = 'ขึ้นเกวียนเกรเวน', knows = fl(g, 'nadiaWord') !== 'doubt';
      await ctx.scene(T, knows ? [tell('นาเดียมาปลุกคุณกลางดึก นี่เป็นครั้งแรกที่เธอบอกก่อนจะหายไป'), say(K, 'เกรเวนจ้างข้าคืนนี้ เขาอยากได้คนที่ปีนได้และไม่ถาม ข้าจะขึ้นเกวียนเขาไป แล้วดูว่ามันขนอะไร'), say('hero', 'เขาจะรู้ว่าเจ้าอยู่กับเรา'), say(K, 'เขารู้อยู่แล้ว เขาคิดว่าข้าทิ้งเจ้า … คนแบบเขาเชื่อเรื่องแบบนั้นง่าย')]
        : [tell('ที่นอนของนาเดียว่าง คุณเจอเธอที่ลานเกวียนของเกรเวน เธอกำลังรับถุงเงินจากคนคุมเกวียน'), sibling('เธอขายเรา …', 'รอก่อน … ดูมือเธอสิ เธอไม่ได้เก็บเงินเข้ากระเป๋า'), tell('นาเดียมองมาทางคุณแวบเดียว ไม่ยิ้ม ไม่ส่ายหน้า แล้วหันกลับไปที่เกวียน')]);
      const v = await ctx.area({ title: 'ลานเกวียนของเกรเวน', sub: 'เกวียนจะออกเมื่อประตูเปิด · เดินไปยืนตรงที่คุณเลือก', biome: 'mine', seed: 7844, dang: 0, foes: [], map: YARD, lit: true, pace: 0, start: { c: 0, r: 4 }, status: () => ' · เกวียนยังไม่ออก',
        spots: [{ id: 'gate', c: STANDS.spy[0], r: STANDS.spy[1], icon: '🚪', name: 'ประตูลาน · เปิดให้เกวียนออกไปกับเธอ', run: async () => 'finish:spy' }, { id: 'horse', c: STANDS.stay[0], r: STANDS.stay[1], icon: '🐎', name: 'หน้าเกวียน · ยืนขวาง ไม่ให้เธอไป', run: async () => 'finish:stay' }, { id: 'back', c: STANDS.along[0], r: STANDS.along[1], icon: '📦', name: 'ท้ายเกวียนคันหลัง · ซ่อนตัวไปด้วยกัน', run: async () => 'finish:along' }, { id: 'nadia', c: 6, r: 3, icon: '🌙', name: 'นาเดีย', async run() { ctx.say(knows ? '<b>นาเดีย</b>: อย่ามายืนใกล้ข้านักสิ เราไม่รู้จักกันนะคืนนี้' : '<b>นาเดีย</b>เดินผ่านคุณไปเหมือนไม่รู้จัก นิ้วของเธอเคาะข้างขาสามครั้ง', 5000); return 'back' } }], onStep: () => null });
      if (!['spy', 'stay', 'along'].includes(v)) return 'skip'; MS().set(g, 'nadiaChoice', v);
      if (v === 'spy') { MS().set(g, 'r1Ledger', true); ctx.rep('merchants', -1, 'นาเดียคัดบัญชีเกวียนของเกรเวน'); ctx.passTime(8) } else if (v === 'along') { MS().set(g, 'r1Ledger', true); MS().set(g, 'mineInfo', num(story(g, 'mineInfo')) + 1); ctx.rep('merchants', -2, 'แอบไปกับเกวียนของเกรเวน'); ctx.passTime(12) } else ctx.passTime(1);
      await ctx.scene(T, v === 'spy' ? [tell('เกวียนลับหายไปในหมอก สองคืนไม่มีข่าว คืนที่สามมีกระดาษพับหนึ่งแผ่นอยู่ในรองเท้าของคุณ'), say(K, 'บัญชีจริงของเขา ข้าคัดมาให้ คันที่ไม่มีชื่อ มันขนคนไปดีปแคร์น ขากลับขนหิน'), say('hero', 'เจ้ากลับมาตั้งแต่เมื่อไร'), say(K, 'ตั้งแต่เจ้ายังตื่นนั่งรออยู่น่ะ'), tell('เธอนอนหลับไปทั้งที่ยังนั่งพิงต้นไม้ เป็นครั้งแรกที่คุณเห็นเธอหลับก่อนใคร')]
        : v === 'along' ? [tell('ใต้ผ้าใบมีกลิ่นหินชื้น คุณกับนาเดียนอนเบียดกันอยู่ระหว่างลังเปล่า ลังทุกใบมีรอยเล็บจากข้างใน'), say(K, 'นี่ไม่ใช่ลังใส่ของ'), tell('เกวียนลงเนินไปทางดีปแคร์น คุณนับทางเลี้ยวได้ทุกโค้ง ก่อนฟ้าสางทั้งสองคนกลิ้งลงข้างทางพร้อมสมุดบัญชีหนึ่งเล่ม'), say(K, 'ไม่เคยมีใครมาด้วยเลยนะ ปกติข้าทำงานคนเดียว … มันอุ่นกว่าที่คิด')]
          : [tell('คุณยืนอยู่หน้าม้า คนคุมเกวียนชักแส้ขึ้น แล้วลดลงเมื่อเห็นว่าใครยืนอยู่ข้างหลังคุณ'), say(K, 'ข้าดูแลตัวเองได้'), say('hero', 'ข้ารู้'), say(K, 'แล้วมายืนตรงนี้ทำไม'), tell('ไม่มีใครตอบคำถามนั้น เกวียนออกไปโดยไม่มีเธอ และไม่มีใครรู้ว่ามันขนอะไร'), say(K, 'ข้าเสียงานไปหนึ่งงาน … ไว้ค่อยคิดบัญชีกัน')]);
      set(g, 'nadia4', 2); (g.village.levelUnlocks ||= []).push({ level: 'quest', title: 'เควส · ' + T, cards: [{ group: 'combat', id: 'callNadia', n: 1 }] }); return 'done';
    }

    /* ---------- 5 · one rope ---------- */
    async function rope(g, ctx) {
      const T = 'เชือกเส้นเดียว'; if (!fl(g, 'nadiaRope')) set(g, 'nadiaRope', faith(g) >= 2 ? 'told' : 'cold'); const told = fl(g, 'nadiaRope') === 'told', c = story(g, 'nadiaChoice');
      await ctx.scene(T, told ? [say(K, 'ฟังให้ดีนะ ข้าจะพูดครั้งเดียว ถ้าข้างล่างมันถล่ม อย่าวิ่งไปทางออก ให้ไปยืนตรงที่น้ำหยด'), sibling('ทำไมต้องตรงนั้น', 'น้ำหยดแปลว่ามีรูข้างบน … ใช่ไหม'), say(K, c === 'stay' ? 'เพราะข้าไปดูมาเมื่อคืน ตอนที่ไม่มีใครยืนขวางม้า' : 'เพราะเกวียนของเกรเวนใช้ปล่องนั้นชักหินขึ้น ข้านับมาแล้วว่ามีกี่ปล่อง'), tell('คุณพยักหน้าโดยไม่ถามต่อ เธอยิ้มแบบที่ไม่ใช่ยิ้มเยาะ แล้วเดินแยกไปอีกทาง')]
        : [tell('ก่อนลงเหมือง นาเดียหยุดอยู่ที่ปากอุโมงค์ เธอมองคุณเหมือนจะพูดอะไร แล้วเปลี่ยนใจ'), say(K, 'ข้าจะไปอีกทาง อย่าถามว่าทางไหน'), sibling('ปล่อยเธอไปแบบนั้นหรือ', 'เธอจะกลับมาไหม'), tell('เสียงฝีเท้าของเธอหายไปก่อนที่คุณจะตอบได้')]);
      await ctx.scene(T, [tell('ข้างล่างมีคนงานสี่คนถูกล่ามไว้กับรางเกวียน คุณปลดคนสุดท้ายได้พอดีตอนที่ไม้ค้ำต้นแรกหัก')]);
      if (await ctx.battle('murk', .6, { n: 3, obj: '', scene: told ? 'nadiaRope' : 'nadiaRopeLate' }) !== 'win') { ctx.toast('ทุกคนคลานออกมาทางซอกหินข้างราง เชือกยังห้อยอยู่ข้างใน กลับเข้าไปใหม่ได้'); return 'lost' }
      const all = ctx.last()?.wonBy === 'open'; set(g, 'nadiaEnd', all ? 'all' : 'some'); ctx.passTime(3);
      await ctx.scene(T, all ? [tell('คนสุดท้ายที่ขึ้นมาคือคุณ มือที่คว้าข้อมือคุณไว้หนังถลอกจนถึงข้อศอก เธอไม่ได้ปล่อยเชือกเลยสักครั้ง'), say(K, 'หนักเป็นบ้า กินอะไรเข้าไปบ้าง'), say('hero', 'เจ้ายังอยู่'), say(K, 'ก็เจ้ายืนตรงที่ข้าบอก … ไม่มีใครเคยยืนตรงที่ข้าบอก')]
        : [tell('เพดานลงมาก่อนที่เชือกจะย้ายครบ ทุกคนที่ยังอยู่ข้างล่างต้องขุดออกมาด้วยมือ คนงานคนหนึ่งขาหัก นาเดียขุดเร็วกว่าใคร'), say(K, 'ข้าเห็นว่ามันจะลง ข้าตะโกนแล้ว … เสียงข้ามันเบามาตลอด ข้าฝึกมันมาแบบนั้น'), say('hero', 'ทุกคนยังหายใจอยู่'), tell('เธอนับคนที่หายใจซ้ำสองรอบ')]);
      await ctx.scene(T, [tell('เธอวางกล่องไม้ใบเดิมลงบนตักคุณ คราวนี้มือเธอไม่ได้กดฝาไว้'), say(K, 'เปิดสิ'), tell('ในรอยบุ๋มบนกำมะหยี่มีแหวนเกลี้ยงวงหนึ่ง ไม่มีตรา ไม่มีชื่อ'), say('hero', 'แหวนวงนั้นหรือ'), say(K, 'ใครบอกว่าเป็นแหวนวงนั้น'), tell('เธอสวมมันเองโดยไม่รอคำตอบ แล้วยื่นกล่องเปล่าให้คุณเก็บไว้')]);
      set(g, 'nadia5', 2); ctx.rep('north', all ? 2 : 1, 'นาเดียหย่อนเชือกลงไปช่วยคนงาน'); return 'done';
    }

    /* ---------- when each part is open ---------- */
    const mid = g => !at(g, 'climax'), noEnd = g => !story(g, 'ending');
    const p3 = g => mid(g) && at(g, 'release') && done(g, 'nadia2') && !fl(g, 'nadia3') && travels(g, K), p4 = g => at(g, 'chase') && noEnd(g) && done(g, 'nadia3') && !fl(g, 'nadia4') && travels(g, K), p5 = g => at(g, 'climax') && noEnd(g) && done(g, 'nadia4') && !fl(g, 'nadia5') && travels(g, K);
    const who = 'นาเดีย', STEPS = [
      { id: 'nadiaBox', quest: 'แหวนเจ้าเมือง', person: 'ซอยหลังบ้านเจ้าเมือง', town: 'lakenhold', walk: true, on: g => at(g, 'free') && mid(g) && !fl(g, 'nadia1') && travels(g, K), goal: 'เอากล่องของนาเดียไปวางที่บ้านเจ้าเมืองชอราซา', hint: 'ศาลาว่าการชอราซา · ' + soon('box', UNLOCK, who), play: withN(box) },
      { id: 'nadiaBuyer', quest: 'คนซื้อข่าว', person: 'คนหมวกเขียวที่ท่าเรือ', town: 'lakenhold', walk: true, on: g => at(g, 'signs') && mid(g) && done(g, 'nadia1') && num(fl(g, 'nadia2')) < 2 && travels(g, K), goal: 'ตามคนซื้อข่าวที่ท่าเรือชอราซากับนาเดีย', hint: 'ท่าเรือข้ามฟากในชอราซา · ' + soon('vanish', UNLOCK, who), play: withN(buyer) },
      { id: 'nadiaWordsWait', quest: 'สามคำให้การ', on: g => p3(g) && !close7(g), goal: 'มีคนพูดถึงนาเดียลับหลัง แต่เธอยังไม่เล่าให้ฟัง', hint: NEAR, play: skip },
      { id: 'nadiaWords', quest: 'สามคำให้การ', person: 'คนที่ล้อมนาเดียอยู่ริมน้ำพุ', town: 'lakenhold', walk: true, on: g => p3(g) && close7(g), goal: 'ไปหานาเดียที่ลานจัตุรัสชอราซา ทุกคนบอกว่าเธอขายข่าวเรา', hint: 'น้ำพุกลางจัตุรัสชอราซา · ' + soon('trust', UNLOCK, who), play: withN(words) },
      { id: 'nadiaCartWait', quest: 'ขึ้นเกวียนเกรเวน', on: g => p4(g) && !close7(g), goal: 'นาเดียหายไปทุกคืน แล้วกลับมาก่อนเช้า', hint: NEAR, play: skip },
      { id: 'nadiaCart', quest: 'ขึ้นเกวียนเกรเวน', person: 'ลานเกวียนของเกรเวน', town: 'lakenhold', walk: true, on: g => p4(g) && close7(g), goal: 'ไปลานเกวียนของเกรเวนที่ชอราซา', hint: 'ย่านร้านค้าในชอราซา · จบตอนนี้ได้การ์ดต่อสู้ "เรียกนาเดีย"', play: withN(cart) },
      { id: 'nadiaRopeWait', quest: 'เชือกเส้นเดียว', on: g => p5(g) && !close7(g), goal: 'นาเดียขดเชือกเส้นยาวเก็บไว้ใต้เสื้อคลุม', hint: NEAR, play: skip },
      { id: 'nadiaRope', quest: 'เชือกเส้นเดียว', person: 'คนงานที่ยังอยู่ใต้เหมือง', town: 'deepcairn', walk: true, on: g => p5(g) && close7(g), goal: 'ลงไปพาคนงานขึ้นมา ก่อนลงศึกสุดท้าย', hint: 'ปากเหมืองดีปแคร์น · จบตอนนี้นาเดียได้แหวนที่คืนแล้ว', play: withN(rope) }
    ];
    const Q = ['แหวนเจ้าเมือง', 'คนซื้อข่าว', 'สามคำให้การ', 'ขึ้นเกวียนเกรเวน', 'เชือกเส้นเดียว'];
    return {
      STEPS, UNLOCK, LANE, LAMPS, BENCH, SILL, litAt, HARBOUR, WALK, STALLS, looks, whereHe, hid, SQUARE, PROOF, CLERK, PRIEST, HER, YARD, STANDS, faith,
      TEAM: Object.fromEntries(Q.map(q => [q, who])), TIE: { ...Object.fromEntries(Q.map(q => [q, 'expands'])), 'ขึ้นเกวียนเกรเวน': 'changes' }, ASK: {},
      SPEAKERS: { sqNdBuyer: { name: 'คนหมวกเขียว', color: '#a8c8a0' }, sqNdClerk: { name: 'เสมียน', color: '#a8b8e0' }, sqNdPriest: { name: 'นักบวช', color: '#e8dca8' }, nadia: { name: 'นาเดีย', color: '#c8a8d8' } }, PLACES: {},
      epilogue(g) {
        if (!done(g, 'nadia5')) return [];
        return [{ who: null, text: fl(g, 'nadiaEnd') === 'all' ? 'นาเดียยังโผล่มาแค่ตอนกลางคืน แต่เดี๋ยวนี้เธอเข้าทางประตู และบอกก่อนเสมอว่าจะไปไหน' : 'นาเดียไปเยี่ยมคนงานขาหักทุกเดือน ไม่มีใครเห็นเธอเข้าไป แต่ข้างเตียงมีผลไม้สดทุกครั้ง' }];
      }
    };
  };
  root.NadiaQuests = make; if (typeof module !== 'undefined' && module.exports) module.exports = make;
})(typeof window !== 'undefined' ? window : globalThis);
