/* v98.1679 · THE CART THAT IS HEAVY GOING IN — the medicine held at the pass (caravanEscort), the ledger of the detained (prisonerLedger), the prisoners' convoy (convoy, js/story-walks.js) and Graven's cart without a receiver (gravenCart) are one trail.
   Each of them, once the player took part in it, leaves ONE fact. In the yard behind the mine of Deepcairn stand five covered carts: the one that carries people fits all three facts.
     a fact you do not have can be found in the yard (it costs two hours), but the second search is noticed by the guards (a fight)
     the wrong cart = the guards come, that cart is out
     the right cart = four people follow you, and WHERE you lead them is the choice: Helga's fire (they disappear among the pilgrims) or Darren's post (their names go into a report)
   Read later by: js/endings.js (evidence of forced labour, the gate's witness, who comes to the last fight) · js/side-quests.js lines / epilogue.
   The four have no names here and nobody explains what waits in the mine. Texts are PROPOSALS until the creator approves them.
   Flags (sq_): cart 0|1|2 · cartEnd 'helga' | 'darren' · cartWith (they follow you) · cartF_<fact> (found in the yard) · cartOut_<id> (a wrong cart, opened).
   Pure, no DOM (tools/test-cart-yard.cjs). ctx = the side quests' ctx (js/side-quests.js) */
(function (root) {
  'use strict';
  const MS = () => root.MainStory, num = x => Number.isFinite(+x) ? +x : 0;
  const story = (g, k) => MS()?.flag(g, k), fl = (g, k) => story(g, 'sq_' + k), set = (g, k, v) => MS()?.set(g, 'sq_' + k, v);
  const tell = text => ({ who: null, text }), say = (who, text) => ({ who, text });
  const TITLE = 'เกวียนที่หนักขาไป';
  const chose = (g, id) => num(story(g, 'cr_' + id)) >= 1;
  /* fact → who knows it already · what you remember · where it is found in the yard */
  const FACTS = [
    { id: 'ruts', known: g => chose(g, 'caravanEscort') || !!story(g, 'convoyFollowed'), memo: 'ตอนเกวียนยาติดด่าน เกวียนกองทัพที่ได้ผ่านก่อนจมล้อลึกตอนขึ้นเขา แต่ขากลับล้อแทบไม่กินดิน มันเอาของมาส่งที่นี่ ไม่ได้มารับแร่', memo2: 'คืนที่ตามขบวนไป เกวียนพวกนั้นจมล้อลึกตอนขึ้นเขา ขากลับล้อแทบไม่กินดิน มันเอาคนมาส่ง ไม่ได้มารับแร่',
      c: 3, r: 1, icon: '🛞', name: 'ร่องล้อหน้าประตู', found: 'คุณนั่งดูร่องล้ออยู่นาน เกวียนแร่ลึกตอนออก แต่มีเกวียนคันหนึ่งที่กลับกัน ลึกตอนเข้า ตื้นตอนออก' },
    { id: 'tag', known: g => ['copied', 'asked'].includes(story(g, 'prisonerLedger')), memo: 'ในทะเบียน คนที่ถูกกักถูกลงไว้ว่าส่งไปซ่อมถนน เกวียนที่พาพวกเขามาจึงต้องติดป้ายของงานถนน',
      c: 3, r: 7, icon: '📒', name: 'สมุดยาม', found: 'ในสมุดยาม ทุกคืนที่มีเกวียนงานถนนเข้า โรงครัวเบิกน้ำแกงเพิ่มสี่ถ้วย ไม่มีใครซ่อมถนนตอนกลางคืน' },
    { id: 'blank', known: g => ['ask', 'report'].includes(story(g, 'r1Cart')) || !!story(g, 'r1Ledger'), memo: 'เกวียนที่เกรเวนไม่อยากให้ถามถึง ไม่เคยมีชื่อผู้รับในบัญชี',
      c: 6, r: 1, icon: '🧾', name: 'กล่องใบส่งของ', found: 'ใบส่งของทุกใบมีชื่อผู้รับ ยกเว้นใบที่ถูกพับซ่อนไว้ล่างสุด ช่องผู้รับว่างเปล่า แต่มีตราประทับครบ' }
  ];
  const CARTS = [
    { id: 'ore', name: 'เกวียนผ้าใบสีเทา', c: 5, r: 3, look: 'ป้าย "แร่ดิบ" · ล้อจมลึกในร่องขาออก · ใบส่งของลงชื่อโรงหลอมชอราซา', wrong: 'ใต้ผ้าใบมีแต่แร่ก้อนเท่าหัวคน เสียงมันกลิ้งลงพื้นดังไปทั้งลาน' },
    { id: 'tools', name: 'เกวียนผ้าใบสีน้ำตาล', c: 8, r: 3, look: 'ป้าย "งานถนน" · ล้อจมลึกในร่องขาเข้า · ใบส่งของลงชื่อนายช่างทางหลวง', wrong: 'พลั่วสามสิบเล่มล้มใส่กัน ถนนเส้นไหนสักเส้นคงได้ซ่อมจริงๆ แต่ตอนนี้ทั้งลานตื่นแล้ว' },
    { id: 'salt', name: 'เกวียนผ้าใบปะ', c: 5, r: 5, look: 'ป้าย "ข้าวสาร" · ล้อจมลึกในร่องขาเข้า · ช่องผู้รับว่าง', wrong: 'ในกระสอบข้าวสารคือเกลือ ของใครสักคนที่ไม่อยากเสียภาษี เชือกที่คุณตัดมีกระดิ่งผูกอยู่' },
    { id: 'empty', name: 'เกวียนผ้าใบใหม่', c: 11, r: 3, look: 'ป้าย "งานถนน" · รอยล้อตื้นทั้งสองร่อง · ช่องผู้รับว่าง', wrong: 'ว่างเปล่า มีแต่ฟางปูใหม่กับถ้วยน้ำแกงสี่ใบที่ล้างแล้ว คันนี้ยังไม่ถึงคิว ยามที่มาเติมฟางยืนมองคุณอยู่' },
    { id: 'people', name: 'เกวียนผ้าใบเปียก', c: 8, r: 5, right: true, look: 'ป้าย "งานถนน" · ล้อจมลึกในร่องขาเข้า · ช่องผู้รับว่าง' }
  ];
  const memo = (g, f) => f.memo2 && story(g, 'convoyFollowed') ? f.memo2 : f.memo;
  const facts = g => FACTS.filter(f => f.known(g) || fl(g, 'cartF_' + f.id));
  /* offered once one of the two papers' stories was lived, until the end begins */
  const open = g => !!MS()?.atLeast(g, 'release') && !MS()?.atLeast(g, 'climax') && (chose(g, 'caravanEscort') || !!story(g, 'convoyFollowed') || ['copied', 'asked'].includes(story(g, 'prisonerLedger')));
  const guards = (ctx, n) => ctx.battle('bandit', .7, { n, obj: '', roster: ['bandit'] });

  async function look(g, f, ctx) {
    const n = FACTS.filter(x => fl(g, 'cartF_' + x.id)).length;
    if (n >= 1) { await ctx.scene(TITLE, [tell('คราวนี้มีเสียงรองเท้าเดินมาหยุดข้างหลังคุณ "หาอะไรอยู่หรือ"')]); if (await guards(ctx, 2) !== 'win') return 'finish:lost' }
    ctx.passTime(2); set(g, 'cartF_' + f.id, true); await ctx.scene(TITLE, [tell(f.found)]); return 'gone';
  }
  async function inspect(g, k, ctx) {
    const v = await ctx.choose(k.name, k.look, [{ label: 'ตัดเชือก เปิดผ้าใบ', value: 'open', desc: 'ถ้าผิดคัน ยามจะรู้ตัว' }]);
    if (v !== 'open') return 'back';
    if (!k.right) { set(g, 'cartOut_' + k.id, true); await ctx.scene(k.name, [tell(k.wrong)]); return await guards(ctx, 3) === 'win' ? 'gone' : 'finish:lost' }
    set(g, 'cartWith', true);
    await ctx.scene(k.name, [tell('คนสี่คนนั่งเบียดกันอยู่บนฟาง ไม่มีใครถูกมัด หญิงคนหนึ่งกอดห่อผ้าที่ยังไม่ได้แกะ เธอถามเบาๆ ว่า "ถึงถนนที่ต้องซ่อมแล้วหรือ"'), say('hero', 'ไม่มีถนน'), tell('ชายที่นั่งในสุดพยักหน้าเหมือนรู้มาหลายวันแล้ว แค่รอให้มีคนพูดออกมา'),
      say('sib', 'ไฟหลังโรงเก็บนั่นคนของเฮลกา ถ้าไปทางนั้น พวกเขาจะปนไปกับผู้แสวงบุญ ไม่มีใครตามเจออีก แต่ก็ไม่มีใครรู้ว่าเคยเกิดเรื่องนี้'), say('sib', 'ส่วนตะเกียงตรงประตูคือดาร์เรน เขาจะเขียนชื่อทุกคนลงรายงาน พวกเขาต้องอยู่เป็นพยาน ทั้งที่อยากกลับบ้าน')]);
    ctx.toast('คนสี่คนตามคุณมา · พาไปที่ไฟของเฮลกา หรือตะเกียงของดาร์เรน'); return 'gone';
  }
  async function lead(g, to, ctx) {
    if (!fl(g, 'cartWith')) { ctx.say?.(to === 'helga' ? '🔥 ผู้แสวงบุญนั่งล้อมไฟกองเล็ก เฮลกาเหลือที่ว่างไว้ข้างตัวโดยไม่บอกว่ารอใคร' : '🏮 ดาร์เรนยืนเวรอยู่คนเดียว เขาเห็นคุณ แล้วหันไปมองทางอื่นอย่างตั้งใจ'); return 'stay' }
    set(g, 'cartEnd', to); set(g, 'cart', 2); set(g, 'cartWith', false); MS()?.set(g, 'laborEvidence', true);
    if (to === 'helga') { ctx.rep('north', 2, 'พาคนจากเกวียนไปหาผู้แสวงบุญ'); await ctx.scene(TITLE, [tell('ไม่มีใครถามอะไร ผ้าคลุมสี่ผืนถูกส่งต่อมาตามวง ชั่วอึดใจเดียวคุณก็แยกไม่ออกแล้วว่าใครมาใหม่'), say('helga', 'ข้าจะไม่บอกเจ้าว่าพวกเขาไปทางไหน จะได้ไม่ต้องโกหกแทนข้า แต่ถ้าวันหนึ่งเจ้าต้องการคนยืนข้างๆ… ให้คนไปบอกที่กองไฟไหนก็ได้')]) }
    else { ctx.rep('garrison', 1, 'พาพยานจากเกวียนมาหาดาร์เรน'); ctx.rep('crown', 1, 'พาพยานจากเกวียนมาหาดาร์เรน'); await ctx.scene(TITLE, [tell('ดาร์เรนมองคนทั้งสี่ มองผ้าใบที่ถูกตัด แล้วเลื่อนม้านั่งตัวเดียวที่มีออกมาให้พวกเขา'), say('darren', 'ข้าเขียนรายงานว่าเหมืองปลอดภัยมาทุกฉบับ… ฉบับนี้จะยาวกว่าทุกครั้ง ชื่อ บ้านเกิด วันที่ถูกพาผ่านด่าน เอาทีละคน'), tell('หญิงที่กอดห่อผ้าพูดชื่อตัวเองช้าๆ สองรอบ รอให้เขาสะกดถูก')]) }
    ctx.log('📒 ได้พยานเรื่องแรงงานที่ดีปแคร์นแล้ว'); return 'finish:done';
  }
  const MAP = ['#############', '###..#.######', '#..........##', '#............', '.............', '#............', '#..........##', '###..#.....##', '#############'];
  function spots(g, ctx) {
    const have = facts(g), L = [];
    for (const f of FACTS) if (!have.includes(f)) L.push({ c: f.c, r: f.r, icon: f.icon, name: f.name, run: () => look(g, f, ctx) });
    if (!fl(g, 'cartWith')) for (const k of CARTS) if (!fl(g, 'cartOut_' + k.id)) L.push({ c: k.c, r: k.r, icon: '🛒', name: k.name, run: () => inspect(g, k, ctx) });
    L.push({ c: 1, r: 5, icon: '👤', name: 'โบดิล', async run() { const F = facts(g); await ctx.scene(TITLE, [...F.map(f => say('hero', fl(g, 'cartF_' + f.id) ? f.found : memo(g, f))), say('sqBodil', F.length < FACTS.length ? 'ยังไม่พอจะแยกออกนะ ในลานนี้มีของให้ดูอีก ร่องล้อ สมุด ใบส่งของ แต่อย่าอยู่นาน' : 'ครบแล้ว มีคันเดียวที่ตรงทั้งหมด')]); return 'stay' } });
    L.push({ c: 10, r: 7, icon: '🔥', name: 'ไฟของเฮลกา', run: () => lead(g, 'helga', ctx) }, { c: 1, r: 3, icon: '🏮', name: 'ตะเกียงของดาร์เรน', run: () => lead(g, 'darren', ctx) });
    return L;
  }
  const area = (g, ctx) => ctx.area({ title: 'ลานเกวียนหลังเหมือง', sub: 'เกวียนห้าคัน คันเดียวที่ขนคน', biome: 'hills', seed: 7121, dang: .7, foes: ['bandit'], map: MAP, lit: true, spots: spots(g, ctx), start: { c: 0, r: 4 }, status: () => ' · รู้แล้ว ' + facts(g).length + '/' + FACTS.length + ' เรื่อง' + (fl(g, 'cartWith') ? ' · ตามมา 4 คน' : '') });
  async function play(g, ctx) {
    if (!num(fl(g, 'cart'))) {
      const F = facts(g);
      await ctx.scene(TITLE, [tell('โบดิลยืนนับเกวียนที่เข้าลานหลังเหมืองทีละคัน เหมือนคนที่นับมาหลายคืนแล้ว'), say('sqBodil', 'เกวียนแร่ต้องหนักขาออก ข้าอยู่กับมันมาทั้งชีวิต แต่มีคันหนึ่งหนักขาเข้า แล้วออกไปเบาๆ ข้าไม่กล้าเดินไปเปิดดูเอง'),
        ...(F.length ? F.map(f => say('hero', memo(g, f))) : []), say('sqBodil', 'คืนนี้มันจอดอยู่ข้างใน ปนกับอีกสี่คัน ถ้าเปิดผิด ยามจะรู้ทันที ดูให้แน่ก่อนนะ')]);
      set(g, 'cart', 1);
    }
    const r = await area(g, ctx); return r === 'done' ? 'done' : r === 'lost' ? 'lost' : 'skip';
  }
  const api = { FACTS, CARTS, MAP, facts, open, spots, play };
  root.CartYard = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
