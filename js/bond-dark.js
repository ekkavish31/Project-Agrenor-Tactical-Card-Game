/* v98.1796 · BOND DARK — what happens to a companion who was pushed too far (js/bond.js due): Bram's table approved 31 Dec 2026 (https://claude.ai/artifact/D8W8MVRJpEZwtRAok7JjsC)
     break  −7 "คืนที่ประตูปิด": the fight closedGate (js/set-pieces.js sc.rescue) decides. All three in and the lead beside him = he opens it himself, back to −3 (once in a game).
            Otherwise he lays the shield down: let him go (he leaves the guard whistle) or ask him to stay (−8). His dark move used in this fight = forced = −8.
     shut   −9: he shut the gate of Chorasa on his own. Its people do not talk about work for three days. If he was never made up with: open it yourself (lakenhold) → −3.
     lost   −10: gone for good in this save. Classes that were opened stay.
   A step looks like one of js/side-quests.js and is played with the same ctx (js/world-map.js playSide). Record g.village.bonds.bram: uses · made · shut · shutDay · gone 'left' | 'lost' · lv · max. */
(function (root) {
  'use strict';
  const B = () => root.Bond, tell = text => ({ who: null, text }), say = (who, text) => ({ who, text }), WHO = 'bram', TOWN = 'lakenhold', SHUT_DAYS = 3;
  const rec = g => B().of(g, WHO), member = g => (g?.village?.party || []).find(p => p.key === WHO);
  const withEdwin = g => { try { return !!root.SideQuests && root.SideQuests.edwinOf(g) === 'free' } catch (e) { return false } };
  const gone = (g, key) => g?.village?.bonds?.[key]?.gone || '';

  /* he goes: out of the team, his level is kept for the whistle */
  function leave(g, S, how) {
    const b = rec(g), m = member(g); if (m) { b.lv = m.level || 1; b.max = m.max || 0 } b.gone = how; b.uses = 0;
    for (const o of new Set([S, g.village])) for (const k of ['party', 'bench']) if (o?.[k]) o[k] = o[k].filter(p => p.key !== WHO);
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
  /* the event that waits for the next camp or town, or null */
  function due(g) {
    if (!B() || !member(g) || gone(g, WHO) || g.village.story?.mode === 'active') return null; const k = B().due(g, WHO); if (!k) return null;
    try { if (k === 'break' && !rec(g).made && root.Injury && !root.Injury.canFight(g, WHO)) return null } catch (e) { } return EVENTS[k];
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
  const silent = (g, town) => { const b = g?.village?.bonds?.[WHO]; return town === TOWN && !!b && b.shutDay != null && (+g.day || 0) < b.shutDay + SHUT_DAYS };
  root.BondDark = { due, EVENTS, openStep, silent, gone, leave };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.BondDark;
})(typeof globalThis !== 'undefined' ? globalThis : this);
