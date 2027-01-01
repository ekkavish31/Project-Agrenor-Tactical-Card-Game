/* v98.1813 · THE FRONT LINE AT MIRNUL — war jobs the player can take (draft approved by the creator 1 Jan 2027, first job only: "ป้องกันช่องกำแพง").
   js/side-quests.js calls make() once with its helpers and joins the tables that come back (like js/quests-mil.js).
     sq_frontJob  0 | 1 (the general has told where to stand)   sq_frontDay  the day of the last job (two days' rest)
     sq_frontV    −2 … 2 as it stood on day sq_frontAt; it drifts back to 0 one step every 4 days (level)   sq_frontWon  jobs won
   What the front changes, and nothing else: the price of iron and salt (js/story-world.js mult), the ambushes round the pass (js/side-quests.js calmRoad), what people at the pass say.
   The stages of the war belong to the main story (js/main-story.js war); winning here never moves them. Open from war stage 2 until the main story ends. A lost job costs no money, no experience and no goods (js/world-map.js battle o.duty).
   API (root.WarFront): level(g) · price(g, good) · road(g) · NAMES · make(h) */
(function (root) {
  'use strict';
  const num = x => Number.isFinite(+x) ? +x : 0, REST = 2, DRIFT = 4, NEAR = 14;
  const NAMES = { '-2': 'ถอยร่น', '-1': 'เสียเปรียบ', 0: 'ตรึงกำลัง', 1: 'ต้านอยู่', 2: 'ได้เปรียบ' };
  const flag = (g, k) => root.MainStory?.flag(g, 'sq_' + k), over = g => !!root.MainStory?.flag(g, 'ending'), war = g => num(root.MainStory?.war?.(g));
  const open = g => war(g) >= 2 && !over(g);
  function level(g) {
    if (!g || !open(g)) return 0; const v = num(flag(g, 'frontV')), back = Math.max(0, Math.floor((num(g.day) - num(flag(g, 'frontAt'))) / DRIFT));
    return Math.sign(v) * Math.max(0, Math.min(2, Math.abs(v)) - back) || 0;
  }
  /* v98.1814 · a step is 15 % on iron and salt, 10 % on the ambushes round the pass */
  const price = (g, good) => good === 'iron' || good === 'salt' ? 1 - .15 * level(g) : 1, road = g => 1 - .1 * level(g);

  const make = h => {
    const { fl, set, say, tell } = h, G = 'sqGeneral', QUEST = 'แนวรบด่านเมียร์นูล';
    const rested = g => !fl(g, 'frontDay') || num(g.day) - num(fl(g, 'frontDay')) >= REST;
    const STATE = {
      '-2': 'แนวหน้าถอยลงมาจนเห็นกองไฟของนูเลทจากหน้าต่างนี้ คนเจ็บนอนเต็มลาน',
      '-1': 'เมื่อคืนเราเสียแนวกั้นไปหนึ่งแถว วันนี้ทหารครึ่งหนึ่งยังตอกไม้อยู่',
      0: 'สองฝั่งยันกันอยู่ที่เดิม ไม่มีใครได้อะไร นอกจากหลุมศพ',
      1: 'เช้านี้พ่อค้ากลับมาตั้งร้านสองคน ข้าถือว่าเป็นข่าวดี',
      2: 'พวกนั้นถอยไปหลังสันเขา ทหารข้าได้นอนเต็มคืนเป็นครั้งแรก'
    };
    async function talk(g, ctx) {
      const first = !fl(g, 'frontMet'), lv = level(g), L = [];
      if (first) L.push(tell('แม่ทัพเฝ้าด่านยืนก้มหน้าอยู่เหนือแผนที่ มีก้อนหินทับมุมกระดาษไว้สี่ก้อน ก้อนหนึ่งเปื้อนเลือดแห้ง'), say(G, 'ถ้ามาขอใบผ่านทาง ไปหาโรว์แลนด์ ถ้ามาช่วย ยืนตรงนี้'), say('sib', 'เรามาดูว่าช่วยอะไรได้บ้าง'));
      L.push(say(G, STATE[lv]));
      if (first) L.push(say(G, 'กำแพงเหนือมีช่องที่อุดไม่ทัน กว้างสามก้าว ทหารนูเลทเดินมาทางนั้นทุกวัน'), say('hero', 'ให้เราทำอะไร'), say(G, 'ยืนให้ได้หกรอบ พวกมันมาสามระลอก ถ้าเข้ามายืนในช่องได้ รีบไล่ออกไป ปล่อยไว้สองรอบเมื่อไรก็เสียทั้งแนว ไล่ไม่ไหวก็ยกโล่ยันไว้ก่อน'),
        say(G, 'ข้างหน้าเป็นโล่ทั้งแถว ฟันตรงๆ จะเสียแรงเปล่า หาทางตีข้างหรือข้างหลัง'), say(G, 'ถ้าต้านไม่อยู่ ทหารข้าจะลากพวกเจ้ากลับเข้ามาเอง ไม่มีใครต้องตายเพื่อช่องกว้างสามก้าว'));
      else L.push(say(G, lv < 0 ? 'ช่องเดิม หกรอบเหมือนเดิม แต่วันนี้ข้าขอร้อง ไม่ได้สั่ง' : 'ช่องเดิม หกรอบเหมือนเดิม ถ้าพร้อมก็ขึ้นกำแพงได้เลย'));
      await ctx.scene(QUEST, L); set(g, 'frontMet', true); set(g, 'frontJob', 1); ctx.toast('เดินไปที่ช่องกำแพงเหนือเมื่อพร้อม'); return 'done';
    }
    async function gap(g, ctx) {
      const r = await ctx.battle('nulethSoldier', .7, { n: 3, obj: '', scene: 'wallGap', title: 'ช่องกำแพงเหนือ', duty: true }), won = r === 'win', was = level(g), now = Math.max(-2, Math.min(2, was + (won ? 1 : -1)));
      set(g, 'frontJob', 0); set(g, 'frontDay', num(g.day)); set(g, 'frontV', now); set(g, 'frontAt', num(g.day)); if (won) set(g, 'frontWon', num(fl(g, 'frontWon')) + 1);
      ctx.passTime(3);
      await ctx.scene(won ? 'ช่องกำแพงยังอยู่' : 'ช่องกำแพงแตก', won
        ? [tell('เสียงแตรถอยดังมาจากอีกฝั่งของหุบ ทหารสี่คนวิ่งเอาไม้ซุงมาขวางช่องที่คุณยืนอยู่'), say(G, now > was ? 'แนวหน้าขยับขึ้นไปได้ ข้าจะให้คนไปเก็บเหล็กที่พวกมันทิ้งไว้' : 'เราอยู่แนวสันเขาแล้ว ไปไกลกว่านี้ไม่ได้ แต่อยู่ตรงนี้ได้อีกหลายคืนเพราะเจ้า'), say(G, 'กลับไปนอน อีกสองวันค่อยมาใหม่')]
        : [tell('มือหลายมือคว้าคอเสื้อคุณแล้วลากผ่านประตูเล็ก บานประตูปิดลงทันก่อนหอกเล่มแรกจะถึง'), say(G, now < was ? 'เราถอยหนึ่งแถว แถวหนึ่งสร้างใหม่ได้ คนสร้างใหม่ไม่ได้' : 'ไม่มีแถวให้ถอยแล้ว เหลือแต่กำแพงนี่ แต่กำแพงยังอยู่'), say('sib', 'คราวหน้าเราลองตีจากด้านข้างดูไหม'), say(G, 'พักสองวัน แล้วค่อยคิดเรื่องคราวหน้า')]);
      ctx.toast('แนวรบ: ' + NAMES[now] + (now === was ? '' : ' · เหล็กและเกลือ' + (now > was ? 'ถูกลง' : 'แพงขึ้น') + ' ถนนใกล้ด่าน' + (now > was ? 'ปลอดภัยขึ้น' : 'อันตรายขึ้น'))); return won ? 'done' : 'lost';
    }
    const STEPS = [
      { id: 'front0', quest: QUEST, person: 'แม่ทัพเฝ้าด่าน', town: 'northgate', offer: true, on: g => open(g) && !num(fl(g, 'frontJob')) && rested(g), goal: 'คุยกับแม่ทัพเฝ้าด่านที่ด่านเมียร์นูล', hint: 'แม่ทัพอยู่ในศาลาด่าน', play: talk },
      { id: 'front1', quest: QUEST, person: 'ช่องกำแพงเหนือ', town: 'northgate', walk: true, on: g => open(g) && num(fl(g, 'frontJob')) === 1, goal: 'ไปยืนที่ช่องกำแพงเหนือ กันไว้ 6 รอบ', hint: 'ช่องกำแพงอยู่ฝั่งเหนือของด่านเมียร์นูล · แพ้ก็ไม่เสียเงินหรือของ แต่แนวรบถอยหนึ่งขั้น', play: gap }
    ];
    const SPEAKERS = { [G]: { name: 'แม่ทัพเฝ้าด่าน', color: '#c0a890' } };
    /* what people at the pass say about it */
    const TALK = {
      'ผู้กองโรว์แลนด์': { '-2': 'คนเจ็บเต็มลานจนต้องเดินข้าม ข้าปิดร้านค้าเร็วขึ้นสองระฆัง เอาผ้าใบไปทำเปล', '-1': 'ทหารข้าตอกแนวกั้นใหม่ทั้งคืน ใครยืมค้อนไปช่วยเอามาคืนด้วย', 1: 'พ่อค้าเริ่มกลับมาตั้งร้าน ใบผ่านทางกองสูงเท่าหมวกข้าอีกแล้ว', 2: 'มีทหารร้องเพลงบนกำแพง ข้าควรสั่งให้หยุด แต่ข้าจำเนื้อได้เลยร้องตาม' },
      'โทบี': { '-2': 'ผมวิ่งส่งผ้าพันแผลทั้งวันเลยครับ วันนี้ไม่ได้นับรอบ', '-1': 'เมื่อคืนเสียงค้อนดังทั้งคืนครับ ผมเลยช่วยส่งตะปู', 1: 'วันนี้ผมวิ่งไปถึงแนวหน้าแล้วกลับมาทันข้าวเย็นครับ', 2: 'พี่ทหารให้หมวกนูเลทมาใบหนึ่งครับ ใหญ่จนผมมองไม่เห็นทาง' }
    };
    const lines = (g, name) => { const t = TALK[name]?.[level(g)]; return t ? [t] : [] };
    return { STEPS, SPEAKERS, lines };
  };
  const api = { level, price, road, open, NAMES, NEAR, REST, DRIFT, make };
  root.WarFront = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
