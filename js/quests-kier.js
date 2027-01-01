/* v98.1798 · KIER'S QUESTS — "ชื่อของข้าเอง", five parts (outline and rewards approved 31 Dec 2026). js/side-quests.js calls this once with its helpers and joins the tables that come back.
     1 "ดาบไม้เล่มเก่า"   sq_kier1 0 → 1 (he leads, the walk is not over) → 2 · sq_kierWay 'jump' | 'round' (what was done at the cliff)
     2 "คำชวน"          sq_kier2 0 → 1 (the trial is over, the answer is not given) → 2 · sq_kierTrial 'led' | 'mine' · kierChoice support | refuse | look (takes the place of the crossroad 'kier'; read by js/endings.js, js/story-cast.js)
     3 "ไปดูเกราะ"       sq_kier3 0 → 2 · sq_kierProof 0–3 (what was seen in the knights' camp before the oath)
     4 "ลำธารเดิม"       sq_kier4 0 → 2 · sq_kierStream 'duel' | 'burn' · sq_kierScore 'win' | 'lose'
     5 "คืนที่เหมืองตื่น"   sq_kier5 0 → 2 · sq_kierFree (every knight out of the armour) · sq_kierDown (how many walked down)
     "คนหน้าสุดในแถว"    only when he was lost to the knights at −10 (js/bond-dark.js): sq_kierArmour 'out' | 'down'
   Parts 3 to 5 ask for closeness +7. Every part gives its unlock whichever way it ends (js/progression.js allyLearned), except the full form of "ไม่รอใคร": sq_kierFree. */
(function (root) {
  'use strict';
  const make = h => {
    const { fl, set, at, num, say, tell, sibling, travels, story, MS, hexDist, soon } = h, K = 'kier', close7 = g => h.close7(g, K), war = g => num(MS()?.war?.(g));
    const NEAR = 'ความสัมพันธ์กับเคียร์ต้องถึง +7 · คุยข้างกองไฟหรือให้ของที่เขาชอบ', skip = async () => 'skip', needHim = ctx => { ctx.toast('ต้องพาเคียร์มาด้วย เรื่องนี้เป็นของเขา'); return 'skip' };
    const UNLOCK = { lead: ['สถานะ', 'นำทาง', 'รอบแรกของศึก เคียร์กับตัวเอกเดินได้ไกลขึ้น 1 ช่อง และได้ป้องกัน 8'], norest: ['สกิล', 'ไม่รอใคร', 'ล้มศัตรูแล้วเดินต่อ 2 ช่องและตีอีกครั้ง 80% ได้ครั้งเดียวต่อเทิร์น'], verse: ['สกิล', 'สวดหนึ่งวรรค', 'ฟื้นเลือดคนในระยะ 2 ช่อง 18'], sword: ['อุปกรณ์ประจำตัว', 'ดาบสลักชื่อเคียร์', 'โจมตี +2 HP สูงสุด +2'], norestFull: ['สกิลขั้นเต็ม', 'ไม่รอใคร', 'เพื่อนที่ยืนติดเขาได้เดินตามไป 1 ช่อง'] };
    const open3 = g => !at(g, 'climax') && (num(fl(g, 'kier2')) === 2 || !fl(g, 'kier2') && !!story(g, 'kierChoice')) && !fl(g, 'kier3') && travels(g, K);
    const open4 = g => at(g, 'chase') && !story(g, 'ending') && num(fl(g, 'kier3')) === 2 && !fl(g, 'kier4') && travels(g, K);
    const open5 = g => at(g, 'climax') && !story(g, 'ending') && num(fl(g, 'kier4')) === 2 && num(fl(g, 'kier5')) < 2 && travels(g, K);
    const lostTo = g => g?.village?.bonds?.kier?.gone === 'lost' && at(g, 'climax') && !story(g, 'ending') && !fl(g, 'kierArmour');

    /* ---------- 1 · he leads for a day ---------- */
    const nb = (c, r) => [[[1, 0], [-1, 0], [0, -1], [-1, -1], [0, 1], [-1, 1]], [[1, 0], [-1, 0], [1, -1], [0, -1], [1, 1], [0, 1]]][r & 1].map(([a, b]) => [c + a, r + b]);
    const TRAIL = ['#############', '#############', '###....######', '###.##..#####', '....###.#...#', '#######...#.#', '##########..#', '##########.##', '#############'];
    const pathOf = (map, a, b) => { const from = new Map([[a + '', null]]), q = [a]; while (q.length) { const x = q.shift(); if (x + '' === b + '') break; for (const y of nb(...x)) if (!from.has(y + '') && map[y[1]]?.[y[0]] === '.') { from.set(y + '', x); q.push(y) } } const L = []; for (let x = from.has(b + '') ? b : null; x; x = from.get(x + '')) L.unshift(x); return L };
    const ROUTE = pathOf(TRAIL, [0, 4], [10, 7]), STOPS = [5, 9, ROUTE.length - 1];
    async function leadDay(g, ctx) {
      if (!fl(g, 'kier1')) {
        await ctx.scene('ดาบไม้เล่มเก่า', [tell('กองไฟกองแรกของการเดินทาง เคียร์นั่งเหลาดาบไม้หักเล่มเล็กให้ปลายมนขึ้น'), say('hero', 'นั่นมันเล่มที่…'), say(K, 'เล่มที่เจ้าทำหักตอนแปดขวบ แล้วพ่อข้าถามว่าใครทำ'), tell('วันนั้นเคียร์ยกมือก่อนที่คุณจะทันอ้าปาก เขาอดข้าวเย็นไปหนึ่งมื้อ'),
          sibling('เคียร์รับแทนหรือ ไม่เห็นเคยเล่าเลย', 'เรื่องนี้ไม่มีใครเคยบอกข้าเลยนะ'), say(K, 'ก็ไม่มีใครถาม … เอาอย่างนี้ พรุ่งนี้ให้ข้าเดินนำวันหนึ่ง ถือว่าหายกัน')]);
        set(g, 'kier1', 1);
      }
      const v = await leadWalk(g, ctx); if (v !== 'end') return v === 'lost' ? 'lost' : 'skip';
      ctx.passTime(1);
      await ctx.scene('ดาบไม้เล่มเก่า', [tell('พอถึงยอดเนิน เห็นหลังคาเฟิร์นเวลเล็กเท่าเล็บมือ ทางตรงใช้เวลาครึ่งวัน เส้นของเคียร์ใช้ทั้งวัน'), fl(g, 'kierWay') === 'jump' ? say(K, 'เจ้ากระโดดตามข้ามาจริงๆ ด้วย ไม่ถามสักคำ') : say(K, 'เจ้าเดินอ้อมก็ยังมาถึงพร้อมข้า … แปลว่าข้ากระโดดฟรี'),
        say('hero', 'วันนั้นข้าควรเป็นคนยกมือ'), say(K, 'ข้ารู้ ข้ารอให้เจ้าพูดมาสิบเอ็ดปีแล้ว'), tell('เขาเก็บดาบไม้หักเข้าห่อผ้า ไม่ได้โยนทิ้ง')]);
      set(g, 'kier1', 2); return 'done';
    }
    function leadWalk(g, ctx) {
      let L = null, stage = num(fl(g, 'kierStop')), i = stage ? STOPS[stage - 1] : 1; const lim = () => STOPS[Math.min(stage, 2)] - 1, him = { icon: '⚔️', name: 'เคียร์' }, cell = n => ({ c: ROUTE[n][0], r: ROUTE[n][1] });
      const past = async n => { stage = n; set(g, 'kierStop', n) }, WORDS = ['ทางนี้! ข้าจำได้', 'เร็วเข้า เจ้าเดินช้ากว่าแพะอีก', 'อีกนิดเดียว … มั้ง'];
      const spots = [];
      if (stage < 1) spots.push({ id: 'ford', ...cell(STOPS[0]), icon: '💧', name: 'ลำธารที่เคียร์บอกว่าตื้น', async run() { ctx.passTime(.5); await past(1); ctx.say('น้ำลึกถึงเอว แต่ตัดทางไปได้ครึ่งเนิน · <b>เคียร์</b>: เห็นไหม ข้าบอกแล้วว่าทางลัด', 5200); return 'gone' } });
      if (stage < 2) spots.push({ id: 'pack', ...cell(STOPS[1]), icon: '🐺', foe: true, name: 'ทางลัดที่มีเจ้าของ', async run() {
        const r = await ctx.battle('wolf', .3, { n: 2, obj: '' }); if (r !== 'win') return r === 'lose' ? 'finish:lost' : 'back'; await past(2); ctx.say('<b>เคียร์</b>: เมื่อก่อนไม่มีหมาป่าตรงนี้นะ … เมื่อก่อนข้าก็มาแค่ครั้งเดียว', 5200); return 'gone' } });
      const done = v => { set(g, 'kierWay', v); return 'finish:end' };
      spots.push({ id: 'cliff', ...cell(STOPS[2]), icon: '🪨', name: 'รอยแยกบนหน้าผา · กระโดดตามเคียร์', async run() { ctx.S.hp = Math.max(1, Math.round(ctx.S.hp * .9)); return done('jump') } });
      spots.push({ id: 'round', c: 11, r: 4, icon: '🥾', name: 'ทางเดินอ้อมรอยแยก', async run() { ctx.passTime(2); return done('round') } });
      return ctx.area({ title: 'ทางของเคียร์', sub: 'เดินตามเคียร์ เขาจะไปรอข้างหน้าทุกครั้งที่คุณตามใกล้', biome: 'forest', seed: 7801, dang: .3, foes: [], map: TRAIL, pace: .1, start: stage ? cell(STOPS[stage - 1]) : { c: 0, r: 4 }, spots, status: () => ` · ตามเคียร์มาแล้ว ${Math.min(stage, 2)}/3 ช่วง`,
        onStep(pos, live) { L = live; if (i < lim() && hexDist(pos, cell(i)) <= 2) { i = Math.min(lim(), i + 2); if (stage < 3 && i % 3 === 0) ctx.say('<b>เคียร์</b>: ' + WORDS[Math.min(2, stage)]) } if (pos.c !== cell(i).c || pos.r !== cell(i).r) live.put('kier', cell(i).c, cell(i).r, him); else live.drop('kier'); return null } });
    }

    /* ---------- 2 · the knights ask him ---------- */
    async function invited(g, ctx) {
      if (!fl(g, 'kier2')) {
        await ctx.scene('คำชวน', [tell('อัศวินในเกราะสีหม่นยืนรออยู่ใต้กำแพง เขาไม่ได้มองคุณเลย'), say('sqKnight', 'เจ้าหนุ่มที่วิ่งก่อนคนอื่นสามก้าวทุกครั้ง กองเฝ้าเหมืองขาดคนแบบนั้น มีเงินเดือน มียศ มีชื่อในบัญชี'), say(K, 'ชื่อข้าหรือ'), say('sqKnight', 'ถ้าฝ่าคนของข้าสามคนมาถึงตัวข้าได้'), say(K, 'เจ้ายืนดูเฉยๆ ก็ได้นะ … หรือจะมาด้วยก็ได้ แล้วแต่')]);
        if (await ctx.battle('soldier', .4, { n: 4, obj: '', scene: 'kierTrial', practice: true }) !== 'win') { await ctx.scene('คำชวน', [say('sqKnight', 'ลุกขึ้น ปัดหิมะออก แล้วเอาใหม่ก็ได้ สนามนี้ไม่ได้ไปไหน')]); return 'lost' }
        set(g, 'kierTrial', ctx.last()?.wonBy === 'led' ? 'led' : 'mine'); set(g, 'kier2', 1);
      }
      const led = fl(g, 'kierTrial') === 'led';
      await ctx.scene('คำชวน', led ? [tell('ก่อนพุ่งครั้งสุดท้าย เคียร์หยุดครึ่งก้าว หันมาดูว่าคุณอยู่ตรงไหน แล้วค่อยวิ่ง'), say('sqKnight', 'ผ่าน … แต่ครึ่งก้าวนั้น ในกองข้าไม่มีใครทำ'), say(K, 'ข้าเห็นว่าเจ้าเปิดทางให้')]
        : [tell('หัวหน้าชุดล้มลงตรงหน้าคุณ เคียร์มาถึงช้าไปนิดเดียว เขาลดดาบลง'), say('sqKnight', 'คนที่ข้าอยากได้คือคนที่สอง คนแรกมีคนตามอยู่แล้ว'), say(K, 'เจ้าก็เร็วเหมือนกันนี่ … ข้าลืมไป')]);
      await ctx.scene('คำชวน', [tell('อัศวินยื่นใบสมัครให้หนึ่งแผ่น ช่องชื่อยังว่างอยู่'), say(K, 'ข้าฝันอยากเป็นอัศวินมาตั้งแต่เด็ก เจ้าก็รู้')]);
      let v = null; while (!v) v = await ctx.choose('ใบสมัครอัศวิน', 'เคียร์ถือกระดาษไว้สองมือ เขาไม่ได้ถาม แต่เขารอฟัง', [
        { label: 'ถ้าเจ้าอยากไป ข้าสนับสนุน', value: 'support', desc: 'เขาจะเขียนชื่อลงไปเอง แต่ยังไม่ส่ง' }, { label: 'เจ้าเป็นเพื่อนข้า ไม่ใช่อัศวินของใคร', value: 'refuse', desc: 'เขาจะพับกระดาษเก็บ ช่องชื่อยังว่าง' }, { label: 'ไปดูค่ายเขาก่อน แล้วค่อยตัดสิน', value: 'look', desc: 'ได้รู้เรื่องการเฝ้าเหมืองเพิ่ม' }], { must: true });
      await ctx.scene('คำชวน', v === 'support' ? [tell('เคียร์ยิ้มจนตาหยี เขียนชื่อตัวเองตัวใหญ่เต็มช่อง'), say(K, 'ข้ายังไม่ส่งนะ … แค่อยากเห็นว่ามันหน้าตาเป็นอย่างไร')] : v === 'refuse' ? [say(K, 'ข้ากลัวว่าเจ้าจะพูดแบบนี้'), say(K, '… แล้วก็ดีใจที่เจ้าพูด')] : [say(K, 'ไปดูก่อนก็ได้หรือ ข้านึกว่าต้องตอบเลย'), say('sqKnight', 'ค่ายอยู่ที่ดีปแคร์น มาเมื่อไรก็ได้ … ก่อนมืดจะดีกว่า')]);
      MS().set(g, 'kierChoice', v); if (v === 'support') ctx.rep('crown', 1, 'สนับสนุนเคียร์เป็นอัศวิน'); if (v === 'refuse') ctx.rep('village', 1, 'เคียร์ปฏิเสธคำชวนอัศวิน'); if (v === 'look') MS().set(g, 'mineInfo', num(story(g, 'mineInfo')) + 1);
      set(g, 'kier2', 2); return 'done';
    }

    /* ---------- 3 · the camp of the knights ----------
       until the bell for the oath: OATH steps. A knight walks the middle row; whoever he meets is led back to the gate. */
    const CAMP = ['#############', '#...#...#...#', '#...#...#...#', '#.#.#.#.#.#.#', '.............', '#.#.#.#.#.#.#', '#...#...#...#', '#...#...#...#', '#############'], OATH = 34, PATROL = [3, 4, 5, 6, 7, 8, 9, 10, 9, 8, 7, 6, 5, 4];
    const CLUES = [
      { key: 'wash', c: 6, r: 1, icon: '🪣', name: 'ถังล้างเกราะ', lines: () => [tell('น้ำในถังใสด้านบน ก้นถังมีตะกอนดำเป็นเส้น เกราะที่เพิ่งล้างยังอุ่นอยู่ ทั้งที่ไม่มีใครใส่มาครึ่งวัน'), say(K, 'เหล็กบ้านข้าไม่อุ่นเองแบบนี้')] },
      { key: 'leave', c: 10, r: 7, icon: '📒', name: 'สมุดใบลา', lines: () => [tell('หน้าแรกๆ มีคนลาไปงานแต่ง ลาไปเก็บข้าว หน้าหลังๆ มีแต่วันที่กับช่องว่าง ไม่มีใครขอลามาสองเดือนแล้ว'), say(K, 'ไม่มีใครอยากกลับบ้านเลยหรือ')] },
      { key: 'table', c: 2, r: 7, icon: '🥣', name: 'โต๊ะอาหาร', lines: () => [tell('ชามสิบสองใบเรียงตรงเป็นแถว ข้าวหายไปชามละสามคำเท่ากันหมด ช้อนทุกคันมีรอยถุงมือเหล็ก'), say(K, 'กินข้าวก็ไม่ถอดถุงมือ … เกราะพวกนั้นมันถอดได้หรือเปล่า')] }];
    async function campDay(g, ctx) {
      await ctx.scene('ไปดูเกราะ', [tell('ค่ายอัศวินเหมืองสะอาดกว่าโรงเตี๊ยมทุกแห่งที่เคยนอน เกราะตั้งเรียงเป็นแถว ทุกตัวขัดจนเห็นเงา'), say(K, 'สวยไหมล่ะ … ข้าเคยวาดแบบนี้ลงบนประตูยุ้งพ่อ'), sibling('ทำไมไม่มีใครคุยกันเลย', 'เงียบไปหน่อยไหม คนตั้งเยอะ'), say('sqKnight', 'เดินดูได้จนระฆังดัง หลังจากนั้นเป็นเวลาสาบาน อย่าขวางเวรกลางลานก็พอ')]);
      const v = await campWalk(g, ctx); if (v !== 'bell') return 'skip'; const n = num(fl(g, 'kierProof'));
      await ctx.scene('คำสาบาน', [tell('ระฆังดังหนึ่งครั้ง อัศวินยืนเรียงเป็นแถว พูดพร้อมกันทุกคำโดยไม่มีใครนำ เสียงเท่ากัน หายใจเท่ากัน'), tell('บทที่หนึ่งจบ บทที่สองเริ่ม เคียร์ขยับเท้า บทที่สาม เขาเกาคอ บทที่สี่ เขาลุกขึ้น'), say(K, 'ขอโทษที ข้านั่งไม่ไหว'),
        n >= 2 ? say(K, 'น้ำล้างเกราะเป็นสีดำ ไม่มีใครกลับบ้าน ไม่มีใครถอดถุงมือ เจ้าเห็นเหมือนข้าใช่ไหม') : say(K, 'ข้าไม่รู้ว่าอะไร แต่มีอะไรสักอย่างที่ไม่ถูก'), tell('อัศวินแก่คนหนึ่งท้ายแถวไม่ได้หันมา แต่กระซิบวรรคหนึ่งที่ไม่ตรงกับคนอื่น สั้นๆ เหมือนกล่อมเด็ก'), say(K, 'วรรคนั้นข้าจำได้แล้ว วรรคเดียวพอ')]);
      set(g, 'kier3', 2); return 'done';
    }
    function campWalk(g, ctx) {
      let n = 0, L = null; const seen = new Set(), knight = { icon: '🛡️', name: 'อัศวินเดินเวร' }; set(g, 'kierProof', 0);
      return ctx.area({ title: 'ค่ายอัศวินเหมือง', sub: 'หาว่าทำไมไม่มีใครในนี้ยิ้ม · ของสามอย่างก่อนระฆังดัง อย่าเดินชนเวรกลางลาน', biome: 'mine', seed: 7803, dang: 0, foes: [], map: CAMP, lit: true, pace: .05, road: (c, r) => r === 4 && ['#8a7a5e', '#927f62'][c & 1], start: { c: 0, r: 4 }, status: () => ` · เห็นแล้ว ${seen.size}/3 อย่าง · อีก ${Math.max(0, OATH - n)} ก้าวระฆังดัง`,
        spots: [...CLUES.map(x => ({ c: x.c, r: x.r, icon: x.icon, name: x.name, async run() { seen.add(x.key); set(g, 'kierProof', seen.size); await ctx.scene(x.name, x.lines()); return seen.size === 3 ? 'finish:bell' : 'gone' } })), { id: 'bell', c: 12, r: 4, icon: '🔔', name: 'แถวสาบาน · รอฟังระฆัง', run: async () => 'finish:bell' }],
        onStep(pos, live) { n++; const c = PATROL[n % PATROL.length]; live.put('knight', c, 4, knight); if (n >= OATH) return 'finish:bell'; if (pos.r === 4 && Math.abs(pos.c - c) <= 1) { n += 4; ctx.say('<b>อัศวินเดินเวร</b>: ขวางทาง … เขายืนรอจนคุณหลบ เสียเวลาไปสี่ก้าว'); return n >= OATH ? 'finish:bell' : 'stop' } return null } });
    }

    /* ---------- 4 · the stream where the sword was broken ----------
       the duel: Kier guards one of three heights. The one he will guard after your next step is always shown; step onto him from another height = a hit. */
    const BROOK = ['#############', '#############', '##.........##', '##.........##', '...........##', '##.........##', '##.........##', '#############', '#############'], GUARD = [1, 0, 2, 1, 2, 0], HIGH = ['บน', 'กลาง', 'ล่าง'], SPOTS = [[6, 4], [8, 3], [5, 5], [7, 3], [4, 4], [8, 5]], FIRST = 3;
    async function brook(g, ctx) {
      const burn = story(g, 'kierChoice') === 'support';
      if (burn) {
        await ctx.scene('ลำธารเดิม', [tell('ริมลำธารที่ดาบไม้หักเมื่อสิบเอ็ดปีก่อน เคียร์ก่อไฟแล้วหยิบใบสมัครออกมา ชื่อเขายังอยู่เต็มช่อง'), say(K, 'ข้าพกมันมาตลอดทาง คิดว่าพอถึงที่นี่แล้วข้าจะรู้')]);
        const v = await ctx.area({ title: 'กองไฟริมลำธาร', sub: 'เคียร์วางใบสมัครไว้บนก้อนหิน', biome: 'forest', seed: 7804, dang: 0, foes: [], map: BROOK, lit: true, pace: .02, start: { c: 2, r: 4 }, spots: [{ id: 'fire', c: 8, r: 3, icon: '🔥', name: 'กองไฟ · นั่งลงข้างเคียร์', run: async () => 'finish:sit' }, { id: 'paper', c: 5, r: 5, icon: '📄', name: 'ใบสมัคร · หยิบไปคืนเขา', run: async () => 'finish:give' }] });
        if (v !== 'sit' && v !== 'give') return 'skip';
        await ctx.scene('ลำธารเดิม', [v === 'give' ? tell('คุณยื่นกระดาษคืนให้โดยไม่พูดอะไร เคียร์รับไป มองชื่อตัวเองอยู่ครู่หนึ่ง') : tell('คุณนั่งลงข้างเขา ไม่มีใครแตะกระดาษอยู่นาน แล้วเคียร์ก็ลุกไปหยิบเอง'), say(K, 'เกราะพวกนั้นสวยมาก คนข้างในไม่มีใครยิ้มเลยสักคน'), tell('กระดาษไหม้จากมุมที่ว่างก่อน ชื่อของเขาไหม้ทีหลังสุด')]);
      } else {
        await ctx.scene('ลำธารเดิม', [tell('ริมลำธารที่ดาบไม้หักเมื่อสิบเอ็ดปีก่อน เคียร์ตัดกิ่งไม้มาสองท่อน โยนให้คุณท่อนหนึ่ง'), say(K, 'วันนั้นเรายังไม่ได้แพ้ชนะกันเลย ดาบหักก่อน'), say(K, 'ใครโดนก่อนสามครั้งแพ้ … ข้าไม่ออมมือนะ')]);
        const v = await duel(g, ctx); if (v !== 'win' && v !== 'lose') return 'skip'; set(g, 'kierScore', v);
        await ctx.scene('ลำธารเดิม', [v === 'win' ? tell('เคียร์นั่งแปะลงกลางลำธาร หัวเราะจนสำลักน้ำ') : tell('คุณนั่งแปะลงกลางลำธาร เคียร์ยื่นมือมาดึง แล้วลื่นล้มลงไปด้วยกัน'), say(K, 'ถ้าข้าใส่เกราะแบบนั้น ข้าคงไม่ได้หัวเราะแบบนี้อีก'), say(K, 'เกราะพวกนั้นสวยมาก คนข้างในไม่มีใครยิ้มเลยสักคน')]);
      }
      await ctx.scene('ลำธารเดิม', [tell('เขาหยิบของห่อผ้าออกมา เป็นดาบไม้เล่มใหม่ เหลาจนเรียบ บนใบมีสองชื่อ ตัวหนังสือสูงเท่ากันพอดี'), say(K, 'ข้าวัดแล้ววัดอีก เจ้าอย่ามาบอกว่าชื่อเจ้าเล็กกว่า'), say('hero', 'แล้วเล่มเก่าล่ะ'), say(K, 'เก็บไว้สิ มันหักเพราะเราสองคนนี่'), say(K, 'ถ้าเห็นตัวไหนท่าไม่ดี เรียกข้า ข้าไปถึงก่อนเจ้าพูดจบแน่')]);
      set(g, 'kierStream', burn ? 'burn' : 'duel'); set(g, 'kier4', 2);
      (g.village.levelUnlocks ||= []).push({ level: 'quest', title: 'เควส · ลำธารเดิม', cards: [{ group: 'combat', id: 'callKier', n: 1 }] }); return 'done';
    }
    function duel(g, ctx) {
      let L = null, n = 0, me = 0, he = 0, hop = 0, prev = { c: 2, r: 4 }, now = prev, guard = GUARD[0];
      const him = () => ({ id: 'kier', c: SPOTS[hop % SPOTS.length][0], r: SPOTS[hop % SPOTS.length][1], icon: '⚔️', name: 'เคียร์ · ก้าวหน้าจะกันด้าน' + HIGH[GUARD[n % GUARD.length]], run: touch });
      const place = () => { L.drop('kier'); L.add(him()) };
      async function touch() {
        const k = him(), side = prev.r < k.r ? 0 : prev.r > k.r ? 2 : 1, hit = side !== guard; hit ? me++ : he++; if (me >= FIRST || he >= FIRST) return 'finish:' + (me > he ? 'win' : 'lose');
        do hop++; while (hexDist({ c: SPOTS[hop % SPOTS.length][0], r: SPOTS[hop % SPOTS.length][1] }, prev) < 2); now = prev; place(); ctx.say(hit ? '<b>เคียร์</b>: โอ๊ย! ได้ หนึ่งแต้ม' : '<b>เคียร์</b>: กันไว้แล้ว! เจ้ามาทาง' + HIGH[side] + 'ทุกที'); return 'stay';
      }
      return ctx.area({ title: 'ลำธารเดิม', sub: 'ดูว่าก้าวหน้าเคียร์จะกันด้านไหน แล้วเข้าหาเขาจากด้านอื่น · แถวบน แถวเดียวกัน หรือแถวล่างของเขา', biome: 'forest', seed: 7804, dang: 0, foes: [], map: BROOK, lit: true, pace: .01, start: { c: 2, r: 4 }, spots: [him()], status: () => ` · คุณ ${me} : เคียร์ ${he} · ใครถึง ${FIRST} ก่อนชนะ`,
        onStep(pos, live) { L = live; prev = now; now = { ...pos }; guard = GUARD[n % GUARD.length]; n++; const k = him(); if (pos.c !== k.c || pos.r !== k.r) place(); return hexDist(pos, k) === 1 ? 'stop' : null } });
    }

    /* ---------- 5 · the night the mine wakes ---------- */
    async function mineNight(g, ctx, lost) {
      const few = num(fl(g, 'kierProof')) >= 2, scene = (lost ? 'knightNightKier' : 'knightNight') + (few ? 'Few' : '');
      await ctx.scene(lost ? 'คนหน้าสุดในแถว' : 'คืนที่เหมืองตื่น', [tell('ใต้ดีปแคร์นมีลานกว้างที่กองอัศวินใช้ฝึก คืนนี้ไฟทุกดวงติดเอง และอัศวินทุกคนยืนเรียงโดยไม่มีใครสั่ง'), say('darren', 'เกราะมันล็อกจากข้างใน พวกเขาถอดเองไม่ได้ ข้าเรียกชื่อแล้วไม่มีใครหัน'), say('darren', 'ตัดสายรัดที่ข้างตัวกับกลางหลัง อย่าฟันข้างหน้า ข้างในยังเป็นคนของข้า'),
        ...(few ? [tell('อัศวินคนหนึ่งนั่งอยู่บนบันไดโดยไม่มีเกราะ เขาถอดมันทิ้งตั้งแต่คืนที่คุณเอาเรื่องถังล้างเกราะมาบอก')] : []), lost ? sibling('คนหน้าสุดนั่น … เคียร์ใช่ไหม', 'คนหน้าสุด ก้าวแบบนั้นมีคนเดียว') : say(K, 'ถ้าวันนั้นข้าส่งกระดาษไป ข้าคงยืนอยู่ในแถวนั้น')]);
      if (await ctx.battle('soldier', .7, { n: 4, obj: '', cave: true, scene }) !== 'win') { ctx.toast('ดาร์เรนลากทีมกลับขึ้นบันไดทัน อัศวินยังยืนอยู่ที่เดิม พักแล้วลงไปใหม่ได้'); return 'lost' }
      const R = ctx.last() || {}, all = R.wonBy === 'free', total = lost || !few ? few ? 3 : 4 : 3, down = all ? 0 : Math.max(1, total - num(R.freed)); set(g, 'kierDown', down); set(g, 'kierOutN', total - down);
      if (lost) {
        const out = all || !!R.kierOut; set(g, 'kierArmour', out ? 'out' : 'down');
        await ctx.scene('คนหน้าสุดในแถว', out ? [tell('หมวกเกราะหลุดออก เคียร์กะพริบตาเหมือนเพิ่งตื่น เขามองสายรัดที่ขาด แล้วมองคุณ'), say(K, 'ข้าได้ยินเจ้าเรียกตั้งแต่แรก แต่ขามันไม่ใช่ของข้า'), say(K, '… ขอบใจที่ไม่ฟันข้างหน้า'), tell('ดาร์เรนประคองเขาขึ้นบันได เขาบอกว่าอยากกลับบ้าน ไม่ได้บอกว่าอยากไปกับทีม')]
          : [tell('แถวที่เหลือเดินลงไปในความมืด คนหน้าสุดก้าวยาวกว่าคนอื่นเหมือนเดิม'), say('darren', 'ข้าจะเฝ้าปากบันไดนี้ไว้ ถ้ามีใครเดินกลับขึ้นมา จะมีคนรอ'), tell('บนพื้นมีดาบเล่มหนึ่งตกอยู่ ด้ามพันเชือกแบบที่เด็กเฟิร์นเวลพัน')]);
      } else {
        await ctx.scene('คืนที่เหมืองตื่น', [...(all ? [tell('เกราะชิ้นสุดท้ายหล่นลงพื้น คนข้างในนั่งลงพร้อมกันเหมือนเพิ่งได้หายใจ'), say(K, 'เจ้านับถึงสามช้ามากเลยรู้ไหม … แต่ข้ารอนะ')] : [tell('แถวที่เหลือเดินลงไปในความมืดพร้อมกัน ' + down + ' คน เสียงเหล็กกระแทกดังจนหูอื้อ เคียร์ยืนกุมหูข้างซ้ายอยู่ที่หัวบันได'), say(K, 'ข้างนี้ข้าไม่ได้ยินแล้ว … เจ้ามายืนข้างขวาก็แล้วกัน')]),
          say('darren', 'ข้าติดหนี้เจ้า … เล่มนี้ไม่ใช่ของกอง ข้าให้ช่างสลักเอง'), tell('บนโคนดาบมีคำเดียว ไม่มียศ ไม่มีชื่อกอง มีแค่ "เคียร์"'), say(K, 'ชื่อข้าเองจริงๆ ด้วย')]);
        set(g, 'kierFree', all); set(g, 'kier5', 2);
      }
      ctx.rep('crown', all ? 2 : 1, 'ช่วยอัศวินออกจากเกราะ'); return 'done';
    }

    const STEPS = [
      { id: 'kierLead', quest: 'ดาบไม้เล่มเก่า', place: 'firstfire', placeName: 'กองไฟกองแรก', on: g => at(g, 'free') && !at(g, 'climax') && num(fl(g, 'kier1')) < 2 && travels(g, K), goal: 'ไปนั่งกองไฟกับเคียร์ แล้วให้เขาเดินนำหนึ่งวัน', hint: 'บนเนินไม่ไกลจากเฟิร์นเวล · ' + soon('lead', UNLOCK, 'เคียร์'), play: (g, ctx) => travels(g, K) ? leadDay(g, ctx) : needHim(ctx) },
      { id: 'kierInvite', quest: 'คำชวน', person: 'อัศวินเหมืองใต้กำแพง', town: 'northgate', offer: true, walk: true, on: g => at(g, 'signs') && !at(g, 'mine') && war(g) >= 2 && num(fl(g, 'kier1')) === 2 && num(fl(g, 'kier2')) < 2 && !story(g, 'kierChoice') && travels(g, K), goal: 'ไปฟังว่ากองอัศวินเหมืองชวนเคียร์ทำอะไร', hint: 'ประตูกำแพงด่านเมียร์นูล · ' + soon('norest', UNLOCK, 'เคียร์'), play: (g, ctx) => travels(g, K) ? invited(g, ctx) : needHim(ctx) },
      { id: 'kierCampWait', quest: 'ไปดูเกราะ', on: g => open3(g) && !close7(g), goal: 'เคียร์พูดถึงค่ายอัศวินแล้วก็เปลี่ยนเรื่อง', hint: NEAR, play: skip },
      { id: 'kierCamp', quest: 'ไปดูเกราะ', person: 'เคียร์หน้าค่ายอัศวิน', town: 'deepcairn', walk: true, on: g => open3(g) && close7(g), goal: 'ตามเคียร์เข้าไปดูค่ายอัศวินเหมือง', hint: 'หน้าบ้านหัวหน้าหมู่บ้านดีปแคร์น · ' + soon('verse', UNLOCK, 'เคียร์'), play: (g, ctx) => travels(g, K) ? campDay(g, ctx) : needHim(ctx) },
      { id: 'kierStreamWait', quest: 'ลำธารเดิม', on: g => open4(g) && !close7(g), goal: 'เคียร์อยากกลับไปที่ลำธารเดิม แต่ยังไม่บอกว่าทำไม', hint: NEAR, play: skip },
      { id: 'kierStream', quest: 'ลำธารเดิม', place: 'oldstream', placeName: 'ลำธารที่ดาบไม้หัก', on: g => open4(g) && close7(g), goal: 'กลับไปที่ลำธารเดิมกับเคียร์', hint: 'ริมลำธารใกล้เฟิร์นเวล · จบตอนนี้ได้การ์ดต่อสู้ "เรียกเคียร์"', play: (g, ctx) => travels(g, K) ? brook(g, ctx) : needHim(ctx) },
      { id: 'kierMineWait', quest: 'คืนที่เหมืองตื่น', on: g => open5(g) && !close7(g), goal: 'เคียร์มองแสงไฟใต้ดีปแคร์นอยู่นานแล้ว', hint: NEAR, play: skip },
      { id: 'kierMine', quest: 'คืนที่เหมืองตื่น', person: 'เคียร์ที่บันไดลานใต้ดิน', town: 'deepcairn', walk: true, on: g => open5(g) && close7(g), goal: 'ลงไปช่วยอัศวินออกจากเกราะกับเคียร์ ก่อนลงศึกสุดท้าย', hint: 'หน้าปากเหมืองดีปแคร์น · จบตอนนี้เคียร์ได้ดาบของตัวเอง', play: (g, ctx) => travels(g, K) ? mineNight(g, ctx, false) : needHim(ctx) },
      { id: 'kierArmour', quest: 'คนหน้าสุดในแถว', person: 'เซอร์ดาร์เรนที่บันไดลานใต้ดิน', town: 'deepcairn', walk: true, on: lostTo, goal: 'ลงไปดูแถวอัศวินใต้ดีปแคร์น ก่อนลงศึกสุดท้าย', hint: 'หน้าปากเหมืองดีปแคร์น · ดาร์เรนบอกว่าคนหน้าสุดเป็นคนใหม่ หนุ่ม และวิ่งเร็ว', play: (g, ctx) => mineNight(g, ctx, true) }
    ];
    const Q = ['ดาบไม้เล่มเก่า', 'คำชวน', 'ไปดูเกราะ', 'ลำธารเดิม', 'คืนที่เหมืองตื่น'];
    return {
      STEPS, UNLOCK, TRAIL, CAMP, BROOK, ROUTE, STOPS, CLUES, PATROL, GUARD, SPOTS, OATH,
      TEAM: { ...Object.fromEntries(Q.map(q => [q, 'เคียร์'])), 'คนหน้าสุดในแถว': 'เรื่องของเคียร์' }, TIE: { ...Object.fromEntries(Q.map(q => [q, 'expands'])), 'คำชวน': 'changes', 'คืนที่เหมืองตื่น': 'changes', 'คนหน้าสุดในแถว': 'changes' },
      ASK: { 'ใบสมัครอัศวิน': 'เคียร์มองเจ้าอยู่นะ พูดอะไรกับเขาหน่อยสิ' }, SPEAKERS: { sqKnight: { name: 'อัศวินเหมือง', color: '#b0b0c0' }, kier: { name: 'เคียร์', color: '#d8a878' } },
      PLACES: { firstfire: [3, 4, 'fernvale'], oldstream: [-2, 4, 'fernvale'] },
      /* the knights who got out hold the tunnels in the last fight (js/endings.js helpers) */
      epilogue(g) {
        if (fl(g, 'kierArmour')) return [{ who: null, text: fl(g, 'kierArmour') === 'out' ? 'เคียร์กลับไปไถนาที่เฟิร์นเวล เขาไถเป็นเส้นตรงที่สุดในหมู่บ้าน และหยุดรอที่ปลายแปลงทุกครั้ง แม้ไม่มีใครตามมา' : 'ที่หัวบันไดใต้ดีปแคร์นมีตะเกียงดวงหนึ่งไม่เคยดับ ดาร์เรนเติมน้ำมันเองทุกเย็น ข้างตะเกียงมีดาบพันเชือกแบบเด็กเฟิร์นเวล' }];
        if (num(fl(g, 'kier5')) !== 2) return [];
        return [{ who: null, text: fl(g, 'kierFree') ? 'หน้าโรงฝึกดาบเล็กๆ นอกเฟิร์นเวลมีป้ายไม้แผ่นเดียว สองชื่อ ตัวหนังสือสูงเท่ากันพอดี เด็กๆ เถียงกันทุกวันว่าชื่อไหนเป็นครูใหญ่' : 'เคียร์หูหนวกข้างซ้าย เขาเลยยืนทางซ้ายของเพื่อนเสมอ จะได้ยินว่าเมื่อไรควรรอ' }];
      }
    };
  };
  root.KierQuests = make; if (typeof module !== 'undefined' && module.exports) module.exports = make;
})(typeof window !== 'undefined' ? window : globalThis);
