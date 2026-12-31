/* v98.1805 · ORLA'S QUEST — "คืนที่ไม่มีใครรักษาเธอ", five parts (outline and rewards approved 31 Dec 2026). js/side-quests.js calls this once with its helpers and joins the tables that come back (like js/quests-olwen.js).
     1 "ยาสองขวด"          sq_orla1 0 → 2 · sq_orlaDose 'well' | 'short' (the two bottles reached the two who needed them) · sq_orlaCup 1 (somebody thought of her own cough)
     2 "ศัตรูบนเตียง"       sq_orla2 0 → 2 · sq_orlaBed 'calm' | 'hurt' | 'taken'
     3 "ไข้ที่ไม่มีชื่อ"      sq_orla3 0 → 2 · sq_orlaFever 'found' | 'late' (the sacks burned at once, or after another night of fever)
     4 "คนที่หายไปทุกคืน"   sq_orla4 0 → 2 · sq_orlaRest 'rest' | 'worn' (we did her round for her, or she got up and did it herself) · card callOrla
     5 "เช้าที่เงียบ"        sq_orla5 0 → 2 · sq_orlaEnd 'all' | 'some' (six of seven lived: the full form) · infectedHelped (js/endings.js helped)
   Parts 3 to 5 ask for closeness +7. Every part gives its unlock whichever way it ends (js/progression.js allyLearned), except the full form. Every choice is made by walking. */
(function (root) {
  'use strict';
  const make = h => {
    const { fl, set, at, num, say, tell, sibling, travels, story, MS, hexDist, soon } = h, K = 'orla', close7 = g => h.close7(g, K);
    const NEAR = 'ความสัมพันธ์กับออร์ลาต้องถึง +7 · คุยกับเธอที่โรงเตี๊ยมหรือให้ของที่เธอชอบ', skip = async () => 'skip', done = (g, k) => num(fl(g, k)) === 2;
    const withO = f => (g, ctx) => travels(g, K) ? f(g, ctx) : (ctx.toast('ต้องพาออร์ลามาด้วย เรื่องนี้เป็นเรื่องของเธอ'), 'skip');
    const UNLOCK = { vial: ['สถานะ', 'ยาขวดสุดท้าย', 'คนแรกในทีมที่ HP ต่ำกว่า 30% ฟื้น HP 8 ทันที ศึกละครั้ง'], lift: ['สถานะ', 'ไม่ทิ้งใคร', 'คนแรกในทีมที่ล้ม ออร์ลาพยุงให้ลุกขึ้นด้วย HP 30% ศึกละครั้ง'], fever: ['สกิล', 'รู้ที่มาของไข้', 'เพื่อนในระยะ 3 ช่องหายสถานะร้ายทั้งหมด และไม่ติดอีก 1 รอบ'], cloak: ['อุปกรณ์ประจำตัว', 'ผ้าคลุมเฝ้าไข้', 'HP +6 รักษาได้มากขึ้น 2'], liftFull: ['สถานะขั้นเต็ม', 'ไม่ทิ้งใคร', 'คนที่ออร์ลาพยุงขึ้นมา ได้ลงมือทันที'] };

    /* ---------- 1 · two bottles ----------
       WARD: one thing in the hands at a time. Two of the four need the bottles, and the one who asks loudest is not one of them. She coughs too. */
    const WARD = ['#############', '#...........#', '#.#..#.#..#.#', '#...........#', '.............', '#...........#', '#.#..#.#..#.#', '#...........#', '#############'];
    const SICK = [{ id: 'boy', c: 4, r: 1, icon: '🧒', name: 'เด็กชายบนเตียงริมหน้าต่าง', need: 'bottle', ask: 'หน้าผากร้อนจนมือคุณสะดุ้ง ตาเขาลืมอยู่แต่ไม่มองใคร <b>เขาไม่ได้ขออะไรเลย</b>', ok: 'เขากลืนได้ครึ่งขวดแรกช้า ๆ แล้วหลับไปจริง ๆ เป็นครั้งแรกในสองวัน' },
      { id: 'miner', c: 9, r: 7, icon: '⛏️', name: 'คนงานเหมืองหลังม่าน', need: 'bottle', ask: '"ข้าไหว ให้คนอื่นเถอะ" ริมฝีปากเขาเป็นสีเทา <b>ผ้าห่มเปียกเหงื่อทั้งผืน</b>', ok: 'เขาด่าว่ารสชาติเหมือนรองเท้า แล้วจับข้อมือคุณไว้แน่น ไม่ปล่อยอยู่นาน' },
      { id: 'gran', c: 9, r: 1, icon: '👵', name: 'หญิงชราที่ไอไม่หยุด', need: 'herb', ask: 'ไอแห้ง ๆ ไม่มีไข้ ตาใส "ฤดูหนาวก็เป็นแบบนี้ทุกปีแหละหลาน"', ok: 'เธอสูดไอสมุนไพรเข้าไปเต็มปอด แล้วเริ่มเล่าเรื่องสามีคนที่สอง' },
      { id: 'wood', c: 4, r: 7, icon: '🪓', name: 'คนตัดฟืนที่ร้องดังที่สุด', need: 'water', ask: '"ยา! ข้าต้องได้ยาก่อน!" แผลที่แขนยาวแต่ตื้น <b>แค่ยังไม่มีใครล้างให้</b>', ok: 'พอล้างเสร็จเขามองแผลตัวเอง แล้วลดเสียงลง "อ้าว … แค่นี้เองหรือ"' }];
    const SHELF = [{ id: 'bottle', c: 2, r: 3, icon: '🧪', name: 'ยาแก้ไข้ เหลือสองขวด', got: 'หยิบยามาหนึ่งขวด' }, { id: 'herb', c: 6, r: 3, icon: '🌿', name: 'หม้อต้มสมุนไพร', got: 'ตักสมุนไพรต้มมาหนึ่งถ้วย ไอขึ้นอุ่นหน้า' }, { id: 'water', c: 6, r: 5, icon: '🪣', name: 'ถังน้ำสะอาดกับผ้า', got: 'ถือถังน้ำกับผ้าสะอาดมา' }], THING = { bottle: '🧪 ยาหนึ่งขวด', herb: '🌿 สมุนไพรต้ม', water: '🪣 น้ำกับผ้า' };
    const SHE1 = [11, 5], EXIT1 = [11, 3];
    async function bottles(g, ctx) {
      const T = 'ยาสองขวด';
      await ctx.scene(T, [tell('วิหารเฟิร์นเวลมีเตียงสี่เตียงตั้งแต่เช้านี้ เมื่อวานยังมีสอง ออร์ลานับขวดบนชั้นสามรอบ แล้วเอามือลูบชั้นว่าง ๆ เหมือนมันอาจจะมีอีก'), say(K, 'ยาแก้ไข้เหลือสองขวด เกวียนยาจะมาอีกทีวันมะรืน'), say('hero', 'คนไข้สี่คน'), say(K, 'ข้ารู้จักพวกเขาทุกคน ข้าถึงเลือกไม่ได้ … เจ้าช่วยเดินให้ข้าหน่อย ดูเขาก่อน แล้วค่อยให้'), tell('เธอหันไปไอใส่ข้อพับแขน เบา ๆ เหมือนไม่อยากให้ใครได้ยิน')]);
      const v = await ward(g, ctx); if (!/^(well|short)(,cup)?$/.test(v)) return 'skip'; const cup = /cup/.test(v), well = /^well/.test(v); set(g, 'orlaDose', well ? 'well' : 'short'); if (cup) set(g, 'orlaCup', 1); ctx.passTime(2);
      await ctx.scene(T, well ? [tell('ตอนบ่ายเสียงไอเงียบลงทีละเตียง เหลือแต่เสียงกรนของคนตัดฟืน'), say(K, 'ข้าคงให้คนตัดฟืนก่อน เพราะเขาร้องดัง … แล้วข้าก็จะรู้ตัวตอนดึก')] : [tell('คืนนั้นออร์ลานั่งข้างเตียงคนที่ไม่ได้ยาจนฟ้าสาง เปลี่ยนผ้าชุบน้ำทุกครั้งที่มันอุ่น ไข้ลงตอนไก่ขัน'), say(K, 'เขารอด … ไม่ต้องทำหน้าแบบนั้น ข้าเคยเลือกผิดมามากกว่านี้')]);
      await ctx.scene(T, cup ? [tell('ถ้วยสมุนไพรที่คุณวางไว้ให้เธอว่างเปล่า เธอล้างมันเอง แล้วถือไว้นานกว่าที่จำเป็น'), say(K, 'ไม่มีใครชงให้ข้ามาตั้งแต่ข้าออกจากวิหารใหญ่ … ข้าลืมไปว่ามันขมขนาดนี้')] : [sibling('แล้วเจ้าล่ะ ไอมาตั้งแต่เช้าแล้วนะ', 'เมื่อเช้าได้ยินเจ้าไอนะ'), say(K, 'ฝุ่นน่ะ'), tell('ในวิหารไม่มีฝุ่นเลย เธอเป็นคนกวาดเองทุกเช้า')]);
      await ctx.scene(T, [tell('ก่อนออกจากวิหาร เธอเทยาก้นขวดสองขวดรวมกันได้พอดีหนึ่งคำ ปิดจุก แล้วเหน็บไว้ในแขนเสื้อ'), say(K, 'คำสุดท้ายนี่ ข้าเก็บไว้ให้คนที่ยังไม่รู้ว่าตัวเองจะล้ม')]);
      set(g, 'orla1', 2); return 'done';
    }
    function ward(g, ctx) {
      const got = {}; let hand = null, left = 2, cup = false;
      return ctx.area({ title: 'ในวิหารเฟิร์นเวล', sub: 'ดูอาการคนไข้ก่อน แล้วหยิบของไปให้ทีละอย่าง · ยามีแค่สองขวด ให้ไปแล้วเอาคืนไม่ได้', biome: 'mine', seed: 7861, dang: 0, foes: [], map: WARD, lit: true, pace: .01, start: { c: 0, r: 4 }, status: () => ` · ในมือ: ${THING[hand] || 'ว่าง'} · ยาเหลือ ${left} · ดูแลแล้ว ${Object.keys(got).length}/4`,
        spots: [...SHELF.map(x => ({ id: x.id, c: x.c, r: x.r, icon: x.icon, name: x.name, async run() { if (x.id === 'bottle' && !left && hand !== 'bottle') { ctx.say('ชั้นว่างแล้ว', 2500); return 'back' } if (hand === 'bottle' && x.id !== 'bottle') { left++ } if (x.id === 'bottle' && hand !== 'bottle') left--; hand = x.id; ctx.say(x.got, 3000); return 'back' } })),
          ...SICK.map(x => ({ id: x.id, c: x.c, r: x.r, icon: x.icon, name: x.name, async run() { if (got[x.id]) { ctx.say(got[x.id] === x.need ? 'หลับอยู่ อย่าปลุกเลย' : '<b>ออร์ลา</b>: ข้าจะเฝ้าคนนี้เองคืนนี้', 3000); return 'back' } if (!hand) { ctx.say(x.ask, 6500); return 'back' }
            if (hand !== x.need && hand !== 'bottle' && x.need !== 'bottle') { ctx.say('<b>ออร์ลา</b>: ไม่ใช่อันนี้หรอก ลองดูเขาอีกที', 3500); return 'back' }
            got[x.id] = hand; ctx.say(hand === x.need ? x.ok : hand === 'bottle' ? 'ดื่มหมดในอึกเดียว อาการเหมือนเดิมทุกอย่าง <b>ยาหมดไปหนึ่งขวด</b>' : 'ช่วยได้นิดหน่อย แต่ไข้ยังไม่ลง <b>ออร์ลา</b>มองเตียงนี้นานกว่าเตียงอื่น', 5500); hand = null; return 'back' } })),
          { id: 'she', c: SHE1[0], r: SHE1[1], icon: '🤍', name: 'ออร์ลาที่โต๊ะบดยา', async run() { if (cup) { ctx.say('ถ้วยอยู่ข้างมือเธอ เธอจิบไปแล้วครึ่งหนึ่ง', 3000) } else if (hand === 'herb') { cup = true; hand = null; ctx.say('คุณวางถ้วยลงข้างครก เธอหยุดบดยา มองถ้วย แล้วมองคุณ "… ของใครหรือ" <b>"ของเจ้า"</b>', 6000) } else if (hand === 'bottle') ctx.say('<b>ออร์ลา</b>: เก็บไว้ให้คนบนเตียง ข้ายังยืนอยู่ … แค่ก', 4000); else ctx.say('<b>ออร์ลา</b>: เจ้าดูแล้วว่าใครเป็นอะไร ข้าเชื่อเจ้า … แค่ก แค่ก', 4000); return 'back' } },
          { id: 'exit', c: EXIT1[0], r: EXIT1[1], icon: '🔔', name: 'ระฆังเลิกเวรเช้า · ดูแลครบสี่คนแล้วค่อยตี', async run() { if (Object.keys(got).length < 4) { ctx.say('ยังมีคนไข้ที่ไม่ได้อะไรเลย', 3000); return 'back' } return 'finish:' + (SICK.every(x => got[x.id] === x.need) ? 'well' : 'short') + (cup ? ',cup' : '') } }] });
    }

    /* ---------- 2 · an enemy in the bed ---------- */
    async function bed(g, ctx) {
      const T = 'ศัตรูบนเตียง';
      await ctx.scene(T, [tell('มีเปลอยู่หน้าวิหาร คนบนเปลอายุไม่น่าเกินสิบแปด เสื้อคลุมของเขาพับไว้ข้างใต้ ให้สีของกองทัพเหนือหันลงดิน'), say('sqOrSoldier', 'น้ำ … ขอน้ำ'), say(K, 'เขาคลานมาถึงประตูข้าเมื่อคืน แผลเก่าสามวัน ข้างในไม่มีเตียงแล้ว ข้าเลยให้เขานอนตรงนี้'), sibling('ถ้าคนในหมู่บ้านเห็นเข้าล่ะ', 'ถ้ามีคนมาเห็นเข้าจะทำยังไง'), say('hero', 'บอกไปว่าไม่มีใครอยู่ก็ได้'), say(K, 'แต่เขาอยู่นี่'), tell('เธอพูดเหมือนมันเป็นคำตอบของทุกอย่าง เสียงคนหลายคนดังขึ้นมาจากทางตลาด'), say('sqOrWood', 'ซิสเตอร์! ใครอยู่บนเปลนั่น!'), say(K, 'ทหารเหนือ เขาเจ็บ')]);
      if (await ctx.battle('bandit', .3, { n: 5, obj: '', scene: 'orlaBed' }) !== 'win') { ctx.toast('ทุกคนถอยไปตั้งหลักหลังวิหาร ชาวบ้านยังยืนเถียงกันอยู่หน้าเปล กลับไปห้ามใหม่ได้'); return 'lost' }
      const w = ctx.last()?.wonBy, v = ['calm', 'hurt', 'taken'].includes(w) ? w : 'hurt'; set(g, 'orlaBed', v); ctx.passTime(2);
      await ctx.scene(T, v === 'calm' ? [tell('คนสุดท้ายที่เดินกลับไปคือพ่อที่ลูกไม่กลับมา เขาหยุดที่มุมถนน แล้วเดินย้อนมาวางผ้าห่มผืนหนึ่งบนขั้นบันได ไม่พูดอะไร'), say(K, 'ผืนนี้ของลูกเขา … ข้าจำลายปักได้')] : v === 'hurt' ? [tell('คนที่ล้มถูกพยุงมานอนข้างเปลของทหารเหนือ ออร์ลาล้างแผลให้ทั้งสองคนด้วยน้ำถังเดียวกัน'), say('sqOrWood', 'เอาข้าไปวางไกล ๆ มันหน่อย'), say(K, 'มีที่แค่นี้ หันหน้าไปอีกทางสิ'), tell('เขาหันไป อีกสักพักก็หันกลับมาถามว่าเจ้าหนูนั่นชื่ออะไร')] : [tell('พวกเขาลากเปลไปได้ถึงกลางตลาด ออร์ลาเดินตามไปนั่งลงข้างเปลตรงนั้น แล้วพันแผลต่อเหมือนยังอยู่ในวิหาร'), tell('ไม่มีใครกล้าลากเธอไปด้วย คนค่อย ๆ แยกย้าย เปลถูกหามกลับมาตอนเย็น โดยคนที่ลากมันออกไป')]);
      await ctx.scene(T, [say('hero', 'เจ้าโกหกคำเดียว เรื่องก็จบ'), say(K, 'แล้วพรุ่งนี้ถ้าข้าบอกใครว่าแผลเขาจะหาย เขาจะเชื่อข้าไหม'), sibling('ถ้าพวกเขามีมีดล่ะ เจ้าจะหยิบอะไรขึ้นมาสู้ไหม', 'อย่างน้อยหยิบไม้สักท่อนไว้ก็ได้นี่'), say(K, 'ถ้าข้าหยิบขึ้นมาก่อน มือข้างไหนจะพยุงคนที่ล้ม'), say(K, 'ใครล้มข้าก็พยุง … ข้าทำเป็นอยู่อย่างเดียว')]);
      set(g, 'orla2', 2); ctx.rep('village', v === 'calm' ? 1 : 0, 'ห้ามชาวบ้านหน้าวิหาร'); return 'done';
    }

    /* ---------- 3 · the fever without a name ----------
       HAMLET: three houses and a well. The two sick houses bought the same sacks; the healthy one drinks from the same well. Something is burned or shut once: the wrong thing costs another night. */
    const HAMLET = ['#############', '#...........#', '#.##.....##.#', '#...........#', '.............', '#...........#', '#.##.....##.#', '#...........#', '#############'];
    const CLUES = [{ id: 'houseA', c: 4, r: 1, icon: '🏠', name: 'บ้านหลังแรก · ป่วยสองคน', text: 'ไข้เริ่มเมื่อสามวันก่อน ทั้งคู่กินโจ๊กหม้อเดียวกัน <b>กระสอบแป้งใบใหม่</b>ยังตั้งอยู่ข้างเตา ก้นกระสอบมีฝุ่นดำติดมือ' }, { id: 'houseB', c: 8, r: 1, icon: '🏡', name: 'บ้านหลังที่สอง · ป่วยหนึ่งคน', text: 'แม่ป่วย ลูกไม่ป่วย ลูกเล็กเกินจะกินอะไรนอกจากนม <b>กระสอบแป้งตราเดียวกัน</b> เปิดเมื่อสี่วันก่อน' },
      { id: 'houseC', c: 4, r: 7, icon: '🏘️', name: 'บ้านหลังที่สาม · ไม่มีใครป่วย', text: 'อยู่กันสี่คน แข็งแรงดี <b>ตักน้ำจากบ่อเดียวกันทุกเช้า</b> แต่โม่แป้งกินเอง เพราะไม่ชอบหน้าพ่อค้า' }, { id: 'well', c: 6, r: 4, icon: '🪣', name: 'บ่อน้ำ', text: 'น้ำใสถึงก้น มีกบสองตัวนั่งอยู่บนหิน <b>อ้วนดีทั้งคู่</b>' }];
    const ACTS = [{ id: 'shed', c: 11, r: 2, icon: '🔥', name: 'เผากระสอบในเพิงของพ่อค้า' }, { id: 'cover', c: 11, r: 4, icon: '🪵', name: 'ปิดบ่อน้ำด้วยแผ่นไม้' }, { id: 'nail', c: 11, r: 6, icon: '🚪', name: 'ห้ามคนบ้านหลังที่สามออกจากบ้าน' }];
    async function fever(g, ctx) {
      const T = 'ไข้ที่ไม่มีชื่อ';
      await ctx.scene(T, [tell('หมู่บ้านเล็กชายทุ่งมีบ้านสามหลังกับบ่อน้ำหนึ่งแห่ง สองหลังแขวนผ้าขาวไว้หน้าประตู'), say('sqOrGran', 'มันไม่ใช่หวัด ซิสเตอร์ คนเก่าคนแก่ก็ไม่มีชื่อเรียกมัน'), say(K, 'ไม่มีชื่อก็ได้ ขอแค่รู้ว่ามันเริ่มตรงไหน'), say('hero', 'แยกกันถามไหม'), say(K, 'ไปด้วยกัน ข้าถามเรื่องไข้ เจ้าดูของที่ไม่มีใครพูดถึง … แล้วเลือกให้ดี คนที่นี่มีแรงทำตามเราได้แค่อย่างเดียวในคืนนี้')]);
      const v = await hamlet(g, ctx); if (!['shed', 'cover', 'nail'].includes(v)) return 'skip'; const ok = v === 'shed'; set(g, 'orlaFever', ok ? 'found' : 'late'); ctx.passTime(ok ? 3 : 12);
      if (!ok) await ctx.scene(T, [v === 'cover' ? tell('บ่อถูกปิดตั้งแต่เย็น คนเดินไปตักน้ำที่ลำธารไกลครึ่งชั่วโมง ตอนดึกบ้านหลังแรกป่วยเพิ่มอีกคน เขาไม่ได้ดื่มน้ำเลยสักหยด เขากินขนมปัง') : tell('บ้านหลังที่สามนั่งเงียบอยู่หลังประตูที่ตอกตะปู ตอนดึกบ้านหลังแรกป่วยเพิ่มอีกคน'), say(K, 'ขนมปัง … ข้าถามเรื่องไข้ แต่ลืมถามว่าเขากินอะไร'), tell('เธอเดินไปที่เพิงของพ่อค้าเอง และเป็นคนโยนคบไฟเข้าไป')]);
      await ctx.scene(T, [tell('กระสอบไหม้เป็นควันดำหนา กลิ่นเหมือนหินเปียก ใต้ตราของพ่อค้ามีตราเก่าอีกอันที่ถูกขูดออกไม่หมด รูปเกวียนกับพลั่ว'), sibling('กระสอบแบบนี้ข้าเคยเห็น … บนเกวียนที่ลงมาจากทางเหมือง', 'ตราเกวียนกับพลั่ว เกวียนทางเหมืองใช้ตรานี้นี่'), say(K, 'มีคนเอากระสอบที่เคยใส่อย่างอื่น มาใส่แป้งขายคนจน'), tell('ออร์ลาจดตรานั้นลงในสมุดคนไข้ หน้าเดียวกับชื่อคนป่วย')]);
      await ctx.scene(T, [say('sqOrGran', 'แล้วไข้นี่ เราจะเรียกมันว่าอะไรดี'), say(K, 'อย่าตั้งชื่อให้มันเลย เดี๋ยวมันจะอยู่นาน'), tell('เธอวางฝ่ามือบนหน้าผากคนป่วยทีละคน นับในใจ พอเธอยกมือขึ้น สีหน้าของพวกเขาก็กลับมาทีละนิด')]);
      set(g, 'orla3', 2); return 'done';
    }
    function hamlet(g, ctx) {
      const seen = new Set();
      return ctx.area({ title: 'หมู่บ้านชายทุ่ง', sub: 'หาว่าไข้เริ่มตรงไหนจากบ้านสามหลังกับบ่อน้ำ แล้วเดินไปเลือกสิ่งที่จะทำทางขวา · ทำได้อย่างเดียว', biome: 'forest', seed: 7863, dang: 0, foes: [], map: HAMLET, lit: true, pace: .01, start: { c: 0, r: 4 }, status: () => ` · ดูแล้ว ${seen.size}/4`,
        spots: [...CLUES.map(x => ({ id: x.id, c: x.c, r: x.r, icon: x.icon, name: x.name, async run() { seen.add(x.id); ctx.say(x.text, 7000); return 'back' } })),
          ...ACTS.map(x => ({ id: x.id, c: x.c, r: x.r, icon: x.icon, name: x.name, async run() { if (seen.size < 3) { ctx.say('<b>ออร์ลา</b>: ยังก่อน เรายังดูไม่ถึงสามที่เลย', 3500); return 'back' } return 'finish:' + x.id } }))] });
    }

    /* ---------- 4 · where she goes at night ----------
       NIGHT: follow her light, two to four cells behind; every fifth step she stops and listens, and then we must stand still beside a tree (🌲). Caught = she waits and argues, four steps gone. At the hut she falls. Three cups for three beds, then her: before dawn. */
    const NIGHT = ['#############', '#...........#', '#...........#', '#..#..#..#..#', '.............', '#..#..#..#..#', '#...........#', '#...........#', '#############'];
    const TRAIL = [[3, 4], [4, 4], [5, 4], [5, 5], [5, 6], [6, 6], [7, 6], [7, 5], [7, 4], [8, 4], [9, 4], [10, 4], [11, 4]], HUT = [11, 4], TREES = [[2, 3], [4, 3], [8, 5]], DAWN = 40, LISTEN = 5, COTS = [{ id: 'cot0', c: 10, r: 1, name: 'ชายที่เส้นเลือดดำขึ้นถึงคอ', text: 'เขากลืนยาช้า ๆ แล้วถามว่าซิสเตอร์ไปไหน "พักอยู่" คุณตอบ เขาพยักหน้าเหมือนไม่เคยได้ยินคำนี้มาก่อน' }, { id: 'cot1', c: 6, r: 1, name: 'หญิงที่กอดรองเท้าเด็ก', text: 'เธอไม่ปล่อยรองเท้า คุณเลยป้อนให้ เธอดื่มจนหมด' }, { id: 'cot2', c: 10, r: 7, name: 'คนที่ไม่ยอมบอกชื่อ', text: '"อย่าแตะตัวข้า เดี๋ยวติด" คุณวางถ้วยลงบนมือเขา แล้วไม่ชักมือกลับ' }];
    const whereShe = n => TRAIL[Math.min(TRAIL.length - 1, Math.floor(n * .8))], hears = n => n % LISTEN === 0, arrived = n => whereShe(n) === TRAIL[TRAIL.length - 1];
    async function night(g, ctx) {
      const T = 'คนที่หายไปทุกคืน';
      await ctx.scene(T, [tell('คืนที่สามติดกันแล้วที่ที่นอนของออร์ลาว่าง ผ้าห่มพับเรียบ ตะเกียงหายไป'), sibling('นางกลับมาก่อนฟ้าสางทุกครั้ง แล้วก็ทำข้าวเช้าให้เราเหมือนนอนเต็มตื่น', 'เมื่อวานข้าเห็นนางหลับทั้งที่ยังยืนคนหม้ออยู่เลย'), say('hero', 'คืนนี้ข้าจะตามไป'), tell('แสงตะเกียงดวงเล็กเพิ่งลับแนวรั้วไป')]);
      const v = await trail(g, ctx); if (v !== 'rest' && v !== 'worn') return 'skip'; set(g, 'orlaRest', v); ctx.passTime(5);
      await ctx.scene(T, v === 'rest' ? [tell('ฟ้ายังไม่สาง ถ้วยสามใบว่างแล้ว คุณสอดแขนใต้ไหล่เธอแล้วพยุงขึ้น เธอตัวเบากว่าที่คิด'), say(K, 'ข้าเดินเองได้'), say('hero', 'ข้ารู้'), tell('เธอไม่ได้พยายามเดินเอง เธอหลับไปก่อนถึงแนวรั้ว หัวซบไหล่คุณ และหลับจนบ่าย')] : [tell('เธอลืมตาขึ้นมา ปัดมือคุณออก ยันพื้น แล้วลุก ถือถ้วยไปทีละเตียงโดยไม่ยอมให้ใครช่วย'), say(K, 'พวกเขารู้จักมือข้า … เดี๋ยวก็เสร็จ'), tell('ฟ้าสางตอนถ้วยใบสุดท้าย เธอเดินกลับเองจนถึงประตูวิหาร แล้วเข่าก็ทรุด คราวนี้คุณรับไว้ทัน')]);
      await ctx.scene(T, [say('hero', 'นานแค่ไหนแล้ว'), say(K, 'ตั้งแต่คนแรกถูกหามมา แล้วไม่มีใครยอมให้เข้าหมู่บ้าน … คนกลัวเส้นดำบนคอพวกเขา'), sibling('ทำไมไม่บอกพวกเรา', 'บอกเราสักคำก็ได้'), say(K, 'ข้าพยุงคนอื่นมาตลอด ข้าไม่รู้ว่าต้องพูดยังไงถ้าเป็นข้าเอง'), ...(fl(g, 'orlaCup') ? [tell('คุณวางถ้วยสมุนไพรลงข้างเธอ ถ้วยใบเดิม'), say(K, '… คราวนี้ข้าจำได้แล้วว่ามันของใคร')] : [tell('คุณชงสมุนไพรให้เธอถ้วยหนึ่ง เธอมองอยู่นานกว่าจะเข้าใจว่ามันเป็นของเธอ')]), say(K, 'ถ้าเจ้าเรียก ข้าจะมา … แล้วถ้าข้าเรียกล่ะ'), say('hero', 'ลองดูสิ')]);
      set(g, 'orla4', 2); (g.village.levelUnlocks ||= []).push({ level: 'quest', title: 'เควส · ' + T, cards: [{ group: 'combat', id: 'callOrla', n: 1 }] }); return 'done';
    }
    const byTree = p => TREES.some(t => hexDist({ c: t[0], r: t[1] }, p) <= 1);
    function trail(g, ctx) {
      let n = 0, left = DAWN, fallen = false, seen = 0; const fed = new Set();
      return ctx.area({ title: 'ทางป่าหลังวิหาร', sub: `ตามแสงตะเกียงของออร์ลาไปห่าง ๆ · ทุก ${LISTEN} ก้าวเธอหยุดฟัง ตอนนั้นต้องอยู่ข้างต้นไม้ 🌲 หรือห่างเกิน 4 ช่อง ถ้าเธอได้ยินจะเสียเวลา`, biome: 'forest', seed: 7864, dang: 0, foes: [], map: NIGHT, lit: true, pace: .01, start: { c: 0, r: 4 }, status: () => ` · เหลือ ${Math.max(0, left)} ก้าวก่อนฟ้าสาง · ${fallen ? 'ป้อนยาแล้ว ' + fed.size + '/3' : 'อีก ' + (LISTEN - n % LISTEN) + ' ก้าวเธอจะหยุดฟัง'}`, spots: [],
        onStep(pos, live) {
          n++; left--; TREES.forEach((t, i) => live.put('t' + i, t[0], t[1], { icon: '🌲', name: '' }));
          if (!fallen) { const q = whereShe(n), she = { c: q[0], r: q[1] }; live.put('she', she.c, she.r, hears(n) ? { icon: '👂', name: 'หยุดฟัง' } : { icon: '🏮', name: 'ตะเกียงของออร์ลา' });
            if (hears(n) && !arrived(n) && !byTree(pos) && hexDist(she, pos) <= 4) { seen++; left -= 4; ctx.say(seen < 2 ? '"ใครน่ะ" … "กลับไปนอนเถอะ ข้าแค่เดินเล่น" <b>คุณต้องรอจนเธอเดินต่อ</b> เสียไป 4 ก้าว' : 'เธอหันมาอีก คราวนี้ไม่พูดอะไร แค่ถอนหายใจแล้วเดินต่อ เสียไป 4 ก้าว', 4500) }
            if (arrived(n)) { fallen = true; live.drop('she'); ctx.say('ตะเกียงร่วงลงพื้นหน้ากระท่อม <b>ออร์ลาทรุดลงข้างมัน</b> ในกระท่อมมีคนไข้สามเตียงกับยาสามถ้วยที่ชงไว้แล้ว', 7000);
              for (const x of COTS) live.add({ id: x.id, c: x.c, r: x.r, icon: '🛏️', name: x.name, async run() { if (!fed.has(x.id)) { fed.add(x.id); ctx.say(x.text + (fed.size === 3 ? ' · <b>ครบแล้ว ไปพยุงเธอ</b>' : ''), 6000) } return 'back' } });
              live.add({ id: 'orla', c: HUT[0], r: HUT[1], icon: '🤍', name: 'ออร์ลา · พยุงเธอกลับ', async run() { return 'finish:' + (fed.size === 3 ? 'rest' : 'worn') } }) } }
          if (fallen && left === 6) ctx.say('ขอบฟ้าเริ่มเป็นสีเทา', 2500); return fallen && left <= 0 ? 'finish:worn' : null } });
    }

    /* ---------- 5 · a quiet morning ---------- */
    async function post(g, ctx) {
      const T = 'เช้าที่เงียบ', well = fl(g, 'orlaRest') === 'rest';
      await ctx.scene(T, well ? [tell('ออร์ลากางผ้าใบหน้าเหมืองตั้งแต่ยังมืด วางเปลสี่เปล หม้อหนึ่งใบ แล้วยืนมองคนที่มาช่วย'), say(K, 'เมื่อก่อนข้าจะบอกว่าข้าทำเองได้ … วันนี้ข้าขอคนเฝ้าหม้อหนึ่งคน กับคนยืนข้างเปลอีกสาม'), say('hero', 'ได้')] : [tell('ผ้าใบหน้าเหมืองกางเสร็จแล้ว แต่คนที่กางมันนอนอยู่บนเปลที่ห้า หน้าผากร้อนจัด มือยังกำม้วนผ้าพันแผล'), sibling('นางฝืนมาตั้งแต่คืนนั้น ไม่เคยได้พักจริง ๆ เลย', 'นางไม่ได้นอนเลยตั้งแต่คืนนั้น'), say(K, 'ข้านับถึงเจ็ด … มีเจ็ดคนที่ยังอยู่ข้างใน อย่าให้ใครรอนาน'), say('hero', 'เจ้านอน พวกเราทำเอง')]);
      if (await ctx.battle('blightWolf', .5, { n: 2, obj: '', scene: well ? 'orlaPost' : 'orlaPostIll' }) !== 'win') { ctx.toast('ทุกคนหามเปลถอยลงมาถึงโค้งล่าง ยังมีคนรออยู่ข้างใน กลับขึ้นไปใหม่ได้'); return 'lost' }
      const all = ctx.last()?.wonBy === 'open'; set(g, 'orlaEnd', all ? 'all' : 'some'); ctx.passTime(4); MS().set(g, 'infectedHelped', num(story(g, 'infectedHelped')) + (all ? 2 : 1));
      await ctx.scene(T, all ? [tell('แดดเช้าส่องถึงเปลใบสุดท้าย ไม่มีใครร้อง ไม่มีใครเรียก มีแต่เสียงคนหลับหายใจ'), say(K, 'ข้าไม่เคยได้ยินเช้าที่เงียบเพราะทุกคนหลับอยู่'), say('hero', 'ปกติมันเงียบเพราะอะไร'), tell('เธอไม่ตอบ แต่เธอยิ้ม แล้วเอนหลังพิงเสาผ้าใบ')] : [tell('แดดเช้าส่องถึงเปล มีบางเปลที่คลุมผ้าไว้ทั้งผืน ออร์ลาเขียนชื่อลงในสมุดคนไข้ทีละชื่อ'), say(K, 'ข้าถามชื่อพวกเขาไว้ก่อนทุกคน … จะได้ไม่มีใครไปโดยไม่มีชื่อ'), say('hero', 'คนที่เหลือรอดเพราะเจ้า'), say(K, 'เพราะพวกเรา')]);
      await ctx.scene(T, [tell('ทหารเหนือคนที่เคยนอนบนเปลหน้าวิหารเดินมาจากแถวคนช่วยหาม เขาเอาผ้าคลุมเก่าของวิหารมาคืน ซักแล้ว ปะแล้ว'), say('sqOrSoldier', 'คืนนั้นท่านเอาผืนนี้ห่มให้ข้า แล้วท่านนั่งหนาวทั้งคืน'), say(K, 'ข้านึกว่าทำหาย'), tell('คุณหยิบผ้าคลุมจากมือเขา แล้วเป็นคนห่มให้เธอเอง'), ...(all ? [say(K, 'ต่อไปถ้าใครล้ม ข้าไม่ต้องพยุงคนเดียวแล้วใช่ไหม')] : [])]);
      set(g, 'orla5', 2); ctx.rep('village', all ? 2 : 1, 'จุดรักษาหน้าเหมืองของออร์ลา'); return 'done';
    }

    /* ---------- when each part is open ---------- */
    const mid = g => !at(g, 'climax'), noEnd = g => !story(g, 'ending');
    const p3 = g => mid(g) && at(g, 'release') && done(g, 'orla2') && !fl(g, 'orla3') && travels(g, K), p4 = g => at(g, 'chase') && noEnd(g) && done(g, 'orla3') && !fl(g, 'orla4') && travels(g, K), p5 = g => at(g, 'climax') && noEnd(g) && done(g, 'orla4') && !fl(g, 'orla5') && travels(g, K);
    const who = 'ออร์ลา', STEPS = [
      { id: 'orlaBottles', quest: 'ยาสองขวด', place: 'orlaTemple', placeName: 'วิหารเฟิร์นเวลที่เต็มไปด้วยคนไข้', on: g => at(g, 'free') && mid(g) && !fl(g, 'orla1') && travels(g, K), goal: 'ช่วยออร์ลาแจกยาในวิหารเฟิร์นเวล', hint: 'วิหารริมเฟิร์นเวล · ' + soon('vial', UNLOCK, who), play: withO(bottles) },
      { id: 'orlaBed', quest: 'ศัตรูบนเตียง', place: 'orlaTemple', placeName: 'วิหารเฟิร์นเวลที่เต็มไปด้วยคนไข้', on: g => at(g, 'signs') && mid(g) && done(g, 'orla1') && !fl(g, 'orla2') && travels(g, K), goal: 'กลับไปดูคนไข้หน้าวิหารกับออร์ลา', hint: 'วิหารริมเฟิร์นเวล · ' + soon('lift', UNLOCK, who), play: withO(bed) },
      { id: 'orlaFeverWait', quest: 'ไข้ที่ไม่มีชื่อ', on: g => p3(g) && !close7(g), goal: 'ออร์ลาอ่านจดหมายจากหมู่บ้านชายทุ่งแล้วพับเก็บ', hint: NEAR, play: skip },
      { id: 'orlaFever', quest: 'ไข้ที่ไม่มีชื่อ', place: 'feverHamlet', placeName: 'หมู่บ้านชายทุ่งที่มีไข้', on: g => p3(g) && close7(g), goal: 'ไปหาต้นเหตุของไข้กับออร์ลา', hint: 'หมู่บ้านเล็กใกล้เฟิร์นเวล · ' + soon('fever', UNLOCK, who), play: withO(fever) },
      { id: 'orlaNightWait', quest: 'คนที่หายไปทุกคืน', on: g => p4(g) && !close7(g), goal: 'ที่นอนของออร์ลาว่างอีกแล้วเมื่อคืน', hint: NEAR, play: skip },
      { id: 'orlaNight', quest: 'คนที่หายไปทุกคืน', place: 'orlaTemple', placeName: 'ทางป่าหลังวิหารเฟิร์นเวล', on: g => p4(g) && close7(g), goal: 'ตามออร์ลาไปตอนกลางคืน', hint: 'วิหารริมเฟิร์นเวล · จบตอนนี้ได้การ์ดต่อสู้ "เรียกออร์ลา"', play: withO(night) },
      { id: 'orlaPostWait', quest: 'เช้าที่เงียบ', on: g => p5(g) && !close7(g), goal: 'ออร์ลาม้วนผ้าพันแผลเก็บไว้เต็มย่าม', hint: NEAR, play: skip },
      { id: 'orlaPost', quest: 'เช้าที่เงียบ', person: 'จุดรักษาหน้าเหมือง', town: 'deepcairn', walk: true, on: g => p5(g) && close7(g), goal: 'ไปตั้งจุดรักษาหน้าเหมืองกับออร์ลา ก่อนลงศึกสุดท้าย', hint: 'ปากเหมืองดีปแคร์น · จบตอนนี้ออร์ลาได้ผ้าคลุมเฝ้าไข้', play: withO(post) }
    ];
    const Q = ['ยาสองขวด', 'ศัตรูบนเตียง', 'ไข้ที่ไม่มีชื่อ', 'คนที่หายไปทุกคืน', 'เช้าที่เงียบ'];
    return {
      STEPS, UNLOCK, WARD, SICK, SHELF, SHE1, EXIT1, HAMLET, CLUES, ACTS, NIGHT, TRAIL, HUT, TREES, DAWN, COTS, LISTEN, whereShe, hears, arrived, byTree,
      TEAM: Object.fromEntries(Q.map(q => [q, who])), TIE: { ...Object.fromEntries(Q.map(q => [q, 'expands'])), 'เช้าที่เงียบ': 'changes' }, ASK: {},
      SPEAKERS: { sqOrSoldier: { name: 'ทหารเหนือที่บาดเจ็บ', color: '#a8c0d8' }, sqOrWood: { name: 'คนตัดฟืน', color: '#d0b088' }, sqOrGran: { name: 'หญิงชราชายทุ่ง', color: '#d8c0c8' }, orla: { name: 'ออร์ลา', color: '#e8dcb8' } }, PLACES: { orlaTemple: [-1, 2, 'fernvale'], feverHamlet: [-4, -3, 'fernvale'] },
      epilogue(g) {
        if (!done(g, 'orla5')) return [];
        return [{ who: null, text: fl(g, 'orlaEnd') === 'all' ? 'จุดรักษาหน้าเหมืองไม่เคยถูกเก็บ มันกลายเป็นหลังคา แล้วกลายเป็นโรงหมอที่ไม่ถามว่าใครมาจากฝ่ายไหน' : 'วิหารเฟิร์นเวลอ่านชื่อจากสมุดของออร์ลาทุกปี ในเช้าวันที่หน้าเหมืองเงียบลง' }, { who: null, text: fl(g, 'orlaRest') === 'rest' ? 'ทุกคืนหลังจากนั้น มีคนอื่นถือตะเกียงแทนออร์ลาหนึ่งเวร เธอยังตื่นอยู่ดี แต่เธอนอนฟัง' : 'ออร์ลายังตื่นก่อนฟ้าสางเสมอ แต่ตอนนี้มีถ้วยสมุนไพรวางรออยู่ข้างประตูทุกเช้า และไม่มีใครยอมรับว่าเป็นคนวาง' }];
      }
    };
  };
  root.OrlaQuests = make; if (typeof module !== 'undefined' && module.exports) module.exports = make;
})(typeof window !== 'undefined' ? window : globalThis);
