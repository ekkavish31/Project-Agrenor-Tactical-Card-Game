/* v98.1587 · SIDE QUESTS — optional quests round one town (Phase 1 draft approved by the creator 23 Dec 2026: "ธอร์นวอตช์และอุโมงค์เหมืองเก่า").
   Three quests open the old mine's tunnel, the tunnel ends at the old tree, and behind it stands Naera's school.
     names   ชื่อที่ไม่ได้ลงกลับ (Renald)  → map: guild | quiet     (guild = money, 2 timbers, but bandits in the rail hall)
     tracks  รอยที่ใหญ่เกินไป (Ivy)       → apes: fought | cleared  (cleared = the air shaft is a way round the rail hall)
     timbers ไม้ค้ำสี่ต้น (the surveyor)   → wood: living | fallen   (living = timbers hold 2 blows, the caretaker minds)
     tunnel  the dungeon                  → boss: fell | shore      (lasting; Phase 4 reads it)
     school  Naera's school               → schoolStudy + 1 ruinStudy (the endings count it as knowledge)
   Nothing here blocks the main story. A lost fight keeps the step. NEW people (creator gives name + picture): surveyor · caretaker — shown by their role until then.
   Pure, no DOM (tools/test-side-quests.cjs). Flags live in MainStory flags as sq_<key>.
   API: STEPS · steps(g) · inTown(g, town) · places(g) → [{id,key,name}] · locate(world, G, key) → hex · trackers(g) · play(g, step, ctx) · lines(g, name) · epilogue(g) · tunnel(g, ctx)
     ctx = { S, scene(title, pages), choose(title, text, options), battle(foe, dang, o) → 'win'|…, last() → the fight's result, passTime(h), toast, log, wood(n), area(o) } */
(function (root) {
  'use strict';
  const MS = () => root.MainStory, num = x => Number.isFinite(+x) ? +x : 0;
  const fl = (g, k) => MS()?.flag(g, 'sq_' + k), set = (g, k, v) => MS()?.set(g, 'sq_' + k, v), at = (g, id) => !!MS()?.atLeast(g, id);
  const TOWN = 'thornwatch', TOWN_NAME = 'ธอร์นวอตช์';
  /* who speaks: name on screen (no pictures yet) */
  const SPEAKERS = { sqRenald: { name: 'เรนัลด์', color: '#d8c08a' }, sqIvy: { name: 'ไอวี', color: '#9fcf8f' }, sqSurveyor: { name: 'ช่างสำรวจ', color: '#e0b48a' }, sqKeeper: { name: 'ผู้ดูแลสำนัก', color: '#b8d8d0' } };
  const say = (who, text) => ({ who, text }), tell = text => ({ who: null, text });
  const GOLD = { guildMap: 180, pelts: 120, trackThanks: 40, names: 60 };
  /* hexes from Thornwatch [columns east, rows south]; locate() takes the nearest free walkable hex */
  const PLACES = { camp1: [4, -2], camp2: [9, 3], mouth: [14, 0], track1: [3, 4], track2: [8, 6], track3: [13, 3], grove: [5, 1] };
  function locate(world, G, key) {
    const tw = (world?.towns || []).find(t => t.id === TOWN), o = PLACES[key]; if (!tw || !o) return null;
    const c0 = { c: tw.c + o[0], r: tw.r + o[1] }, ok = t => t && G.stepCost(t) < Infinity && !t.poi && !t.enc;
    for (let n = 0; n <= 5; n++) { const L = (n ? G.within(c0.c, c0.r, n) : [[c0.c, c0.r]]).map(([c, r]) => world.tiles[c + ',' + r]).filter(t => ok(t) && G.dist(c0, t) === n).sort((a, b) => a.c - b.c || a.r - b.r); if (L.length) return { c: L[0].c, r: L[0].r } }
    return null;
  }

  const timbersLeft = g => fl(g, 'map') === 'guild' ? 2 : 4;
  /* a stretch of Ivy's trail: three signs, one is right; a wrong one costs time and you come back to the same spot */
  async function stretch(g, ctx, title, text, options, right) {
    for (;;) { const v = await ctx.choose(title, text, options); if (v == null) return false; if (v === right.id) { await ctx.scene('', [tell(right.text)]); return true }
      const o = options.find(x => x.value === v); ctx.passTime(3); await ctx.scene('', [tell(o.miss)]) }
  }

  const STEPS = [
    /* ---------- 1 · Renald ---------- */
    { id: 'names0', quest: 'ชื่อที่ไม่ได้ลงกลับ', person: 'เรนัลด์', on: g => at(g, 'signs') && !num(fl(g, 'names')), offer: true,
      goal: 'คุยกับเรนัลด์ที่บ้านผู้ดูแลค่ายในธอร์นวอตช์', hint: 'เรนัลด์เปิดสมุดลงชื่อหน้าเดิมค้างไว้หลายวันแล้ว',
      async play(g, ctx) {
        await ctx.scene('ชื่อที่ไม่ได้ลงกลับ', [tell('สมุดลงชื่อออกประตูกางอยู่บนโต๊ะ เรนัลด์เอานิ้ววางไว้บนชื่อเดียวโดยไม่เงยหน้า'),
          say('sqRenald', 'ช่างสำรวจจากเมืองหลวง ลงชื่อออกไปแปดวันแล้ว บอกว่าจะไปแค่สามวัน'),
          say('sqRenald', 'สมุดเล่มนี้ข้าไม่เคยขีดชื่อใครทิ้ง ถ้ายังไม่มีใครเห็นศพ ก็แปลว่ายังเดินกลับไม่ถึง'),
          say('hero', 'เขาไปทางไหน'), say('sqRenald', 'ตะวันออก ตามเชิงเขา ค่ายแรกน่าจะอยู่ไม่ไกล ควันไฟคืนแรกข้ายังเห็นจากรั้ว')]);
        set(g, 'names', 1); return 'done' } },
    { id: 'names1', quest: 'ชื่อที่ไม่ได้ลงกลับ', place: 'camp1', placeName: 'ค่ายพักร้าง', on: g => num(fl(g, 'names')) === 1,
      goal: 'หาค่ายแรกของช่างสำรวจ ทางตะวันออกของธอร์นวอตช์', hint: 'เดินไปที่เครื่องหมายสีฟ้าบนแผนที่โลก',
      async play(g, ctx) {
        await ctx.scene('ค่ายแรก', [tell('กองไฟเย็นสนิท ก้อนหินสามก้อนวางเรียงชี้ไปทางเชิงเขา ใต้ก้อนกลางมีกระดาษพับหนึ่งแผ่น'),
          tell('"วันที่หนึ่ง ดินแถวนี้ร่วนกว่าที่แผนที่เก่าเขียนไว้ พรุ่งนี้จะตั้งค่ายที่ลำธารแห้งทางตะวันออกเฉียงใต้"'), say('sib', 'ลายมือเรียบร้อยดี ตอนเขียนคงยังไม่กลัวอะไร')]);
        set(g, 'names', 2); return 'done' } },
    { id: 'names2', quest: 'ชื่อที่ไม่ได้ลงกลับ', place: 'camp2', placeName: 'ค่ายริมลำธารแห้ง', on: g => num(fl(g, 'names')) === 2,
      goal: 'ตามไปค่ายที่สอง ริมลำธารแห้ง', hint: 'เดินไปที่เครื่องหมายสีฟ้า ทางตะวันออกเฉียงใต้',
      async play(g, ctx) {
        await ctx.scene('ค่ายที่สอง', [tell('เต็นท์ล้มอยู่ข้างหนึ่ง เสบียงหายไปครึ่งถุง มีรอยเท้าเล็กสามนิ้วเต็มไปหมด โคโบลด์มาที่นี่หลังจากเจ้าของค่ายไปแล้ว'),
          tell('"วันที่สาม เจอปากอุโมงค์แล้ว อยู่ตีนผาตรงเหนือค่ายนี้ขึ้นไป ใหญ่กว่าที่เล่ากัน จะย้ายของไปที่เพิงเก่าหน้าปากทาง"'), say('hero', 'ถ้าเขาอยู่ที่เพิงนั้นตั้งแต่วันที่สาม เสบียงคงหมดไปหลายวันแล้ว')]);
        set(g, 'names', 3); return 'done' } },
    { id: 'names3', quest: 'ชื่อที่ไม่ได้ลงกลับ', place: 'mouth', placeName: 'ปากอุโมงค์เก่า', on: g => num(fl(g, 'names')) === 3,
      goal: 'ไปเพิงหน้าปากอุโมงค์เก่า ตีนผาทางตะวันออก', hint: 'มีโคโบลด์อยู่แถวนั้น เตรียมทีมก่อนไป',
      async play(g, ctx) {
        await ctx.scene('ปากอุโมงค์เก่า', [tell('ปากอุโมงค์ถูกหินถล่มปิดจนมิด เสียงเคาะไม้ดังมาจากเพิงข้างๆ เป็นจังหวะช้าๆ เหมือนคนเคาะเพื่อไม่ให้ตัวเองหลับ'), say('sqSurveyor', 'ถ้าเป็นคน ช่วยตอบที! ถ้าไม่ใช่คน ประตูนี้ข้าดันอยู่นะ!')]);
        if (await ctx.battle('kobold', .5, { n: 4, obj: '', scene: 'shedSiege' }) !== 'win') return 'lost';
        await ctx.scene('', [tell('ช่างสำรวจเปิดประตูออกมาทั้งที่ยังถือท่อนไม้ มือสั่น แต่ม้วนแผนที่ใต้แขนไม่ยับเลย'), say('sqSurveyor', 'แปดวัน… ข้านับจากรอยขีดบนฝา ขอบคุณ ข้าคิดว่าไม่มีใครอ่านกระดาษพวกนั้นแล้ว'),
          say('sqSurveyor', 'อุโมงค์นี้ลึกเข้าไปในเขาจริงๆ ข้าวาดได้แค่ช่วงแรกก่อนหินจะลงมา เอาแผนที่ไปให้คนที่ค่ายเถอะ ข้าเดินไหว แต่ขอเดินช้าหน่อย')]);
        set(g, 'names', 4); return 'done' } },
    { id: 'names4', quest: 'ชื่อที่ไม่ได้ลงกลับ', person: 'เรนัลด์', on: g => num(fl(g, 'names')) === 4,
      goal: 'กลับไปหาเรนัลด์ที่ธอร์นวอตช์ แล้วตัดสินใจเรื่องแผนที่', hint: 'เรนัลด์อยู่ที่บ้านผู้ดูแลค่าย',
      async play(g, ctx) {
        await ctx.scene('ชื่อที่ไม่ได้ลงกลับ', [tell('เรนัลด์เลื่อนสมุดมาให้ช่างสำรวจลงชื่อเอง แล้วเป่าหมึกให้แห้งก่อนปิดเล่ม'), say('sqRenald', 'กลับ วันที่แปด เขียนตามนั้นพอ'),
          say('sqRenald', 'ส่วนแผนที่นี่… ตามระเบียบต้องส่งสมาคม เขาจ่ายดี แต่ห้องคัดลอกที่เมืองหลวงไม่เคยเก็บความลับอยู่ ถ้าเจ้าไม่ส่ง ข้าก็จะบอกว่าไม่เคยเห็น')]);
        const v = await ctx.choose('แผนที่ปากอุโมงค์', 'แผนที่ฉบับนี้มีฉบับเดียว จะทำอย่างไรกับมัน', [
          { label: 'ส่งให้สมาคม', value: 'guild', desc: `ได้ ${GOLD.guildMap} เหรียญ และไม้ค้ำ 2 ต้นจากคลังค่าย แต่ข่าวอุโมงค์จะรั่วออกไป` },
          { label: 'ให้เรนัลด์เก็บเงียบไว้', value: 'quiet', desc: 'ไม่ได้เงินค่าแผนที่ ต้องหาไม้ค้ำเองทั้ง 4 ต้น แต่ไม่มีคนนอกรู้ และเรนัลด์จะเตรียมยาไว้ให้' }]);
        if (!v) return 'skip'; set(g, 'map', v); ctx.S.gold += GOLD.names + (v === 'guild' ? GOLD.guildMap : 0); if (v === 'quiet') ctx.S.potions += 3;
        await ctx.scene('', v === 'guild' ? [tell('เรนัลด์ผนึกม้วนแผนที่ด้วยครั่งแดงแล้วส่งให้คนม้า'), say('sqRenald', 'ถึงเมืองหลวงมะรืนนี้ ไม้ค้ำสองต้นในคลังเป็นของเจ้า แล้วถ้าเจอใครในอุโมงค์ก่อนเจ้า ก็อย่าแปลกใจ')]
          : [tell('เรนัลด์สอดแผนที่ไว้ในสมุดลงชื่อ ตรงหน้าของวันที่แปด'), say('sqRenald', 'ไม่มีใครเปิดหน้านี้นอกจากข้า เอายาไปสามขวด ข้าเบิกในชื่อตัวเอง ไม่ต้องคืน')]);
        ctx.toast(`+${GOLD.names + (v === 'guild' ? GOLD.guildMap : 0)} เหรียญ` + (v === 'quiet' ? ' · ยาฟื้นฟู +3' : ' · ไม้ค้ำ 2 ต้น')); set(g, 'names', 5); return 'done' } },

    /* ---------- 2 · Ivy ---------- */
    { id: 'tracks0', quest: 'รอยที่ใหญ่เกินไป', person: 'ไอวี', on: g => at(g, 'signs') && !num(fl(g, 'tracks')), offer: true,
      goal: 'คุยกับไอวีที่ที่พักพรานนำทางในธอร์นวอตช์', hint: 'ไอวีวัดรอยเท้าด้วยเชือกเส้นเดิมมาทั้งเช้า',
      async play(g, ctx) {
        await ctx.scene('รอยที่ใหญ่เกินไป', [tell('ไอวีวางเชือกที่ผูกปมไว้สองปมลงบนโต๊ะ ระยะระหว่างปมยาวกว่าฝ่ามือคุณสองเท่า'), say('sqIvy', 'รอยเท้า ข้างเดียว อยู่ห่างจากเต็นท์ข้าไม่ถึงสิบก้าว'),
          say('sqIvy', 'ข้าตามกวางเข้าไปสองวัน วันที่สามมีอะไรตามข้า ข้าเลยกลับ แต่ถ้าไม่รู้ว่ามันคืออะไร ข้าจะนอนหันหลังให้ป่าไม่ได้อีก'), say('sqIvy', 'ไปดูให้ที รอยเริ่มทางใต้ของค่าย ถ้าหลงก็แค่เสียเวลา รอยไม่หนีไปไหน')]);
        set(g, 'tracks', 1); return 'done' } },
    { id: 'tracks1', quest: 'รอยที่ใหญ่เกินไป', place: 'track1', placeName: 'รอยเท้าแรก', on: g => num(fl(g, 'tracks')) === 1,
      goal: 'หารอยเท้าแรกทางใต้ของธอร์นวอตช์', hint: 'เดินไปที่เครื่องหมายสีฟ้า แล้วดูว่ารอยไปทางไหน',
      async play(g, ctx) {
        const ok = await stretch(g, ctx, 'รอยเท้าแรก', 'รอยใหญ่กดลึกที่ปลายเท้า แล้วขาดหายไปตรงพื้นหิน รอบๆ มีสามอย่างให้ดู', [
          { label: 'รอยกีบกวางที่ลำธาร', value: 'deer', miss: 'กวางตัวหนึ่งกินน้ำอยู่ มันมองคุณแล้วเดินหนีไปเฉยๆ ไม่มีอะไรไล่มันมา คุณย้อนกลับมาที่เดิม' },
          { label: 'เปลือกไม้ถลอกสูงเหนือหัว', value: 'bark' }, { label: 'กิ่งไม้หักบนพื้นทางตะวันตก', value: 'twig', miss: 'กิ่งหักเพราะลม รอยหักเก่าจนมีมอสขึ้นแล้ว คุณย้อนกลับมาที่เดิม' }],
          { id: 'bark', text: 'เปลือกไม้ถลอกเป็นทางสูงกว่าที่คนเอื้อมถึง ตัวที่ทิ้งรอยไม่ได้หายไปไหน มันแค่ขึ้นไปบนต้นไม้ รอยถลอกทอดไปทางตะวันออกเฉียงใต้' });
        if (!ok) return 'skip'; set(g, 'tracks', 2); return 'done' } },
    { id: 'tracks2', quest: 'รอยที่ใหญ่เกินไป', place: 'track2', placeName: 'ลานหินกระเทาะ', on: g => num(fl(g, 'tracks')) === 2,
      goal: 'ตามรอยถลอกบนต้นไม้ไปทางตะวันออกเฉียงใต้', hint: 'เดินไปที่เครื่องหมายสีฟ้า ในป่า',
      async play(g, ctx) {
        const ok = await stretch(g, ctx, 'ลานหินกระเทาะ', 'พื้นลานเต็มไปด้วยเศษหินใหม่ๆ กับเปลือกผลไม้ รอยเท้ามีหลายขนาดปนกัน', [
          { label: 'ตามรอยเท้าคู่ใหญ่ที่สุด', value: 'big', miss: 'รอยใหญ่วนรอบลานแล้วกลับมาที่เดิม มันเดินเฝ้า ไม่ได้เดินไปไหน' },
          { label: 'ตามกองหินที่ซ้อนไว้', value: 'pile', miss: 'หินกองนี้เลือกมาแต่ก้อนพอดีมือ มันเก็บไว้ขว้าง คุณรีบถอยออกมา' }, { label: 'ตามรอยเท้าเล็กที่สุด', value: 'small' }],
          { id: 'small', text: 'รอยเล็กๆ เดินเตาะแตะไปทางเหนือ โดยมีรอยใหญ่เดินขนาบทั้งสองข้าง นี่คือลูกของมัน ไอวีตั้งเต็นท์ใกล้ลูกของมันเกินไปโดยไม่รู้ตัว' });
        if (!ok) return 'skip'; set(g, 'tracks', 3); return 'done' } },
    { id: 'tracks3', quest: 'รอยที่ใหญ่เกินไป', place: 'track3', placeName: 'ผาช่องลม', on: g => num(fl(g, 'tracks')) === 3,
      goal: 'ตามรอยเท้าเล็กไปถึงผาทางตะวันออก', hint: 'ฝูงของมันอยู่ที่นั่น จะไล่หรือจะช่วยก็ได้',
      async play(g, ctx) {
        await ctx.scene('ผาช่องลม', [tell('ฝูงลิงขว้างหินนั่งเบียดกันใต้ผา ตัวใหญ่สุดยืนขวางหน้าลูกตัวหนึ่งไว้ มันไม่ขว้าง มันแค่มอง แล้วหันไปตบหินกองที่ปิดช่องลมบนผา'), say('sib', 'รังมันอยู่ข้างในนั้น หินถล่มปิดทางกลับบ้านของมัน')]);
        const v = await ctx.choose('ฝูงลิงหน้าช่องลม', 'ถ้าฝูงยังอยู่ตรงนี้ คนในค่ายจะเจอมันอีกแน่', [
          { label: 'ไล่ฝูงออกไปด้วยกำลัง', value: 'fought', desc: `ต้องสู้ ได้หนังสัตว์และ ${GOLD.pelts} เหรียญ แต่ช่องลมจะยังถูกปิด` },
          { label: 'ขนหินเปิดช่องลมให้มันกลับรัง', value: 'cleared', desc: 'เสียเวลาครึ่งวัน ไม่ได้เงิน แต่ช่องลมทะลุลงไปในอุโมงค์เก่า ใช้เป็นทางลัดได้' }]);
        if (!v) return 'skip';
        if (v === 'fought') { if (await ctx.battle('rockApe', .5, { n: 4, obj: '', roster: ['rockApe'] }) !== 'win') return 'lost'; ctx.S.gold += GOLD.pelts; ctx.goods('bearPelt', 2); ctx.toast(`+${GOLD.pelts} เหรียญ · หนังสัตว์ ×2`); await ctx.scene('', [tell('ฝูงที่เหลือหนีข้ามสันผาไปทางใต้ ตัวเล็กหันกลับมามองช่องลมที่ปิดอยู่ครั้งหนึ่ง แล้วตามแม่ของมันไป')]) }
        else { ctx.passTime(12); await ctx.scene('', [tell('คุณยกหินก้อนแรกออก ไม่มีตัวไหนขว้าง พอยกก้อนที่ห้า ตัวใหญ่ก็ลงมายกก้อนที่หก กว่าช่องจะเปิดก็เย็นแล้ว'), tell('ฝูงลิงไต่กลับเข้าไปทีละตัว ลมเย็นพัดออกมาจากข้างใน มีกลิ่นสนิมเหล็กปนอยู่ ช่องนี้ลงไปถึงอุโมงค์เก่า')]) }
        set(g, 'apes', v); set(g, 'tracks', 4); return 'done' } },
    { id: 'tracks4', quest: 'รอยที่ใหญ่เกินไป', person: 'ไอวี', on: g => num(fl(g, 'tracks')) === 4,
      goal: 'กลับไปเล่าให้ไอวีฟังที่ธอร์นวอตช์', hint: 'ไอวีอยู่ที่ที่พักพรานนำทาง',
      async play(g, ctx) {
        const f = fl(g, 'apes') === 'fought';
        await ctx.scene('รอยที่ใหญ่เกินไป', [say('hero', 'มันเฝ้าลูก เต็นท์ของเจ้าอยู่ใกล้ลูกมันเกินไป'), tell('ไอวีแก้ปมเชือกออกทีละปมโดยไม่พูดอะไรอยู่ครู่หนึ่ง'), say('sqIvy', 'ข้าล่ามาทั้งชีวิต เพิ่งรู้ว่าวันนั้นข้าเป็นฝ่ายถูกเฝ้า'),
          say('sqIvy', f ? 'พวกมันไปแล้วก็ดี… ค่ายจะได้นอนหลับ แต่ข้าคงไม่ตั้งเต็นท์ตรงนั้นอีกอยู่ดี' : 'เปิดช่องให้มันกลับรังหรือ ดี งั้นข้าจะย้ายเต็นท์เอง ที่ตรงนั้นมีเจ้าของอยู่ก่อนแล้ว')]);
        ctx.S.gold += GOLD.trackThanks; ctx.S.food += 4; ctx.toast(`ไอวีให้เนื้อแห้ง 4 ห่อ และ ${GOLD.trackThanks} เหรียญ`); set(g, 'tracks', 5); return 'done' } },

    /* ---------- 3 · the surveyor ---------- */
    { id: 'timber0', quest: 'ไม้ค้ำสี่ต้น', person: 'ช่างสำรวจ', inn: true, on: g => num(fl(g, 'names')) >= 5 && num(MS()?.flag(g, 'ruinStudy')) >= 3 && !num(fl(g, 'timber')), offer: true,
      goal: 'คุยกับช่างสำรวจที่โรงเตี๊ยมพรานในธอร์นวอตช์', hint: 'ช่างสำรวจลุกเดินได้แล้ว และกางแผนที่เต็มโต๊ะโรงเตี๊ยม',
      async play(g, ctx) {
        const n = timbersLeft(g);
        await ctx.scene('ไม้ค้ำสี่ต้น', [tell('ช่างสำรวจใช้ถ้วยสี่ใบวางแทนไม้ค้ำบนแผนที่ แล้วดึงออกใบหนึ่งให้ดูว่าผ้าปูโต๊ะยุบตรงไหน'), say('sqSurveyor', 'ปากทางเปิดได้ ถ้ามีไม้ค้ำสี่ต้นตั้งตรงนี้ ตรงนี้ แล้วก็สองต้นด้านใน'),
          say('sqSurveyor', 'เพดานมันไม่ได้เกลียดเจ้าหรอก มันแค่หนัก'), say('hero', 'กระท่อมเก่าที่ชายป่ามีคนเคยเรียนหนังสือ อุโมงค์นี้ไปถึงที่ที่คนพวกนั้นมาจากไหม'),
          say('sqSurveyor', 'ถ้าทะลุจริงก็น่าจะใช่ ' + (n === 2 ? 'ได้ไม้จากคลังค่ายมาแล้วสองต้น ขาดอีกสอง' : 'หาไม้มาสี่ต้น') + ' แถวกระท่อมเก่ามีไม้ดี')]);
        set(g, 'timber', 1); return 'done' } },
    { id: 'timber1', quest: 'ไม้ค้ำสี่ต้น', place: 'grove', placeName: 'ดงไม้ข้างกระท่อมเก่า', on: g => num(fl(g, 'timber')) === 1,
      goal: 'หาไม้ค้ำที่ดงไม้ข้างกระท่อมเก่า', hint: 'อยู่ทางตะวันออกของธอร์นวอตช์ ใกล้ค่าย',
      async play(g, ctx) {
        const half = timbersLeft(g) === 2, day = half ? 12 : 24;
        const v = await ctx.choose('ดงไม้ข้างกระท่อมเก่า', 'ต้นไม้ตรงนี้ปลูกเป็นแถวตรง มีคนปลูกไว้ให้ร่มกระท่อมนานแล้ว บนพื้นมีไม้ล้มอยู่บ้าง แต่ต้องเลือกนานกว่าจะได้ท่อนที่ใช้ได้', [
          { label: 'ตัดต้นไม้เป็น', value: 'living', desc: `ใช้เวลา ${day} ชั่วโมง ได้ไม้เนื้อแข็ง ไม้ค้ำทนได้ 2 ครั้ง` },
          { label: 'เก็บเฉพาะไม้ล้ม', value: 'fallen', desc: `ใช้เวลา ${day * 2} ชั่วโมง ไม้ค้ำทนได้ครั้งเดียว แต่แถวไม้ยังอยู่ครบ` }]);
        if (!v) return 'skip'; ctx.passTime(v === 'living' ? day : day * 2); set(g, 'wood', v);
        await ctx.scene('', v === 'living' ? [tell('ขวานลงครั้งแรก นกทั้งดงบินขึ้นพร้อมกัน พอเสร็จงาน แดดก็ส่องถึงผนังกระท่อมเป็นครั้งแรกในรอบหลายปี')] : [tell('คุณพลิกไม้ล้มทีละท่อน เคาะฟังเสียง ทิ้งท่อนที่ผุข้างใน จนได้ครบจำนวนพอดี แถวไม้ข้างกระท่อมยังให้ร่มเหมือนเดิม')]);
        set(g, 'timber', 2); return 'done' } },
    { id: 'timber2', quest: 'ไม้ค้ำสี่ต้น', place: 'mouth', placeName: 'ปากอุโมงค์เก่า', on: g => num(fl(g, 'timber')) === 2,
      goal: 'ขนไม้ไปปากอุโมงค์ แล้วกันช่างสำรวจระหว่างตั้งไม้ค้ำ', hint: 'ต้องสู้ไปพร้อมกับตั้งไม้ค้ำ เตรียมทีมก่อนไป',
      async play(g, ctx) {
        await ctx.scene('ปากอุโมงค์เก่า', [say('sqSurveyor', 'ข้าอ่านรอยร้าว เจ้าตั้งไม้ ถ้าข้าตะโกนว่าแดง ให้ออกมา หรือไม่ก็ค้ำให้ทัน'), tell('เสียงตอกไม้ท่อนแรกดังก้องไปทั้งหุบ แล้วมีเสียงเท้าเล็กๆ ดังตอบกลับมา')]);
        if (await ctx.battle('kobold', .5, { n: 3, obj: '', scene: fl(g, 'wood') === 'living' ? 'mouthPropHard' : 'mouthProp' }) !== 'win') return 'lost';
        await ctx.scene('', [tell('ฝุ่นลงช้าๆ ไม้สี่ต้นยืนนิ่ง ลมจากข้างในพัดผ่านหน้าไป เย็นและมีกลิ่นใบไม้'), say('sqSurveyor', 'กลิ่นใบไม้… มันทะลุ มันทะลุจริงๆ'), say('sqSurveyor', 'ข้าจะเฝ้าปากทางไว้ให้ ข้างในเก่ากว่านี้มาก ไม้ค้ำที่เห็นอย่าไปพิงเล่น')]);
        set(g, 'timber', 3); return 'done' } },

    /* ---------- the tunnel and the school ---------- */
    { id: 'tunnel', quest: 'อุโมงค์เหมืองเก่า', place: 'mouth', placeName: 'อุโมงค์เหมืองเก่า', on: g => num(fl(g, 'timber')) === 3 && !fl(g, 'boss'),
      goal: 'เข้าอุโมงค์เหมืองเก่า แล้วหาทางออกอีกฟากเขา', get hint() { return 'ออกมาพักก่อนได้ สิ่งที่ผ่านแล้วจะจำไว้' },
      async play(g, ctx) { const r = await tunnel(g, ctx); return r === 'win' ? 'done' : r === 'lost' ? 'lost' : 'skip' } },
    { id: 'school', quest: 'อุโมงค์เหมืองเก่า', place: 'mouth', placeName: 'อุโมงค์เหมืองเก่า', on: g => !!fl(g, 'boss') && !fl(g, 'school'),
      goal: 'ลอดอุโมงค์ไปดูอีกฟากของภูเขา', hint: 'ทางเปิดแล้ว ไม่มีศัตรูขวาง',
      async play(g, ctx) { await school(g, ctx); return 'done' } },
    { id: 'again', quest: 'อุโมงค์เหมืองเก่า', place: 'mouth', placeName: 'อุโมงค์เหมืองเก่า', quiet: true, on: g => !!fl(g, 'school'),
      goal: '', hint: '',
      async play(g, ctx) {
        const v = await ctx.choose('อุโมงค์เหมืองเก่า', 'ไม้ค้ำยังยืนอยู่ครบ ลมจากอีกฟากพัดมาเบาๆ', [{ label: 'ลอดไปสำนักอีกฟากเขา', value: 'go', desc: 'ไปกลับ 6 ชั่วโมง พักที่สำนักได้' }]); if (v !== 'go') return 'skip';
        ctx.passTime(6); ctx.rest(); await ctx.scene('สำนักอีกฟากเขา', [fl(g, 'greet') === 'closed' ? say('sqKeeper', 'กล้าไม้แถวหน้าติดดีแล้ว มารดน้ำสิ แล้วค่อยนั่งพัก') : say('sqKeeper', 'ชายังร้อนอยู่ นั่งก่อน บันทึกไม่หนีไปไหน'), tell('คุณได้พักจนหายเหนื่อย แล้วลอดอุโมงค์กลับมา')]); return 'done' } }
  ];

  /* what the caretaker says depends on two things you did: cut the living trees · felled the old tree */
  const greetOf = g => { const n = (fl(g, 'wood') === 'living' ? 1 : 0) + (fl(g, 'boss') === 'fell' ? 1 : 0); return ['open', 'asked', 'closed'][n] };
  async function school(g, ctx) {
    const k = greetOf(g); ctx.passTime(3);
    const L = [tell('อุโมงค์สิ้นสุดที่ม่านรากไม้ แสงสีเขียวลอดเข้ามา ข้างนอกคือป่าใหญ่ ต้นไม้แต่ละต้นกว้างกว่าบ้านทั้งหลัง'), tell('ใต้ร่มไม้มีเรือนไม้เก่าหลังหนึ่ง โต๊ะเรียนวางเรียงกลางแจ้ง มีคนกวาดใบไม้อยู่ และหยุดกวาดเมื่อเห็นคุณ')];
    if (k === 'open') L.push(say('sqKeeper', 'แถวไม้ข้างกระท่อมฝั่งนั้นยังอยู่ครบไหม… ดี แล้วต้นเฒ่าในอุโมงค์ก็ยังหายใจอยู่ ข้าได้ยินจากราก'), say('sqKeeper', 'เข้ามาข้างในเถอะ สำนักของ Naera ไม่มีประตู มีแต่คนที่ถอดรองเท้าก่อนหรือไม่ถอด'));
    else if (k === 'asked') L.push(say('sqKeeper', fl(g, 'boss') === 'fell' ? 'รากในอุโมงค์เงียบไปเมื่อวาน ต้นนั้นแก่กว่าสำนักนี้' : 'ลมพากลิ่นไม้สดมาจากฝั่งนั้น แถวไม้ข้างกระท่อมใช่ไหม'), say('sqKeeper', 'เจ้าอ่านบันทึกได้ แต่บอกข้าก่อนว่าทำไม'), say('hero', 'เราต้องผ่านมาให้ได้ และไม่รู้ว่ามีทางอื่นอีกไหม'), say('sqKeeper', 'อืม… อย่างน้อยเจ้าก็ไม่โกหก นั่งลงสิ'));
    else L.push(say('sqKeeper', 'แถวไม้ข้างกระท่อม แล้วก็ต้นเฒ่าในอุโมงค์ ทั้งสองอย่างในเดือนเดียว'), say('sqKeeper', 'ข้าจะเอาบันทึกออกมาให้อ่านที่ลานนี้ เรือนไม่เปิดให้ ก่อนกลับ ช่วยปลูกกล้าสี่ต้นตรงแนวรั้วด้วย'), tell('คุณปลูกกล้าไม้จนมือเปื้อนดินทั้งสองข้าง ผู้ดูแลยืนดูอยู่เงียบๆ จนต้นสุดท้าย'));
    L.push(say('hero', 'ท่านคือ Naera หรือ'), say('sqKeeper', 'เปล่า Naera จากไปนานก่อนครูของครูข้าจะเกิด ข้าแค่รับไม้กวาดต่อมา'),
      tell('บันทึกแผ่นที่สี่ต่อกับสามแผ่นในกระท่อมชายป่าพอดี: "ผู้ใดผูกสิ่งหนึ่งไว้ ต้องเป็นผู้ที่คลายมันได้ด้วย ถ้าคลายไม่เป็น อย่าเพิ่งผูก"'), say('sib', 'ฟังเหมือนพูดเรื่องราก… หรือเรื่องอื่นด้วยก็ไม่รู้'));
    if (k === 'open') L.push(say('sqKeeper', 'เอายานี่ไป แล้วเอาคำนั้นไปด้วย คำหนักกว่า'));
    L.push(say('sqKeeper', 'ลึกเข้าไปในป่ากว่านี้ ยังไม่ใช่ทางของเจ้าตอนนี้ กลับไปทำเรื่องที่ค้างให้เสร็จก่อน'));
    await ctx.scene('สำนักอีกฟากเขา', L); set(g, 'greet', k); MS().set(g, 'ruinStudy', num(MS().flag(g, 'ruinStudy')) + 1);
    ctx.S.gold += 100; if (k === 'open') ctx.S.potions += 3; ctx.goods('herb', 4); ctx.passTime(3); ctx.rest();
    ctx.toast('ได้ความรู้จากบันทึกแผ่นที่สี่ · +100 เหรียญ · สมุนไพร ×4' + (k === 'open' ? ' · ยาฟื้นฟู +3' : '')); set(g, 'school', true);
  }

  /* the tunnel: a hand-made layout for the area walker (js/world-map.js areaExplore) */
  const TUNNEL = ['#############', '#############', '###....######', '##.###..#####', '...####......', '##.###..#.###', '###....##.###', '#############', '#############'];
  async function tunnel(g, ctx) {
    const spots = [], win = r => r === 'win' ? 'gone' : r === 'lose' ? 'finish:lost' : 'back';
    if (!fl(g, 'rail')) spots.push({ c: 5, r: 6, icon: '⚔', foe: true, name: 'โถงรางเก่า', async run() {
      const leak = fl(g, 'map') === 'guild', r = await ctx.battle('kobold', .6, { n: 3, obj: '', cave: true, scene: leak ? 'railHallLeak' : 'railHall' }); if (r !== 'win') return win(r);
      const buried = !!ctx.last()?.buried; set(g, 'rail', buried ? 'buried' : 'clean');
      if (buried) ctx.say('ลังเก่าอยู่ใต้กองหิน เก็บอะไรไม่ได้แล้ว'); else { ctx.S.gold += 90; ctx.S.potions += 1; ctx.goods('oldCoin', 3); ctx.say('เปิดลังเก่า · <b>+90 เหรียญ</b> · เหรียญเก่า ×3 · ยาฟื้นฟู +1') }
      return 'gone' } });
    if (!fl(g, 'shaft')) spots.push({ c: 5, r: 2, icon: '🐾', name: 'ช่องลม', async run() {
      if (fl(g, 'apes') !== 'cleared') { ctx.say(fl(g, 'apes') === 'fought' ? 'หินยังปิดช่องลมอยู่ ไม่มีใครอยู่หลังมันอีกแล้ว ต้องไปทางโถงราง' : 'หินถล่มปิดช่องลมจากข้างบน ขนจากฝั่งนี้ไม่ไหว ต้องไปทางโถงราง'); return 'back' }
      set(g, 'shaft', true); await ctx.scene('ช่องลม', [tell('ลิงขว้างหินสิบกว่าตัวเกาะอยู่ตามผนังช่องลม ไม่มีตัวไหนหยิบหิน ตัวใหญ่ขยับตัวหลบให้พอเดินผ่าน'), tell('ลูกตัวเล็กเดินตามมาสามก้าว แล้ววิ่งกลับไปหาแม่')]); return 'gone' } });
    if (!fl(g, 'rest')) spots.push({ c: 8, r: 4, icon: '⛺', name: 'ห้องพักคนงาน', async run() {
      await ctx.scene('ห้องพักคนงาน', [tell('แคร่ไม้เก่าเรียงเป็นแถวสิบสองแคร่ แคร่สุดท้ายไม่มีรอยยุบเลย บนผนังมีรอยขีดนับวันยาวจนเกือบถึงประตู แล้วหยุดกลางแถว'), tell('ใต้รอยขีดมีตัวหนังสือสลัก: "ค้ำก่อนขุด ขุดแล้วพัก อย่าให้ใครอยู่เวรคนเดียว"')]);
      set(g, 'rest', true); const v = await ctx.choose('ห้องพักคนงาน', 'ที่นี่ปลอดภัย ถ้าแพ้ข้างหน้า กลับเข้าอุโมงค์มาจะเริ่มจากห้องนี้', [{ label: 'พักที่นี่ 6 ชั่วโมง', value: 'rest', desc: 'ใช้เสบียง 2 · ทีมฟื้นเต็ม', disabled: ctx.S.food < 2 }, { label: 'ไปต่อ เก็บเสบียงไว้', value: 'go' }]);
      if (v === 'rest') { ctx.S.food -= 2; ctx.passTime(6); ctx.rest(); ctx.say('พักเต็มอิ่ม ทีมฟื้นเต็ม') } return 'gone' } });
    spots.push({ c: 9, r: 6, icon: '▦', name: 'ปล่องที่ปิดผนึก', async run() {
      await ctx.scene('ปล่องที่ปิดผนึก', [tell('ปล่องดิ่งถูกปิดด้วยหินแผ่นเดียว ขอบหินอุดแน่นจนสอดมีดไม่เข้า มีรอยมือหลายคู่กดไว้ในปูนตอนยังไม่แห้ง'), tell('ตัวหนังสือบนแผ่นหินสั้นมาก: "ลึกกว่านี้เราไม่ขุด"'), ...(fl(g, 'seal') ? [] : [say('sib', 'คนสมัยก่อนขุดทะลุทั้งภูเขา แต่หยุดตรงนี้… แล้วที่อื่นเขาหยุดกันหรือเปล่า')])]); set(g, 'seal', true); return 'back' } });
    spots.push({ c: 12, r: 4, icon: '☠', foe: true, name: 'โถงรากไม้', async run() {
      if (!fl(g, 'bossSeen')) { await ctx.scene('โถงรากไม้', [tell('รากไม้หนาเท่าลำตัวคนแทงทะลุหินลงมาเต็มโถง แสงสีเขียวลอดมาจากหลังลำต้น อีกฟากของภูเขาอยู่ตรงนั้นเอง'), say('sib', 'ถ้าโค่นมัน เพดานก็ลงมาด้วย… ถ้าเราค้ำแทนมันล่ะ มันจะยอมปล่อยไหม')]); set(g, 'bossSeen', true) }
      const r = await ctx.battle('treant', 1, { boss: true, cave: true, scene: fl(g, 'wood') === 'fallen' ? 'rootHallSoft' : 'rootHall' }); if (r !== 'win') return win(r);
      const by = ctx.last()?.wonBy === 'shore' ? 'shore' : 'fell'; set(g, 'boss', by);
      if (by === 'fell') { ctx.wood(8); ctx.toast('ไม้เก่าแก่ ×8'); await ctx.scene('โถงรากไม้', [tell('ลำต้นล้มช้ามากจนได้ยินเสียงเสี้ยนไม้ขาดทีละเส้น พอฝุ่นลง ช่องออกก็กว้างพอให้เกวียนผ่าน'), tell('ข้างนอกนั้น ป่าทั้งผืนเงียบไปครู่หนึ่ง เหมือนมีคนกลั้นหายใจ')]) }
      else await ctx.scene('โถงรากไม้', [tell('รากคลายออกทีละเส้น เบาจนไม้ค้ำไม่ขยับเลย เจ้าไม้เฒ่าขดรากเข้าหาลำต้น เหมือนคนที่วางของหนักลงได้เสียที'), tell('ช่องแคบข้างลำต้นเปิดออก สัตว์เล็กๆ สองสามตัวโผล่มาดูคุณจากข้างนอก แล้วไม่หนี')]);
      return 'finish:win' } });
    return ctx.area({ title: 'อุโมงค์เหมืองเก่า', sub: 'เชิงเขาตะวันออกของธอร์นวอตช์', biome: 'mine', seed: 7117, dang: .6, foes: ['kobold'], map: TUNNEL, spots, start: fl(g, 'rest') ? { c: 7, r: 4 } : null });
  }

  /* ---------- reading ---------- */
  const steps = g => { if (!MS() || !g?.village || g.village.story?.mode === 'active') return []; try { return STEPS.filter(s => s.on(g)) } catch (e) { return [] } };
  const inTown = (g, town) => town === TOWN ? steps(g).filter(s => s.person) : [];
  const places = g => steps(g).filter(s => s.place).map(s => ({ id: s.id, key: s.place, name: s.placeName, quiet: !!s.quiet, step: s }));
  /* the tracker lists quests that were taken; an offer shows only as a ◇ at the person in town */
  const trackers = g => steps(g).filter(s => !s.quiet && !s.offer).map(s => ({ id: s.id, title: s.quest, goal: s.goal, hint: s.hint, town: s.person ? TOWN : null, townName: s.person ? TOWN_NAME : null, place: s.place || null }));
  async function play(g, step, ctx) { return step.play(g, ctx) }

  /* what Renald and Ivy say afterwards (they replace nothing, they join the lines of js/settlements.js) */
  function lines(g, name) {
    const b = fl(g, 'boss'), L = [];
    if (name === 'เรนัลด์') { if (num(fl(g, 'names')) >= 5) L.push('ช่างสำรวจลงชื่อกลับด้วยมือตัวเอง หน้านั้นข้าพับมุมไว้'); if (fl(g, 'map') === 'guild') L.push('สมาคมส่งใบเสร็จมาแล้ว ข่าวก็มาพร้อมกัน มีคนแปลกหน้าถามทางไปปากอุโมงค์สองรายแล้ว');
      if (b === 'fell') L.push('ตั้งแต่ต้นเฒ่าล้ม ลมจากอุโมงค์แรงขึ้น หมาในค่ายเห่าไปทางนั้นทุกคืน'); if (b === 'shore') L.push('ข้าลงชื่อต้นไม้นั่นไว้ในสมุดด้วย ช่องออก เขียนว่า ยังอยู่') }
    if (name === 'ไอวี') { if (fl(g, 'apes') === 'cleared') L.push('เช้านี้มีผลไม้วางอยู่หน้าเต็นท์ข้าสามลูก ข้าไม่ถามว่าใครวาง'); if (fl(g, 'apes') === 'fought') L.push('ป่าทางใต้เงียบดี เงียบจนข้าได้ยินเสียงตัวเองเดิน'); if (b === 'fell') L.push('รอยเท้าใหม่จากฝั่งตะวันออกลึกกว่าเดิม ตัวไหนก็ตามที่เดินมา มันกำลังหงุดหงิด') }
    return L;
  }
  function epilogue(g) {
    const b = fl(g, 'boss'); if (!b) return [];
    return [{ who: null, text: b === 'fell' ? 'อุโมงค์ใต้เขาตะวันออกกว้างพอให้เกวียนผ่าน คนเริ่มข้ามไปมา แต่ป่าอีกฟากไม่เคยเงียบอีกเลยหลังจากต้นเฒ่าล้ม' : 'เจ้าไม้เฒ่าใต้เขาตะวันออกผลิใบอ่อนในที่ที่แดดส่องไม่ถึง ไม้ค้ำสี่ต้นที่ปากทางยังมีคนมาเปลี่ยนให้ทุกปี' }];
  }
  const api = { STEPS, SPEAKERS, PLACES, TUNNEL, TOWN, steps, inTown, places, locate, trackers, play, lines, epilogue, greetOf, tunnel, flag: fl };
  root.SideQuests = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
