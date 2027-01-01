/* v98.1796 · BOND DARK — what happens to a companion who was pushed too far (js/bond.js due). Ren and Berg: v98.1801. Luna: v98.1802. Nadia: v98.1803. Bram's table approved 31 Dec 2026 (https://claude.ai/artifact/D8W8MVRJpEZwtRAok7JjsC)
     break  −7 "คืนที่ประตูปิด": the fight closedGate (js/set-pieces.js sc.rescue) decides. All three in and the lead beside him = he opens it himself, back to −3 (once in a game).
            Otherwise he lays the shield down: let him go (he leaves the guard whistle) or ask him to stay (−8). His dark move used in this fight = forced = −8.
     shut   −9: he shut the gate of Chorasa on his own. Its people do not talk about work for three days. If he was never made up with: open it yourself (lakenhold) → −3.
     lost   −10: gone for good in this save. Classes that were opened stay.
   A step looks like one of js/side-quests.js and is played with the same ctx (js/world-map.js playSide). Record g.village.bonds.bram: uses · made · shut · shutDay · gone 'left' | 'lost' · lv · max. */
(function (root) {
  'use strict';
  const B = () => root.Bond, tell = text => ({ who: null, text }), say = (who, text) => ({ who, text }), WHO = 'bram', TOWN = 'lakenhold', SHUT_DAYS = 3;
  const rec = (g, who = WHO) => B().of(g, who), member = (g, who = WHO) => (g?.village?.party || []).find(p => p.key === who);
  const withEdwin = g => { try { return !!root.SideQuests && root.SideQuests.edwinOf(g) === 'free' } catch (e) { return false } };
  const gone = (g, key) => g?.village?.bonds?.[key]?.gone || '';

  /* he goes: out of the team, his level is kept for the whistle */
  function leave(g, S, how, who = WHO) {
    const b = rec(g, who), m = member(g, who); if (m) { b.lv = m.level || 1; b.max = m.max || 0 } b.gone = how; b.uses = 0;
    for (const o of new Set([S, g.village])) for (const k of ['party', 'bench']) if (o?.[k]) o[k] = o[k].filter(p => p.key !== who);
  }
  async function stay(g, ctx, forced) {
    await ctx.scene('คืนที่ประตูปิด', forced
      ? [tell('โจรถอยไปแล้ว ประตูปิดสนิทตามที่คุณสั่ง บรัมยังไม่ปล่อยมือจากบานไม้'), say('bram', 'เจ้าสั่ง ข้าก็ทำ … เหมือนคืนนั้นเลย'), tell('เขาหยิบโล่ขึ้นมา แต่ไม่ได้มองคุณอีก')]
      : [say('bram', 'ได้ ข้าจะอยู่'), tell('เขาหยิบโล่ขึ้นจากพื้น มือไม่สั่น แต่เขาไม่ได้มองคุณอีก')]);
    B().put(WHO, -8); rec(g).uses = 0; ctx.toast('บรัมยังอยู่ในทีม · ▼ ความสัมพันธ์ −8 · ท่าปิดประตูแรงเต็มที่ แต่เขาอาจไม่ทำตามคำสั่งอื่น'); return 'done';
  }
  async function part(g, ctx) {   /* his shield lies on the ground: the answer is given in the talk scene */
    const ed = withEdwin(g);
    await ctx.scene('คืนที่ประตูปิด', [tell('บรัมวางโล่ลงกับพื้น วางเบามาก เหมือนกลัวใครตื่น'), say('bram', 'ข้าออกจากหน้าประตูมาครั้งหนึ่งแล้ว ข้าไม่อยากเป็นคนเดิมอีก')]);
    let v = null; while (!v) v = await ctx.choose('คืนที่ประตูปิด', 'บรัมมองโล่บนพื้น แล้วมองทางออก เขารอให้คุณพูด', [
      { label: 'ไปเถอะ บรัม', value: 'go', desc: 'เขาจะออกจากทีมไปด้วยดี และไม่กลับมาร่วมทางอีก' }, { label: 'อยู่ต่อก่อน ข้ายังต้องการเจ้า', value: 'stay', desc: 'เขาจะอยู่ แต่ความสัมพันธ์จะเป็น −8 และซ่อมด้วยการคุยหรือของขวัญไม่ได้แล้ว' }], { who: 'bram', must: true });
    if (v === 'stay') return stay(g, ctx, false);
    await ctx.scene('คืนที่ประตูปิด', [tell('บรัมถอดเชือกที่คล้องคอออก ปลายเชือกมีนกหวีดเหล็กเก่า'), say('bram', 'นกหวีดเวรของข้า เป่าแล้วข้าได้ยินเสมอ … ครั้งเดียวนะ มันเก่าแล้ว'), tell(ed ? 'เช้ามืด เอ็ดวินมารออยู่ที่ทางแยก สองคนเดินออกไปด้วยกัน บรัมหันมาโบกมือหนึ่งครั้ง' : 'เช้ามืด เขาเดินออกไปทางถนนใหญ่คนเดียว แล้วหันมาโบกมือหนึ่งครั้ง')]);
    leave(g, ctx.S, 'left'); B().put(WHO, 0); ctx.goods('guardWhistle', 1); ctx.toast('บรัมออกจากทีมไปด้วยดี · ได้นกหวีดยาม เป่าในศึกเพื่อเรียกเขามาช่วย 3 รอบ ได้ครั้งเดียว'); ctx.log?.('บรัมออกจากทีมไปด้วยดี ทิ้งนกหวีดยามไว้ให้'); return 'done';
  }
  const EVENTS = {
    break: { id: 'bondBreak', quest: 'คืนที่ประตูปิด', goal: 'คืนที่ประตูปิด', location: 'camp', async play(g, ctx) {
      const b = rec(g); if (b.made) return part(g, ctx);   /* made up once already: there is no second night like that */
      await ctx.scene('คืนที่ประตูปิด', [tell('คืนนั้นทีมพักที่ด่านเก่าริมทาง บรัมไม่ได้นอน เขายืนอยู่ที่ช่องประตูตั้งแต่ไฟมอด'), say('bram', 'มีคนวิ่งมา สามคน … ข้างหลังพวกเขามีมากกว่านั้น'), say('sib', 'ถ้าปิดตอนนี้ พวกเขาจะอยู่ข้างนอกนะ'), say('bram', 'ข้ารู้ ข้าถึงได้จับบานประตูอยู่นี่ไง')]);
      for (;;) {
        const r = await ctx.battle('bandit', .5, { n: 3, obj: '', scene: 'closedGate', practice: true }), last = ctx.last?.() || {};
        if (r === 'win') {
          if ((last.dark || []).includes(WHO)) return stay(g, ctx, true);
          if (last.wonBy === 'open') {
            await ctx.scene('คืนที่ประตูปิด', [tell('คนเดินทางทั้งสามนั่งพิงกำแพงด้านใน ยังหอบอยู่ บรัมปล่อยมือจากบานไม้ทีละนิ้ว'), say('bram', 'มันเปิดค้างไว้ได้นี่นา'), say('bram', 'คืนนั้นข้าคิดว่ามีทางเดียว ไม่มีใครยืนข้างข้าให้นับด้วยกัน'), tell('เขาเดินกลับมานั่งข้างกองไฟกับทุกคน เป็นครั้งแรกในหลายคืน')]);
            b.made = 1; b.uses = 0; B().put(WHO, -3); ctx.toast('ปรับความเข้าใจกับบรัมแล้ว · ความสัมพันธ์กลับมาที่ −3'); return 'done';
          }
          await ctx.scene('คืนที่ประตูปิด', [tell('ประตูปิดลงแล้ว ข้างนอกมีเสียงเคาะอยู่พักหนึ่ง แล้วก็เงียบไป คนที่เหลือหนีเข้าป่าไปทางไหนไม่มีใครเห็น')]);
          return part(g, ctx);
        }
        await ctx.scene('คืนที่ประตูปิด', [tell('บรัมลากคุณกลับเข้ามาหลังกำแพงทัน โจรถอยไปตั้งหลัก เสียงวิ่งบนถนนยังดังอยู่')]);
        let v = null; while (!v) v = await ctx.choose('คืนที่ประตูปิด', 'คนเดินทางยังอยู่ข้างนอก บรัมยังจับบานประตูค้างไว้', [{ label: 'ออกไปอีกครั้ง', value: 'again', desc: 'ลองใหม่ได้ ไม่เสียอะไร' }], { who: 'bram', must: true });
      } } },
    shut: { id: 'bondShut', quest: 'บรัมปิดประตูเมือง', goal: 'บรัมปิดประตูชอราซาเอง', location: 'camp', async play(g, ctx) {
      const b = rec(g); b.shut = 1; b.shutDay = +g.day || 0;
      await ctx.scene('ประตูเหนือปิด', [tell('บรัมหายไปครึ่งคืน เขากลับมาตอนฟ้าสาง มือแดงเป็นรอยด้ามกว้าน'), say('bram', 'ข้าไปปิดประตูเหนือที่ชอราซามา มีคนมากันเยอะ ปิดไว้ก่อนดีกว่า'), say('sib', 'คนพวกนั้นหนีสงครามมานะ บรัม'), say('bram', 'ข้างหลังข้าพอแล้ว'),
        tell(b.made ? 'เขาพูดเหมือนไม่ใช่เรื่องของเขา ถ้าคุณสั่งให้เขาปิดประตูอีกสามศึก เขาจะไม่อยู่กับทีมแล้ว' : 'ผู้ลี้ภัยยังนั่งอยู่นอกกำแพง ถ้าไปเปิดประตูนั้นด้วยมือตัวเอง เขาอาจมองคุณอีกครั้ง ถ้าสั่งให้เขาปิดประตูอีกสามศึก เขาจะไม่อยู่กับทีมแล้ว')]);
      ctx.toast('คนชอราซาจะไม่คุยเรื่องงานกับเรา 3 วัน' + (b.made ? '' : ' · ยังไปเปิดประตูเหนือเองได้')); return 'done' } },
    lost: { id: 'bondLost', quest: 'บรัมจากไป', goal: 'บรัมจากไป', location: 'camp', async play(g, ctx) {
      const ed = withEdwin(g);
      await ctx.scene('ที่นอนว่าง', [tell('เช้านี้ผ้าห่มของบรัมพับเรียบร้อย กองไฟมีฟืนเติมไว้แล้ว ไม่มีรอยเท้ากลับมา'), tell(ed ? 'คนขายซาลาเปาริมทางบอกว่าเห็นชายสองคนเดินไปทางทะเลก่อนฟ้าสาง คนตัวใหญ่ไม่พูดสักคำ' : 'คนขายซาลาเปาริมทางบอกว่าเห็นชายตัวใหญ่เดินไปทางทะเลก่อนฟ้าสาง ไม่พูดสักคำ'), say('sib', 'เขาไม่ได้ปลุกใครเลย')]);
      leave(g, ctx.S, 'lost'); ctx.toast('บรัมจากไปและจะไม่กลับมาอีก · คลาสที่ทีมเปิดไว้แล้วยังใช้ได้'); ctx.log?.('บรัมจากไปกลางดึก และจะไม่กลับมาอีก'); return 'done' } }
  };
  /* ---------- v98.1798 · Kier (table approved 31 Dec 2026: https://claude.ai/artifact/7LwQsHP2TE4bqu6DmdWrS4) ----------
       −7 a knight of the mine calls him in the middle of the camp and he runs ahead alone: the fight kierAlone (js/set-pieces.js sc.beside). The lead beside him within four rounds = he turns round, back to −3 (once in a game). Too late = let him go (the old wooden sword) or keep him (−8).
       −9 he took a duel in the lead's name: the knights of Deepcairn do not talk about work for three days · −10 he joins them (js/quests-kier.js kierArmour: he may be met again below the mine). */
  const K = 'kier', KT = 'วิ่งไปคนเดียว';
  async function kierStay(g, ctx, forced) {
    await ctx.scene(KT, forced ? [tell('ศัตรูล้มหมดแล้ว เคียร์ยังวิ่งต่อไปอีกสิบก้าวกว่าจะรู้ตัว'), say(K, 'เจ้าบอกให้ข้าไม่หันกลับ ข้าก็ไม่หัน … ได้ผลดีนี่'), tell('เขาเช็ดดาบโดยไม่ได้มองว่าใครเจ็บบ้าง')]
      : [say(K, 'ก็ได้ ข้าอยู่'), tell('เขาพูดเร็วเกินไป แล้วเดินไปนอนอีกฟากของกองไฟ')]);
    B().put(K, -8); rec(g, K).uses = 0; ctx.toast('เคียร์ยังอยู่ในทีม · ▼ ความสัมพันธ์ −8 · ท่าไม่หันกลับแรงเต็มที่ แต่เขาอาจไม่ทำตามคำสั่งอื่น'); return 'done';
  }
  async function kierPart(g, ctx) {
    await ctx.scene(KT, [tell('เคียร์นั่งอยู่บนขอนไม้ ในมือมีดาบไม้หักเล่มเล็กที่เขาพกมาตั้งแต่เด็ก'), say(K, 'กองอัศวินเขาไม่ถามว่าข้ามาจากไหน ไม่ถามด้วยว่าใครพามา'), say(K, 'อยู่ตรงนี้ข้าเป็นเพื่อนของเจ้าเสมอ ข้าอยากรู้ว่าถ้าไม่มีเจ้า ข้าเป็นใคร')]);
    let v = null; while (!v) v = await ctx.choose(KT, 'เคียร์ลุกขึ้น สะพายดาบแล้ว เขารอให้คุณพูด', [
      { label: 'ไปเถอะ เคียร์', value: 'go', desc: 'เขาจะออกจากทีมไปด้วยดี และไม่กลับมาร่วมทางอีก' }, { label: 'อยู่ก่อน ข้ายังต้องใช้ดาบเจ้า', value: 'stay', desc: 'เขาจะอยู่ แต่ความสัมพันธ์จะเป็น −8 และซ่อมด้วยการคุยหรือของขวัญไม่ได้แล้ว' }], { who: K, must: true });
    if (v === 'stay') return kierStay(g, ctx, false);
    await ctx.scene(KT, [say(K, 'เอานี่ไป เจ้าเป็นคนทำมันหัก เจ้าก็เก็บไว้'), tell('เขาวางดาบไม้เล่มเก่าลงบนมือคุณ เชือกพันด้ามเปื่อยแล้ว แต่ยังพันแน่นอยู่'), say(K, 'ถ้าวันไหนแย่จริงๆ ชูมันขึ้นสูงๆ ข้าสายตาดี … ครั้งเดียวนะ'), tell('เขาออกวิ่งก่อนฟ้าสาง และครั้งนี้เขาหันกลับมามองหนึ่งครั้ง')]);
    leave(g, ctx.S, 'left', K); B().put(K, 0); ctx.goods('oldWoodSword', 1); ctx.toast('เคียร์ออกจากทีมไปด้วยดี · ได้ดาบไม้เล่มเก่า ชูในศึกเพื่อเรียกเขามาช่วย 3 รอบ ได้ครั้งเดียว'); ctx.log?.('เคียร์ออกจากทีมไปด้วยดี ทิ้งดาบไม้เล่มเก่าไว้ให้'); return 'done';
  }
  const KIER = {
    break: { id: 'kierBreak', quest: KT, goal: KT, location: 'camp', async play(g, ctx) {
      const b = rec(g, K); if (b.made) return kierPart(g, ctx);
      await ctx.scene(KT, [tell('อัศวินเหมืองคนหนึ่งเดินเข้ามากลางค่าย เขามองดาบของเคียร์ก่อนมองหน้า'), say('sqKnight', 'มีสัตว์ทมิฬห้าตัวในซอกเขาข้างหน้า กองข้ารับคนที่ไม่ต้องรอใครสั่ง'), say(K, 'ห้าตัวเองหรือ'), say('sib', 'เคียร์ รอก่อน เรายังไม่ได้เก็บของเลย'), tell('เขาวิ่งออกไปแล้ว ไม่ได้หยิบแม้แต่ผ้าคลุม')]);
      for (;;) {
        const r = await ctx.battle('murk', .5, { n: 5, obj: '', scene: 'kierAlone', practice: true }), last = ctx.last?.() || {};
        if (r === 'win') {
          if ((last.dark || []).includes(K)) return kierStay(g, ctx, true);
          if (last.wonBy === 'open') {
            await ctx.scene(KT, [tell('อัศวินคนนั้นยืนดูอยู่บนเนิน เขาพยักหน้าแล้วกวักมือเรียก เคียร์ไม่ได้เดินไป'), say(K, 'ตอนข้าหันมา ข้านึกว่าจะไม่มีใคร'), say(K, 'ข้าวิ่งเร็วเกินไปตั้งแต่แปดขวบแล้ว ไม่เคยถามเลยว่าเจ้าตามทันไหม'), tell('เขากลับมานั่งข้างกองไฟ ที่เดิมของเขา')]);
            b.made = 1; b.uses = 0; B().put(K, -3); ctx.toast('ปรับความเข้าใจกับเคียร์แล้ว · ความสัมพันธ์กลับมาที่ −3'); return 'done';
          }
          await ctx.scene(KT, [tell('ศัตรูล้มหมดแล้ว เคียร์ยืนหอบอยู่คนเดียวตรงกลาง อัศวินบนเนินปรบมือให้เขาสามครั้ง')]); return kierPart(g, ctx);
        }
        await ctx.scene(KT, [tell('คุณลากเคียร์ถอยออกมาจากซอกเขาได้ทัน เขาสะบัดแขนออก แล้วมองกลับไปทางเดิม')]);
        let v = null; while (!v) v = await ctx.choose(KT, 'เคียร์จะวิ่งกลับเข้าไปอีก ไม่ว่าคุณจะไปด้วยหรือไม่', [{ label: 'ตามเขาไป', value: 'again', desc: 'ลองใหม่ได้ ไม่เสียอะไร' }], { who: K, must: true });
      } } },
    shut: { id: 'kierDuel', quest: 'ดวลในชื่อเรา', goal: 'เคียร์รับคำท้าดวลในชื่อเรา', location: 'camp', async play(g, ctx) {
      const b = rec(g, K); b.shut = 1; b.shutDay = +g.day || 0;
      await ctx.scene('ดวลในชื่อเรา', [tell('เคียร์กลับมาตอนเช้า คิ้วแตก เสื้อขาดที่ไหล่ แต่ยิ้มอยู่'), say(K, 'มีอัศวินที่ดีปแคร์นท้าเจ้าดวล ข้าไปแทนแล้ว ข้าบอกว่าข้าคือเจ้า'), say('sib', 'แล้วเขาเป็นอย่างไรบ้าง'), say(K, 'เดินไม่ได้อีกสามวัน'),
        tell('เขาไม่ได้ถามว่าคุณอยากให้ไปไหม ถ้าคุณสั่งให้เขาพุ่งโดยไม่หันกลับอีกสามศึก เขาจะไม่อยู่กับทีมแล้ว')]);
      ctx.toast('คนดีปแคร์นจะไม่คุยเรื่องงานกับเรา 3 วัน'); return 'done' } },
    lost: { id: 'kierLost', quest: 'เคียร์จากไป', goal: 'เคียร์จากไป', location: 'camp', async play(g, ctx) {
      await ctx.scene('รอยเท้าเดียว', [tell('เช้านี้ที่นอนของเคียร์ว่าง รอยเท้าออกจากค่ายเป็นเส้นตรงขึ้นเหนือ ก้าวยาวเท่ากันทุกก้าว'), tell('คนขนแร่ที่สวนทางมาบอกว่ากองอัศวินเหมืองมีคนใหม่ หนุ่ม วิ่งเร็ว ยังไม่มีเกราะพอดีตัว'), say('sib', 'เขาไม่ได้หันกลับมาเลยสักรอย')]);
      leave(g, ctx.S, 'lost', K); ctx.toast('เคียร์จากไปอยู่กับกองอัศวินเหมือง และจะไม่กลับมาร่วมทางอีก · คลาสที่ทีมเปิดไว้แล้วยังใช้ได้'); ctx.log?.('เคียร์จากไปอยู่กับกองอัศวินเหมือง'); return 'done' } }
  };
  /* ---------- v98.1799 · Sigrid (the same table) ----------
       −7 she goes alone to hold the wolves at the pass: the fight sigridPass (js/set-pieces.js sc.beside.hold). The lead beside her for three rounds although she chases him off = back to −3 (once in a game). Else let her go (the seventh pile) or keep her (−8).
       −9 she collects the old employer's debt with her axe: Chorasa does not talk about work for three days · −10 she goes home north and loses her right arm in a fight of her own. */
  const SG = 'sigrid', ST = 'คนเดียวที่ช่องเขา';
  async function sigridStay(g, ctx, forced) {
    await ctx.scene(ST, forced ? [tell('หมาป่าล้มหมดแล้ว ซิกริดยืนอยู่กลางวงที่เธอกวาดไว้เอง ไม่มีใครยืนอยู่ใกล้พอให้เธอพิง'), say(SG, 'เห็นไหม … ไม่ต้องมีใคร'), tell('เธอเก็บขวานแล้วเดินนำลงเขา ไม่ได้หันมาดูว่าใครเจ็บ')]
      : [say(SG, 'ได้ ข้าจะอยู่จนจบงาน'), tell('เธอพูดคำว่างาน แล้วไปก่อไฟของตัวเองอีกกองหนึ่ง')]);
    B().put(SG, -8); rec(g, SG).uses = 0; ctx.toast('ซิกริดยังอยู่ในทีม · ▼ ความสัมพันธ์ −8 · ท่าไม่ต้องมีใครแรงเต็มที่ แต่เธออาจไม่ทำตามคำสั่งอื่น'); return 'done';
  }
  async function sigridPart(g, ctx) {
    await ctx.scene(ST, [tell('ซิกริดปูผ้าลงบนหิมะ แล้วเรียงเหรียญเป็นเจ็ดกองเหมือนทุกครั้ง'), say(SG, 'หน่วยข้าตายเพราะข้าคิดว่ามีคนอยู่ข้างหลัง ข้าจะไม่คิดแบบนั้นอีก'), say(SG, 'เจ้าจ้างข้าครบแล้ว งานจบแล้ว')]);
    let v = null; while (!v) v = await ctx.choose(ST, 'ซิกริดเก็บเหรียญหกกองลงถุง เหลือไว้กองหนึ่ง เธอรอให้คุณพูด', [
      { label: 'ไปเถอะ ซิกริด', value: 'go', desc: 'เธอจะออกจากทีมไปด้วยดี และไม่กลับมาร่วมทางอีก' }, { label: 'อยู่ก่อน ข้ายังต้องใช้ขวานเจ้า', value: 'stay', desc: 'เธอจะอยู่ แต่ความสัมพันธ์จะเป็น −8 และซ่อมด้วยการคุยหรือของขวัญไม่ได้แล้ว' }], { who: SG, must: true });
    if (v === 'stay') return sigridStay(g, ctx, false);
    await ctx.scene(ST, [tell('เธอเลื่อนเหรียญกองที่เจ็ดมาตรงหน้าคุณ'), say(SG, 'กองนี้ไม่เคยมีคนรับ เอาไว้จ้างข้า … ครั้งเดียว ข้าไม่ลดราคา'), tell('เธอเดินขึ้นเหนือไปก่อนฟ้าสาง รอยเท้ายังชัดอยู่จนสาย ไม่มีหิมะตกลงมากลบ')]);
    leave(g, ctx.S, 'left', SG); B().put(SG, 0); ctx.goods('seventhPile', 1); ctx.toast('ซิกริดออกจากทีมไปด้วยดี · ได้เหรียญกองที่เจ็ด วางในศึกเพื่อเรียกเธอมาช่วย 3 รอบ ได้ครั้งเดียว'); ctx.log?.('ซิกริดออกจากทีมไปด้วยดี ทิ้งเหรียญกองที่เจ็ดไว้ให้'); return 'done';
  }
  const SIGRID = {
    break: { id: 'sigridBreak', quest: ST, goal: ST, location: 'camp', async play(g, ctx) {
      const b = rec(g, SG); if (b.made) return sigridPart(g, ctx);
      await ctx.scene(ST, [tell('ที่นั่งเวรยามว่าง ขวานของซิกริดหายไป บนหิมะมีรอยเท้าคนเดียวเดินขึ้นไปทางช่องเขา'), say('sib', 'เธอทิ้งข้อความไว้ บอกว่าหมาป่าลงมา แล้วก็บอกว่าไม่ต้องตาม'), tell('เสียงหอนดังขึ้นจากช่องเขา แล้วมีเสียงขวานกระทบหิน')]);
      for (;;) {
        const r = await ctx.battle('frostWolf', .5, { n: 5, obj: '', scene: 'sigridPass', practice: true }), last = ctx.last?.() || {};
        if (r === 'win') {
          if ((last.dark || []).includes(SG)) return sigridStay(g, ctx, true);
          if (last.wonBy === 'open') {
            await ctx.scene(ST, [tell('หมาป่าตัวสุดท้ายล้มลง หลังของซิกริดยังพิงหลังของคุณอยู่ เธอไม่ได้ขยับออก'), say(SG, 'ข้าไล่เจ้าสามครั้ง'), say('hero', 'ข้านับอยู่'), say(SG, 'หลังข้าไม่ได้อุ่นแบบนี้มาหกปีแล้ว … กลับค่ายเถอะ คืนนี้เจ้าเฝ้า')]);
            b.made = 1; b.uses = 0; B().put(SG, -3); ctx.toast('ปรับความเข้าใจกับซิกริดแล้ว · ความสัมพันธ์กลับมาที่ −3'); return 'done';
          }
          await ctx.scene(ST, [tell('หมาป่าล้มหมดแล้ว ซิกริดยืนอยู่ที่เดิม ห่างจากคุณพอให้คนอีกหกคนยืนได้')]); return sigridPart(g, ctx);
        }
        await ctx.scene(ST, [tell('ซิกริดลากคุณลงมาจากช่องเขา วางคุณไว้หลังโขดหิน แล้วหันกลับขึ้นไปทันที')]);
        let v = null; while (!v) v = await ctx.choose(ST, 'เธอเดินกลับขึ้นไปแล้ว ไม่ได้มองว่ามีใครตามมาไหม', [{ label: 'ตามเธอขึ้นไป', value: 'again', desc: 'ลองใหม่ได้ ไม่เสียอะไร' }], { who: SG, must: true });
      } } },
    shut: { id: 'sigridDebt', quest: 'ทวงหนี้ด้วยขวาน', goal: 'ซิกริดไปทวงหนี้นายจ้างเก่า', location: 'camp', async play(g, ctx) {
      const b = rec(g, SG); b.shut = 1; b.shutDay = +g.day || 0;
      await ctx.scene('ทวงหนี้ด้วยขวาน', [tell('ซิกริดกลับมาตอนเช้าพร้อมถุงเหรียญหนัก ๆ หนึ่งถุง มีเศษไม้ประตูติดอยู่ที่คมขวาน'), say(SG, 'นายจ้างเก่าที่ชอราซา ติดค่าจ้างหน่วยข้าอยู่ ข้าไปเก็บมาแล้ว'), say('sib', 'เขาตายไปแล้วไม่ใช่หรือ คนในบ้านนั้นคือหลานเขานะ'), say(SG, 'ประตูบ้านเดียวกัน'),
        tell('เธอไม่ได้นับเหรียญเป็นเจ็ดกองอีกแล้ว ถ้าคุณสั่งให้เธอสู้โดยไม่ต้องมีใครอีกสามศึก เธอจะไม่อยู่กับทีมแล้ว')]);
      ctx.toast('คนชอราซาจะไม่คุยเรื่องงานกับเรา 3 วัน'); return 'done' } },
    lost: { id: 'sigridLost', quest: 'ซิกริดจากไป', goal: 'ซิกริดจากไป', location: 'camp', async play(g, ctx) {
      await ctx.scene('กองไฟที่สอง', [tell('กองไฟของซิกริดเย็นแล้ว บนผ้ามีเหรียญกองเดียว ไม่ได้แบ่ง'), tell('หลายวันต่อมา คนขนขนสัตว์จากทางเหนือเล่าว่ามีหญิงคนหนึ่งยืนรับหมาป่าทั้งฝูงแทนหมู่บ้าน เธอรอด แต่แขนขวาไม่ได้กลับมาด้วย'), say('sib', 'เขาบอกไหมว่ามีใครอยู่กับเธอ'), tell('คนขนขนสัตว์ส่ายหน้า')]);
      leave(g, ctx.S, 'lost', SG); ctx.toast('ซิกริดกลับขึ้นเหนือ และจะไม่กลับมาร่วมทางอีก · คลาสที่ทีมเปิดไว้แล้วยังใช้ได้'); ctx.log?.('ซิกริดกลับขึ้นเหนือคนเดียว'); return 'done' } }
  };

  /* ---------- v98.1801 · REN (approved table 31 Dec 2026): −7 he aims at the wrong man · −9 two nights alone · −10 gone after the pack (he is 17: never dead) ---------- */
  const RN = 'ren', RT = 'ลูกธนูที่ชี้ผิดคน';
  async function renStay(g, ctx, forced) {
    await ctx.scene(RT, forced ? [tell('เรนยิงโดยไม่ได้มองหน้าใคร คุณเป็นคนสั่ง และเขาก็ยิง'), say(RN, 'เห็นไหม … ไม่ต้องถามก่อนก็ได้')] : [say(RN, 'อยู่ก็ได้ แต่คราวหน้าอย่ามายืนขวางข้า')]);
    B().put(RN, -8); rec(g, RN).uses = 0; ctx.toast('เรนยังอยู่ในทีม · ▼ ความสัมพันธ์ −8 · ท่ายิงก่อนถามแรงเต็มที่ แต่เขาอาจไม่ทำตามคำสั่งอื่น'); return 'done';
  }
  async function renPart(g, ctx) {
    await ctx.scene(RT, [tell('เรนปลดสายธนูออก มือเขาสั่นจนต้องทำสองครั้ง'), say(RN, 'ถ้าข้าอยู่ต่อ ข้าก็จะยิงอีก … ข้ารู้ตัว')]);
    let v = null; while (!v) v = await ctx.choose(RT, 'เรนยืนถือธนูที่ไม่มีสาย เขาไม่มองหน้าคุณ แต่ยังไม่เดินไปไหน', [
      { label: 'กลับบ้านไปพักก่อน เรน', value: 'go', desc: 'เขาจะออกจากทีมไปด้วยดี และไม่กลับมาร่วมทางอีก' }, { label: 'อยู่ต่อเถอะ ข้ายังต้องใช้ธนูของเจ้า', value: 'stay', desc: 'เขาจะอยู่ แต่ความสัมพันธ์จะเป็น −8 และซ่อมด้วยการคุยหรือของขวัญไม่ได้แล้ว' }], { who: RN, must: true });
    if (v === 'stay') return renStay(g, ctx, false);
    await ctx.scene(RT, [tell('เขาหยิบลูกธนูเก่าดอกหนึ่งวางในมือคุณ ขนหางของมันเหลือครึ่งเดียว'), say(RN, 'ของพ่อ ยิงขึ้นฟ้าแล้วข้าจะเห็น … มันบินได้อีกครั้งเดียวแหละ'), tell('เขาเดินกลับไปทางเฟิร์นเวล เดินช้ากว่าที่เคยเห็นเขาเดิน')]);
    leave(g, ctx.S, 'left', RN); B().put(RN, 0); ctx.goods('fatherArrow', 1); ctx.toast('เรนออกจากทีมไปด้วยดี · ได้ลูกธนูของพ่อ ยิงในศึกเพื่อเรียกเขามาช่วย 3 รอบ ได้ครั้งเดียว'); ctx.log?.('เรนออกจากทีมไปด้วยดี ทิ้งลูกธนูของพ่อไว้ให้'); return 'done';
  }
  const REN = {
    break: { id: 'renBreak', quest: RT, goal: RT, location: 'camp', async play(g, ctx) {
      const b = rec(g, RN); if (b.made) return renPart(g, ctx);
      await ctx.scene(RT, [tell('คนขายของเก่าคนหนึ่งแวะมาขอไฟที่กองไฟของทีม เขาคาดเข็มขัดหนังเส้นหนึ่ง หัวเข็มขัดเป็นรูปหัวกวาง'), say(RN, 'นั่นของพ่อข้า … เจ้าอยู่ที่นั่นใช่ไหม เจ้าปล่อยพ่อข้าตายแล้วเอาของเขามา'), tell('ชายคนนั้นวิ่งหนีไปทางโขดหิน เรนวิ่งขึ้นไปอีกฝั่ง ธนูอยู่ในมือแล้ว'), say('sib', 'คนนั้นอายุไม่ถึงยี่สิบเลยนะ สิบปีก่อนเขายังเด็กอยู่เลย!')]);
      for (;;) {
        const r = await ctx.battle('wolf', .5, { n: 3, obj: '', scene: 'renWrongMan', practice: true }), last = ctx.last?.() || {};
        if (r === 'win') {
          if ((last.dark || []).includes(RN)) return renStay(g, ctx, true);
          if (last.wonBy === 'open') {
            await ctx.scene(RT, [tell('คนขายของเก่าถอดเข็มขัดวางไว้บนหิน แล้วบอกชื่อตลาดที่เขาซื้อมา เรนฟังจนจบ'), say(RN, 'เขาไม่ได้โกหก ข้ารู้ตั้งแต่ดอกแรกแล้ว … แต่มือข้าไม่หยุด'), say('hero', 'มันหยุดแล้ว'), say(RN, 'เพราะเจ้ายืนอยู่ตรงนั้น สามครั้ง … เจ้าบ้าหรือเปล่า'), tell('เขานั่งลงข้างกองไฟ แล้วเลื่อนที่ให้คุณนั่ง')]);
            b.made = 1; b.uses = 0; B().put(RN, -3); ctx.toast('ปรับความเข้าใจกับเรนแล้ว · ความสัมพันธ์กลับมาที่ −3'); return 'done';
          }
          await ctx.scene(RT, [tell('คนขายของเก่ายังหายใจอยู่ คนในค่ายใกล้ ๆ แบกเขาไปหาหมอ เข็มขัดหล่นอยู่บนพื้น หลังหัวเข็มขัดมีชื่อช่างหนังที่ยังมีชีวิตอยู่'), say(RN, '… มันไม่ใช่ของพ่อ')]); return renPart(g, ctx);
        }
        await ctx.scene(RT, [tell('หมาป่าต้อนทุกคนถอยลงมาจากโขดหิน เสียงสายธนูยังดังอยู่ข้างบน')]);
        let v = null; while (!v) v = await ctx.choose(RT, 'เรนยังอยู่บนโขดหิน ชายคนนั้นก็ยังออกมาไม่ได้', [{ label: 'กลับขึ้นไป', value: 'again', desc: 'ลองใหม่ได้ ไม่เสียอะไร' }], { who: 'sib', must: true });
      } } },
    shut: { id: 'renNights', quest: 'สองคืนที่เรนหายไป', goal: 'เรนออกล่าคนเดียว', location: 'camp', async play(g, ctx) {
      const b = rec(g, RN); b.shut = 1; b.shutDay = +g.day || 0; try { root.Injury?.force?.(g, RN, 'arm', 'light') } catch (e) { }
      await ctx.scene('สองคืนที่เรนหายไป', [tell('เรนหายไปสองคืน เขากลับมาตอนฟ้าสาง เดินกะเผลก กระบอกธนูว่างเปล่า ที่ไหล่มีรอยเขี้ยว'), say('sib', 'เจ้าไปไหนมา! แผลนั่น …'), say(RN, 'ล่า ข้าไล่มันเข้าไปทางธอร์นวอตช์ คืนนั้นพรานในค่ายเสียหมาไปสามตัว ไม่ใช่ความผิดข้าสักหน่อย'), tell('เขาไม่ยอมให้ใครดูแผล ถ้าคุณสั่งให้เขายิงก่อนถามอีกสามศึก เขาจะไม่อยู่กับทีมแล้ว')]);
      ctx.toast('คนธอร์นวอตช์จะไม่คุยเรื่องงานกับเรา 3 วัน'); return 'done' } },
    lost: { id: 'renLost', quest: 'เรนจากไป', goal: 'เรนจากไป', location: 'camp', async play(g, ctx) {
      await ctx.scene('กระดาษใต้ก้อนหิน', [tell('ที่นอนของเรนว่าง มีกระดาษแผ่นหนึ่งทับด้วยก้อนหิน'), tell('"ข้าจะไปล่าฝูงเงาให้หมด ไม่ต้องตาม ข้าไม่ใช่เด็ก"'), say('sib', 'เขากลับมาได้ใช่ไหม'), tell('หลายวันต่อมามีคนเห็นควันไฟบาง ๆ บนสันเขาทุกคืน ไกลออกไปทีละนิด')]);
      leave(g, ctx.S, 'lost', RN); ctx.toast('เรนออกล่าคนเดียว และจะไม่กลับมาร่วมทางอีก · คลาสที่ทีมเปิดไว้แล้วยังใช้ได้'); ctx.log?.('เรนออกไปล่าฝูงเงาคนเดียว'); return 'done' } }
  };
  /* ---------- BERG: −7 travellers as bait · −9 traps on the highway · −10 the deep wood (not dead by points: only his part 5 can kill him) ---------- */
  const BG = 'berg', GT = 'เหยื่อข้างกองไฟ';
  async function bergStay(g, ctx, forced) {
    await ctx.scene(GT, forced ? [tell('กับดักงับลงพร้อมกันตามที่คุณสั่ง คนเดินทางสองคนอยู่ตรงกลางพอดี'), say(BG, 'ได้ผล … เจ้าเห็นแล้วว่าได้ผล')] : [say(BG, 'อืม'), tell('เขาเก็บกับดักขึ้นบ่า และไม่ได้บอกว่าคืนพรุ่งนี้จะวางไว้ที่ไหน')]);
    B().put(BG, -8); rec(g, BG).uses = 0; ctx.toast('เบิร์กยังอยู่ในทีม · ▼ ความสัมพันธ์ −8 · ท่าเหยื่อล่อแรงเต็มที่ แต่เขาอาจไม่ทำตามคำสั่งอื่น'); return 'done';
  }
  async function bergPart(g, ctx) {
    await ctx.scene(GT, [tell('เบิร์กเก็บกับดักทีละอัน เช็ดเลือดออกจากอันสุดท้ายนานกว่าอันอื่น'), say(BG, 'คู่ล่าข้าคงไม่ล่าด้วยวิธีนี้ … ข้าลืมไปแล้วว่าเขาล่ายังไง')]);
    let v = null; while (!v) v = await ctx.choose(GT, 'เบิร์กวางกับดักทั้งหมดไว้หน้าคุณ แล้วมองไปทางถนนกลับบ้าน', [
      { label: 'กลับไปหาเรนเถอะ เบิร์ก', value: 'go', desc: 'เขาจะออกจากทีมไปด้วยดี และไม่กลับมาร่วมทางอีก' }, { label: 'อยู่ต่อ ข้ายังต้องใช้กับดักของเจ้า', value: 'stay', desc: 'เขาจะอยู่ แต่ความสัมพันธ์จะเป็น −8 และซ่อมด้วยการคุยหรือของขวัญไม่ได้แล้ว' }], { who: BG, must: true });
    if (v === 'stay') return bergStay(g, ctx, false);
    await ctx.scene(GT, [tell('เขาปลดเขาสัตว์จากเอว มันเก่าจนขอบเรียบไปหมด'), say(BG, 'ข้ากับคู่ล่าเป่าเรียกกัน เป่าแล้วข้าจะมา … ครั้งเดียว มันร้าวแล้ว'), tell('เขาเดินไปตามถนนใหญ่ ไม่ได้ตัดเข้าป่าเหมือนทุกครั้ง')]);
    leave(g, ctx.S, 'left', BG); B().put(BG, 0); ctx.goods('huntHorn', 1); ctx.toast('เบิร์กออกจากทีมไปด้วยดี · ได้เขาสัตว์เป่าเรียก เป่าในศึกเพื่อเรียกเขามาช่วย 3 รอบ ได้ครั้งเดียว'); ctx.log?.('เบิร์กออกจากทีมไปด้วยดี ทิ้งเขาสัตว์เป่าเรียกไว้ให้'); return 'done';
  }
  const BERG = {
    break: { id: 'bergBreak', quest: GT, goal: GT, location: 'camp', async play(g, ctx) {
      const b = rec(g, BG); if (b.made) return bergPart(g, ctx);
      await ctx.scene(GT, [tell('เบิร์กก่อกองไฟกองที่สองไว้ห่างจากค่าย แล้วชวนคนเดินทางสองคนไปนอนตรงนั้น บอกว่าอุ่นกว่า'), say('sib', 'ใจดีจัง … แต่ทำไมเขาไม่บอกว่ารอบกองไฟมีกับดัก'), tell('เสียงหอนดังขึ้นจากป่าลึก เบิร์กไม่ได้ลุก เขากำลังรออยู่')]);
      for (;;) {
        const r = await ctx.battle('wolf', .5, { n: 3, obj: '', scene: 'bergBait', practice: true }), last = ctx.last?.() || {};
        if (r === 'win') {
          if ((last.dark || []).includes(BG)) return bergStay(g, ctx, true);
          if (last.wonBy === 'open') {
            await ctx.scene(GT, [tell('คนเดินทางสองคนนั่งห่มผ้าผืนเดียวกันข้างเบิร์ก พวกเขายังคิดว่าเบิร์กเป็นคนมาช่วย'), say(BG, 'บอกเขาไหม'), say('hero', 'เจ้าบอกเอง'), tell('เบิร์กเงียบไปนาน แล้วเขาก็บอก ทั้งหมด หญิงเก็บสมุนไพรลุกไปนั่งอีกฝั่งของกองไฟ คนขายเกลือยังนั่งอยู่ที่เดิม'), say(BG, 'ข้าลืมไปแล้วว่าการล่าต้องพาทุกคนกลับบ้านด้วย')]);
            b.made = 1; b.uses = 0; B().put(BG, -3); ctx.toast('ปรับความเข้าใจกับเบิร์กแล้ว · ความสัมพันธ์กลับมาที่ −3'); return 'done';
          }
          await ctx.scene(GT, [tell('ฝูงมาถึงกองไฟก่อน คนเดินทางหนีรอดไปได้ แต่คนหนึ่งเดินไม่ถนัดอีกแล้ว กับดักงับขาเขา ไม่ใช่หมาป่า')]); return bergPart(g, ctx);
        }
        await ctx.scene(GT, [tell('เบิร์กดึงคุณกลับมาหลังแนวกับดัก ฝูงถอยไปแค่ชายไม้ คนเดินทางยังหลับอยู่')]);
        let v = null; while (!v) v = await ctx.choose(GT, 'กองไฟกองที่สองยังสว่างอยู่ คนสองคนยังนอนอยู่ข้างมัน', [{ label: 'เข้าไปปลุกพวกเขาอีกครั้ง', value: 'again', desc: 'ลองใหม่ได้ ไม่เสียอะไร' }], { who: 'sib', must: true });
      } } },
    shut: { id: 'bergRoad', quest: 'กับดักบนถนนหลวง', goal: 'เบิร์กวางกับดักบนถนนหลวง', location: 'camp', async play(g, ctx) {
      const b = rec(g, BG); b.shut = 1; b.shutDay = +g.day || 0;
      await ctx.scene('กับดักบนถนนหลวง', [tell('เช้านี้มีเกวียนจอดขวางถนนหน้าธอร์นวอตช์ คนขับนั่งกุมเท้าอยู่ข้างทาง กับดักที่ข้างล้อมีชื่อสลักอยู่สองชื่อ'), say(BG, 'หมาป่าใช้ถนนนี้ตอนกลางคืน'), say('sib', 'คนก็ใช้ตอนกลางวันนะลุง!'), say(BG, 'คราวหน้าเขาจะมองพื้น'), tell('เขาไม่ได้เก็บกับดักคืน ถ้าคุณสั่งให้เขาล่อเหยื่ออีกสามศึก เขาจะไม่อยู่กับทีมแล้ว')]);
      ctx.toast('คนธอร์นวอตช์จะไม่คุยเรื่องงานกับเรา 3 วัน'); return 'done' } },
    lost: { id: 'bergLost', quest: 'เบิร์กจากไป', goal: 'เบิร์กจากไป', location: 'camp', async play(g, ctx) {
      await ctx.scene('หินก้อนที่สาม', [tell('รอยเท้าของเบิร์กเดินผ่านหินก้อนที่สามเข้าไปในป่าลึก ก้าวยาวเท่ากันทุกก้าว ไม่มีรอยหยุด'), tell('ไม่มีรอยเดินกลับ บนหินมีธนูของเขาวางไว้ เช็ดสะอาดแล้ว'), say('sib', 'เขากลัวป่านี้มากไม่ใช่หรือ'), tell('บางคืนมีคนได้ยินเสียงเขาสัตว์เป่ามาจากข้างใน ไม่มีใครเป่าตอบ')]);
      leave(g, ctx.S, 'lost', BG); ctx.toast('เบิร์กเดินเข้าป่าลึก และจะไม่กลับมาร่วมทางอีก · คลาสที่ทีมเปิดไว้แล้วยังใช้ได้'); ctx.log?.('เบิร์กเดินเข้าป่าลึกและไม่กลับออกมา'); return 'done' } }
  };
  /* ---------- v98.1802 · LUNA (approved table 31 Dec 2026): −7 the page nobody should read · −9 a page is sold · −10 she works for Corvin in the mine ---------- */
  const LN = 'luna', LT = 'หน้าที่เปิดเอง';
  async function lunaStay(g, ctx, forced) {
    await ctx.scene(LT, forced ? [tell('เงาหายไปหมดแล้ว แต่สมุดยังเปิดอยู่ที่หน้าเดิม คุณเป็นคนบอกให้เธออ่าน และเธอก็อ่าน'), say(LN, 'เห็นไหม … มันช่วยเรา มันแค่ขอนิดเดียวเอง')] : [say(LN, 'ข้าอยู่ก็ได้ แต่อย่าขอให้ข้าปิดหน้านั้นอีกนะ')]);
    B().put(LN, -8); rec(g, LN).uses = 0; ctx.toast('ลูน่ายังอยู่ในทีม · ▼ ความสัมพันธ์ −8 · ท่าหน้าต้องห้ามแรงเต็มที่ แต่เธออาจไม่ทำตามคำสั่งอื่น'); return 'done';
  }
  async function lunaPart(g, ctx) {
    await ctx.scene(LT, [tell('ลูน่าเอาเชือกมัดสมุดไว้สามรอบ แล้วมัดอีกรอบ มือเธอยังแก้เชือกอยู่โดยที่เธอไม่รู้ตัว'), say(LN, 'ข้ายังได้ยินมันพลิกหน้าอยู่เลย … ที่หอสมุดมีตู้เหล็ก มีคนที่รู้วิธีปิดมัน')]);
    let v = null; while (!v) v = await ctx.choose(LT, 'ลูน่ากอดสมุดที่มัดไว้แน่น เธอมองถนนไปเมืองหลวง แล้วหันมามองคุณ', [
      { label: 'กลับไปที่หอสมุดเถอะ ลูน่า', value: 'go', desc: 'เธอจะออกจากทีมไปด้วยดี และไม่กลับมาร่วมทางอีก' }, { label: 'อยู่ต่อก่อน ข้ายังต้องใช้หน้านั้น', value: 'stay', desc: 'เธอจะอยู่ แต่ความสัมพันธ์จะเป็น −8 และซ่อมด้วยการคุยหรือของขวัญไม่ได้แล้ว' }], { who: LN, must: true });
    if (v === 'stay') return lunaStay(g, ctx, false);
    await ctx.scene(LT, [tell('เธอดึงกระดาษแผ่นหนึ่งออกมาให้คุณ ขอบเหลืองและมีรอยถ้วยชา'), say(LN, 'แผ่นแรกที่ข้าเคยคัด ผิดตั้งสองเส้น … ลากนิ้วตามแล้วข้าจะรู้ว่าเจ้าเรียก ได้ครั้งเดียวนะ หมึกมันเก่า'), tell('เธอเดินไปตามถนนใหญ่โดยไม่ได้อ่านอะไรระหว่างเดินเลย เป็นครั้งแรก')]);
    leave(g, ctx.S, 'left', LN); B().put(LN, 0); ctx.goods('tracedSheet', 1); ctx.toast('ลูน่าออกจากทีมไปด้วยดี · ได้กระดาษคัดลายแผ่นแรก ใช้ในศึกเพื่อเรียกเธอมาช่วย 3 รอบ ได้ครั้งเดียว'); ctx.log?.('ลูน่าออกจากทีมไปด้วยดี ทิ้งกระดาษคัดลายแผ่นแรกไว้ให้'); return 'done';
  }
  const LUNA = {
    break: { id: 'lunaBreak', quest: LT, goal: LT, location: 'camp', async play(g, ctx) {
      const b = rec(g, LN); if (b.made) return lunaPart(g, ctx);
      await ctx.scene(LT, [tell('กลางดึกมีแสงสีม่วงลอดออกมาจากหลังพุ่มไม้ ห่างจากค่ายไม่ถึงร้อยก้าว ที่นอนของลูน่าว่าง'), say('sib', 'เธอบอกว่าจะไปอ่านแค่หน้าเดียว … ตั้งแต่หัวค่ำแล้วนะ'), tell('ลูน่าคุกเข่าอยู่กลางวงแสง เส้นหมึกกำลังไหลออกจากสมุดไปทางค่าย')]);
      for (;;) {
        const r = await ctx.battle('murk', .5, { n: 3, obj: '', scene: 'lunaPage', practice: true }), last = ctx.last?.() || {};
        if (r === 'win') {
          if ((last.dark || []).includes(LN)) return lunaStay(g, ctx, true);
          if (last.wonBy === 'open') {
            await ctx.scene(LT, [tell('จุดสุดท้ายดับลงใต้เท้าของทุกคน สมุดปิดเองดังปั้ง ลูน่ากะพริบตาเหมือนเพิ่งตื่น'), say(LN, 'ข้าอ่านไปกี่หน้า'), say('hero', 'หน้าเดียว ทั้งคืน'), say(LN, '… ข้านึกว่าข้าอ่านมัน'), tell('เธอยื่นสมุดให้คุณถือ แล้วนอนหลับไปข้างกองไฟทั้งที่รองเท้ายังไม่ได้ถอด')]);
            b.made = 1; b.uses = 0; B().put(LN, -3); ctx.toast('ปรับความเข้าใจกับลูน่าแล้ว · ความสัมพันธ์กลับมาที่ −3'); return 'done';
          }
          await ctx.scene(LT, [tell('แสงลามถึงค่ายแล้วก็ดับไปเอง ผ้าใบขาดเป็นลายเดียวกับในสมุด ไม่มีใครเจ็บหนัก แต่ไม่มีใครกล้ากลับเข้าไปนอนข้างใน')]); return lunaPart(g, ctx);
        }
        await ctx.scene(LT, [tell('เงาผลักทุกคนถอยออกมาจากวงแสง ลูน่ายังคุกเข่าอยู่ที่เดิม ปากยังขยับไม่หยุด')]);
        let v = null; while (!v) v = await ctx.choose(LT, 'แสงสีม่วงยังไหลเข้าหาค่ายช้า ๆ ลูน่ายังไม่ได้ยินใคร', [{ label: 'กลับเข้าไปในวงแสง', value: 'again', desc: 'ลองใหม่ได้ ไม่เสียอะไร' }], { who: 'sib', must: true });
      } } },
    shut: { id: 'lunaSold', quest: 'หน้าที่หายไปหนึ่งหน้า', goal: 'ลูน่าขายสำเนาไปหนึ่งหน้า', location: 'camp', async play(g, ctx) {
      const b = rec(g, LN); b.shut = 1; b.shutDay = +g.day || 0;
      await ctx.scene('หน้าที่หายไปหนึ่งหน้า', [tell('ลูน่ากลับมาจากชอราซาพร้อมหมึกขวดใหม่สิบขวด หมึกแบบที่เธอไม่เคยซื้อไหว'), say('sib', 'เจ้าเอาเงินมาจากไหน'), say(LN, 'ข้าขายสำเนาไปหนึ่งหน้า คนของนายพลคอร์วินจ่ายไม่ต่อเลยสักคำ แค่หน้าเดียวเอง'), tell('คืนนั้นหินรูปสลักหน้าตลาดชอราซาเดินได้เอง มันพังแผงไปสามแผง ถ้าคุณสั่งให้เธอเปิดหน้าต้องห้ามอีกสามศึก เธอจะไม่อยู่กับทีมแล้ว')]);
      ctx.toast('คนชอราซาจะไม่คุยเรื่องงานกับเรา 3 วัน'); return 'done' } },
    lost: { id: 'lunaLost', quest: 'ลูน่าจากไป', goal: 'ลูน่าจากไป', location: 'camp', async play(g, ctx) {
      await ctx.scene('โต๊ะที่มีตะเกียงดี', [tell('ที่นอนของลูน่าว่าง หมึกทุกขวดหายไป เหลือกระดาษแผ่นหนึ่งที่เขียนเร็วจนอ่านแทบไม่ออก'), tell('"เขามีหน้าที่เหลือทั้งหมดอยู่ใต้เหมือง มีโต๊ะ มีตะเกียงดี ๆ ด้วย ข้าต้องรู้ว่ามันจบยังไง"'), say('sib', 'เธอไม่ได้ถูกจับไปใช่ไหม'), tell('รอยเท้าบนถนนไปดีปแคร์นมีคู่เดียว ก้าวยาวและสม่ำเสมอ เหมือนคนที่รีบไปอ่านหนังสือต่อ')]);
      leave(g, ctx.S, 'lost', LN); ctx.toast('ลูน่าไปทำงานให้คอร์วินใต้เหมือง และจะไม่กลับมาอีก · คลาสที่ทีมเปิดไว้แล้วยังใช้ได้'); ctx.log?.('ลูน่าไปทำงานให้คอร์วินใต้เหมือง'); return 'done' } }
  };
  /* ---------- v98.1803 · NADIA (approved table 31 Dec 2026): −7 she is gone with the camp's things; follow her unseen, then give the knife back · −9 our road is sold to Graven · −10 gone with half the gold. Hers is a walk, not a fight ----------
     PIER: she goes a cell a step and stops on every fourth to look back. Seen three times, or left more than six cells behind = she is gone. */
  const ND = 'nadia', NT = 'รอยเท้าที่ท่าเรือ';
  const PIER = ['#############', '#...........#', '#..#.....#..#', '#...........#', '.............', '#...........#', '#..#.....#..#', '#...........#', '#############'];
  const TRAIL = [[3, 4], [4, 4], [5, 4], [5, 5], [5, 6], [6, 6], [7, 6], [8, 6], [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [9, 1], [10, 1], [11, 2], [11, 3]], HIDES = [[1, 4], [2, 3], [2, 5], [4, 3], [4, 5], [5, 7], [6, 5], [7, 7], [7, 5], [7, 3], [7, 1], [9, 3], [9, 5], [10, 2]], TURN = 4;
  const ndLooks = n => n % TURN === 0, ndAt = n => TRAIL[Math.min(TRAIL.length - 1, n - Math.floor(n / TURN))], ndHid = p => HIDES.some(s => s[0] === p.c && s[1] === p.r);
  const ndFar = (a, b) => { const q = p => ({ x: p.c - (p.r - (p.r & 1)) / 2, z: p.r }), A = q(a), C = q(b); return Math.max(Math.abs(A.x - C.x), Math.abs(A.z - C.z), Math.abs(A.x + A.z - C.x - C.z)) };
  function pier(ctx) {
    let n = 0, seen = 0, met = false;
    return ctx.area({ title: 'ท่าเรือที่ยังมืด', sub: 'ตามรอยนาเดียไปโดยไม่ให้เธอเห็น ห่างไม่เกิน 6 ช่อง · ทุกก้าวที่สี่เธอหันมามอง ตอนนั้นต้องยืนหลังถัง 🛢️', biome: 'mine', seed: 7846, dang: 0, foes: [], map: PIER, lit: true, pace: .01, start: { c: 0, r: 4 }, status: () => met ? ' · เธอหยุดแล้ว' : ` · อีก ${TURN - n % TURN} ก้าวเธอจะหัน · ถูกเห็น ${seen}/3`, spots: [],
      onStep(pos, live) {
        if (met) return null; n++; const q = ndAt(n), she = { c: q[0], r: q[1] };
        live.drop('she'); HIDES.forEach((s, i) => { if (s[0] !== she.c || s[1] !== she.r) live.put('h' + i, s[0], s[1], { icon: '🛢️', name: '' }) });
        if (ndFar(she, pos) > 6) return 'finish:lost';
        if (ndLooks(n) && !ndHid(pos)) { seen++; if (seen >= 3) return 'finish:lost'; ctx.say(seen === 1 ? 'เธอหยุด เอียงหัว แล้วเดินต่อ <b>ช้าลงนิดหนึ่ง</b>' : 'เธอหันมาตรง ๆ แล้วเงาของเธอก็หายไปครู่หนึ่ง <b>อย่าให้เห็นอีก</b>', 4500) }
        if (q === TRAIL[TRAIL.length - 1]) { met = true; ctx.say('เธอนั่งลงที่ปลายท่า หันหลังให้คุณ มีดของเธอปักอยู่บนเสาข้างทาง <b>เธอลืมมันไว้ หรือตั้งใจ</b>', 6500);
          live.add({ id: 'knife', c: 10, r: 4, icon: '🗡️', name: 'หยิบมีดไปคืนเธอ', run: async () => 'finish:back' }); live.add({ id: 'grab', c: 11, r: 2, icon: '✋', name: 'เข้าไปคว้าแขนเธอไว้', run: async () => 'finish:grab' }); return null }
        live.put('she', she.c, she.r, ndLooks(n) ? { icon: '👁️', name: 'เธอหันมามอง' } : { icon: '👣', name: (n + 1) % TURN === 0 ? 'ฝีเท้าช้าลง' : 'นาเดีย' }); return null } });
  }
  async function nadiaPart(g, ctx) {
    await ctx.scene(NT, [say(ND, 'ข้าไปได้ทุกที่ เจ้ารู้ใช่ไหม ไม่มีประตูไหนกั้นข้าอยู่หรอก'), tell('ถุงของค่ายวางอยู่ข้างเธอครบทุกใบ เธอไม่ได้เปิดสักใบ')]);
    let v = null; while (!v) v = await ctx.choose('รอยเท้าที่ท่าเรือ', 'เรือลำแรกจะออกตอนฟ้าสาง นาเดียมองเรือ แล้วมองคุณ', [{ label: 'ไปเถอะ นาเดีย', value: 'go', desc: 'เธอจะออกจากทีมไปด้วยดี และไม่กลับมาร่วมทางอีก' }, { label: 'กลับไปกับข้า ข้ายังต้องการเจ้า', value: 'stay', desc: 'เธอจะอยู่ แต่ความสัมพันธ์จะเป็น −8 และซ่อมด้วยการคุยหรือของขวัญไม่ได้แล้ว' }], { who: ND, must: true });
    if (v === 'stay') { await ctx.scene(NT, [say(ND, 'ต้องการข้า … หรือต้องการมีดข้า'), tell('เธอลุกขึ้นก่อนที่คุณจะตอบ แล้วเดินนำกลับค่ายโดยไม่หันมามองเลย ทั้งที่เธอหันมามองเสมอ')]); B().put(ND, -8); rec(g, ND).uses = 0; ctx.toast('นาเดียยังอยู่ในทีม · ▼ ความสัมพันธ์ −8 · ท่าฝั่งมืดแรงเต็มที่ แต่เธออาจไม่ทำตามคำสั่งอื่น'); return 'done' }
    await ctx.scene(NT, [tell('เธอหยิบกล่องไม้ใบเล็กออกมาจากใต้เสื้อคลุม แล้ววางบนมือคุณ'), say(ND, 'อย่าเปิดนะ ถ้าวันไหนแย่จริง ๆ ค่อยเปิด แล้วข้าจะรู้ … ได้ครั้งเดียว'), tell('เรือออกจากท่าโดยไม่มีใครเห็นเธอขึ้นไป บนดาดฟ้ามีผู้โดยสารเกินมาหนึ่งคน')]);
    leave(g, ctx.S, 'left', ND); B().put(ND, 0); ctx.goods('unopenedBox', 1); ctx.toast('นาเดียออกจากทีมไปด้วยดี · ได้กล่องที่ไม่เคยเปิด ใช้ในศึกเพื่อเรียกเธอมาช่วย 3 รอบ ได้ครั้งเดียว'); ctx.log?.('นาเดียออกจากทีมไปด้วยดี ทิ้งกล่องที่ไม่เคยเปิดไว้ให้'); return 'done';
  }
  const NADIA = {
    break: { id: 'nadiaBreak', quest: NT, goal: NT, location: 'camp', async play(g, ctx) {
      const b = rec(g, ND); if (b.made) return nadiaPart(g, ctx);
      await ctx.scene(NT, [tell('ตื่นมากลางดึก กองไฟยังอุ่น แต่ถุงเสบียง ถุงเงิน และที่นอนของนาเดียว่างเปล่า'), say('sib', 'เธอเอาไปหมดเลย … ไม่ใช่สิ เธอไม่เคยทิ้งรอยเท้า แล้วนี่รอยอะไร'), tell('รอยเท้าเล็ก ๆ คู่เดียวทอดไปทางท่าเรือ ชัดเหมือนมีคนอยากให้ตาม')]);
      for (;;) {
        const v = await pier(ctx);
        if (v === 'back') {
          await ctx.scene(NT, [tell('คุณวางมีดลงข้างตัวเธอ ด้ามหันไปทางเธอ แล้วนั่งลงห่างออกมาหนึ่งช่วงแขน'), say(ND, 'เจ้าไม่จับข้าหรือ'), say('hero', 'เจ้าลืมของ'), tell('เธอมองมีดอยู่นาน น้ำขึ้นมาถึงเสาต้นที่สอง'), say(ND, 'ข้าไม่เคยลืมของ … ข้าแค่อยากรู้ว่าถ้ามีคนตามมา เขาจะตามมาทำไม'), tell('ทั้งสองคนแบกถุงกลับค่ายก่อนฟ้าสาง ไม่มีของหายไปสักชิ้น')]);
          b.made = 1; b.uses = 0; B().put(ND, -3); ctx.toast('ปรับความเข้าใจกับนาเดียแล้ว · ความสัมพันธ์กลับมาที่ −3'); return 'done';
        }
        if (v === 'grab') { await ctx.scene(NT, [tell('มือคุณคว้าได้แต่ชายเสื้อคลุม เธอยืนอยู่ข้างหลังคุณแล้ว'), say(ND, 'ก็นั่นไง … ตามมาจับ')]); return nadiaPart(g, ctx) }
        if (v === 'lost') { await ctx.scene(NT, [tell('รอยเท้าขาดไปดื้อ ๆ กลางลานหิน คุณยืนฟังเสียงน้ำอยู่คนเดียวจนเกือบฟ้าสาง'), say(ND, 'เสียงดังขนาดนั้น คนตายยังตื่น'), tell('เธอนั่งอยู่บนกองเชือกข้างหลังคุณ ไม่รู้ว่านานเท่าไรแล้ว')]); return nadiaPart(g, ctx) }
        let w = null; while (!w) w = await ctx.choose('รอยเท้าที่ท่าเรือ', 'รอยเท้ายังใหม่อยู่ ถ้ารอถึงเช้าน้ำจะลบมันหมด', [{ label: 'ตามรอยเท้าไปอีกครั้ง', value: 'again', desc: 'ลองใหม่ได้ ไม่เสียอะไร' }], { who: 'sib', must: true });
      } } },
    shut: { id: 'nadiaSold', quest: 'ข่าวที่มีคนซื้อ', goal: 'นาเดียขายข่าวของเรา', location: 'camp', async play(g, ctx) {
      const b = rec(g, ND); b.shut = 1; b.shutDay = +g.day || 0;
      await ctx.scene('ข่าวที่มีคนซื้อ', [tell('คนของเกรเวนรออยู่ที่ทางแยกก่อนเรา พวกเขารู้แม้แต่ว่าใครนอนหลับยาก'), say('sib', 'มีแค่คนในค่ายที่รู้เรื่องนั้น'), say(ND, 'ข้าขายไปสามข่าว ข่าวที่สี่ข้าเก็บไว้ อยากรู้ไหมว่าเรื่องอะไร'), tell('ตอนถามเธอไม่ได้ยิ้ม ถ้าคุณสั่งให้เธอทำตามวิธีของเธออีกสามศึก เธอจะไม่อยู่กับทีมแล้ว')]);
      ctx.toast('คนชอราซาจะไม่คุยเรื่องงานกับเรา 3 วัน'); return 'done' } },
    lost: { id: 'nadiaLost', quest: 'นาเดียจากไป', goal: 'นาเดียจากไป', location: 'camp', async play(g, ctx) {
      const have = Math.max(0, Math.round(+ctx.S?.gold || 0)), took = Math.floor(have / 2);
      await ctx.scene('ที่นอนที่ไม่มีรอยยับ', [tell('ที่นอนของนาเดียเรียบเหมือนไม่เคยมีใครนอน ไม่มีรอยเท้า ไม่มีเสียงหมาเห่า'), tell(took ? 'ถุงเงินยังวางอยู่ที่เดิม แต่เบาลงครึ่งหนึ่งพอดี เธอนับแบ่งให้เท่ากันทุกเหรียญ' : 'ถุงเงินที่ว่างอยู่แล้วถูกพับไว้เรียบร้อย'), say('sib', 'เธอแบ่งครึ่ง … คนขโมยเขาไม่แบ่งกันหรอกนะ'), tell('ไม่มีใครในหุบเคยเห็นเธออีก หรือถ้าเห็น ก็ไม่รู้ว่าเห็น')]);
      if (took) ctx.S.gold = have - took;
      leave(g, ctx.S, 'lost', ND); ctx.toast(`นาเดียหายไปพร้อมเงินครึ่งหนึ่งของทีม${took ? ' (−' + took + ')' : ''} และจะไม่กลับมาอีก · คลาสที่ทีมเปิดไว้แล้วยังใช้ได้`); ctx.log?.('นาเดียหายไปพร้อมเงินครึ่งหนึ่งของทีม'); return 'done' } }
  };
  /* ---------- v98.1804 · OLWEN (approved table 31 Dec 2026): −7 a fire he cannot hold, in the middle of a village; put out four, then stand beside him · −9 the recruiter's store burns, Texia shuts its road · −10 he burns until he does not wake ---------- */
  const OL = 'olwen', OT = 'ไฟที่ใหญ่เกินตัว';
  async function olwenStay(g, ctx, forced) {
    await ctx.scene(OT, forced ? [tell('ไฟดับหมดแล้ว แต่ไม่ใช่เพราะใครดับมัน คุณบอกให้เขาปล่อยไฟออกมาอีก แล้วเขาก็ปล่อย'), say(OL, 'เห็นไหม … ข้ายังมีประโยชน์อยู่ ฮึก')] : [say(OL, 'ข้าอยู่ก็ได้ … แต่อย่าขอให้ข้าทำไฟเล็ก ๆ อีกนะ ข้าจำไม่ได้แล้วว่ามันทำยังไง')]);
    B().put(OL, -8); rec(g, OL).uses = 0; ctx.toast('โอลเวนยังอยู่ในทีม · ▼ ความสัมพันธ์ −8 · ท่าไฟเกินกำลังแรงเต็มที่ แต่เขาอาจไม่ทำตามคำสั่งอื่น'); return 'done';
  }
  async function olwenPart(g, ctx) {
    await ctx.scene(OT, [tell('โอลเวนนั่งอยู่ข้างบ่อน้ำ แช่มือสองข้างลงในถัง ไอน้ำลอยขึ้นมาไม่หยุด'), say(OL, 'มีวิหารอยู่ทางใต้ เขารับคนแก่ที่มือร้อน ข้าเคยหัวเราะเยาะที่นั่น')]);
    let v = null; while (!v) v = await ctx.choose(OT, 'เขาไม่ได้มองคุณ เขามองรอยไหม้บนกำแพงบ้านหลังที่ใกล้ที่สุด', [
      { label: 'ไปเถอะ พักเสียที', value: 'go', desc: 'เขาจะออกจากทีมไปด้วยดี และไม่กลับมาร่วมทางอีก' }, { label: 'อยู่ต่อก่อน ข้ายังต้องใช้ไฟนั้น', value: 'stay', desc: 'เขาจะอยู่ แต่ความสัมพันธ์จะเป็น −8 และซ่อมด้วยการคุยหรือของขวัญไม่ได้แล้ว' }], { who: OL, must: true });
    if (v === 'stay') return olwenStay(g, ctx, false);
    await ctx.scene(OT, [tell('เขาแขวนตะเกียงดวงเล็กไว้กับเป้ของคุณ ไม่มีน้ำมัน ไม่มีไส้ แต่มันติดอยู่'), say(OL, 'ดวงนี้ข้าทำตอนอายุยี่สิบ มันไม่เคยไหม้อะไรเลยสักอย่าง … เปิดฝาแล้วข้าจะมา ได้ครั้งเดียวนะ'), tell('เขาเดินลงใต้ไปโดยทิ้งขวดไว้บนขอบบ่อ ยังเหลืออยู่เกินครึ่ง')]);
    leave(g, ctx.S, 'left', OL); B().put(OL, 0); ctx.goods('everLamp', 1); ctx.toast('โอลเวนออกจากทีมไปด้วยดี · ได้ตะเกียงที่ไม่ดับ ใช้ในศึกเพื่อเรียกเขามาช่วย 3 รอบ ได้ครั้งเดียว'); ctx.log?.('โอลเวนออกจากทีมไปด้วยดี ทิ้งตะเกียงที่ไม่ดับไว้ให้'); return 'done';
  }
  const OLWEN = {
    break: { id: 'olwenBreak', quest: OT, goal: OT, location: 'camp', async play(g, ctx) {
      const b = rec(g, OL); if (b.made) return olwenPart(g, ctx);
      await ctx.scene(OT, [tell('คืนนี้ชาวบ้านเชิงเขาให้พวกคุณนอนในยุ้ง ลมหนาวลอดเข้ามาทุกร่อง มีเด็กสามคนนอนสั่นอยู่มุมหนึ่ง'), say(OL, 'เดี๋ยวข้าจุดไฟให้ แค่กองเล็ก ๆ'), say('sib', 'เขาดื่มมาตั้งแต่บ่าย … ตามไปดูกันเถอะ'), tell('ตอนที่คุณออกไปถึงลาน มันไม่ใช่กองเล็ก และไม่ได้มีกองเดียว')]);
      for (;;) {
        const r = await ctx.battle('wisp', .5, { n: 3, obj: '', scene: 'olwenWild', night: 1, practice: true }), last = ctx.last?.() || {};
        if (r === 'win') {
          if ((last.dark || []).includes(OL)) return olwenStay(g, ctx, true);
          if (last.wonBy === 'open') {
            await ctx.scene(OT, [tell('ไฟกองสุดท้ายดับแล้ว แต่แขนของเขายังยกค้าง คุณยืนอยู่ข้าง ๆ จนมันค่อย ๆ ลดลงมาเอง'), say(OL, 'ข้าได้ยินคนวิ่งหนี … เหมือนคืนนั้นเลย'), say('hero', 'ไม่มีใครวิ่งหนี พวกเขาวิ่งไปตักน้ำ'), tell('เด็กคนหนึ่งเดินมาหยุดหน้าเขา ยื่นมือออกไปอังที่ฝ่ามือเขา แล้วบอกว่าอุ่นดี'), say(OL, '… ฮึก')]);
            b.made = 1; b.uses = 0; B().put(OL, -3); ctx.toast('ปรับความเข้าใจกับโอลเวนแล้ว · ความสัมพันธ์กลับมาที่ −3'); return 'done';
          }
          await ctx.scene(OT, [tell('ไฟไหม้ชายคาบ้านไปหนึ่งหลังก่อนที่น้ำถังสุดท้ายจะถึง คนออกมาครบทุกคน แต่ไม่มีใครมองหน้าเขา')]); return olwenPart(g, ctx);
        }
        await ctx.scene(OT, [tell('ความร้อนผลักทุกคนถอยออกมานอกลาน โอลเวนยังยืนอยู่กลางวงไฟ แขนสองข้างยกค้าง')]);
        let v = null; while (!v) v = await ctx.choose(OT, 'ไฟยังไม่ถึงบ้านหลังแรก ชาวบ้านส่งถังน้ำต่อกันมาเป็นแถว', [{ label: 'กลับเข้าไปในลาน', value: 'again', desc: 'ลองใหม่ได้ ไม่เสียอะไร' }], { who: 'sib', must: true });
      } } },
    shut: { id: 'olwenStore', quest: 'คลังที่ไหม้ก่อนเช้า', goal: 'โอลเวนเผาคลังของผู้เกณฑ์', location: 'camp', async play(g, ctx) {
      const b = rec(g, OL); b.shut = 1; b.shutDay = +g.day || 0;
      await ctx.scene('คลังที่ไหม้ก่อนเช้า', [tell('โอลเวนกลับมาถึงค่ายก่อนฟ้าสาง เสื้อเป็นรูไหม้สิบกว่ารู ข้างหลังเขามีควันขึ้นจากทางธอร์นวอตช์'), say(OL, 'คลังของผู้เกณฑ์ … เขาจะขึ้นเขาไม่ได้ถ้าไม่มีเสบียง ข้าคิดดีแล้ว'), say('sib', 'มีคนอยู่ในนั้นหรือเปล่า'), say(OL, '… ข้าไม่ได้ถาม'), tell('คนเฝ้าคลังหนีออกมาทัน แต่เท็กเซียปิดทางเขาตั้งแต่เช้านั้น พวกเขาไม่อยากได้ความช่วยเหลือแบบนี้ ถ้าคุณสั่งให้เขาใช้ไฟเกินกำลังอีกสามศึก เขาจะไม่ตื่นอีก')]);
      ctx.toast('เท็กเซียปิดทางเขา · คนธอร์นวอตช์จะไม่คุยเรื่องงานกับเรา 3 วัน'); return 'done' } },
    lost: { id: 'olwenLost', quest: 'โอลเวนไม่ตื่น', goal: 'โอลเวนไม่ตื่น', location: 'camp', async play(g, ctx) {
      await ctx.scene('มือที่ยังอุ่น', [tell('เช้านี้โอลเวนไม่ลุกขึ้นมาบ่นเรื่องกาแฟ เขาหายใจช้ามาก หน้าผากเย็น แต่ฝ่ามือสองข้างยังอุ่นอยู่'), say('sib', 'โอลเวน … โอลเวน เช้าแล้วนะ'), tell('นักบวชที่วิหารบอกว่าเคยเห็นแบบนี้สองครั้ง คนที่ให้ไฟไปหมดแล้วไม่เหลือไว้ตื่น เขาอาจหลับไปอีกหลายปี'), tell('คุณวางค้อนเล็กของพ่อไว้ในมือเขา นิ้วของเขางอเข้าหามันเอง')]);
      leave(g, ctx.S, 'lost', OL); ctx.toast('โอลเวนหลับอยู่ที่วิหาร และจะไม่กลับมาร่วมทางอีก · คลาสที่ทีมเปิดไว้แล้วยังใช้ได้'); ctx.log?.('โอลเวนหลับลึกอยู่ที่วิหาร'); return 'done' } }
  };
  /* ---------- v98.1805 · ORLA (approved table 31 Dec 2026): −7 she falls at night among her sick and will not stop; nurse three of them for her, then stand beside her · −9 gone every night, begins each fight with half her HP (js/bond.js param) · −10 she lies in the temple for good ---------- */
  const ORK = 'orla', ORT = 'ยังไม่เสร็จเลย';
  async function orlaStay(g, ctx, forced) {
    await ctx.scene(ORT, forced ? [tell('คนไข้ทุกคนลุกขึ้นนั่งได้ก่อนฟ้าสาง ออร์ลาไม่ได้ลุก เธอรับทุกอย่างไว้เอง เพราะคุณบอกให้เธอทำ'), say(ORK, 'เห็นไหม … ข้ายังไหว')] : [say(ORK, 'ดี … เพราะข้าก็ไม่ได้คิดจะหยุดอยู่แล้ว'), tell('เธอผูกผ้าพันแผลรอบข้อมือตัวเองแน่นขึ้นอีกรอบ เพื่อไม่ให้มือสั่น')]);
    B().put(ORK, -8); rec(g, ORK).uses = 0; ctx.toast('ออร์ลายังอยู่ในทีม · ▼ ความสัมพันธ์ −8 · ท่ารับไว้เองแรงเต็มที่ แต่เธออาจไม่ทำตามคำสั่งอื่น'); return 'done';
  }
  async function orlaPart(g, ctx) {
    await ctx.scene(ORT, [tell('ออร์ลานั่งม้วนผ้าพันแผลอยู่บนขั้นบันไดกระท่อม ม้วนเสร็จแล้วคลี่ออก แล้วม้วนใหม่'), say(ORK, 'วิหารใหญ่ริมแม่น้ำเขียนมาเรียกข้ากลับ ที่นั่นมีคนผลัดเวรกัน … ข้าเคยคิดว่าคนผลัดเวรคือคนขี้เกียจ')]);
    let v = null; while (!v) v = await ctx.choose(ORT, 'เธอไม่ได้ขออนุญาต เธอแค่รอให้ใครสักคนพูดออกมา', [
      { label: 'กลับไปพักเถอะ', value: 'go', desc: 'เธอจะออกจากทีมไปด้วยดี และไม่กลับมาร่วมทางอีก' }, { label: 'อยู่ต่อก่อน พวกเรายังต้องมีเจ้า', value: 'stay', desc: 'เธอจะอยู่ แต่ความสัมพันธ์จะเป็น −8 และซ่อมด้วยการคุยหรือของขวัญไม่ได้แล้ว' }], { who: ORK, must: true });
    if (v === 'stay') return orlaStay(g, ctx, false);
    await ctx.scene(ORT, [tell('เธอวางผ้าพันแผลม้วนสุดท้ายลงบนมือคุณ แล้วพับนิ้วคุณปิดทับมันไว้'), say(ORK, 'ผืนนี้ข้าเก็บไว้ให้ตัวเอง แต่ข้าไม่เคยใช้สักที … ถ้าล้มจริง ๆ คลี่มันออก ข้าจะมา ได้ครั้งเดียวนะ'), tell('เธอเดินลงไปทางแม่น้ำโดยไม่ถือตะเกียง ฟ้าสว่างพอแล้ว')]);
    leave(g, ctx.S, 'left', ORK); B().put(ORK, 0); ctx.goods('lastWrap', 1); ctx.toast('ออร์ลาออกจากทีมไปด้วยดี · ได้ผ้าพันแผลผืนสุดท้าย ใช้ในศึกเพื่อเรียกเธอมาช่วย 3 รอบ ได้ครั้งเดียว'); ctx.log?.('ออร์ลาออกจากทีมไปด้วยดี ทิ้งผ้าพันแผลผืนสุดท้ายไว้ให้'); return 'done';
  }
  const ORLA = {
    break: { id: 'orlaBreak', quest: ORT, goal: ORT, location: 'camp', async play(g, ctx) {
      const b = rec(g, ORK); if (b.made) return orlaPart(g, ctx);
      await ctx.scene(ORT, [tell('ออร์ลาไม่ได้กลับมากินข้าวเย็น มีเด็กคนหนึ่งวิ่งมาที่ค่าย ถือตะเกียงของเธอมาด้วย'), say('sib', 'ตะเกียงนาง … ไปกันเถอะ'), tell('กระท่อมชายป่ามีคนไข้สามคนนอนอยู่กลางลาน ออร์ลาอยู่ตรงกลาง พยายามลุกเป็นครั้งที่เท่าไรก็ไม่มีใครนับ')]);
      for (;;) {
        const r = await ctx.battle('blightWolf', .5, { n: 2, obj: '', scene: 'orlaNight', night: 1, practice: true }), last = ctx.last?.() || {};
        if (r === 'win') {
          if ((last.dark || []).includes(ORK)) return orlaStay(g, ctx, true);
          if (last.wonBy === 'open') {
            await ctx.scene(ORT, [tell('ถ้วยสุดท้ายว่างแล้ว คุณนั่งลงข้างเธอ ไหล่ชนไหล่ เธอไม่ได้ขยับหนี'), say(ORK, 'ข้าโกรธเจ้า ที่เจ้าทำได้ … โดยไม่มีข้า'), say('hero', 'พวกเราสี่คน กับทั้งคืน ถึงทำได้เท่าที่เจ้าทำคนเดียว'), tell('เธอหัวเราะ แล้วไอ แล้วเป็นครั้งแรกที่เธอขอน้ำ')]);
            b.made = 1; b.uses = 0; B().put(ORK, -3); ctx.toast('ปรับความเข้าใจกับออร์ลาแล้ว · ความสัมพันธ์กลับมาที่ −3'); return 'done';
          }
          await ctx.scene(ORT, [tell('ฟ้าสางก่อนถ้วยสุดท้าย ออร์ลาคลานไปป้อนเอง แล้วล้มลงข้างเตียงนั้น คนไข้เป็นคนเอาผ้าห่มมาคลุมให้เธอ')]); return orlaPart(g, ctx);
        }
        await ctx.scene(ORT, [tell('ทุกคนถอยออกมาที่แนวรั้ว เสียงหอนยังวนอยู่รอบกระท่อม ออร์ลายังนั่งอยู่กลางลาน เธอไม่ยอมให้ใครหามออกมา')]);
        let v = null; while (!v) v = await ctx.choose(ORT, 'คนไข้ยังรออยู่ ยังพอมีเวลาก่อนฟ้าสาง', [{ label: 'กลับเข้าไปที่กระท่อม', value: 'again', desc: 'ลองใหม่ได้ ไม่เสียอะไร' }], { who: 'sib', must: true });
      } } },
    shut: { id: 'orlaGoneNights', quest: 'ที่นอนที่ว่างทุกคืน', goal: 'ออร์ลาหายไปทุกคืน', location: 'camp', async play(g, ctx) {
      const b = rec(g, ORK); b.shut = 1; b.shutDay = +g.day || 0;
      await ctx.scene('ที่นอนที่ว่างทุกคืน', [tell('ผ้าห่มของออร์ลาพับเรียบมาหลายเช้าแล้ว เธอกลับมาตอนฟ้าสาง มีรอยเลือดของคนอื่นที่แขนเสื้อ และไม่มีใครรู้ว่าเธอไปรักษาใคร'), say('sib', 'เจ้านอนบ้างหรือเปล่า'), say(ORK, 'ข้านอนตอนเดิน'), tell('เธอไม่ได้ล้อเล่น ต่อไปนี้เธอจะเข้าศึกด้วยแรงที่เหลืออยู่ครึ่งเดียว ถ้าคุณสั่งให้เธอรับไว้เองอีกสามศึก เธอจะไม่ลุกขึ้นมาอีก')]);
      ctx.toast('ออร์ลาเริ่มศึกด้วยเลือดครึ่งเดียว'); return 'done' } },
    lost: { id: 'orlaLost', quest: 'ออร์ลาไม่ลุก', goal: 'ออร์ลาไม่ลุกขึ้นมา', location: 'camp', async play(g, ctx) {
      await ctx.scene('เตียงที่ห้า', [tell('เช้านี้ผ้าห่มของออร์ลาไม่ได้พับ เธอยังอยู่ใต้มัน ตาลืม แต่ยกมือไม่ขึ้น'), say(ORK, 'ขอโทษนะ … วันนี้ข้าไม่ไหว'), tell('ไม่มีใครเคยได้ยินเธอพูดประโยคนี้มาก่อน'), say('sib', 'ไม่เป็นไร … ไม่เป็นไรเลย'), tell('พวกคุณหามเธอไปที่วิหาร นักบวชบอกว่าเธอจะไม่ตาย แต่ร่างกายของเธอให้คนอื่นไปหมดแล้ว เธอจะอยู่บนเตียงนั้น ให้คนอื่นป้อนยาให้บ้าง')]);
      leave(g, ctx.S, 'lost', ORK); ctx.toast('ออร์ลาพักอยู่ที่วิหาร และจะไม่กลับมาร่วมทางอีก · คลาสที่ทีมเปิดไว้แล้วยังใช้ได้'); ctx.log?.('ออร์ลาล้มป่วยหนัก อยู่ที่วิหารถาวร'); return 'done' } }
  };
  /* ---------- v98.1806 · MIL (approved table 31 Dec 2026): −7 bounty hunters believe what he wrote about us; walk him up to their leader without felling anyone · −9 his bad stories go round, everything costs more for three days (dear(), js/factions.js priceMult) · −10 he gives the book back with our names struck out and goes ---------- */
  const ML = 'mil', MT = 'ทุกคำที่มิลเขียน';
  async function milStay(g, ctx, forced) {
    await ctx.scene(MT, forced ? [tell('นักล่าค่าหัวหนีไปหมดแล้ว มิลยืนอยู่กลางค่าย หอบ แล้วหยิบปากกาขึ้นมา'), say(ML, 'จบสวยไหม เจ้าอยากให้มันจบแบบนี้ใช่ไหม … ข้าเขียนให้ได้หมดแหละ'), tell('เขาเขียนโดยไม่เงยหน้ามองคุณ')] : [say(ML, 'ก็ได้ แต่ต่อจากนี้ข้าจะแต่งเอาเองนะ ของจริงมันไม่สนุกแล้ว'), tell('เขาพูดยิ้ม ๆ รอยยิ้มนั้นไม่ขึ้นไปถึงตา')]);
    B().put(ML, -8); rec(g, ML).uses = 0; ctx.toast('มิลยังอยู่ในทีม · ▼ ความสัมพันธ์ −8 · ท่าแต่งให้จบสวยแรงเต็มที่ แต่เขาอาจไม่ทำตามคำสั่งอื่น'); return 'done';
  }
  async function milPart(g, ctx) {
    await ctx.scene(MT, [tell('มิลนั่งพลิกสมุดย้อนกลับไปทีละหน้า จนถึงหน้าแรก'), say(ML, 'ข้าออกมาหาคนที่ทำตำนานได้จริง แล้วพอเจอ ข้าก็เอาแต่แก้ให้มันใหญ่ขึ้น … ข้าว่าข้าควรไปหัดจดใหม่ จากเรื่องเล็ก ๆ')]);
    let v = null; while (!v) v = await ctx.choose(MT, 'เขาปิดสมุด แต่นิ้วยังคั่นหน้าแรกไว้ เขารอให้คุณพูด', [
      { label: 'ไปหัดจดเถอะ มิล', value: 'go', desc: 'เขาจะออกจากทีมไปด้วยดี และไม่กลับมาร่วมทางอีก' }, { label: 'อยู่ก่อน เรื่องของเรายังไม่จบ', value: 'stay', desc: 'เขาจะอยู่ แต่ความสัมพันธ์จะเป็น −8 และซ่อมด้วยการคุยหรือของขวัญไม่ได้แล้ว' }], { who: ML, must: true });
    if (v === 'stay') return milStay(g, ctx, false);
    await ctx.scene(MT, [tell('เขาฉีกหน้าแรกออกจากสมุด อย่างระวังที่สุด พับสองทบ แล้วยื่นให้คุณ'), say(ML, 'หน้านี้ข้าไม่ได้เติมอะไรเลยสักคำ เจ้าเก็บไว้ … ถ้ามีศึกไหนที่ต้องมีคนเห็น กางมันออก ข้าจะวิ่งมา ได้ครั้งเดียวนะ กระดาษมันบาง'), tell('เขาเดินถอยหลังออกไปตามถนน โบกมือจนลับโค้ง แล้วมีเสียงคนสะดุดอะไรสักอย่าง')]);
    leave(g, ctx.S, 'left', ML); B().put(ML, 0); ctx.goods('firstPage', 1); ctx.toast('มิลออกจากทีมไปด้วยดี · ได้หน้าสมุดหน้าแรก ใช้ในศึกเพื่อเรียกเขามาช่วย 3 รอบ ได้ครั้งเดียว'); ctx.log?.('มิลออกจากทีมไปด้วยดี ทิ้งหน้าสมุดหน้าแรกไว้ให้'); return 'done';
  }
  const MILD = {
    break: { id: 'milBreak', quest: MT, goal: MT, location: 'camp', async play(g, ctx) {
      const b = rec(g, ML); if (b.made) return milPart(g, ctx);
      await ctx.scene(MT, [tell('กลางดึก มีคนห้าคนเดินเข้ามาในแสงไฟของค่าย ไม่ได้ย่อง พวกเขากางกระดาษแผ่นหนึ่งเทียบกับหน้าของคุณ'), say('sqMlHunter', '"เผาโรงนาสามหลังแล้วหัวเราะ" … ตรงนี้เขียนไว้ชัดเลย ค่าหัวก็ชัดเหมือนกัน'), say('sib', 'พวกเราไม่เคยเผาโรงนา'), say(ML, 'ข้า … ข้าแค่อยากให้พวกเจ้าดูน่ากลัว จะได้ไม่มีใครกล้ามายุ่ง'), say('hero', 'ไปบอกเขาสิ'), say(ML, 'บอกว่าข้าโกหกหรือ ต่อหน้าทุกคนเลยหรือ')]);
      for (;;) {
        const r = await ctx.battle('bandit', .5, { n: 5, obj: '', scene: 'milHunters', night: 1, practice: true }), last = ctx.last?.() || {};
        if (r === 'win') {
          if ((last.dark || []).includes(ML)) return milStay(g, ctx, true);
          if (last.wonBy === 'open') {
            await ctx.scene(MT, [tell('หัวหน้านักล่าค่าหัวฉีกกระดาษเป็นสองซีก ยื่นซีกหนึ่งให้มิล'), say('sqMlHunter', 'ข้าเดินมาสี่วันเพราะเรื่องนี้ เขียนดีเกินไปแล้วไอ้หนู ครั้งหน้าเขียนให้แย่ลงหน่อย'), tell('พวกเขาไปแล้ว มิลยังยืนถือกระดาษครึ่งแผ่นอยู่ที่เดิม มือสั่น'), say(ML, 'เจ้าโดนฟันไปตั้งกี่ที ไม่มีใครล้มเลยสักคน … เรื่องแบบนี้ไม่มีใครเชื่อหรอก'), say('hero', 'งั้นก็จดไว้')]);
            b.made = 1; b.uses = 0; B().put(ML, -3); ctx.toast('ปรับความเข้าใจกับมิลแล้ว · ความสัมพันธ์กลับมาที่ −3'); return 'done';
          }
          await ctx.scene(MT, [tell('คนที่เหลือลากพวกของเขากลับเข้าป่าไป ก่อนลับตา หัวหน้าตะโกนกลับมาว่า ทุกคำในกระดาษนั่นจริงหมด'), say(ML, 'ตอนนี้มันจริงแล้ว')]); return milPart(g, ctx);
        }
        await ctx.scene(MT, [tell('ทุกคนถอยไปหลังแนวไม้ คนพวกนั้นรื้อค่ายหาอะไรสักอย่าง มิลมองกระดาษในมือหัวหน้าไม่วางตา')]);
        let v = null; while (!v) v = await ctx.choose(MT, 'พวกเขายังไม่ไปไหน และยังเชื่อทุกคำในกระดาษแผ่นนั้น', [{ label: 'พามิลกลับไปหาหัวหน้าของพวกเขา', value: 'again', desc: 'ลองใหม่ได้ ไม่เสียอะไร' }], { who: 'sib', must: true });
      } } },
    shut: { id: 'milBadPress', quest: 'เรื่องเล่าอีกแบบ', goal: 'มีเรื่องเล่าอีกแบบเกี่ยวกับเรา', location: 'camp', async play(g, ctx) {
      const b = rec(g, ML); b.shut = 1; b.shutDay = +g.day || 0;
      await ctx.scene('เรื่องเล่าอีกแบบ', [tell('แม่ค้าคนหนึ่งขึ้นราคาแอปเปิลต่อหน้าคุณ แล้วกอดตะกร้าไว้แน่น บนผนังข้างหลังเธอมีกระดาษแผ่นใหม่ ลายมือคุ้นตา'), say('sib', 'มิล เจ้าเขียนว่าเราไม่จ่ายเงินหรือ'), say(ML, 'ข้าเขียนตามที่ข้ารู้สึก อาจารย์บอกว่านั่นแหละคือความจริง'), tell('เขาพูดโดยไม่มองหน้าใคร ถ้าคุณสั่งให้เขาแต่งให้จบสวยอีกสามศึก เขาจะไม่อยู่จดตอนจบ')]);
      ctx.toast('ข่าวร้ายเรื่องเราไปทั่ว · ของที่ร้านแพงขึ้น 10% เป็นเวลา 3 วัน'); return 'done' } },
    lost: { id: 'milLost', quest: 'ชื่อที่ถูกขีดออก', goal: 'มิลคืนสมุด', location: 'camp', async play(g, ctx) {
      await ctx.scene('ชื่อที่ถูกขีดออก', [tell('เช้านี้มีสมุดวางอยู่บนที่นอนของคุณ ทุกหน้ายังอยู่ครบ แต่ตรงไหนที่เคยเป็นชื่อของคุณ มีเส้นหมึกขีดทับไว้เรียบร้อย'), say('sib', 'เขาขีดของข้าด้วย'), tell('หน้าสุดท้ายเขียนว่า "เรื่องนี้ไม่มีวีรบุรุษ คนจดเข้าใจผิดเอง" ข้างล่างไม่มีลายเซ็น'), tell('ไม่มีใครเห็นว่าเขาออกไปตอนไหน แปลกดี เขาไม่เคยออกไปไหนเงียบ ๆ มาก่อนเลย')]);
      leave(g, ctx.S, 'lost', ML); ctx.toast('มิลจากไปและจะไม่กลับมาอีก · คลาสที่ทีมเปิดไว้แล้วยังใช้ได้'); ctx.log?.('มิลคืนสมุดที่ขีดชื่อเราออก แล้วจากไป'); return 'done' } }
  };
  const PEOPLE = { mil: { events: MILD }, orla: { events: ORLA }, olwen: { events: OLWEN, town: 'thornwatch' }, nadia: { events: NADIA, town: 'lakenhold' }, luna: { events: LUNA, town: 'lakenhold' }, ren: { events: REN, town: 'thornwatch' }, berg: { events: BERG, town: 'thornwatch' }, bram: { events: EVENTS, town: TOWN }, kier: { events: KIER, town: 'deepcairn' }, sigrid: { events: SIGRID, town: 'lakenhold' } };
  /* the event that waits for the next camp or town, or null */
  function due(g) {
    if (!B() || !g?.village || g.village.story?.mode === 'active') return null;
    for (const who in PEOPLE) {
      if (!member(g, who) || gone(g, who)) continue; const k = B().due(g, who); if (!k) continue;
      try { if (k === 'break' && !rec(g, who).made && root.Injury && !root.Injury.canFight(g, who)) continue } catch (e) { } return PEOPLE[who].events[k] }
    return null;
  }
  /* the way back at −9: open the gate with your own hands (a step of js/side-quests.js, on foot in lakenhold) */
  const YARD = ['#############', '##.........##', '##.##.#.##.##', '#...........#', '#.##.....##.#', '#...........#', '##..#...#..##', '###.......###', '#############'];
  const canOpen = g => !!B() && !!member(g) && rec(g).shut === 1 && !rec(g).made && B().aff(WHO) === -9;
  const openStep = { id: 'bramOpen', quest: 'ประตูเหนือปิด', person: 'ประตูเหนือที่ปิดอยู่', town: TOWN, walk: true, on: canOpen, goal: 'ไปเปิดประตูเหนือของชอราซาเอง', hint: 'หน้าประตูเมืองชอราซา ผู้ลี้ภัยยังรออยู่ข้างนอก · ทำได้ครั้งเดียวก่อนบรัมจากไป',
    async play(g, ctx) {
      await ctx.scene('ประตูเหนือปิด', [tell('บานประตูลงดาลสามท่อน ยามเวรเช้ายืนกอดหอกอยู่ข้าง ๆ ไม่กล้ามองใคร'), say('sqGateDay', 'บรัมเป็นคนลงดาล ข้าไม่กล้าไปขัด แต่ถ้าเจ้าจะยกขึ้น ข้าก็ไม่เห็นอะไรทั้งนั้น')]);
      const up = new Set(), bar = (c, name) => ({ c, r: 1, icon: '🪵', name, async run() { up.add(c); ctx.say?.(up.size === 1 ? 'ดาลท่อนแรกหนักกว่าที่คิด บรัมยืนดูอยู่ห่าง ๆ' : up.size === 2 ? 'ท่อนที่สอง บรัมเดินเข้ามาใกล้อีกสองก้าว' : 'ท่อนที่สามเบากว่าทุกท่อน มีอีกสองมือช่วยยก'); return up.size === 3 ? 'finish:open' : 'gone' } });
      const r = await ctx.area({ title: 'ประตูเหนือของชอราซา', sub: 'ยกดาลทั้งสามท่อนขึ้น', biome: 'mine', seed: 7196, dang: 0, foes: [], map: YARD, start: { c: 6, r: 7 }, lit: true, status: () => ` · ยกดาลแล้ว ${up.size}/3`, spots: [bar(2, 'ดาลท่อนซ้าย'), bar(6, 'ดาลท่อนกลาง'), bar(10, 'ดาลท่อนขวา')] });
      if (r !== 'open') return 'lost';
      await ctx.scene('ประตูเหนือเปิด', [tell('ประตูเปิดออก คนที่นั่งอยู่ข้างนอกลุกขึ้นทีละคน ไม่มีใครวิ่ง'), say('sqCandle', 'คราวนี้ไม่ต้องรอถึงเช้าเลยนะ'), say('bram', 'ข้ายืนดูเจ้ายกสองท่อนแรก ข้านับได้สิบเก้าคนที่เดินเข้ามา'), say('bram', 'ข้าจะไม่ปิดมันอีก ถ้าเจ้าไม่ขอ')]);
      const b = rec(g); b.made = 1; b.shut = 0; b.uses = 0; delete b.shutDay; B().put(WHO, -3); ctx.toast('ปรับความเข้าใจกับบรัมแล้ว · ความสัมพันธ์กลับมาที่ −3'); return 'done' } };
  /* the people of a town who do not talk about work now */
  /* v98.1806 · Mil's bad stories: prices are up while it lasts (js/factions.js) */
  const dear = (g = root.WorldState?.game?.()) => { const b = g?.village?.bonds?.[ML]; return !!b && b.shutDay != null && (+g.day || 0) < b.shutDay + SHUT_DAYS };
  const silent = (g, town) => Object.entries(PEOPLE).some(([who, P]) => { const b = g?.village?.bonds?.[who]; return town === P.town && !!b && b.shutDay != null && (+g.day || 0) < b.shutDay + SHUT_DAYS });
  root.BondDark = { due, EVENTS, PEOPLE, PIER, TRAIL, HIDES, ndLooks, ndAt, ndHid, openStep, silent, dear, gone, leave };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.BondDark;
})(typeof globalThis !== 'undefined' ? globalThis : this);
