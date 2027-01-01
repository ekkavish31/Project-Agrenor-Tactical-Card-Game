/* v98.1801 · REN'S AND BERG'S QUESTS — "ลูกธนูของพ่อ" and "ก้าวที่ช้าไป", five parts each (outline and rewards approved 31 Dec 2026). js/side-quests.js calls this once with its helpers and joins the tables that come back (like js/quests-sigrid.js).
   The truth: ten winters ago Ren's father spent his LAST arrow on the wolf that was on Berg, and had none left. Berg stood one step too long. Berg's lie: he told the boy that his father ran ahead alone and that it was over before he could come.
     Ren 1 "สามตัวแรก"            sq_ren1 0 → 2 · sq_renFirst 'ren' | 'kept' (who drew the first blood)
         2 "ธนูที่หายไปหนึ่งดอก"    sq_ren2 0 → 1 (the arrowhead is found) → 2 · sq_renWait 'held' | 'shot'
         3 "คำโกหกของเบิร์ก"       sq_ren3 0 → 2 · sq_renSecret 'keep' | 'tell'
         5 "ฝูงเงา"               sq_ren5 0 → 2 · sq_renPack 'team' | 'late' (he is 17: he lives on every road)
     Berg 1 "คนที่ไม่เข้าป่าลึก"    sq_berg1 0 → 2 · sq_bergWood 'alone' | 'back'
          2 "กับดักเก่า"           sq_berg2 0 → 2 · sq_bergTraps 0–5 (taken apart in time)
          3 "ถ้ำที่ว่างแล้ว"        sq_berg3 0 → 2
          5 "ทางหนีของเชลย"       sq_berg5 0 → 1 (the traps are laid, sq_bergSet '135') → 2 · sq_bergEnd 'alive' | 'dead'
     4 "หลุมศพใต้ต้นสน" is ONE part for both when both travel and both are ready: sq_ren4 and sq_berg4 → 2, both cards · sq_grave 'berg' (he said it himself) | 'ren' (Ren asked first).
          alone: Ren hears it from the finder (sq_grave 'other') · Berg says it to the grave ("คำสารภาพใต้ต้นสน", sq_bergGrave).
   Parts 3 to 5 ask for closeness +7. Every part gives its unlock whichever way it ends (js/progression.js allyLearned), except the full forms: the pack hunted together, Berg alive. */
(function (root) {
  'use strict';
  const make = h => {
    const { fl, set, at, num, say, tell, sibling, travels, story, hexDist, soon } = h, R = 'ren', B = 'berg', close7 = (g, k) => h.close7(g, k);
    const NEAR = (who, how) => `ความสัมพันธ์กับ${who}ต้องถึง +7 · ${how}`, NR = NEAR('เรน', 'คุยข้างกองไฟหรือให้ของที่เขาชอบ'), NB = NEAR('เบิร์ก', 'นั่งเงียบ ๆ ข้างกองไฟหรือให้ของที่เขาชอบ');
    const skip = async () => 'skip', need = (ctx, who) => { ctx.toast('ต้องพา' + who + 'มาด้วย เรื่องนี้เป็นของเขา'); return 'skip' }, done = (g, k) => num(fl(g, k)) === 2;
    const card = (g, title, ...ids) => (g.village.levelUnlocks ||= []).push({ level: 'quest', title: 'เควส · ' + title, cards: ids.map(id => ({ group: 'combat', id, n: 1 })) });
    const UR = { first: ['สถานะ', 'นัดแรก', 'ลูกธนูดอกแรกของศึก โอกาสคริติคอล +40%'], wait: ['สกิล', 'รอจังหวะ', 'ตาไหนเรนไม่ขยับ ดอกถัดไปแรงขึ้น 45% และทะลุเกราะ'], read: ['สกิล', 'อ่านรอย', 'ศัตรู 1 ตัวในระยะ 5 ช่อง โดนทุกคนแรงขึ้น 30% 1 รอบ'], bow: ['อุปกรณ์ประจำตัว', 'ธนูของพ่อ', 'โจมตี +1 ระยะ +1'], waitFull: ['สกิลขั้นเต็ม', 'รอจังหวะ', 'ระหว่างรอ ยิงสวนศัตรูตัวแรกที่เดินเข้าระยะ แรง 60%'] };
    const UB = { back: ['สถานะ', 'รู้ทางกลับ', '2 รอบแรก พื้นเดินยากไม่ทำให้ทีมช้าลง'], trap: ['สกิล', 'วางกับดัก', 'ศัตรูที่เหยียบโดน 16 และหยุด 1 ตา'], scent: ['สกิล', 'กลิ่นฝูง', 'ศัตรูทุกตัวในระยะ 3 ช่องถอยออกไป 1 ช่อง และอ่อนแรง'], knife: ['อุปกรณ์ประจำตัว', 'มีดของคู่ล่า', 'โจมตี +1 HP สูงสุด +4'], trapFull: ['สกิลขั้นเต็ม', 'วางกับดัก', 'มีได้ 2 อัน และพวกเราเดินข้ามได้'] };

    /* ---------- Ren 1 · the first three ---------- */
    async function firstThree(g, ctx) {
      const T = 'สามตัวแรก';
      await ctx.scene(T, [tell('เรนเดินนำหน้าทีมมาตั้งแต่เช้า ทั้งที่ไม่มีใครบอกให้นำ เขาหยุดที่รอยเท้าสามแถวบนดินชื้น'), say(R, 'หมาป่าสามตัว ข้าขอสามตัวนี้'), sibling('ขอเหมือนขอขนมเลยนะ', 'ขอแบบนี้ก็ได้หรือ'), say(R, 'ข้าจะยืนหน้าสุดด้วย ให้มันเห็นข้าก่อนใคร'),
        tell('เขายกฝาถังไม้เก่าขึ้นมาบังตัวแทนโล่ หมูป่าตัวเดียวที่ตกใจเสียงคนวิ่งสวนออกมา ฝาถังแตก เรนกระเด็นไปนั่งในพุ่มไม้'), say(R, '… มันมาไม่บอก'), say('hero', 'ไม่มีตัวไหนบอกหรอก'), tell('เขาทิ้งเศษไม้ แล้วหยิบธนูขึ้นมาแทน คราวนี้ถอยไปยืนในที่ที่ควรยืน')]);
      if (await ctx.battle('wolf', .4, { n: 3, obj: '', scene: 'renThree' }) !== 'win') { ctx.toast('เรนพยุงคุณออกมาจากชายป่า หมาป่าสามตัวยังวนอยู่ที่เดิม กลับมาใหม่ได้'); return 'lost' }
      const his = ctx.last()?.wonBy === 'ren'; set(g, 'renFirst', his ? 'ren' : 'kept');
      await ctx.scene(T, his ? [tell('เรนเดินไปดึงลูกธนูดอกแรกของตัวเองกลับมา เขาเช็ดมันอยู่นานกว่าที่จำเป็น'), say(R, 'ปกติทุกคนจะพูดว่า ถอยไป เรน'), say('hero', 'ข้าก็เกือบพูด'), say(R, '… ขอบใจที่ไม่พูด')]
        : [tell('เรนลดธนูลง ลูกธนูดอกแรกยังพาดอยู่บนสาย ไม่ได้ออกไปไหน'), say(R, 'ข้ายิงโดนนะ ถ้าเจ้ารอข้าอีกนิด'), say('hero', 'ข้ารู้ แต่ข้าไม่อยากเสี่ยงกับเจ้า'), say(R, 'ลุงเบิร์กก็พูดแบบนี้ ทุกปี')]);
      await ctx.scene(T, [tell('ในกระบอกธนูของเรนมีช่องว่างอยู่ช่องหนึ่ง เขาไม่เคยใส่ลูกธนูลงไปในช่องนั้น'), say(R, 'กระบอกของพ่อ มีสิบสองช่อง ตอนลุงเบิร์กเอากลับมาให้มีลูกธนูหักสิบเอ็ดดอก ข้านับทุกปี ก็ยังได้สิบเอ็ด')]);
      set(g, 'ren1', 2); return 'done';
    }

    /* ---------- Ren 2 · the missing arrow ----------
       NIGHT: Ren waits in the middle with the string drawn. Shapes move in the dark: walk next to one to see what it is. Every step away from him he grows more restless; beside him he calms down. The third shape (the finder) comes once two are known. */
    const NIGHT = ['#############', '#...........#', '#..##...##..#', '#...........#', '.............', '#...........#', '#..##...##..#', '#...........#', '#############'], REN_AT = { c: 6, r: 4 }, ITCH = 8;
    const SHAPES = [{ id: 'deer', way: [[2, 1], [3, 1]], icon: '🦌', name: 'กวางตัวเมีย', text: 'กวางตัวเมียกับลูก มันมองคุณแล้วเดินต่อ' }, { id: 'goat', way: [[10, 1], [9, 1]], icon: '🐐', name: 'แพะหลงฝูง', text: 'แพะของใครสักคนในค่าย มีกระดิ่งที่ไม่มีลูกตุ้ม' }, { id: 'man', way: [[10, 7], [9, 7]], icon: '🧔', name: 'คนเก็บของป่า', text: '' }];
    async function lostArrow(g, ctx) {
      const T = 'ธนูที่หายไปหนึ่งดอก';
      if (!fl(g, 'ren2')) {
        await ctx.scene(T, [tell('เรนหยุดเดินกลางแผงเสบียงในธอร์นวอตช์ มือเขาค้างอยู่เหนือถาดของเก่า'), say(R, 'หัวธนูนี่ … รอยตะไบสามขีด พ่อข้าตะไบแบบนี้คนเดียว'), say('sqPeddler', 'ของจากป่าตะวันออก คนเก็บของป่าเอามาขายเมื่อเดือนก่อน เขาผ่านลานไม้ล้มทุกคืนที่ไม่มีจันทร์'), say(R, 'ดอกที่สิบสอง'), say('sqPeddler', 'หยิบไปเถอะหนุ่ม ข้าขายของที่มีเจ้าของไม่ลงหรอก')]);
        set(g, 'ren2', 1);
      }
      await ctx.scene(T, [tell('ลานไม้ล้มตอนกลางคืนมืดจนแยกต้นไม้กับคนไม่ออก เรนนั่งหลังขอนไม้ น้าวสายธนูไว้ครึ่งหนึ่ง'), say(R, 'ถ้าเป็นคนที่ปล้นศพพ่อข้าล่ะ'), say('hero', 'เราก็จะถามเขาก่อน'), say(R, '… ข้าไม่ค่อยเก่งเรื่องก่อน')]);
      const v = await ambush(g, ctx); if (v !== 'held' && v !== 'shot') return 'skip'; set(g, 'renWait', v); ctx.passTime(6);
      await ctx.scene(T, [...(v === 'shot' ? [tell('ลูกธนูปักขอบหมวกของชายคนหนึ่งติดกับต้นไม้ เขายืนแข็งอยู่อย่างนั้น ไม่กล้าแม้แต่จะหายใจ'), say('sqFinder', 'ข้า … ข้ามีแค่เห็ด'), tell('เรนมองมือตัวเอง เหมือนมันเป็นมือของคนอื่น')] : [tell('ชายคนนั้นชูตะเกียงขึ้น เห็นธนูของเรน แล้ววางตะกร้าลงช้า ๆ ธนูของเรนชี้ลงดินอยู่ก่อนแล้ว'), say(R, 'พวกเราไม่ได้มาปล้น ข้าแค่อยากถาม')]),
        say('sqFinder', 'หัวธนูนั่นน่ะหรือ ข้าไม่ได้ดึงออกจากศพใคร มันปักอยู่กับต้นสนใหญ่ ในป่าลึก เลยแผ่นหินไป'), say(R, 'พ่อข้านอนอยู่ที่แผ่นหิน'), say('sqFinder', 'งั้นคนยิงก็ยิงออกไปจากตัวเองไกลโขเลยนะหนุ่ม ร้อยก้าวได้'), tell('เรนนับอะไรบางอย่างในใจ ปากขยับแต่ไม่มีเสียง'), say(R, 'ลุงเบิร์กบอกว่าพ่อยิงหมดกระบอก แล้วหมาป่าก็ถึงตัว … แล้วดอกสุดท้ายนี่ พ่อยิงอะไร')]);
      set(g, 'ren2', 2); return 'done';
    }
    function ambush(g, ctx) {
      let n = 0, itch = 0; const seen = new Set(), cell = x => { const w = x.way[(n >> 1) % x.way.length]; return { c: w[0], r: w[1] } }, up = () => SHAPES.filter(x => x.id !== 'man' || seen.size >= 2);
      return ctx.area({ title: 'ลานไม้ล้ม · คืนไม่มีจันทร์', sub: 'เดินไปดูเงาที่ขยับทีละเงา · ห่างจากเรนนานเขาจะยิง กลับมายืนข้างเขาแล้วเขาจะใจเย็นลง', biome: 'forest', seed: 7821, dang: 0, foes: [], map: NIGHT, lit: true, pace: .03, start: { c: 5, r: 4 }, status: () => ` · เงาที่รู้แล้ว ${seen.size}/3 · เรนอดทน ${Math.max(0, ITCH - itch)}/${ITCH}`, spots: [],
        onStep(pos, live) {
          n++; live.put('ren', REN_AT.c, REN_AT.r, { icon: '🏹', name: 'เรน' });
          if (hexDist(pos, REN_AT) <= 1) { if (itch > 3) ctx.say('<b>เรน</b>: … ข้ายังรอได้'); itch = 0 } else itch++;
          for (const x of up()) { const p = cell(x), near = hexDist(pos, p) <= 1;
            if (!seen.has(x.id) && near) { if (x.id === 'man') return 'finish:held'; seen.add(x.id); ctx.say(x.text, 4200); if (seen.size === 2) ctx.say(x.text + ' · มีตะเกียงดวงหนึ่งโผล่มาทางล่างขวา', 5200) }
            live.put(x.id, p.c, p.r, seen.has(x.id) ? { icon: x.icon, name: x.name } : { icon: x.id === 'man' ? '🏮' : '👤', name: 'เงาที่ขยับ' }) }
          if (itch >= ITCH) return 'finish:shot';
          if (itch === ITCH - 3) ctx.say('<b>เรน</b>: มันขยับอีกแล้ว ข้ายิงได้นะ … ข้ายิงได้'); return null } });
    }

    /* ---------- Ren 3 · what the wood remembers ----------
       five marks, read in the order in which they happened: each one tells where the next must be */
    const WOOD = ['#############', '#..#.....#..#', '#...........#', '#.##..#..##.#', '.............', '#....#.#....#', '#.#.......#.#', '#...........#', '#############'];
    const MARKS = [{ id: 'trap', c: 2, r: 2, icon: '⛓️', name: 'กับดักขึ้นสนิม', text: 'กับดักของคนสองคน ชื่อสลักคู่กันบนแผ่นเหล็ก <b>มันงับไปแล้วแต่ว่างเปล่า</b> · มีรอยเล็บลากลงไปทางใต้' }, { id: 'claw', c: 4, r: 7, icon: '🐾', name: 'รอยเล็บบนต้นไม้', text: 'รอยเล็บสูงกว่าหัวคน หมาป่ายืนสองขาพิงต้นไม้ <b>มันกดอะไรบางอย่างไว้ตรงนี้</b> · มีรอยมีดอยู่ทางขวาในระดับเดียวกัน' },
      { id: 'knife', c: 8, r: 7, icon: '🔪', name: 'รอยมีดสามรอย', text: 'รอยมีดจากคนที่นอนหงายอยู่กับพื้น ด้ามมีดของลุงเบิร์กบิ่นตรงนี้พอดี <b>คนที่ถูกกดคือลุง ไม่ใช่พ่อ</b> · แผ่นหินที่พ่อล้มอยู่กลางลาน' }, { id: 'slab', c: 6, r: 4, icon: '🪨', name: 'แผ่นหิน', text: 'จากตรงนี้มองเห็นต้นสนใหญ่ทางเหนือตรง ๆ <b>พ่อยืนยิงจากที่นี่ และไม่ได้ก้าวไปไหนอีก</b>' }, { id: 'pine', c: 8, r: 1, icon: '🌲', name: 'ต้นสนใหญ่', text: 'รูลูกธนูลึกสองนิ้ว สูงเท่าคอหมาป่าที่ยืนสองขา' }];
    async function lie(g, ctx) {
      const T = 'คำโกหกของเบิร์ก', bt = travels(g, B);
      await ctx.scene(T, [tell('เรนเอาลูกธนูหักสิบเอ็ดดอกเรียงบนพื้น แล้ววางหัวธนูจากตลาดต่อท้าย'), say(R, 'ลุงเล่าให้ข้าฟังทุกปี พ่อวิ่งนำไปคนเดียว ลุงตามไปไม่ทัน พอไปถึงมันก็จบแล้ว'), say(R, 'ถ้าจบแล้วก่อนลุงไปถึง ลุงรู้ได้ยังไงว่าพ่อยิงหมดกระบอก'), tell(bt ? 'เบิร์กนั่งหันหลังอยู่อีกฝั่งของกองไฟ เรนพูดเบาลง' : 'ไม่มีใครตอบ ไฟในกองแตกดังเปรี๊ยะ'), say(R, 'ไปดูด้วยกันหน่อย ข้าอ่านรอยเก่งนะ … แต่รอยนี้ข้าไม่อยากอ่านคนเดียว')]);
      if (await marks(g, ctx) !== 'read') return 'skip'; ctx.passTime(4);
      await ctx.scene(T, [tell('เรนยืนอยู่หน้าต้นสน เอานิ้วสอดเข้าไปในรูลูกธนู'), say(R, 'มันคร่อมลุงอยู่ตรงนั้น พ่อมีลูกธนูดอกเดียว แล้วพ่อก็ …'), tell('เขาพูดไม่จบ เขาไม่ได้ร้องไห้ เขาโกรธจนหูแดง'), say(R, 'สิบปี ลุงให้ข้าคิดว่าพ่อโง่ วิ่งไปตายคนเดียว')]);
      let v = null; while (!v) v = await ctx.choose('คำโกหกของเบิร์ก', 'เรนกำหัวธนูไว้แน่น เขามองไปทางค่าย แล้วหันกลับมามองคุณ "อย่าเพิ่งบอกลุงนะ … ได้ไหม"', [{ label: 'ได้ เจ้าจะพูดเมื่อไรก็ตอนนั้น', value: 'keep', desc: 'เก็บไว้ให้เรนเป็นคนพูดเอง' }, { label: 'ข้าจะบอกเขา ก่อนที่เจ้าจะโกรธไปมากกว่านี้', value: 'tell', desc: 'เบิร์กจะรู้ว่าเรนรู้แล้ว' }], { must: true, who: R });
      set(g, 'renSecret', v);
      await ctx.scene(T, v === 'keep' ? [say(R, 'ข้ายังไม่รู้ว่าจะพูดหรือจะต่อยลุง ขอคิดก่อน'), say('hero', 'ถ้าเลือกอย่างหลัง เรียกข้าไปห้ามด้วย'), tell('เรนหัวเราะออกมาคำหนึ่ง แล้วหยุดเหมือนตกใจตัวเอง')] : [say(R, 'เจ้าก็เหมือนทุกคน ตัดสินใจแทนข้าหมด'), tell('คืนนั้นคุณไปบอกเบิร์ก เขาฟังจนจบ พยักหน้าครั้งเดียว แล้วลับมีดต่อโดยไม่ได้มองคมมีดเลย')]);
      set(g, 'ren3', 2); return 'done';
    }
    function marks(g, ctx) {
      let L = null, i = 0; const spot = (x, k) => ({ id: x.id, c: x.c, r: x.r, icon: x.icon, name: x.name, async run() { if (k < i) { ctx.say(x.text, 6000); return 'back' } if (k > i) { ctx.say('<b>เรน</b>: รอยนี้มาทีหลัง ข้ายังไม่เข้าใจ … ต้องหารอยก่อนหน้านี้ให้เจอก่อน', 4200); return 'back' } i++; if (i === MARKS.length) return 'finish:read'; ctx.say(x.text, 7000); return 'back' } });
      return ctx.area({ title: 'ป่าลึก · สิบปีก่อน', sub: 'อ่านรอยห้ารอยตามลำดับที่มันเกิด เริ่มจากกับดักทางซ้ายบน แต่ละรอยบอกทางไปรอยถัดไป', biome: 'forest', seed: 7822, dang: 0, foes: [], map: WOOD, lit: true, pace: .05, start: { c: 0, r: 4 }, status: () => ` · อ่านแล้ว ${i}/${MARKS.length}`, spots: MARKS.map(spot), onStep(pos, live) { L = live; return null } });
    }

    /* ---------- 4 · the grave under the pine, for both ----------
       they stand on the two sides of the path: whom you walk to first speaks first */
    /* every map must open to the way in at the left (c 0, r 4): js/world-map.js closes what cannot be reached from there */
    const HILL = ['#############', '#####...#####', '####.....####', '###.......###', '..........###', '###.......###', '####.....####', '#####...#####', '#############'];
    const TRUTH = [tell('ลมหยุด เทียนที่จุดไว้ไม่ไหวเลยสักดวง'), say(B, 'มันคร่อมข้าอยู่ ข้ายื่นมือหามีดไม่ถึง พ่อเจ้ายืนอยู่บนแผ่นหิน เหลือลูกธนูดอกเดียว ฝูงที่เหลือวิ่งไปหาเขาแล้ว'), say(B, 'เขายิงตัวที่อยู่บนข้า'), say(B, 'ข้าลุกได้ ข้าต้องก้าวไปแค่ก้าวเดียว แล้วข้าก็ … ยืนอยู่ตรงนั้น')];
    async function grave(g, ctx) {
      const T = 'หลุมศพใต้ต้นสน', told = fl(g, 'renSecret') === 'tell';
      await ctx.scene(T, [tell('ต้นสนใหญ่ยังอยู่ ใต้ต้นมีกองหินที่มีคนมาเรียงใหม่ทุกปี และมีเทียนเก่าสิบแท่ง'), say(R, 'ลุงบอกข้าว่าลุงไม่เคยกลับเข้าป่าลึกอีก'), say(B, '… ปีละครั้ง ก่อนเจ้าตื่น'), tell('ทั้งสองคนยืนคนละฟากของหลุมศพ ไม่มีใครขยับ')]);
      const v = await ctx.area({ title: 'หลุมศพใต้ต้นสน', sub: 'เดินไปยืนข้างคนที่คุณอยากให้พูดก่อน', biome: 'forest', seed: 7823, dang: 0, foes: [], map: HILL, lit: true, pace: 0, start: { c: 6, r: 7 }, status: () => '', spots: [{ id: 'berg', c: 3, r: 4, icon: '🧔', name: 'เบิร์ก มองกองหิน', run: async () => 'finish:berg' }, { id: 'ren', c: 9, r: 4, icon: '🏹', name: 'เรน มองเบิร์ก', run: async () => 'finish:ren' }, { id: 'stone', c: 6, r: 2, icon: '🪦', name: 'กองหินใต้ต้นสน', async run() { ctx.say('หินก้อนบนสุดเรียบจากการถูกมือลูบซ้ำ ๆ'); return 'back' } }] });
      if (v !== 'berg' && v !== 'ren') return 'skip'; set(g, 'grave', v);
      await ctx.scene(T, v === 'berg' ? [tell('คุณไปยืนข้างเบิร์ก เขาหายใจเข้าลึก ๆ เหมือนคนกำลังจะยกของหนัก'), say(B, told ? 'เรน … เจ้ารู้แล้ว แต่เจ้าควรได้ยินจากปากข้า' : 'เรน ข้าโกหกเจ้ามาสิบปี'), ...TRUTH, say(R, told ? 'ข้ารอให้ลุงพูดมาตั้งหลายวัน' : 'ข้าเห็นรอยแล้วลุง ข้าเห็นหมดแล้ว … ข้าแค่รอ')]
        : [tell('คุณไปยืนข้างเรน เขาแบมือออก หัวธนูอยู่ในนั้น'), say(R, 'ดอกที่สิบสองอยู่ที่ต้นนี้ ลุงบอกว่าไปไม่ทัน แล้วใครนอนอยู่ใต้ตัวนั้น'), tell('เบิร์กมองหัวธนู เข่าของเขาอ่อนลงทีละข้าง'), ...TRUTH]);
      if (await graveFight(ctx, 'pineGrave', 'เรนกับเบิร์กช่วยกันลากคุณออกมาจากเนินสน กลับไปใหม่ได้') !== 'win') return 'lost';
      const up = ctx.last()?.wonBy === 'open';
      await ctx.scene(T, [up ? tell('ฝูงหนีไปแล้ว เบิร์กยังจับแขนของคนที่ดึงเขาลุกขึ้นไว้ ไม่ยอมปล่อย') : tell('ฝูงหนีไปแล้ว เบิร์กลุกขึ้นมาเองในที่สุด ช้ากว่าที่ทุกคนรอ'), say(R, 'ข้ายังโกรธลุงอยู่'), say(B, 'อืม'), say(R, 'โกรธที่ลุงโกหก ไม่ได้โกรธที่ลุงกลัว'), tell('เรนวางหัวธนูลงบนกองหิน เขาลองพูดบทสวดให้พ่อ แต่ได้แค่คำแรก'), say(R, '… ไว้ก่อน ตอนนี้ในหัวข้ามีแต่หมาป่าตัวนั้น'), tell('เบิร์กจุดเทียนแท่งที่สิบเอ็ด แล้วยื่นไฟให้เรนจุดแท่งที่สิบสอง'), say(R, 'ถ้าเจ้าต้องการธนูอีกคัน เรียกข้านะ'), say(B, 'เรียกข้าด้วย … คราวนี้ข้าจะก้าวให้ทัน')]);
      set(g, 'ren4', 2); set(g, 'berg4', 2); card(g, T, 'callRen', 'callBerg'); return 'done';
    }
    async function graveFight(ctx, scene, toast) { const r = await ctx.battle('shadowWolf', .5, { n: 4, obj: '', scene }); if (r !== 'win') ctx.toast(toast); return r }
    /* Ren alone: the finder leads him there */
    async function graveRen(g, ctx) {
      const T = 'หลุมศพใต้ต้นสน';
      await ctx.scene(T, [tell('คนเก็บของป่าพามาถึงต้นสนใหญ่ แล้วถอดหมวก ใต้ต้นมีกองหินที่มีคนเรียงใหม่ทุกปี'), say('sqFinder', 'ชายหนวดเข้มมาที่นี่ปีละครั้ง เขาพูดกับหินก้อนนี้ ข้าไม่ได้ตั้งใจฟังหรอกนะ'), say(R, 'เขาพูดว่าอะไร'), say('sqFinder', 'พูดเหมือนเดิมทุกปี … มันอยู่บนตัวข้า เจ้าเหลือดอกเดียว ทำไมเจ้าไม่ยิงตัวที่วิ่งไปหาเจ้า'), tell('เรนคุกเข่าลงหน้ากองหิน เขานับนิ้วมือ แล้วกำมันเข้าหากัน'), say(R, 'พ่อเลือกลุง … แล้วลุงก็ไม่กล้าบอกข้า')]);
      set(g, 'grave', 'other'); if (await graveFight(ctx, 'pineGraveRen', 'เรนกับคนเก็บของป่าช่วยกันพาคุณลงจากเนินสน กลับไปใหม่ได้') !== 'win') return 'lost';
      await ctx.scene(T, [say(R, 'ข้าอยากได้ยินจากปากลุงมากกว่า'), tell('เขาลองสวดให้พ่อ แต่ได้แค่คำแรก แล้วส่ายหน้า'), say(R, 'ไว้ก่อน ตอนนี้ในหัวข้ามีแต่หมาป่าตัวนั้น … ถ้าเจ้าต้องการธนูอีกคัน เรียกข้านะ')]);
      set(g, 'ren4', 2); card(g, T, 'callRen'); return 'done';
    }
    /* Berg alone: he says it to the stones */
    async function graveBerg(g, ctx) {
      const T = 'คำสารภาพใต้ต้นสน', knows = done(g, 'ren4') || fl(g, 'renSecret') === 'tell';
      await ctx.scene(T, [tell('เบิร์กเดินขึ้นเนินช้ากว่าทุกวัน ใต้ต้นสนใหญ่มีกองหิน และเทียนเก่าสิบแท่ง'), say(B, 'คู่ล่าข้านอนอยู่ตรงนี้ … พ่อของเรน'), ...TRUTH, say('hero', 'เรนรู้ไหม'), say(B, knows ? 'รู้แล้ว แต่ไม่ได้รู้จากข้า นั่นแย่กว่า' : 'ข้าบอกเด็กว่าไปไม่ทัน เด็กเจ็ดขวบ ข้าพูดอย่างอื่นไม่ออก')]);
      if (await graveFight(ctx, 'pineGrave', 'เบิร์กแบกคุณลงจากเนินสนโดยไม่พูดสักคำ กลับไปใหม่ได้') !== 'win') return 'lost';
      set(g, 'bergGrave', ctx.last()?.wonBy === 'open' ? 'up' : 'late');
      await ctx.scene(T, [tell('เบิร์กจุดเทียนแท่งที่สิบเอ็ด แล้วแบ่งเทียนอีกแท่งใส่กระเป๋า'), say(B, 'แท่งนี้ข้าจะเอาไปให้เรน พร้อมเรื่องจริง'), say(B, 'ถ้าเจ้าถูกไล่มา เรียกข้า … คราวนี้ข้าจะก้าวให้ทัน')]);
      set(g, 'berg4', 2); card(g, T, 'callBerg'); return 'done';
    }

    /* ---------- Ren 5 · the shadow pack ----------
       enough reasons to wait for you → he hunts with the team · else he has gone alone: follow his boots over the ridge before the night is out */
    const trust = g => [fl(g, 'renFirst') === 'ren', fl(g, 'renWait') === 'held', fl(g, 'renSecret') === 'keep', ['berg', 'ren'].includes(fl(g, 'grave'))].filter(Boolean).length, WAITS = 2;
    const RIDGE = ['#############', '#...#...#...#', '#.#...#...#.#', '#..##...##..#', '......#......', '#..##...##..#', '#.#...#...#.#', '#...#...#...#', '#############'], DAWN = 22;
    const BOOTS = [[1, 5], [1, 6], [2, 7], [3, 6], [4, 6], [5, 5], [6, 5], [7, 4]], PAWS = [[1, 3], [2, 1], [3, 2], [5, 2], [6, 3], [9, 2], [10, 1]], FOUND = { c: 10, r: 4 };
    async function pack(g, ctx) {
      const T = 'ฝูงเงา', team = trust(g) >= WAITS; let near = true;
      if (team) await ctx.scene(T, [tell('คืนก่อนลงศึกสุดท้าย เรนมาปลุกคุณเอง เขาสะพายธนูแล้ว แต่ยังไม่ได้ออกไปไหน'), say(R, 'ข้าเห็นตัวหูแหว่งที่สันเขา ตัวที่พ่อยิงไม่ตาย'), say(R, 'เมื่อก่อนข้าคงไปคนเดียวแล้วค่อยเล่าให้ฟัง … ไปด้วยกันไหม'), sibling('ข้าตื่นแล้ว! ข้าได้ยินนะ!', 'ข้าตื่นอยู่แล้ว เสียงเจ้าดังจะตาย')]);
      else {
        await ctx.scene(T, [tell('ที่นอนของเรนเย็นแล้ว กระบอกธนูหายไป เหลือแต่กระดาษแผ่นหนึ่งทับด้วยหิน'), tell('"เห็นตัวหูแหว่งที่สันเขา ไม่ต้องห่วง ข้าไม่ใช่เด็ก"'), say('hero', 'เขาเขียนคำว่าห่วงผิด … รีบไป')]);
        const v = await ridge(g, ctx); if (v !== 'found' && v !== 'dawn') return 'skip'; near = v === 'found'; if (!near) await ctx.scene(T, [tell('ฟ้าเริ่มเทาแล้วตอนที่คุณเห็นเขา เขายืนมานานจนขาสั่น')]);
      }
      if (await ctx.battle('shadowWolf', .7, { n: 4, obj: '', scene: team ? 'shadowPack' : 'shadowPackLate' }) !== 'win') { ctx.toast('เรนยิงเปิดทางให้ถอยลงมาจากสันเขา ฝูงเงายังอยู่ที่นั่น กลับไปใหม่ได้'); return 'lost' }
      const ok = team || near && ctx.last()?.wonBy === 'open'; set(g, 'renPack', ok ? 'team' : 'late');
      await ctx.scene(T, [tell('ตัวหูแหว่งนอนอยู่บนหิน ที่ไหล่ของมันมีเหล็กเก่าฝังอยู่ รอยตะไบสามขีด'), ...(ok ? [say(R, 'ข้ารอมาสิบปี นึกว่าจะรู้สึกมากกว่านี้'), say('hero', 'แล้วรู้สึกอะไร'), say(R, 'หนาว … แล้วก็หิว'), tell('เขาหัวเราะ แล้วคราวนี้เขาไม่หยุดตัวเอง')] : [say(R, 'ข้าคิดว่าถ้าทำคนเดียวได้ ข้าจะเลิกโกรธ'), say('hero', 'เลิกไหม'), say(R, 'ไม่ … ข้าแค่กลัว ตลอดทั้งคืนเลย')]),
        travels(g, B) ? tell('เบิร์กถอดห่อผ้าจากหลัง ข้างในเป็นธนูคันยาวที่ขึ้นสายใหม่แล้ว') : tell('ที่ค่ายมีห่อผ้ารออยู่ ข้างในเป็นธนูคันยาวที่มีคนขึ้นสายใหม่ให้'), travels(g, B) ? say(B, 'ของพ่อเจ้า ข้าเก็บไว้ เพราะกลัวเจ้าจะออกล่า … ตอนนี้ข้ากลัวน้อยลงแล้ว') : say(R, 'ธนูของพ่อ … ข้านึกว่ามันหักไปแล้ว'), tell('เรนใส่ลูกธนูลงในช่องที่สิบสองเป็นครั้งแรก')]);
      set(g, 'ren5', 2); return 'done';
    }
    function ridge(g, ctx) {
      let n = 0; const mark = (L, icon, name, id) => L.map(([c, r], i) => ({ id: id + i, c, r, icon, name, kind: 'mark' }));
      return ctx.area({ title: 'สันเขาก่อนรุ่งสาง', sub: 'ตามรอยรองเท้าของเรนให้ทันก่อนฟ้าสาง · รอยอุ้งเท้าหมาป่าพาอ้อมไปไกล', biome: 'hills', seed: 7824, dang: 0, foes: [], map: RIDGE, lit: true, pace: .02, start: { c: 0, r: 4 }, status: () => ` · อีก ${Math.max(0, DAWN - n)} ก้าวฟ้าสาง`, spots: [...mark(BOOTS, '👣', 'รอยรองเท้า', 'boot'), ...mark(PAWS, '🐾', 'รอยหมาป่า', 'paw'), { id: 'ren', c: FOUND.c, r: FOUND.r, icon: '🏹', name: 'เรน หลังพิงก้อนหิน', run: async () => n <= DAWN ? 'finish:found' : 'finish:dawn' }],
        onStep() { n++; if (n === DAWN - 6) ctx.say('ขอบฟ้าเริ่มซีด มีเสียงสายธนูดังมาจากข้างบน'); if (n === DAWN) ctx.say('ฟ้าสางแล้ว … เขายังอยู่ที่ไหนสักแห่งข้างหน้า', 4200); return null } });
    }

    /* ---------- Berg 1 · the man who does not go into the deep wood ----------
       he walks one step behind you, until the third stone: go on alone, or turn round to him */
    const TRAIL = ['#############', '#####...#####', '###...#...###', '##.........##', '.............', '##..#...#..##', '###.......###', '#####...#####', '#############'], STOP = 6;
    async function shallow(g, ctx) {
      const T = 'คนที่ไม่เข้าป่าลึก';
      await ctx.scene(T, [tell('เบิร์กนั่งยอง ๆ ดูรอยกวาง เขาไม่ได้พูดว่าเจออะไร แค่ขยับให้คุณเห็นด้วย'), say(B, 'กวางตัวผู้ ขาหลังซ้ายเจ็บ อีกครึ่งวันมันจะล้ม ถ้าไม่ใช่เราก็เป็นหมาป่า'), say(B, 'เนื้อพอทั้งหมู่บ้าน … ไปเงียบ ๆ')]);
      const v = await trail(g, ctx); if (v !== 'alone' && v !== 'back') return 'skip'; set(g, 'bergWood', v); ctx.passTime(3);
      await ctx.scene(T, v === 'alone' ? [tell('กวางล้มลงข้างลำธาร ห่างจากหินก้อนที่สามไม่ถึงร้อยก้าว คุณลากมันกลับมาเอง เบิร์กยังยืนอยู่ที่เดิม มือจับต้นไม้ไว้'), say(B, 'ข้าได้ยินเสียงเจ้าตลอดทาง นับก้าวเจ้าอยู่'), say('hero', 'ข้างในไม่มีอะไรเลยนะ'), say(B, '… ข้ารู้ว่ามีอะไร'), tell('เขาแบกกวางขึ้นบ่าแทนคุณทั้งตัว แล้วเดินกลับโดยไม่พูดอีก')]
        : [tell('คุณเดินกลับมายืนข้างเขา รอยกวางเดินต่อไปในป่าโดยไม่มีใครตาม'), say(B, 'เนื้อหายไปทั้งตัวเลยนะ'), say('hero', 'ข้ามากับเจ้า ไม่ได้มากับกวาง'), tell('เบิร์กมองป่าลึกอยู่นาน'), say(B, 'คู่ล่าข้าก็เคยเดินกลับมาแบบนี้ … ทุกครั้งที่ข้าช้า')]);
      await ctx.scene(T, [say(B, 'ข้าไม่เข้าไปเกินหินก้อนที่สาม แต่ทางออกจากป่านี้ ข้าหลับตาเดินได้ทุกทาง ถ้าเจ้าหลง เดินตามข้า')]);
      if (v === 'alone') { ctx.goods('giftMeat', 1); ctx.toast('ได้เนื้อรมควัน 1 ชิ้น') }
      set(g, 'berg1', 2); return 'done';
    }
    function trail(g, ctx) {
      let past = false, prev = { c: 0, r: 4 }, him = { c: 0, r: 4 }, stop = false;
      return ctx.area({ title: 'รอยกวางในป่าตะวันออก', sub: 'ตามรอยกวางไปกับเบิร์ก', biome: 'forest', seed: 7825, dang: 0, foes: [], map: TRAIL, lit: true, pace: .05, start: { c: 0, r: 4 }, status: () => stop ? ' · เบิร์กหยุดที่หินก้อนที่สาม' : ' · เบิร์กเดินตามหลัง', spots: [{ id: 'deer', c: 12, r: 4, icon: '🦌', name: 'กวางที่ล้มอยู่ข้างลำธาร', run: async () => 'finish:alone' }, ...[3, 5, 8, 10].map(c => ({ id: 'hoof' + c, c, r: 3, icon: '🐾', name: 'รอยกวาง', kind: 'mark' }))],
        onStep(pos, live) {
          if (!stop) { him = prev; if (pos.c >= STOP) { stop = true; ctx.say('<b>เบิร์ก</b>: … ข้าไปแค่ตรงนี้ · เดินต่อไปหากวางคนเดียวก็ได้ หรือเดินกลับมาหาเขา', 6000) } }
          else { if (hexDist(pos, him) >= 2) past = true; if (past && hexDist(pos, him) <= 1) return 'finish:back' }
          prev = { ...pos }; live.put('berg', him.c, him.r, { icon: '🧔', name: 'เบิร์ก' }); return null } });
    }

    /* ---------- Berg 2 · the old traps ----------
       a child looks for a lost kid goat and walks from trap to trap, one cell for every two steps of yours: be there first. Where you are late, Berg is not */
    const GLADE = ['#############', '#...........#', '#...........#', '#....#.#....#', '.............', '#....#.#....#', '#...........#', '#...........#', '#############'];
    const CHILD = [[11, 1], [10, 1], [9, 1], [8, 1], [8, 2], [7, 2], [6, 2], [5, 2], [4, 2], [3, 2], [2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7], [7, 7], [8, 7], [9, 6], [9, 5]];
    const OLD = [{ at: 4, name: 'กับดักปีแรก', text: '"อันนี้เราทำด้วยกันอันแรก งับนิ้วโป้งมันพอดี มันหัวเราะ ข้าร้องแทน"' }, { at: 9, name: 'กับดักที่สลักชื่อคู่', text: '"มันสลักชื่อข้าก่อนชื่อมัน บอกว่าข้าแก่กว่า"' }, { at: 13, name: 'กับดักปีที่เรนเกิด', text: '"คืนนั้นมันวางเบี้ยวทั้งแถว มัวแต่คิดชื่อลูก"' }, { at: 17, name: 'กับดักที่ไม่เคยงับอะไร', text: '"เราไม่เคยจับอะไรได้ตรงนี้เลย แต่มันชอบวิวตรงนี้"' }, { at: 21, name: 'กับดักอันสุดท้าย', text: '"อันนี้วางตอนเช้าวันนั้น … ข้าไม่เคยกลับมาเก็บ"' }];
    async function oldTraps(g, ctx) {
      const T = 'กับดักเก่า', saw = {};
      await ctx.scene(T, [tell('ชายป่าหลังบ้านเบิร์กมีลูกแพะเปื้อนโคลนวิ่งออกมาตัวเดียว ไม่มีคนตามมา'), say(B, 'เด็กเลี้ยงแพะเข้าไปหามัน … ในดงนั้นยังมีกับดักของข้าห้าอัน สิบปีแล้ว แต่เหล็กข้าดี'), sibling('ห้าอันเลยหรือลุง!', 'แล้วเจ้าปล่อยไว้แบบนั้นหรือ'), say(B, 'ข้าบอกตัวเองทุกปีว่าพรุ่งนี้')]);
      const v = await glade(g, ctx, saw); if (v !== 'out') return 'skip'; const n = saw.n | 0; set(g, 'bergTraps', n);
      await ctx.scene(T, n === 5 ? [tell('เด็กเดินออกจากดงมาเอง เขาไม่รู้ด้วยซ้ำว่าเพิ่งเดินผ่านอะไร'), say('sqKid', 'ลุงเห็นแพะข้าไหม'), say(B, 'เห็น … กลับบ้านไป ทางนี้ เดินตามรอยข้า')] : [tell('เบิร์กนั่งพิงต้นไม้ พันผ้าที่แขนเอง เด็กเลี้ยงแพะยืนอยู่ข้าง ๆ หน้าซีด แต่ไม่มีแผลสักรอย'), say('sqKid', 'ลุงเขากระโดดมา … เขาเอาแขนใส่เข้าไปเอง'), say(B, 'ก้าวเดียว ข้าทันนะ คราวนี้'), tell('เขายิ้มนิดหนึ่งทั้งที่เลือดยังไม่หยุด')]);
      await ctx.scene(T, [tell('เบิร์กเรียงกับดักทั้งห้าบนพื้น ขัดสนิมออกทีละอัน'), say(B, 'ของพวกนี้ไม่ได้ผิดอะไร มันแค่ถูกลืมไว้ผิดที่ … ข้าจะพกไปด้วย คราวนี้ข้าจะเก็บทุกอันที่วาง')]);
      set(g, 'berg2', 2); return 'done';
    }
    function glade(g, ctx, saw) {
      let n = 0, L = null, k = 0; const off = new Set(); saw.n = 0; const cell = i => ({ c: CHILD[i][0], r: CHILD[i][1] });
      const trap = (x, i) => ({ id: 'trap' + i, ...cell(x.at), icon: '⛓️', name: x.name, async run() { off.add(i); saw.n++; ctx.say('<b>เบิร์ก</b>: ' + x.text, 5200); return 'gone' } });
      return ctx.area({ title: 'ดงกับดักเก่า', sub: 'ปลดกับดักทั้งห้าก่อนเด็กเลี้ยงแพะเดินไปถึง · เด็กเดินหนึ่งช่องทุกสองก้าวของคุณ', biome: 'forest', seed: 7826, dang: 0, foes: [], map: GLADE, lit: true, pace: .02, start: { c: 6, r: 4 }, status: () => ` · ปลดแล้ว ${saw.n}/5`, spots: OLD.map(trap),
        onStep(pos, live) {
          L = live; n++; if (n % 2 === 0 && k < CHILD.length - 1) k++; const at = OLD.findIndex(x => x.at === k);
          if (at >= 0 && !off.has(at) && !(pos.c === CHILD[k][0] && pos.r === CHILD[k][1])) { off.add(at); live.drop('trap' + at); ctx.say('เบิร์กพุ่งเข้าไปก่อนเด็กจะเหยียบ กับดักงับแขนเขาแทน', 4200) }
          live.put('kid', CHILD[k][0], CHILD[k][1], { icon: '🧒', name: 'เด็กเลี้ยงแพะ' }); return k === CHILD.length - 1 && (off.size === 5) ? 'finish:out' : null } });
    }

    /* ---------- Berg 3 · the empty den ---------- */
    async function den(g, ctx) {
      const T = 'ถ้ำที่ว่างแล้ว';
      await ctx.scene(T, [tell('เบิร์กเดินผ่านหินก้อนที่สามไปโดยไม่หยุด เขาไม่ได้พูดถึงมัน คุณก็ไม่พูด'), say(B, 'จ่าฝูงตายแล้ว ลูกฝูงควรแตกไปคนละทาง แต่ข้าเห็นรอยเดินเป็นวง'), say(B, 'ถ้าจะกลับเข้าไปในป่านี้ ข้าขอเข้าไปให้ถึงก้นถ้ำเลย')]);
      if (await ctx.battle('blightWolf', .6, { n: 4, obj: '', scene: 'emptyDen' }) !== 'win') { ctx.toast('เบิร์กพาทุกคนออกจากถ้ำทางช่องแคบที่เขาจำได้ พักแล้วกลับไปใหม่ได้'); return 'lost' }
      await ctx.scene(T, [tell('ที่ก้นถ้ำมีผลึกเล็ก ๆ งอกออกมาจากหิน แสงของมันเต้นช้า ๆ เหมือนกำลังหายใจ รอบ ๆ มีรอยเลียของหมาป่า'), sibling('พี่ มันสวยจัง … ข้างในมันอุ่นด้วย', 'อย่าเพิ่งแตะ มันอุ่นเหมือนมีชีวิต'), say(B, 'พวกมันเลียหินนี่ แล้วก็เลิกมองหน้ากันเอง'), say('hero', 'เจ้าไม่อยากลองดูใกล้ ๆ หรือ'), say(B, 'ข้าเห็นของที่ทำให้สัตว์ลืมฝูงตัวเองมาแล้ว ข้าลืมคนมาพอแล้ว ไม่ต้องให้หินช่วย'),
        tell('เขาเอาหินทับผลึกไว้จนแสงหาย แล้วเอาขี้เถ้าผสมไขมันทารอบปากถ้ำ'), say(B, 'กลิ่นนี้หมาป่าไม่เข้าใกล้ พ่อของเรนคิดสูตร ข้าแค่จำได้')]);
      set(g, 'berg3', 2); ctx.rep('village', 1, 'ช่วยเบิร์กเคลียร์ถ้ำหมาป่า'); return 'done';
    }

    /* ---------- Berg 5 · the way out for the prisoners ----------
       three traps on six places, the same places as in the fight (js/set-pieces.js SETS) */
    const NECK = ['#############', '###.......###', '##.........##', '##..#...#..##', '#...........#', '##..#...#..##', '####.....####', '#####...#####', '#############'], SPOTS = [[3, 4], [6, 4], [9, 4], [4, 2], [8, 2], [6, 6]], SPOT_NAME = ['ริมหินซ้าย', 'กลางคอทาง', 'ริมหินขวา', 'ทางลงซ้าย', 'ทางลงขวา', 'ใกล้ลำธาร'];
    async function wayOut(g, ctx) {
      const T = 'ทางหนีของเชลย';
      if (!fl(g, 'berg5')) {
        await ctx.scene(T, [tell('หลังเหมืองมีทางป่าที่ไม่มีในแผนที่ เบิร์กคลำต้นไม้ทีละต้นจนเจอรอยบากเก่า'), say(B, 'ข้ากับพ่อของเรนบากไว้ ทางนี้ออกไปถึงลำธารได้โดยไม่ผ่านด่านสักด่าน'), say('sqMiner', 'พวกเรามีคนแก่ มีคนที่เดินไม่ไหว จะไปทันหรือ'), say(B, 'ช้าก็ไป ข้าจะอยู่ข้างหลังสุดเอง'), say(B, 'สัตว์ข้างบนเริ่มกระวนกระวายแล้ว ถ้ามันแตกตื่น มันจะลงมาทางนี้ ข้ามีกับดักสามอัน เจ้าเลือกที่ให้หน่อย')]);
        const v = await lay(g, ctx); if (!/^[1-6]{3}$/.test(v || '')) return 'skip'; set(g, 'bergSet', v); set(g, 'berg5', 1);
      }
      await ctx.scene(T, [tell('เชลยข้ามลำธารไปได้ครึ่งหนึ่งแล้วตอนที่พื้นเริ่มสั่น เบิร์กถอดกระเป๋าออก วางมันไว้ในมือของคุณ'), say(B, 'ในนั้นมีเทียนแท่งหนึ่ง ถ้าข้าไม่ได้ใช้ ให้เรนจุดแทน'), say('hero', 'เจ้าใช้เองสิ'), tell('เขาไม่ตอบ เขาเดินสวนแถวเชลยขึ้นไปแล้ว')]);
      if (await ctx.battle('blightWolf', .7, { n: 4, obj: '', scene: 'stampede.' + fl(g, 'bergSet') }) !== 'win') { ctx.toast('เชลยช่วยกันลากคุณกับเบิร์กถอยมาถึงลำธาร สัตว์ยังลงมาอีก กลับขึ้นไปใหม่ได้'); return 'lost' }
      const live = ctx.last()?.wonBy !== 'shut', ren = travels(g, R); set(g, 'bergEnd', live ? 'alive' : 'dead'); ctx.passTime(2);
      if (live) await ctx.scene(T, [tell('ฝุ่นจางลง เบิร์กยังยืนอยู่ มือข้างหนึ่งจับไหล่คุณไว้ เขามองพื้นตรงที่ตัวเองยืน'), say(B, 'ข้าก้าวแล้ว … เจ้าเห็นไหม ข้าก้าวแล้ว'), say('hero', 'ข้าเห็น'), say('sqMiner', 'ข้ามครบทุกคน! ครบทุกคนเลย!'), ...(ren ? [say(R, 'ลุง … ถ้าลุงตายข้าจะโกรธลุงอีกสิบปีนะ'), say(B, 'อืม งั้นข้าอยู่ก่อน')] : []), tell('เบิร์กหยิบเทียนคืนจากกระเป๋า แล้วหยิบมีดด้ามเก่าอีกเล่มที่ห่อผ้าไว้ออกมาคาดเอว'), say(B, 'มีดของคู่ล่าข้า ข้าไม่กล้าใช้มาสิบปี มันควรได้เดินป่าอีก')]);
      else {
        await ctx.scene(T, [tell('ฝุ่นจางลง เชลยข้ามลำธารครบทุกคน ไม่มีสัตว์ตัวไหนผ่านคอทางมาได้เลย'), tell('เบิร์กนั่งพิงหินก้อนใหญ่กลางทาง ธนูยังอยู่ในมือ เขาหันหน้าไปทางที่ฝูงลงมา'), say(B, '… ทันไหม'), say('hero', 'ทัน ทุกคนเลย'), say(B, 'ดี … ก้าวเดียวเอง'), tell('เขาหลับตาลง หน้าเขาดูเหมือนคนที่วางของหนักลงแล้ว'), ...(ren ? [tell('เรนไม่ได้พูดอะไร เขาจุดเทียนแท่งนั้น มือเขาไม่สั่น จนกระทั่งไฟติด')] : [tell('คุณเก็บเทียนแท่งนั้นไว้ ที่เฟิร์นเวลมีเด็กหนุ่มคนหนึ่งที่ต้องได้รับมัน')])]);
        root.BondDark?.leave?.(g, ctx.S, 'dead', B); ctx.log?.('เบิร์กยืนขวางฝูงสัตว์จนเชลยข้ามลำธารครบ เขาไม่ได้กลับมา'); ctx.toast('เบิร์กจากไปแล้ว · คลาสที่ทีมเปิดไว้ยังใช้ได้');
      }
      set(g, 'berg5', 2); ctx.rep('village', live ? 2 : 3, 'เบิร์กพาเชลยออกจากเหมืองทางป่า'); return 'done';
    }
    function lay(g, ctx) {
      let L = null; const on = new Set(), spot = i => ({ id: 'set' + i, c: SPOTS[i][0], r: SPOTS[i][1], icon: on.has(i) ? '⛓️' : '◯', name: SPOT_NAME[i] + (on.has(i) ? ' · วางแล้ว' : ''), async run() {
        if (!on.has(i) && on.size >= 3) { ctx.say('<b>เบิร์ก</b>: หมดแล้ว ถ้าจะวางตรงนี้ ไปเก็บมาจากที่อื่นก่อน'); return 'back' } on.has(i) ? on.delete(i) : on.add(i); L.drop('set' + i); L.add(spot(i)); ctx.say(on.has(i) ? 'วางกับดัก' + SPOT_NAME[i] : 'เก็บกับดักคืน'); return 'stay' } });
      return ctx.area({ title: 'คอทางหลังเหมือง', sub: 'เลือกวางกับดัก 3 อันจาก 6 ที่ แล้วกลับไปหาเบิร์ก · สัตว์จะลงมาจากด้านบนและวิ่งมาหาเขาที่ใกล้ลำธาร', biome: 'forest', seed: 7827, dang: 0, foes: [], map: NECK, lit: true, pace: .02, start: { c: 7, r: 7 }, status: () => ` · วางแล้ว ${on.size}/3`, spots: [...SPOTS.map((_, i) => spot(i)), { id: 'berg', c: 5, r: 7, icon: '🧔', name: 'เบิร์ก · วางเสร็จแล้ว', async run() { if (on.size < 3) { ctx.say('<b>เบิร์ก</b>: ยังเหลืออีก ' + (3 - on.size) + ' อัน'); return 'back' } return 'finish:' + [...on].sort().map(i => i + 1).join('') } }], onStep(pos, live) { L = live; return null } });
    }

    /* ---------- when each part is open ---------- */
    const mid = g => !at(g, 'climax'), noEnd = g => !story(g, 'ending');
    const r3 = g => mid(g) && at(g, 'release') && done(g, 'ren2') && !fl(g, 'ren3') && travels(g, R), b3 = g => mid(g) && at(g, 'release') && done(g, 'berg2') && !fl(g, 'berg3') && travels(g, B);
    const r4 = g => at(g, 'chase') && noEnd(g) && done(g, 'ren3') && !fl(g, 'ren4') && travels(g, R), b4 = g => at(g, 'chase') && noEnd(g) && done(g, 'berg3') && !fl(g, 'berg4') && travels(g, B);
    const both = g => r4(g) && b4(g) && close7(g, R) && close7(g, B);
    const r5 = g => at(g, 'climax') && noEnd(g) && done(g, 'ren4') && num(fl(g, 'ren5')) < 2 && travels(g, R), b5 = g => at(g, 'climax') && noEnd(g) && done(g, 'berg4') && num(fl(g, 'berg5')) < 2 && travels(g, B);
    const withR = f => (g, ctx) => travels(g, R) ? f(g, ctx) : need(ctx, 'เรน'), withB = f => (g, ctx) => travels(g, B) ? f(g, ctx) : need(ctx, 'เบิร์ก');
    const STEPS = [
      { id: 'renThree', quest: 'สามตัวแรก', place: 'renWood', placeName: 'ชายป่าตะวันออก', on: g => at(g, 'free') && mid(g) && !fl(g, 'ren1') && travels(g, R), goal: 'ไปดูรอยหมาป่าสามตัวกับเรน', hint: 'ชายป่าใกล้เฟิร์นเวล · ' + soon('first', UR, 'เรน'), play: withR(firstThree) },
      { id: 'renArrow', quest: 'ธนูที่หายไปหนึ่งดอก', person: 'แผงของเก่าในธอร์นวอตช์', town: 'thornwatch', walk: true, on: g => at(g, 'signs') && mid(g) && done(g, 'ren1') && num(fl(g, 'ren2')) < 2 && travels(g, R), goal: 'ไปดูแผงของเก่าในธอร์นวอตช์กับเรน', hint: 'แผงเสบียงในธอร์นวอตช์ · ' + soon('wait', UR, 'เรน'), play: withR(lostArrow) },
      { id: 'renLieWait', quest: 'คำโกหกของเบิร์ก', on: g => r3(g) && !close7(g, R), goal: 'เรนนับลูกธนูหักทุกคืน แต่ยังไม่พูดอะไร', hint: NR, play: skip },
      { id: 'renLie', quest: 'คำโกหกของเบิร์ก', place: 'deepWood', placeName: 'ป่าลึกที่พ่อของเรนล้ม', on: g => r3(g) && close7(g, R), goal: 'ไปอ่านรอยเก่าในป่าลึกกับเรน', hint: 'ป่าลึกใกล้เฟิร์นเวล · ' + soon('read', UR, 'เรน'), play: withR(lie) },
      { id: 'renGraveWait', quest: 'หลุมศพใต้ต้นสน', on: g => r4(g) && !close7(g, R), goal: 'เรนอยากไปที่ต้นสนใหญ่ แต่ยังไม่กล้าชวน', hint: NR, play: skip },
      { id: 'graveBoth', quest: 'หลุมศพใต้ต้นสน', place: 'pineHill', placeName: 'ต้นสนใหญ่กลางป่าลึก', on: both, goal: 'ไปที่หลุมศพใต้ต้นสนกับเรนและเบิร์ก', hint: 'ป่าลึกใกล้เฟิร์นเวล · จบตอนนี้ได้การ์ดต่อสู้ "เรียกเรน" และ "เรียกเบิร์ก"', play: (g, ctx) => travels(g, R) && travels(g, B) ? grave(g, ctx) : need(ctx, 'เรนกับเบิร์ก') },
      { id: 'renGrave', quest: 'หลุมศพใต้ต้นสน', place: 'pineHill', placeName: 'ต้นสนใหญ่กลางป่าลึก', on: g => r4(g) && close7(g, R) && !both(g), goal: 'ไปที่ต้นสนใหญ่กับเรน', hint: 'ป่าลึกใกล้เฟิร์นเวล · จบตอนนี้ได้การ์ดต่อสู้ "เรียกเรน" · ถ้าเบิร์กสนิทถึง +7 จบตอน 3 แล้ว และมาด้วย ทั้งสองคนจะได้ฟังพร้อมกัน', play: withR(graveRen) },
      { id: 'renPackWait', quest: 'ฝูงเงา', on: g => r5(g) && !close7(g, R), goal: 'เรนมองสันเขาทุกคืน เขาบอกว่าไม่มีอะไร', hint: NR, play: skip },
      { id: 'renPack', quest: 'ฝูงเงา', place: 'wolfRidge', placeName: 'สันเขาเหนือเฟิร์นเวล', on: g => r5(g) && close7(g, R), goal: 'ไปที่สันเขาที่เรนเห็นฝูงเงา ก่อนลงศึกสุดท้าย', hint: 'สันเขาใกล้เฟิร์นเวล · จบตอนนี้เรนได้ธนูของพ่อ', play: withR(pack) },

      { id: 'bergWood', quest: 'คนที่ไม่เข้าป่าลึก', place: 'deerTrail', placeName: 'รอยกวางในป่าตะวันออก', on: g => at(g, 'free') && mid(g) && !fl(g, 'berg1') && travels(g, B), goal: 'ไปล่ากวางกับเบิร์ก', hint: 'ชายป่าใกล้เฟิร์นเวล · ' + soon('back', UB, 'เบิร์ก'), play: withB(shallow) },
      { id: 'bergTraps', quest: 'กับดักเก่า', place: 'trapGlade', placeName: 'ดงไม้หลังบ้านเบิร์ก', on: g => at(g, 'signs') && mid(g) && done(g, 'berg1') && !fl(g, 'berg2') && travels(g, B), goal: 'ไปปลดกับดักเก่าของเบิร์กก่อนมีคนไปเหยียบ', hint: 'ดงไม้ใกล้เฟิร์นเวล · ' + soon('trap', UB, 'เบิร์ก'), play: withB(oldTraps) },
      { id: 'bergDenWait', quest: 'ถ้ำที่ว่างแล้ว', on: g => b3(g) && !close7(g, B), goal: 'เบิร์กได้กลิ่นบางอย่างจากป่าลึก แต่ยังไม่พูด', hint: NB, play: skip },
      { id: 'bergDen', quest: 'ถ้ำที่ว่างแล้ว', place: 'oldDen', placeName: 'ถ้ำจ่าฝูงที่ว่างแล้ว', on: g => b3(g) && close7(g, B), goal: 'กลับไปดูถ้ำจ่าฝูงกับเบิร์ก', hint: 'ป่าลึกใกล้เฟิร์นเวล · ' + soon('scent', UB, 'เบิร์ก'), play: withB(den) },
      { id: 'bergGraveWait', quest: 'คำสารภาพใต้ต้นสน', on: g => b4(g) && !close7(g, B), goal: 'เบิร์กซื้อเทียนมาหนึ่งแท่ง แล้วไม่บอกว่าซื้อให้ใคร', hint: NB, play: skip },
      { id: 'bergGrave', quest: 'คำสารภาพใต้ต้นสน', place: 'pineHill', placeName: 'ต้นสนใหญ่กลางป่าลึก', on: g => b4(g) && close7(g, B) && !both(g), goal: 'ขึ้นไปที่ต้นสนใหญ่กับเบิร์ก', hint: 'ป่าลึกใกล้เฟิร์นเวล · จบตอนนี้ได้การ์ดต่อสู้ "เรียกเบิร์ก" · ถ้าเรนสนิทถึง +7 จบตอน 3 แล้ว และมาด้วย ทั้งสองคนจะได้ฟังพร้อมกัน', play: withB(graveBerg) },
      { id: 'bergWayWait', quest: 'ทางหนีของเชลย', on: g => b5(g) && !close7(g, B), goal: 'เบิร์กเดินดูต้นไม้หลังเหมืองทีละต้น', hint: NB, play: skip },
      { id: 'bergWay', quest: 'ทางหนีของเชลย', person: 'เบิร์กหน้าทางป่าหลังเหมือง', town: 'deepcairn', walk: true, on: g => b5(g) && close7(g, B), goal: 'พาเชลยออกทางป่ากับเบิร์ก ก่อนลงศึกสุดท้าย', hint: 'ปากเหมืองดีปแคร์น · จบตอนนี้เบิร์กได้มีดของคู่ล่า ถ้าเขารอด', play: withB(wayOut) }
    ];
    const QR = ['สามตัวแรก', 'ธนูที่หายไปหนึ่งดอก', 'คำโกหกของเบิร์ก', 'หลุมศพใต้ต้นสน', 'ฝูงเงา'], QB = ['คนที่ไม่เข้าป่าลึก', 'กับดักเก่า', 'ถ้ำที่ว่างแล้ว', 'คำสารภาพใต้ต้นสน', 'ทางหนีของเชลย'];
    return {
      STEPS, UNLOCK: { ren: UR, berg: UB }, NIGHT, SHAPES, REN_AT, ITCH, WOOD, MARKS, HILL, RIDGE, BOOTS, PAWS, FOUND, DAWN, TRAIL, STOP, GLADE, CHILD, OLD, NECK, SPOTS, trust, WAITS,
      TEAM: { ...Object.fromEntries(QR.map(q => [q, 'เรน'])), ...Object.fromEntries(QB.map(q => [q, 'เบิร์ก'])) }, TIE: { ...Object.fromEntries([...QR, ...QB].map(q => [q, 'expands'])), 'ทางหนีของเชลย': 'changes' },
      ASK: { 'คำโกหกของเบิร์ก': 'เรนรอฟังอยู่นะ … จะตอบเขาว่าอะไร' },
      SPEAKERS: { sqPeddler: { name: 'คนขายของเก่า', color: '#c8b088' }, sqFinder: { name: 'คนเก็บของป่า', color: '#a8b890' }, sqKid: { name: 'เด็กเลี้ยงแพะ', color: '#d8c8a0' }, sqMiner: { name: 'เชลยคนสุดท้ายในแถว', color: '#b8b0a8' }, ren: { name: 'เรน', color: '#a8d08a' }, berg: { name: 'เบิร์ก', color: '#c8b08a' } },
      PLACES: { renWood: [4, -1, 'fernvale'], deerTrail: [5, 2, 'fernvale'], trapGlade: [-3, 4, 'fernvale'], deepWood: [7, 1, 'fernvale'], oldDen: [9, 3, 'fernvale'], pineHill: [8, -3, 'fernvale'], wolfRidge: [3, -5, 'fernvale'] },
      epilogue(g) {
        const L = [], e = text => L.push({ who: null, text }), dead = fl(g, 'bergEnd') === 'dead';
        if (done(g, 'ren5')) e(fl(g, 'renPack') === 'team' ? 'เรนพาเด็กในหมู่บ้านไปดูรอยเท้าสัตว์ทุกเช้า เขาสอนให้นับก่อนยิง และให้นับอีกครั้งก่อนกลับบ้าน' : 'เรนยังออกไปคนเดียวบางคืน แต่ตอนนี้เขาทิ้งกระดาษไว้ทุกครั้ง และเขียนคำว่าห่วงถูกแล้ว');
        if (done(g, 'berg5')) e(dead ? 'ใต้ต้นสนใหญ่มีหลุมศพสองหลุม เทียนถูกจุดพร้อมกันปีละครั้ง โดยคนที่รอดจากเหมืองซึ่งไม่เคยรู้จักเขาเลย' : 'เบิร์กเดินเข้าป่าลึกทุกฤดู เขายังไม่พูดมากกว่าเดิม แต่ไม่มีใครเห็นเขาหยุดที่หินก้อนที่สามอีก');
        return L;
      }
    };
  };
  root.RenBergQuests = make; if (typeof module !== 'undefined' && module.exports) module.exports = make;
})(typeof window !== 'undefined' ? window : globalThis);
