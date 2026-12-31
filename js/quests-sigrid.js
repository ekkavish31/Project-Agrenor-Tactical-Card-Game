/* v98.1799 · SIGRID'S QUESTS — "หกฉบับที่ยังไม่ส่ง", five parts (outline and rewards approved 31 Dec 2026). js/side-quests.js calls this once with its helpers and joins the tables that come back (like js/quests-kier.js).
     1 "ค่าจ้างที่ค้าง"       sq_sigrid1 0 → 1 (the pay is in the bag, the piles are not made) → 2 · sq_sigridPay 'exact' | 'short' · sq_sigridName (your name stands in the envelope)
     2 "จดหมายจากเหนือ"     sq_sigrid2 0 → 1 (the letter is answered) → 2 · sigridChoice leave | both | stay (takes the place of the crossroad 'sigrid'; read by js/endings.js, js/village-lines.js) · sq_sigridAsk (asked why she never says it) · sq_sigridSacks 0–3 · sq_sigridReach
     3 "บ้านหลังแรก"        sq_sigrid3 0 → 2 · sq_sigridHouse speak | stand | laugh
     4 "คนที่เจ็ด"           sq_sigrid4 0 → 2 · sq_sigridSeventh alive | fell
     5 "ประตูที่กำแพงเหนือ"  sq_sigrid5 0 → 1 (the gate fight is over) → 2 · sq_sigridWall (how many of the 34 came through) · sq_sigridArm whole | broken | lost
   At the gate she calls the lead's name when three of these four hold: the envelope · asked why, or reached her in time · stood by her in the house · the seventh lives.
   Parts 3 to 5 ask for closeness +7. Every part gives its unlock whichever way it ends (js/progression.js allyLearned), except the full form: the seventh alive and her arm not lost. */
(function (root) {
  'use strict';
  const make = h => {
    const { fl, set, at, num, say, tell, sibling, travels, story, MS, hexDist, soon } = h, K = 'sigrid', close7 = g => h.close7(g, K);
    const NEAR = 'ความสัมพันธ์กับซิกริดต้องถึง +7 · คุยข้างกองไฟหรือให้ของที่เธอชอบ', skip = async () => 'skip', needHer = ctx => { ctx.toast('ต้องพาซิกริดมาด้วย เรื่องนี้เป็นของเธอ'); return 'skip' };
    const UNLOCK = { seven: ['สถานะ', 'เหรียญเจ็ดกอง', 'เริ่มศึก ทุกคนได้ป้องกัน 3'], last: ['สกิล', 'หมาป่าตัวสุดท้าย', 'มีศัตรูติดตัว 2 ตัวขึ้นไป ซิกริดฟันโดนทุกตัวที่ติด แรง 70%'], prayer: ['สกิล', 'บทที่สวดจบ', 'เพื่อนในระยะ 2 ช่องหายสถานะร้าย และได้ป้องกัน 5'], axe: ['อุปกรณ์ประจำตัว', 'ขวานเจ็ดรอยบาก', 'โจมตี +1 HP สูงสุด +4'], lastFull: ['สกิลขั้นเต็ม', 'หมาป่าตัวสุดท้าย', 'ฟันโดนศัตรูที่ติดเพื่อนข้างเธอด้วย ไม่ต้องรอให้ถูกล้อม'] };
    const p2 = g => num(fl(g, 'sigrid2')) === 2 || !fl(g, 'sigrid2') && !!story(g, 'sigridChoice');
    const open3 = g => !at(g, 'climax') && p2(g) && !fl(g, 'sigrid3') && travels(g, K);
    const open4 = g => at(g, 'chase') && !story(g, 'ending') && num(fl(g, 'sigrid3')) === 2 && !fl(g, 'sigrid4') && travels(g, K);
    const open5 = g => at(g, 'climax') && !story(g, 'ending') && num(fl(g, 'sigrid4')) === 2 && num(fl(g, 'sigrid5')) < 2 && travels(g, K);
    /* what the four parts before the gate gave her a reason for */
    const trust = g => [!!fl(g, 'sigridName'), !!fl(g, 'sigridAsk') || !!fl(g, 'sigridReach'), ['stand', 'laugh'].includes(fl(g, 'sigridHouse')), fl(g, 'sigridSeventh') === 'alive'].filter(Boolean).length, CALLS = 3;

    /* ---------- 1 · seven piles of ten ---------- */
    const STORE = ['#############', '#...........#', '#.#.#.#.#.#.#', '#...........#', '.............', '#...........#', '#.#.#.#.#.#.#', '#...........#', '#############'], PAY = 70;
    const CRATES = [{ id: 'iron', c: 3, r: 1, icon: '🧱', name: 'แท่งเหล็ก', worth: 30, mark: true }, { id: 'fur', c: 9, r: 1, icon: '🧶', name: 'ม้วนขนสัตว์', worth: 25, mark: true }, { id: 'salt', c: 6, r: 3, icon: '🧂', name: 'ถุงเกลือ', worth: 20, mark: true },
      { id: 'rope', c: 2, r: 7, icon: '🪢', name: 'ขดเชือก', worth: 15, mark: true }, { id: 'oil', c: 10, r: 7, icon: '🏺', name: 'ไหน้ำมัน', worth: 10, mark: true }, { id: 'silk', c: 6, r: 7, icon: '🎀', name: 'พับผ้าไหม', worth: 70, mark: false }];
    async function wages(g, ctx) {
      if (!fl(g, 'sigrid1')) {
        await ctx.scene('ค่าจ้างที่ค้าง', [tell('ซิกริดยืนอยู่หน้าโรงเก็บของในชอราซา เธอไม่เคาะประตู เธอแค่ยืนจนมีคนออกมาเปิดเอง'), say(K, 'ลุงเจ้าจ้างหน่วยข้าคุ้มกันขบวนสุดท้าย เจ็ดคน คนละสิบเหรียญ จ่ายเมื่อถึงที่'), say('sqHeir', 'ลุงข้าตายก่อนขบวนถึง … แล้วหน่วยของเจ้าอยู่ไหน'), say(K, 'ขบวนถึง'),
          tell('ชายคนนั้นมองเธอคนเดียว แล้วมองที่ว่างข้างหลังเธอ เขาเงียบไปครู่หนึ่ง'), say('sqHeir', 'ข้าไม่มีเงินสด หยิบของในนี้ไปแทน ของลุงข้ามีตราห่วงเหล็กทุกชิ้น ที่ไม่มีตราเป็นของคนอื่นฝากไว้'), sibling('เจ็ดสิบเหรียญ … พี่ช่วยนับหน่อย', 'เจ็ดสิบพอดีนะ ข้านับให้')]);
        const v = await store(g, ctx); if (v !== 'exact' && v !== 'short') return 'skip';
        set(g, 'sigridPay', v);
        await ctx.scene('ค่าจ้างที่ค้าง', v === 'exact' ? [tell('ทายาทพ่อค้าคิดเลขสองรอบ แล้วพยักหน้า เขาซื้อของกลับไปทั้งหมดด้วยเหรียญที่ยืมจากร้านข้าง ๆ'), say(K, 'เจ็ดสิบ ไม่ขาด ไม่เกิน'), say('sqHeir', 'เจ้าหยิบเกินไปก็ได้ ข้าคงไม่กล้าห้าม'), say(K, 'ข้ารู้')] : [tell('ของที่เลือกมายังไม่ถึงเจ็ดสิบ ซิกริดนับแล้วไม่พูดอะไร ทายาทพ่อค้าถอดแหวนที่นิ้วออกมาวางเพิ่ม'), say('sqHeir', 'ลุงข้าติดเท่าไร ข้าจ่ายเท่านั้น'), say(K, '… พอดีแล้ว')]);
        set(g, 'sigrid1', 1);
      }
      ctx.passTime(3);
      await ctx.scene('เหรียญเจ็ดกอง', [tell('คืนนั้นข้างกองไฟ ซิกริดปูผ้าแล้วเรียงเหรียญเป็นเจ็ดกอง กองละสิบ เธอวางช้ามากจนไม่มีเสียงเหรียญกระทบกันเลย'), say('hero', 'ที่นี่มีเจ้าคนเดียว'), say(K, 'หน่วยข้ามีเจ็ดคน แบ่งเท่ากันทุกครั้ง ไม่ว่าใครฟันได้กี่ตัว'),
        tell('เธอแตะกองที่สาม'), say(K, 'กองนี้ของอิสก้า นางหัวเราะดังจนกวางหนีทั้งป่า เราเลยอดกินกวางตลอดหน้าหนาว ไม่มีใครโกรธนางสักคน'), tell('ข้างผ้ามีซองจดหมายหกซอง ปิดผนึกแล้วทุกซอง'), say(K, 'ส่งขึ้นเหนือ บางบ้านยังไม่รู้ว่าไม่มีหน่วยแล้ว … ข้าเขียนเสร็จนานแล้ว')]);
      const rich = num(ctx.S.gold) >= 10; let v = null;
      while (!v) v = await ctx.choose('เหรียญเจ็ดกอง', 'ซิกริดแบ่งเหรียญของตัวเองใส่ซองทั้งหก เธอไม่ได้มองคุณ แต่เว้นที่ข้างผ้าไว้ให้นั่ง', [...(rich ? [{ label: 'วางเหรียญของตัวเองสิบเหรียญลงไปด้วย', value: 'add', desc: 'ใช้ 10 เหรียญ' }] : []), { label: 'นั่งลงข้าง ๆ แล้วช่วยปิดซอง', value: 'sit', desc: 'ไม่ต้องพูดอะไร' }], { must: true, who: K });
      if (v === 'add') { ctx.S.gold -= 10; set(g, 'sigridName', 1) }
      await ctx.scene('เหรียญเจ็ดกอง', v === 'add' ? [tell('ซิกริดมองเหรียญสิบเหรียญนั้นอยู่นาน แล้วเปิดซองที่ปิดไปแล้วขึ้นมาใหม่'), say(K, 'ข้าต้องเขียนว่าใครให้ บ้านนั้นเขาจะถาม'), tell('เธอเขียนชื่อคุณต่อท้ายชื่อคนในหน่วย ตัวหนังสือขนาดเท่ากัน'), say(K, 'แปดคนก็แบ่งเท่ากันได้')] : [tell('คุณหยดขี้ผึ้งลงบนซอง ซิกริดกดตรา ทำอย่างนั้นหกครั้งโดยไม่มีใครพูด'), say(K, 'ปกติข้าทำคนเดียว … เร็วกว่ากันเยอะ')]);
      set(g, 'sigrid1', 2); return 'done';
    }
    function store(g, ctx) {
      let L = null; const got = new Set(), sum = () => CRATES.filter(x => got.has(x.id)).reduce((n, x) => n + x.worth, 0);
      const crate = x => ({ id: x.id, c: x.c, r: x.r, icon: got.has(x.id) ? '✅' : x.icon, name: (got.has(x.id) ? 'หยิบแล้ว · ' : '') + x.name + ' ' + x.worth + (x.mark ? ' · ตราห่วงเหล็ก' : ' · ไม่มีตรา'), async run() { got.has(x.id) ? got.delete(x.id) : got.add(x.id); L.drop(x.id); L.add(crate(x)); ctx.say((got.has(x.id) ? 'หยิบ' : 'วางคืน') + x.name + ' · รวม ' + sum() + ' จาก ' + PAY); return 'stay' } });
      return ctx.area({ title: 'โรงเก็บของในชอราซา', sub: 'เดินไปหยิบของที่มีตราห่วงเหล็กให้รวมได้ 70 พอดี · เดินทับอีกครั้งเพื่อวางคืน', biome: 'mine', seed: 7811, dang: 0, foes: [], map: STORE, lit: true, pace: .01, start: { c: 0, r: 4 }, status: () => ` · หยิบแล้ว ${sum()}/${PAY}`,
        spots: [...CRATES.map(crate), { id: 'desk', c: 12, r: 4, icon: '⚖️', name: 'โต๊ะคิดเงิน · ให้เขาคิดราคา', async run() {
          if (CRATES.some(x => got.has(x.id) && !x.mark)) { ctx.say('<b>ซิกริด</b>: ชิ้นนั้นไม่มีตรา เป็นของคนอื่น วางคืนก่อน', 4200); return 'back' }
          if (sum() > PAY) { ctx.say('<b>ซิกริด</b>: เกิน ข้ามาเอาค่าจ้าง ไม่ได้มาปล้น', 4200); return 'back' }
          if (!sum()) { ctx.say('<b>ซิกริด</b>: ยังไม่ได้หยิบอะไรเลย'); return 'back' } return 'finish:' + (sum() === PAY ? 'exact' : 'short') } }], onStep(pos, live) { L = live; return null } });
    }

    /* ---------- 2 · the winter supplies ----------
       SNOW: straight on = the short way, two guards of the pass walk it (caught = one sack left) · round by the top = the old way, cold (HP every step away from a wind wall) */
    const SNOW = ['#############', '##.........##', '##.#######.##', '##.#######.##', '.............', '#####.##.####', '#####.##.####', '#############', '#############'], LEE = [4, 7, 10], WATCH = [[3, 4, 5, 6, 5, 4], [10, 9, 8, 7, 8, 9]];
    async function supplies(g, ctx) {
      if (!fl(g, 'sigrid2')) {
        await ctx.scene('จดหมายจากเหนือ', [tell('ซิกริดเงียบมาทั้งวัน ก่อนจะยื่นจดหมายขอบแตกให้ดู ตราบนซองเป็นของด่าน ไม่ใช่ของคนเขียน'), say('sqCourier', 'ด่านปิดตั้งแต่หิมะแรก เสบียงฤดูหนาวขึ้นไปไม่ถึงสักเกวียน ข้าเอาลงมาได้แค่จดหมาย'), tell('เธอไม่ได้ขออะไร แค่ยื่นให้ดู')]);
        let v = null;
        while (!v) {
          v = await ctx.choose('จดหมายจากเหนือ', 'ซิกริดรับจดหมายคืนไปถือไว้ เธอรอ แต่ไม่ได้บอกว่ารออะไร', [{ label: 'เราขนเสบียงขึ้นไปให้เอง', value: 'leave', desc: 'ส่งของถึงมือพวกเขา' }, { label: 'พาพวกเขาลงมาพักที่ราบกันเถอะ', value: 'both', desc: 'ขนของขึ้นไป แล้วบอกทางลง' }, { label: 'ตอนนี้เรายังช่วยเรื่องใหญ่ขนาดนั้นไม่ได้', value: 'stay', desc: 'พูดตรง ๆ ไม่สัญญา' }, ...(fl(g, 'sigridAsk') ? [] : [{ label: 'ทำไมเจ้าไม่บอกว่าอยากให้ข้าช่วย', value: 'why', desc: 'ถามก่อน แล้วค่อยตอบ' }])], { must: true, who: K });
          if (v === 'why') { set(g, 'sigridAsk', 1); await ctx.scene('จดหมายจากเหนือ', [say(K, '… เพราะถ้าข้าขอแล้วไม่มีใครมา ข้าจะรู้ว่าไม่มีใครมา'), tell('เธอพูดเบามาก แล้วพับจดหมายตามรอยเดิม')]); v = null }
        }
        await ctx.scene('จดหมายจากเหนือ', v === 'leave' ? [say(K, 'สามถุง ข้าแบกสอง เจ้าแบกหนึ่ง'), say('hero', 'แบ่งเท่ากันสิ'), say(K, '… เจ้าจำได้')] : v === 'both' ? [say(K, 'ข้าไม่คิดว่าจะมีใครช่วยคิดเรื่องนี้ พวกเขาไม่ได้อยากย้าย แค่อยากผ่านหน้าหนาวไปให้ได้')] : [say(K, 'ขอบใจที่ไม่สัญญาสิ่งที่เจ้าทำไม่ได้'), tell('คืนนั้นเธอเอาค่าจ้างของตัวเองไปแลกเสบียงสามถุง คุณเห็นเธอมัดถุงแรก แล้วเดินไปมัดถุงที่สองให้'), say(K, 'ข้าไม่ได้ชวน'), say('hero', 'ข้ารู้')]);
        MS().set(g, 'sigridChoice', v); if (v === 'leave') ctx.rep('north', 2, 'ช่วยซิกริดส่งเสบียงขึ้นเหนือ'); if (v === 'both') ctx.rep('village', 1, 'ช่วยซิกริดหาที่พักให้คนรู้จัก');
        set(g, 'sigrid2', 1);
      }
      const way = await climb(g, ctx); if (way !== 'up') return 'skip'; const sacks = num(fl(g, 'sigridSacks'));
      await ctx.scene('จดหมายจากเหนือ', [tell('ใต้เนินสุดท้าย ซิกริดยกมือให้หยุด เธอวางถุงลง แล้วเดินขึ้นไปดูทางคนเดียว'), say(K, 'หมาป่าหิมะไม่เคยนอนพร้อมกันทั้งฝูง ต้องมีคนเฝ้าเสมอ … ตัวที่เฝ้าเห็นเราแล้ว')]);
      if (await ctx.battle('frostWolf', .5, { n: 5, obj: '', scene: 'sigridWolves' }) !== 'win') { ctx.toast('ซิกริดลากถุงเสบียงกลับลงมาใต้เนินทัน พักแล้วขึ้นไปใหม่ได้'); return 'lost' }
      const near = ctx.last()?.wonBy === 'open'; set(g, 'sigridReach', near); ctx.passTime(4);
      await ctx.scene('จดหมายจากเหนือ', [near ? say(K, 'เจ้ามายืนข้างซ้ายข้า … อิสก้าเคยยืนตรงนั้น') : say(K, 'ข้าไหว ข้าบอกแล้ว … แต่ตัวที่ห้าเกือบไป'), tell(sacks === 3 ? 'เสบียงขึ้นไปถึงครบทั้งสามถุง มีคนออกมารับสองคน แล้วก็ห้าคน แล้วก็ทั้งหมู่บ้าน' : sacks ? 'เสบียงขึ้นไปถึง ' + sacks + ' ถุงจากสามถุง ไม่มีใครถามว่าที่เหลือหายไปไหน' : 'ไม่มีถุงไหนขึ้นไปถึง แต่หนังกับเนื้อของหมาป่าห้าตัวก็พอให้คนทั้งหมู่บ้านกินได้หลายวัน'), say(K, 'คืนนี้ข้าง่วง'), tell('ไม่มีใครรู้ว่าต้องตอบอย่างไร คุณจึงบอกว่าคุณจะเฝ้าเอง เธอหลับก่อนไฟจะมอด')]);
      set(g, 'sigrid2', 2); return 'done';
    }
    function climb(g, ctx) {
      let n = 0, cold = 0, sacks = 3; const known = !!story(g, 'northGuide'), lee = p => p.r === 1 && LEE.includes(p.c), guards = i => WATCH.map(w => w[i % w.length]); set(g, 'sigridSacks', 3);
      return ctx.area({ title: 'ทางขึ้นเหนือ', sub: 'ทางตรงใกล้กว่าแต่มียามด่านเดินสองคน หลบในซอกหินได้ · ทางเก่าด้านบนหนาว ต้องพักหลังกำแพงกันลม', biome: 'snow', seed: 7812, dang: 0, foes: [], map: SNOW, lit: true, pace: .15, start: { c: 0, r: 4 }, road: (c, r) => r === 4 ? ['#b9b2a2', '#c4bdac'][c & 1] : lee({ c, r }) ? '#a58a5e' : null, status: () => ` · เสบียง ${sacks}/3 ถุง`,
        spots: [{ id: 'top', c: 12, r: 4, icon: '⛰️', name: 'เนินสุดท้ายก่อนถึงหมู่บ้าน', run: async () => 'finish:up' }],
        onStep(pos, live) {
          n++; const w = guards(n); w.forEach((c, i) => live.put('guard' + i, c, 4, { icon: '💂', name: 'ยามด่าน' }));
          if (pos.r <= 2) { if (lee(pos)) { cold = 0; ctx.say('หลังกำแพงกันลมเก่า ลมหยุดไปครู่หนึ่ง') } else if (++cold > (known ? 3 : 2)) { ctx.S.hp = Math.max(1, ctx.S.hp - 3); ctx.say('หนาวจนนิ้วแข็ง HP −3 · ไปหลบหลังกำแพงกันลมก่อน') } } else cold = 0;
          if (sacks && w.some(c => hexDist(pos, { c, r: 4 }) <= 1)) { sacks--; set(g, 'sigridSacks', sacks); n += 2; ctx.say('<b>ยามด่าน</b>: ของขึ้นเขาต้องเสียหนึ่งถุง … เหลือ ' + sacks + ' ถุง', 4200); return 'stop' } return null } });
    }

    /* ---------- 3 · the first letter, by her own hand ----------
       she walks on only while you walk beside her: not behind, not ahead */
    const LANE = ['#############', '#############', '#############', '#....#......#', '.............', '#.......#...#', '#############', '#############', '#############'], DOOR = 12;
    const besideHer = (pos, c) => hexDist(pos, { c, r: 4 }) === 1 && pos.r !== 4;
    async function firstHouse(g, ctx) {
      await ctx.scene('บ้านหลังแรก', [tell('ซิกริดหยิบซองแรกออกมาจากกระเป๋าขวาน ซองของอิสก้า ขอบมันเปื่อยเพราะถูกหยิบออกมาหลายครั้งเกินไป'), say(K, 'ไปรษณีย์ก็ส่งได้'), say('hero', 'แต่เจ้าไม่ได้ส่ง'), say(K, '… เดินไปด้วยกันหน่อย ไม่ต้องนำ ไม่ต้องตาม')]);
      if (await lane(g, ctx) !== 'door') return 'skip';
      await ctx.scene('บ้านหลังแรก', [tell('หญิงชราเปิดประตูก่อนที่ใครจะเคาะ เธอมองขวาน มองซอง แล้วมองหน้าซิกริด'), say('sqMother', 'หกปีแล้ว ข้านึกว่าจะเป็นนางที่เดินขึ้นมา'), tell('ในบ้านมีเก้าอี้ว่างตัวหนึ่งหันหน้าออกหน้าต่าง'), say('sqMother', 'บอกข้าอย่างเดียว ตอนนั้นลูกข้าอยู่คนเดียวหรือเปล่า'), tell('ซิกริดอ้าปาก แล้วไม่มีเสียงออกมา')]);
      let v = null; while (!v) v = await ctx.choose('บ้านหลังแรก', 'มือของซิกริดกำด้ามขวานแน่นจนข้อนิ้วขาว หญิงชรายังรอคำตอบ', [{ label: 'ตอบแทนเธอว่าไม่มีใครอยู่คนเดียว', value: 'speak', desc: 'พูดแทนซิกริด' }, { label: 'ก้าวไปยืนข้างซิกริดโดยไม่พูด', value: 'stand', desc: 'ให้เธอเป็นคนตอบ' }, { label: 'เล่าเรื่องที่อิสก้าหัวเราะจนกวางหนี', value: 'laugh', desc: 'เล่าเรื่องที่ซิกริดเคยเล่าให้ฟัง' }], { must: true, who: K });
      set(g, 'sigridHouse', v);
      await ctx.scene('บ้านหลังแรก', [...(v === 'speak' ? [say('sqMother', 'เจ้าอยู่ที่นั่นหรือ'), tell('คุณตอบไม่ได้ ซิกริดหลับตาลง'), say(K, 'ข้าอยู่ … ข้าอยู่ข้างนาง')] : v === 'stand' ? [tell('ไหล่ของคุณแตะไหล่ของเธอ ซิกริดหายใจเข้าหนึ่งครั้ง'), say(K, 'ไม่ ข้าจับมือนางอยู่ มือข้างที่ไม่ได้ถือขวาน')] : [say('sqMother', 'กวางหนีทั้งป่า … ใช่ ใช่ นางเป็นแบบนั้นตั้งแต่สามขวบ'), tell('หญิงชราหัวเราะเสียงดังมาก ดังจนนกบนหลังคาบินขึ้นทั้งฝูง ซิกริดเงยหน้าขึ้นทันที'), say(K, 'เสียงเดียวกันเลย … ข้าอยู่กับนางจนจบ ไม่ได้อยู่คนเดียว')]),
        say('sqMother', 'สวดให้นางหน่อยได้ไหม เจ้าเป็นคนสุดท้ายที่เห็นนาง'), tell('ซิกริดวางขวานลงกับพื้น คุกเข่า พูดคำแรกของบทสวด แล้วหยุด เธอลุกขึ้นและเดินออกไป'), tell('คุณตามออกไป เธอยืนอยู่ตรงรั้ว หิมะเกาะบนไหล่'), say(K, 'ทุกครั้งข้าพูดได้ถึงตรงชื่อ'), say('hero', 'พูดชื่อก่อนก็ได้ ที่เหลือค่อยตามมา'), tell('เธอกลับเข้าไป คราวนี้เธอพูดชื่ออิสก้าก่อน แล้วสวดจนจบ เสียงสั่นทุกคำ แต่ครบทุกคำ'), say(K, 'เหลืออีกห้าซอง')]);
      set(g, 'sigrid3', 2); ctx.rep('north', 1, 'ซิกริดส่งจดหมายฉบับแรกด้วยมือตัวเอง'); return 'done';
    }
    function lane(g, ctx) {
      let c = 2, far = 0; const her = { icon: '🪓', name: 'ซิกริด' };
      return ctx.area({ title: 'ถนนในหมู่บ้านเหนือ', sub: 'เดินขนาบข้างซิกริด แถวบนหรือแถวล่างของเธอ · ถ้าเดินตามหลังหรือนำหน้า เธอจะหยุด', biome: 'snow', seed: 7813, dang: 0, foes: [], map: LANE, lit: true, pace: .05, start: { c: 0, r: 4 }, road: (x, r) => r === 4 ? ['#b9b2a2', '#c4bdac'][x & 1] : null, status: () => ` · อีก ${Math.max(0, DOOR - c)} ก้าวถึงบ้าน`, spots: [],
        onStep(pos, live) {
          if (besideHer(pos, c)) { c++; far = 0; if (c === 5) ctx.say('<b>ซิกริด</b>: หลังคานั้นเคยเป็นสีแดง'); if (c === 9) ctx.say('<b>ซิกริด</b>: … อย่าเพิ่งหยุดนะ'); if (c >= DOOR) return 'finish:door' }
          else if (hexDist(pos, { c, r: 4 }) > 2) { if (c > 2) c--; ctx.say('ซิกริดหยุด แล้วถอยหลังหนึ่งก้าว เธอมองหาคุณ') } else if (++far % 3 === 0) ctx.say('ซิกริดยืนรอให้คุณมาอยู่ข้าง ๆ');
          live.put('sigrid', c, 4, her); return null } });
    }

    /* ---------- 4 · the one she never looked for ---------- */
    async function seventh(g, ctx) {
      await ctx.scene('คนที่เจ็ด', [tell('ที่กระท่อมคนตัดฟืนริมลำธารแข็ง มีหอกหักปักอยู่หน้าประตู บนด้ามมีรอยบากเจ็ดรอย'), say(K, 'หอกของไอนาร์ … ข้าเห็นเขาตกลงไปกับหิมะ'), tell('ชายคนหนึ่งลากขาข้างซ้ายออกมา เขาผอมกว่าคนในรูปที่ซิกริดเคยเล่า แต่เขารู้จักขวานเล่มนั้น'), say('sqEinar', 'เจ้าแบ่งเหรียญเจ็ดกองทุกครั้งใช่ไหม ข้าได้ยินมา แล้วเคยคิดจะเอากองที่เจ็ดมาให้ข้าบ้างหรือเปล่า'), say(K, 'ข้าขุดหิมะอยู่สองวัน'), say('sqEinar', 'ข้าอยู่ใต้นั้นสามวัน'), sibling('มีอะไรขึ้นมาจากลำธาร!', 'ลำธารมันขยับ!')]);
      if (await ctx.battle('murk', .6, { n: 4, obj: '', scene: 'sigridSeventh' }) !== 'win') { ctx.toast('ซิกริดแบกไอนาร์ถอยเข้าป่าได้ทัน สัตว์ทมิฬยังวนอยู่ริมลำธาร พักแล้วกลับมาใหม่ได้'); return 'lost' }
      const live = ctx.last()?.wonBy !== 'fell'; set(g, 'sigridSeventh', live ? 'alive' : 'fell');
      await ctx.scene('คนที่เจ็ด', live ? [tell('ไอนาร์มองคนที่ยืนบังเขาอยู่ แล้วมองซิกริดที่หอบจนพูดไม่ออก'), say('sqEinar', 'คราวนี้เจ้าอยู่จนจบ'), say(K, 'คราวก่อนข้าก็อยู่ … ข้าอยู่ผิดที่'), tell('ซิกริดหยิบถุงผ้าใบเล็กออกมา เหรียญข้างในไม่เคยถูกใช้สักเหรียญ เธอนับให้เขาดูทีละสิบ หกปี'), say('sqEinar', 'ข้ายังโกรธอยู่นะ'), say(K, 'โกรธไป … กินข้าวก่อน'), tell('คืนนั้นเธอแบ่งเหรียญเจ็ดกองเหมือนเดิม แต่มีสองคนที่ยื่นมือมารับ')]
        : [tell('ไอนาร์ยังหายใจอยู่ แต่น้อยลงทุกครั้ง ซิกริดประคองหัวเขาไว้บนตัก'), say('sqEinar', 'หกปี … ข้าโกรธเจ้าได้ตั้งหกปี เหนื่อยชะมัด'), say(K, 'ข้าอยู่นี่'), say('sqEinar', 'ก็เห็นอยู่'), tell('เธอสวดให้เขาเอง คราวนี้ไม่หยุดตรงชื่อ แล้วเธอฝังเหรียญกองที่เจ็ดไว้กับหอก')]);
      await ctx.scene('คนที่เจ็ด', [say(K, 'เจ้าน่ะ … ถ้าโดนล้อม เรียกข้า อย่าทำแบบข้า')]);
      set(g, 'sigrid4', 2); (g.village.levelUnlocks ||= []).push({ level: 'quest', title: 'เควส · คนที่เจ็ด', cards: [{ group: 'combat', id: 'callSigrid', n: 1 }] }); return 'done';
    }

    /* ---------- 5 · the gate in the north wall ---------- */
    const FAMILIES = [9, 8, 7, 6, 4], ALL = 34, BACK = ['#############', '#############', '#############', '#############', '.............', '#############', '#############', '#############', '#############'];
    async function wallGate(g, ctx) {
      if (!fl(g, 'sigrid5')) {
        await ctx.scene('ประตูที่กำแพงเหนือ', [tell('คนจากหมู่บ้านเหนือเดินมาถึงกำแพงพร้อมหิมะ ข้างหลังพวกเขา ป่าทั้งแถบเป็นสีดำ'), ...(fl(g, 'sigridSeventh') === 'alive' ? [say('sqEinar', 'ข้านับมาแล้ว สามสิบสี่คน ข้าเดินช้าที่สุดก็เลยนับได้')] : [say('sqMother', 'สามสิบสี่คน ข้านับตั้งแต่ออกจากหมู่บ้าน')]), say(K, 'เปิดประตูใหญ่ เอาทุกคนเข้ามาทีเดียว'), tell('บานเหล็กถูกชักขึ้นได้ครึ่งทาง แล้วโซ่เส้นใหญ่ก็ขาด')]);
        if (await ctx.battle('murk', .7, { n: 4, obj: '', scene: 'northGate' }) !== 'win') { ctx.toast('ยามบนกำแพงหย่อนตะขอมายึดประตูไว้ได้ทัน คนข้างนอกถอยไปหลบหลังโขดหิน พักแล้วลองใหม่ได้'); return 'lost' }
        const R = ctx.last() || {}, inn = R.wonBy === 'open' ? ALL : (R.rescued || []).reduce((n, x, i) => n + (x ? FAMILIES[i] : 0), 0); set(g, 'sigridWall', inn); set(g, 'sigrid5', 1);
      }
      const inn = num(fl(g, 'sigridWall')), called = trust(g) >= CALLS; let arm = 'whole';
      await ctx.scene('ประตูที่กำแพงเหนือ', [tell(inn >= ALL ? 'คนที่สามสิบสี่ลอดประตูเข้ามาแล้ว เหลือซิกริดคนเดียวที่ยังอยู่ใต้บานเหล็ก' : 'คน ' + inn + ' คนลอดประตูเข้ามาแล้ว ที่เหลือหันหลังวิ่งไปทางเขา ซิกริดยังอยู่ใต้บานเหล็กเผื่อมีใครวิ่งกลับมา'), tell('บานประตูลดลงอีกหนึ่งคืบ เข่าของเธอแตะพื้น')]);
      if (called) await ctx.scene('ประตูที่กำแพงเหนือ', [say(K, '{hero}!'), tell('เธอไม่เคยเรียกชื่อใครกลางศึกมาก่อน คุณอยู่ใต้ประตูแล้วก่อนที่เสียงจะจาง'), tell('ทีมทั้งทีม ยามสองคน และหญิงชราคนหนึ่ง เอาไหล่เข้าไปพร้อมกัน บานเหล็กหยุดลง แล้วค่อย ๆ ขึ้น'), say(K, 'ข้าเรียกเบาไปไหม'), sibling('ข้าได้ยินตั้งแต่ก่อนพี่จะหันแล้ว', 'ดังทั้งกำแพงเลย')]);
      else {
        await ctx.scene('ประตูที่กำแพงเหนือ', [say(K, 'พาคนขึ้นบันไดไป … ข้ายันได้'), tell('เธอพูดเหมือนทุกครั้ง มีแต่เสียงที่เบากว่าเดิม')]);
        const v = await ctx.area({ title: 'ใต้กำแพงเหนือ', sub: 'ซิกริดบอกให้ไปต่อ เธอไม่ได้เรียก', biome: 'snow', seed: 7815, dang: 0, foes: [], map: BACK, lit: true, pace: .01, start: { c: 6, r: 4 }, spots: [{ id: 'gate', c: 2, r: 4, icon: '🪓', name: 'ซิกริดใต้บานประตู · วิ่งกลับไปหาเธอ', run: async () => 'finish:back' }, { id: 'stairs', c: 10, r: 4, icon: '🪜', name: 'บันไดกำแพง · พาคนขึ้นไปตามที่เธอบอก', run: async () => 'finish:on' }] });
        if (v !== 'back' && v !== 'on') return 'skip'; arm = v === 'back' ? 'broken' : 'lost';
        await ctx.scene('ประตูที่กำแพงเหนือ', v === 'back' ? [tell('คุณวิ่งสวนคนทั้งแถวกลับไป เอาไหล่ยันบานเหล็กข้างเธอโดยไม่ถาม มีเสียงกระดูกหัก ไม่ใช่ของคุณ'), say(K, 'ข้าไม่ได้เรียก'), say('hero', 'ข้ารู้'), tell('ยามเอาท่อนซุงมาค้ำได้ทัน แขนขวาของเธอหักสองท่อน หมอบอกว่าจะกลับมาถือขวานได้ก่อนหิมะละลาย'), say(K, '… คราวหน้าข้าจะเรียก')]
          : [tell('คนขึ้นบันไดจนครบ แล้วบานเหล็กก็ลงมาถึงพื้น เสียงดังจนหิมะหล่นจากกำแพงทั้งแถบ'), tell('เธอยังมีสติเมื่อคุณไปถึง แขนขวาอยู่ใต้ประตู'), say(K, 'คนครบไหม'), say('hero', inn >= ALL ? 'ครบ สามสิบสี่คน' : 'ครบเท่าที่เข้ามาได้ ' + inn + ' คน'), say(K, 'งั้นงานจบ … ข้าไม่เคยทิ้งงานกลางทาง'), tell('หมอตัดแขนขวาของเธอคืนนั้น เช้าวันรุ่งขึ้นเธอยื่นขวานให้คุณดูด้วยมือซ้าย จับยังไม่ถนัด แต่ไม่สั่น')]);
      }
      set(g, 'sigridArm', arm);
      await ctx.scene('ขวานเจ็ดรอยบาก', [...(inn < ALL ? [tell('ก่อนค่ำ ยามบนกำแพงเห็นคบไฟอยู่ไกล ๆ บนทางเขา นับไม่ได้ว่ากี่ดวง')] : [tell('สามสิบสี่คนนั่งเรียงกันริมกำแพงด้านใน มีคนก่อไฟ มีเด็กถามว่าขวานหนักไหม')]), tell('ช่างของด่านเอาขวานไปลับให้ใหม่ บนด้ามมีรอยบากเจ็ดรอย เขาถามว่าจะให้ขัดออกไหม'), say(K, 'ไม่ต้อง … เว้นที่ไว้ข้าง ๆ ด้วย')]);
      set(g, 'sigrid5', 2); ctx.rep('north', inn >= ALL ? 3 : inn >= 17 ? 2 : 1, 'พาคนเหนือลอดกำแพงเข้ามา ' + inn + ' คน'); return 'done';
    }

    const STEPS = [
      { id: 'sigridPay', quest: 'ค่าจ้างที่ค้าง', person: 'ทายาทพ่อค้าหน้าโรงเก็บของ', town: 'lakenhold', walk: true, on: g => at(g, 'free') && !at(g, 'climax') && num(fl(g, 'sigrid1')) < 2 && travels(g, K), goal: 'ไปทวงค่าจ้างงานสุดท้ายกับซิกริด', hint: 'คลังของที่ชอราซา · ' + soon('seven', UNLOCK, 'ซิกริด'), play: (g, ctx) => travels(g, K) ? wages(g, ctx) : needHer(ctx) },
      { id: 'sigridLetter', quest: 'จดหมายจากเหนือ', person: 'คนส่งจดหมายจากเหนือ', town: 'northgate', offer: true, walk: true, on: g => at(g, 'release') && !at(g, 'climax') && num(fl(g, 'sigrid1')) === 2 && num(fl(g, 'sigrid2')) < 2 && (fl(g, 'sigrid2') || !story(g, 'sigridChoice')) && travels(g, K), goal: 'ดูจดหมายที่ซิกริดได้รับ', hint: 'กระดานข่าวด่านเมียร์นูล · ' + soon('last', UNLOCK, 'ซิกริด'), play: (g, ctx) => travels(g, K) ? supplies(g, ctx) : needHer(ctx) },
      { id: 'sigridHouseWait', quest: 'บ้านหลังแรก', on: g => open3(g) && !close7(g), goal: 'ซิกริดหยิบซองจดหมายออกมาดูแล้วเก็บกลับเข้าไป', hint: NEAR, play: skip },
      { id: 'sigridHouse', quest: 'บ้านหลังแรก', person: 'ซิกริดกับซองจดหมาย', town: 'northgate', walk: true, on: g => open3(g) && close7(g), goal: 'เดินไปส่งจดหมายฉบับแรกกับซิกริด', hint: 'ที่นั่งพักในด่านเมียร์นูล · ' + soon('prayer', UNLOCK, 'ซิกริด'), play: (g, ctx) => travels(g, K) ? firstHouse(g, ctx) : needHer(ctx) },
      { id: 'sigridSeventhWait', quest: 'คนที่เจ็ด', on: g => open4(g) && !close7(g), goal: 'ซิกริดได้ข่าวบางอย่างจากทางเหนือ แต่ยังไม่บอก', hint: NEAR, play: skip },
      { id: 'sigridSeventh', quest: 'คนที่เจ็ด', place: 'woodhut', placeName: 'กระท่อมคนตัดฟืนริมลำธาร', on: g => open4(g) && close7(g), goal: 'ไปที่กระท่อมคนตัดฟืนกับซิกริด', hint: 'ใกล้ด่านเมียร์นูล · จบตอนนี้ได้การ์ดต่อสู้ "เรียกซิกริด"', play: (g, ctx) => travels(g, K) ? seventh(g, ctx) : needHer(ctx) },
      { id: 'sigridWallWait', quest: 'ประตูที่กำแพงเหนือ', on: g => open5(g) && !close7(g), goal: 'ซิกริดยืนมองออกไปนอกกำแพงเหนือทุกเย็น', hint: NEAR, play: skip },
      { id: 'sigridWall', quest: 'ประตูที่กำแพงเหนือ', person: 'ซิกริดหน้าประตูใหญ่', town: 'northgate', walk: true, on: g => open5(g) && close7(g), goal: 'พาคนจากหมู่บ้านเหนือเข้ากำแพงกับซิกริด ก่อนลงศึกสุดท้าย', hint: 'ประตูกำแพงด่านเมียร์นูล · จบตอนนี้ซิกริดได้ขวานของตัวเอง', play: (g, ctx) => travels(g, K) ? wallGate(g, ctx) : needHer(ctx) }
    ];
    const Q = ['ค่าจ้างที่ค้าง', 'จดหมายจากเหนือ', 'บ้านหลังแรก', 'คนที่เจ็ด', 'ประตูที่กำแพงเหนือ'];
    return {
      STEPS, UNLOCK, STORE, CRATES, PAY, SNOW, LEE, WATCH, LANE, BACK, FAMILIES, ALL, trust, CALLS,
      TEAM: Object.fromEntries(Q.map(q => [q, 'ซิกริด'])), TIE: { ...Object.fromEntries(Q.map(q => [q, 'expands'])), 'จดหมายจากเหนือ': 'changes', 'ประตูที่กำแพงเหนือ': 'changes' },
      ASK: { 'เหรียญเจ็ดกอง': 'เธอเว้นที่ไว้ให้ด้วยนะ', 'จดหมายจากเหนือ': 'ซิกริดยังรออยู่นะ', 'บ้านหลังแรก': 'ซิกริดพูดไม่ออกแล้ว … ทำอะไรสักอย่างสิ' },
      SPEAKERS: { sqHeir: { name: 'ทายาทพ่อค้า', color: '#c8b088' }, sqCourier: { name: 'คนส่งจดหมาย', color: '#a8c0d0' }, sqMother: { name: 'แม่ของอิสก้า', color: '#d0b8c8' }, sqEinar: { name: 'ไอนาร์', color: '#a0b0c8' }, sigrid: { name: 'ซิกริด', color: '#e8d28a' } },
      PLACES: { woodhut: [-7, 3, 'northgate'] },
      epilogue(g) {
        const L = [], e = text => L.push({ who: null, text });
        if (num(fl(g, 'sigrid5')) === 2) { const inn = num(fl(g, 'sigridWall'));
          e(fl(g, 'sigridArm') === 'lost' ? 'ที่ลานเฟิร์นเวลมีเด็กเจ็ดคนมายืนเรียงแถวทุกเช้า ครูฝึกแขนเดียวเรียกพวกเขาว่าหมาป่าหิมะ และไม่เคยปล่อยให้ใครยืนเวรคนเดียว' : 'ซิกริดยังแบ่งเหรียญเป็นกองเท่ากันทุกครั้ง แต่ตอนนี้เธอนับตามจำนวนคนที่นั่งอยู่จริง บางคืนต้องนับใหม่เพราะมีเด็กมานั่งเพิ่ม');
          e(inn >= ALL ? 'บนกำแพงเหนือมีคนแกะเลขสามสิบสี่ไว้ใต้รอยไหล่บนบานเหล็ก' : 'บนกำแพงเหนือมีคบไฟจุดไว้ทุกคืนหน้าหนาว เผื่อใครยังเดินอ้อมเขามา') }
        else if (num(fl(g, 'sigrid1')) === 2 && !fl(g, 'sigrid3') && !g?.village?.bonds?.sigrid?.gone && travels(g, K)) e('ในกระเป๋าขวานของซิกริดยังมีซองจดหมายหกซอง เธอยื่นให้คุณโดยไม่พูดอะไร หน้าหนาวนั้นคุณเดินขึ้นเหนือไปกับเธอ');
        return L;
      }
    };
  };
  root.SigridQuests = make; if (typeof module !== 'undefined' && module.exports) module.exports = make;
})(typeof window !== 'undefined' ? window : globalThis);
