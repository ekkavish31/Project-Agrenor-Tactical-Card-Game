/* v98.1817 · THE SEALS OF THE CLASSES, part 1 of the class quests (table approved 1 Jan 2027). js/side-quests.js calls this once with its helpers and joins the tables that come back (like js/quests-mil.js).
     One request at Frida's counter (js/guild-desk.js · desk) opens the yard behind the guild: whoever stands there speaks for a class the team has not opened yet. You walk up to one, and that is the choice.
     Warrior · Ranger · Mage · Rogue are here, Guardian's own trial is still guardSeal of js/side-quests.js. Cleric is asked for at the temple of Fernvale.
     A trial costs nothing and can be tried again at once: after a loss you stand in the yard again. The fights: js/set-pieces.js seal…; the seal: js/progression.js giveSeal (for the whole team).
     sq_seal_<class> = the briefing was heard. */
(function (root) {
  'use strict';
  const make = h => {
    const { fl, set, at, say, tell, sibling, travels } = h, T = 'ตราสายอาชีพ', C = 'ตราสาย Cleric';
    const PR = () => root.Progression, open = (g, id) => !!PR()?.giveSeal && !PR().hasSeal(g, id);
    const LINES = ['warrior', 'ranger', 'mage', 'rogue', 'guardian'], left = g => LINES.filter(id => open(g, id));
    const TRIAL = {
      warrior: { who: 'sqWarrior', c: 3, r: 2, icon: '⚔', foe: 'soldier', n: 4, scene: g => travels(g, 'kier') ? 'sealWarriorKier' : 'sealWarrior', line: 'ว่างไหม ฉันขาดคนให้พังแนวอยู่พอดี',
        intro: g => [tell('คนสี่คนถือดาบไม้ยืนขวางลาน คนที่สี่ยืนอยู่ไกลสุดและหาวอยู่'), say('sqWarrior', 'คนข้างหลังนั่นหัวหน้า ล้มเขาคนเดียวก็จบ มีเวลาหกรอบ'), ...(travels(g, 'kier') ? [say('kier', 'ข้าขอยืนหน้าสุดนะ … ไม่ต้องออมมือ ข้าใส่หมวกแล้ว')] : []), sibling('ต้องผ่านทุกคนเลยไหม', 'แล้วสามคนข้างหน้าล่ะ'), say('sqWarrior', 'ผ่าน หรืออ้อม ฉันไม่ได้บอกว่าต้องสุภาพ')],
        won: () => [tell('หัวหน้าคู่ซ้อมนอนมองฟ้าอยู่ครู่หนึ่ง แล้วยกนิ้วโป้งขึ้นมา'), say('sqWarrior', 'เธอรู้ว่าต้องไปหาใคร คนส่วนใหญ่หยุดสู้กับคนแรกที่เจอจนหมดเวลา')], lost: () => [say('sqWarrior', 'ครบหกรอบ หัวหน้ายังยืนหาวอยู่เลย เอาใหม่ได้')] },
      ranger: { who: 'sqRanger', c: 9, r: 2, icon: '🏹', foe: 'goat', n: 2, scene: () => 'sealRanger', line: 'ชายป่าอยู่ตรงนี้เอง เดินไปไม่ถึงร้อยก้าว ถ้าแพะไม่เจอเราก่อน',
        intro: g => [tell('ที่ชายป่ามีแพะตัวหนึ่งแบกเป้าฟางไว้บนหลัง มันมองแครอทในมือตัวแทนสาย แล้วมองคุณ'), say('sqRanger', 'ถือไว้'), tell('เขายัดแครอทใส่กระเป๋าคุณ'), say('sqRanger', 'มันจะวิ่งมาหาคุณ ล้มมันให้ได้ก่อนถึงตัว ลูกธนูหัวทู่ แพะแค่หงุดหงิด'), ...(travels(g, 'berg') ? [say('berg', 'อย่ายืนรอมัน ขึ้นเนินก่อน')] : travels(g, 'ren') ? [say('ren', 'อย่ายืนรอมัน ขึ้นเนินก่อน')] : []), sibling('มันมีกี่ตัว', 'มีตัวเดียวใช่ไหม'), say('sqRanger', 'ตอนนี้เห็นสองตัว')],
        won: () => [tell('แพะตัวสุดท้ายนั่งลงเคี้ยวเป้าฟางของตัวเอง'), say('sqRanger', 'ระยะเป็นของคุณ ไม่ใช่ของมัน จำข้อนี้ข้อเดียวก็พอ'), say('sqRanger', 'แครอทเอาคืนด้วย')], lost: () => [tell('แครอทหายไปแล้ว กระเป๋าก็หายไปครึ่งหนึ่ง'), say('sqRanger', 'ผมมีแครอทอีก')] },
      mage: { who: 'sqMage', c: 3, r: 6, icon: '✨', foe: 'dummy', n: 4, scene: () => 'sealMage', line: 'ระวังเท้าด้วยค่ะ ตรงนั้นยังเปียกจากคนก่อน',
        intro: g => [tell('หุ่นสี่ตัวยืนอยู่ในลาน ตัวหนึ่งมีใบไม้งอก ตัวหนึ่งหยดน้ำไม่หยุด ตัวหนึ่งมีควัน ตัวสุดท้ายขนลุกทั้งที่ไม่มีขน'), say('sqMage', 'แต่ละตัวแพ้คนละธาตุค่ะ ธาตุอื่นใช้ไม่เข้าเลย มีเวลาเก้ารอบ'), ...(travels(g, 'luna') ? [say('luna', 'ข้ารู้คำตอบนะ แต่เขาห้ามข้าบอก … ดูที่ตัวหุ่น มันบอกเองหมดแล้ว')] : travels(g, 'olwen') ? [say('olwen', 'ตัวที่มีควันน่ะ ไม่ใช่ข้าทำนะ')] : []), sibling('ถ้าใช้ผิดล่ะ', 'ใช้ผิดแล้วเป็นไง'), say('sqMage', 'ไม่เป็นไรเลยค่ะ นั่นแหละที่น่าเจ็บใจ')],
        won: () => [tell('หุ่นทั้งสี่ตัวล้มคนละท่า ไม้เท้าที่ยืมมายังอุ่นอยู่ในมือ'), say('sqMage', 'เห็นไหมคะ ไม่ได้ใช้แรงมากกว่าเดิมเลย แค่ถามให้ถูกตัว')], lost: () => [tell('หุ่นที่เหลือยังยืนอยู่ ตัวที่เปียกหยดน้ำใส่รองเท้าคุณ'), say('sqMage', 'ไม่ต้องรีบค่ะ มองก่อนแล้วค่อยใช้')] },
      rogue: { who: 'sqRogue', c: 9, r: 6, icon: '🗝', foe: 'soldier', n: 3, scene: () => 'sealRogue', line: 'เห็นฉันด้วยหรือ … เก่งกว่าคนก่อน',
        intro: g => [tell('ยามสามคนยืนอยู่ในลาน ถุงผ้าใบหนึ่งวางอยู่ด้านในสุด ผูกโบแดงไว้เหมือนของขวัญ'), say('sqRogue', 'ถุงของฟรีดา ไปหยิบแล้วกลับมาที่เดิม ยามเห็นครั้งแรกฉันทำเป็นไม่เห็น ครั้งที่สองเริ่มใหม่'), ...(travels(g, 'nadia') ? [say('nadia', 'เขาหันตามรอบเดิมทุกครั้ง นับดูสิ')] : []), sibling('ฟรีดารู้ไหมว่าเอาถุงเธอมา', 'ในถุงมีอะไร'), say('sqRogue', 'ข้าวกลางวันของเธอ เธอยังไม่รู้ รีบหน่อยก็ดี')],
        won: () => [tell('คุณวางถุงลงบนโต๊ะ ฟรีดาเงยหน้าขึ้นมองถุง แล้วมองคนข้างหลังคุณซึ่งไม่อยู่ตรงนั้นแล้ว'), say('clerk', 'อีกแล้วหรือ'), say('clerk', 'ถ้าเจ้าเอามาคืนโดยที่ข้ายังไม่ทันหิว ข้าถือว่าผ่าน')], lost: () => [say('sqRogue', 'ยามชมว่าคุณเดินสวยนะ เขาเห็นชัดทุกก้าวเลย'), say('sqRogue', 'ไปตอนเขาหันหลัง ไม่ใช่ตอนคุณพร้อม')] },
      guardian: { who: 'sqShield', c: 6, r: 1, icon: '🛡' }
    };
    const NAME = { warrior: 'Warrior', ranger: 'Ranger', mage: 'Mage', rogue: 'Rogue', guardian: 'Guardian', cleric: 'Cleric' };
    const sealed = (g, ctx, id) => { PR().giveSeal(g, id); ctx.toast(`ได้ตราสาย ${NAME[id]} แล้ว ทั้งทีมวางการ์ดคลาสนี้ได้ที่หน้าอาชีพ`) };
    /* one trial, once. → true when it was passed */
    async function trial(g, ctx, id) {
      const t = TRIAL[id], title = 'ตราสาย ' + NAME[id], key = 'seal_' + id;
      if (id === 'guardian') return (await h.guardian().play(g, ctx)) === 'done';
      if (!fl(g, key)) { await ctx.scene(title, t.intro(g)); set(g, key, true) }
      if (await ctx.battle(t.foe, .2, { n: t.n, obj: '', scene: t.scene(g), practice: true }) !== 'win') { await ctx.scene(title, t.lost(g)); return false }
      await ctx.scene(title, [...t.won(g), tell('ฟรีดากดตราลงบนสมุดผนึกของคุณ หมึกยังไม่ทันแห้ง')]); sealed(g, ctx, id); return true;
    }
    /* the yard behind the guild: the people of the classes still closed stand in it. Walking up to one is the choice; the gate leads back to the counter */
    const YARD = ['#############', '#...........#', '#...........#', '#....#.#....#', '.............', '#....#.#....#', '#...........#', '#...........#', '#############'];
    const yard = (g, ctx) => ctx.area({ walk: 'guild', people: Object.fromEntries(left(g).map(id => [id, TRIAL[id].line || 'ยืนเฉยๆ ก็เป็นงานนะ ยากด้วย'])), title: 'ลานหลังสมาคม', sub: 'เดินไปหาตัวแทนของสายที่อยากลอง · ผ่านแล้วทั้งทีมใช้คลาสนั้นได้ ไม่ผ่านก็ลองใหม่ได้ไม่เสียอะไร', biome: 'grass', seed: 7913, dang: 0, foes: [], map: YARD, lit: true, pace: .01, road: (c, r) => r === 4 && ['#a8895c', '#b0925f'][c & 1], start: { c: 1, r: 4 },
      status: () => ' · สายที่ยังไม่เปิด: ' + left(g).map(id => NAME[id]).join(' '),
      spots: [...left(g).map(id => ({ id, c: TRIAL[id].c, r: TRIAL[id].r, icon: TRIAL[id].icon, name: 'ตัวแทนสาย ' + NAME[id], run: async () => 'finish:' + id })), { id: 'gate', c: 0, r: 4, icon: '🚪', name: 'กลับไปที่เคาน์เตอร์', run: async () => 'finish:gate' }] });
    async function counter(g, ctx) {
      if (!fl(g, 'sealDesk')) { await ctx.scene(T, [tell('ฟรีดาเปิดสมุดผนึกไปหน้าที่ว่าง แล้วชี้ปากกาไปที่ประตูหลัง'), say('clerk', 'คลาสที่เจ้าเป็นมาแต่แรก ข้าไม่ต้องสอน สายอื่นต้องมีคนของสายนั้นดูก่อน ถึงจะประทับตราให้'), say('clerk', 'เดินไปหาคนที่อยากลองด้วยได้เลย ส่วนสาย Cleric ไม่ใช่ของสมาคม ต้องไปขอที่วิหาร'), sibling('ลองได้กี่ครั้ง', 'ถ้าไม่ผ่านล่ะ'), say('clerk', 'กี่ครั้งก็ได้ ข้านั่งอยู่ตรงนี้ทั้งวันอยู่แล้ว')]); set(g, 'sealDesk', true) }
      let n = 0; while (left(g).length) { const id = await yard(g, ctx); if (!left(g).includes(id)) break; if (await trial(g, ctx, id)) n++ }
      return n ? 'done' : 'lost';
    }
    async function temple(g, ctx) {
      const orla = travels(g, 'orla'), P = 'sqPriest';
      if (!fl(g, 'seal_cleric')) { await ctx.scene(C, [tell('หน้าวิหารมีเปลวางอยู่หนึ่งอัน คนบนเปลพันผ้าทั้งตัว และกำลังกินแอปเปิลอยู่'), say(P, 'เขาเจ็บหนัก'), tell('คนบนเปลรีบซ่อนแอปเปิล'), say(P, 'วงแรกดูแลคนตอนเกิด วงที่สองตอนเจ็บ วงที่สามตอนตาย วันนี้ข้าขอแค่วงที่สอง พาเขาให้รอดครบหกรอบ'), ...(orla ? [say('orla', 'ยืนใกล้เขาไว้นะ อย่าวิ่งไปหาคนที่จะทำร้ายเขา เดี๋ยวพวกนั้นก็มาเอง')] : []), sibling('ต้องสู้กับใคร', 'ใครจะมาทำร้ายเขา'), say(P, 'ศิษย์ของข้าเอง อย่าตีแรง พรุ่งนี้เขาต้องกวาดลาน')]); set(g, 'seal_cleric', true) }
      if (await ctx.battle('bandit', .2, { n: 2, obj: '', scene: 'sealCleric', practice: true }) !== 'win') { await ctx.scene(C, [tell('คนเจ็บแลบลิ้นทำท่าตาย แล้วกัดแอปเปิลต่อ'), say(P, 'ไม่เป็นไร เขาตายมาแล้วหลายรอบ มาลองใหม่เมื่อไรก็ได้')]); return 'lost' }
      await ctx.scene(C, [tell('คนเจ็บลุกขึ้นนั่ง แล้วยื่นแอปเปิลที่เหลือครึ่งลูกให้คุณ'), say(P, 'เจ้าไม่ได้ล้มใครเพื่อให้เขารอด เจ้าแค่ไม่ไปไหน'), ...(orla ? [say('orla', 'นั่นแหละ ทั้งหมดก็มีแค่นั้น')] : []), tell('นักบวชกดตราสามวงลงบนสมุดผนึกของคุณ')]); sealed(g, ctx, 'cleric'); return 'done';
    }
    return {
      STEPS: [
        { id: 'classSeal', quest: T, person: 'ฟรีดา', desk: 'registrar', town: h.HOME, offer: true, on: g => left(g).length > 0, goal: 'ขอลองสายอาชีพ', hint: 'เคาน์เตอร์ทะเบียน สมาคมนักผจญภัยในเฟิร์นเวล', play: counter },
        { id: 'clericSeal', quest: C, place: 'orlaTemple', placeName: 'วิหารเฟิร์นเวล', offer: true, on: g => at(g, 'free') && open(g, 'cleric'), goal: 'ขอลองสาย Cleric', hint: 'วิหารริมเฟิร์นเวล', play: temple }
      ],
      SPEAKERS: { sqWarrior: { name: 'ตัวแทนสาย Warrior', color: '#d89080' }, sqRanger: { name: 'ตัวแทนสาย Ranger', color: '#9fcf8f' }, sqMage: { name: 'ตัวแทนสาย Mage', color: '#b8a0e8' }, sqRogue: { name: 'ตัวแทนสาย Rogue', color: '#98a0c8' }, sqPriest: { name: 'นักบวชของวิหาร', color: '#e6d090' } },
      TEAM: { [T]: 'อาชีพ', [C]: 'อาชีพ' }, TRIAL, YARD, LINES
    };
  };
  root.ClassQuests = make;
  if (typeof module !== 'undefined' && module.exports) module.exports = make;
})(typeof window !== 'undefined' ? window : globalThis);
