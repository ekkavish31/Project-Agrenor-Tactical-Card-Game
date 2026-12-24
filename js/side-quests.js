/* v98.1587 · SIDE QUESTS — optional quests round the towns. Phase 1 (approved by the creator 23 Dec 2026): "ธอร์นวอตช์และอุโมงค์เหมืองเก่า".
   Three quests open the old mine's tunnel, the tunnel ends at the old tree, and behind it stands Naera's school.
     names   ชื่อที่ไม่ได้ลงกลับ (Renald)  → map: guild | quiet     (guild = money, 2 timbers, but bandits in the rail hall)
     tracks  รอยที่ใหญ่เกินไป (Ivy)       → apes: fought | cleared  (cleared = the air shaft is a way round the rail hall)
     timbers ไม้ค้ำสี่ต้น (the surveyor)   → wood: living | fallen   (living = timbers hold 2 blows, the caretaker minds)
     tunnel  the dungeon                  → boss: fell | shore      (lasting; Phase 4 reads it)
     school  Naera's school               → schoolStudy + 1 ruinStudy (the endings count it as knowledge)
   v98.1598 · Phase 2 set 1 (stories, choices and results approved by the creator 24 Dec 2026; the wording is a proposal): Fernvale and Brookmere. Offered after the prologue until the stage 'release'.
     rice    กระสอบที่เบาลง (Oren)        → driver: caught | freed  (caught = food back at once, but the yard is alert · freed = the back door, no yard) · mill: fell | talk (how the boss ended; he lives) · millEnd: law | repay
     letters จดหมายที่โจไม่ได้ส่ง (Joe)     → letters: sent | told    (sent = Greta visits Fernvale · told = Joe goes to see her)
     bees    รังที่ย้ายหนี (Odric)         → hive: all | share       (all = honey ×.75 at the pedlar's · share = no bears round the hollow, calmNear)
     seeds   เมล็ดพันธุ์สองหมู่บ้าน (Anna)   → convoy: chase | stay    (chase = every sack · stay = the driver counts the guards of the mill for you, seedsBack in its store)
   A step's town: step.town (default thornwatch). villager: 'oren' | 'joe' = a Fernvale villager — ◆ over them in the village (js/story-quests.js), not on the town's list. step.location = the picture behind the talk (js/dialogue-backdrops.js).
   Nothing here blocks the main story. A lost fight keeps the step. NEW people (creator gives name + picture): surveyor · caretaker · the cart driver · the seed driver · the head of the bandits — shown by their role until then.
   Pure, no DOM (tools/test-side-quests.cjs). Flags live in MainStory flags as sq_<key>.
   API: STEPS · steps(g) · inTown(g, town) · places(g) → [{id,key,name}] · locate(world, G, key) → hex · trackers(g) · play(g, step, ctx) · lines(g, name) · epilogue(g) · tunnel(g, ctx)
     ctx = { S, scene(title, pages), choose(title, text, options), battle(foe, dang, o) → 'win'|…, last() → the fight's result, passTime(h), toast, log, wood(n), area(o) } */
(function (root) {
  'use strict';
  const MS = () => root.MainStory, num = x => Number.isFinite(+x) ? +x : 0;
  const fl = (g, k) => MS()?.flag(g, 'sq_' + k), set = (g, k, v) => MS()?.set(g, 'sq_' + k, v), at = (g, id) => !!MS()?.atLeast(g, id);
  const TOWN = 'thornwatch', HOME = 'fernvale', TOWNS = { thornwatch: 'ธอร์นวอตช์', fernvale: 'เฟิร์นเวล', brookmere: 'บรู๊คเมียร์', willowshore: 'วิลโลว์ชอร์' };
  const townOf = s => s.town || TOWN;
  /* the first quests of the game are offered once the prologue is over, until the war moves (from 'release' on the crossroads granaryAsk / brookBees tell about the same people) */
  const early = g => at(g, 'free') && !at(g, 'release');
  /* Joe may be away with the army (js/village-life.js drafted) */
  const joeHere = g => !root.VillageLife?.drafted?.('joe', g);
  /* who speaks: name on screen (no pictures yet) */
  const SPEAKERS = { sqRenald: { name: 'เรนัลด์', color: '#d8c08a' }, sqIvy: { name: 'ไอวี', color: '#9fcf8f' }, sqSurveyor: { name: 'ช่างสำรวจ', color: '#e0b48a' }, sqKeeper: { name: 'ผู้ดูแลสำนัก', color: '#b8d8d0' },
    sqAnna: { name: 'ผู้ใหญ่บ้านแอนนา', color: '#e6c87a' }, sqOdric: { name: 'ลุงโอดริก', color: '#e8b45a' }, sqGreta: { name: 'ป้ากรีตา', color: '#9fc8e0' }, sqCarter: { name: 'คนขับเกวียน', color: '#c9b090' }, sqSeedman: { name: 'คนขับเกวียนเมล็ดพันธุ์', color: '#c8d090' }, sqBoss: { name: 'หัวหน้าโจร', color: '#d89080' } };
  const say = (who, text) => ({ who, text }), tell = text => ({ who: null, text });
  const GOLD = { guildMap: 180, pelts: 120, trackThanks: 40, names: 60, rice: 80, law: 120, letters: 30, bees: 40, seedsAll: 70, seedsHalf: 40 };
  /* [columns east, rows south, the town it is counted from (default thornwatch)]; locate() takes the nearest free walkable hex */
  const PLACES = { camp1: [4, -2], camp2: [9, 3], mouth: [14, 0], track1: [3, 4], track2: [8, 6], track3: [13, 3], grove: [5, 1],
    cartTrack: [-3, -2, HOME], cartStop: [-7, 2, HOME], mill: [-10, 1, HOME], ambush: [-16, -1, HOME], hive: [-6, 6, 'brookmere'] };
  /* the hex of a town; Fernvale is the map's home, not one of world.towns */
  const base = (world, id) => id === HOME ? world?.home : (world?.towns || []).find(t => t.id === id);
  function locate(world, G, key) {
    const o = PLACES[key], tw = o && base(world, o[2] || TOWN); if (!tw) return null;
    const c0 = { c: tw.c + o[0], r: tw.r + o[1] }, ok = t => t && G.stepCost(t) < Infinity && !t.poi && !t.enc && !(t.c === world.home?.c && t.r === world.home?.r);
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
        ctx.passTime(6); ctx.rest(); await ctx.scene('สำนักอีกฟากเขา', [fl(g, 'greet') === 'closed' ? say('sqKeeper', 'กล้าไม้แถวหน้าติดดีแล้ว มารดน้ำสิ แล้วค่อยนั่งพัก') : say('sqKeeper', 'ชายังร้อนอยู่ นั่งก่อน บันทึกไม่หนีไปไหน'), tell('คุณได้พักจนหายเหนื่อย แล้วลอดอุโมงค์กลับมา')]); return 'done' } },

    /* ========== Phase 2 set 1 · Fernvale and Brookmere ========== */
    /* ---------- rice · Oren ---------- */
    { id: 'rice0', quest: 'กระสอบที่เบาลง', person: 'ผู้ใหญ่บ้านโอเรน', town: HOME, villager: 'oren', location: 'granary', on: g => early(g) && !num(fl(g, 'rice')), offer: true,
      goal: 'คุยกับผู้ใหญ่บ้านโอเรนในเฟิร์นเวล', hint: 'โอเรนชั่งกระสอบข้าวใบเดิมเป็นรอบที่สาม',
      async play(g, ctx) {
        await ctx.scene('กระสอบที่เบาลง', [tell('โอเรนยกกระสอบขึ้นตาชั่ง อ่านตัวเลข แล้วยกลงมาชั่งใหม่ ในมือมีกระดาษที่จดเลขไว้สามแถว'),
          say('elder', 'เดือนก่อนกระสอบนี้หนักกว่านี้ ไม่ได้หายทั้งใบ แค่เบาลงใบละกำมือสองกำมือ ถ้าไม่ชั่งก็ไม่มีใครรู้'), say('hero', 'หนูหรือเปล่า'),
          say('elder', 'หนูไม่เย็บปากกระสอบคืนให้'), tell('รอยเย็บใหม่ใช้ด้ายคนละสี นอกประตูหลังยุ้งมีรอยล้อเกวียนแคบๆ มุ่งไปทางตะวันตก'),
          say('elder', 'ข้าไม่อยากให้คนในหมู่บ้านมองหน้ากันเอง ตามรอยนั้นไปดูให้ที รู้แล้วค่อยกลับมาบอก')]);
        set(g, 'rice', 1); return 'done' } },
    { id: 'rice1', quest: 'กระสอบที่เบาลง', place: 'cartTrack', placeName: 'รอยล้อเกวียน', location: 'road', on: g => num(fl(g, 'rice')) === 1,
      goal: 'ตามรอยล้อเกวียนออกไปทางตะวันตกของเฟิร์นเวล', hint: 'เดินไปที่เครื่องหมายสีฟ้า แล้วดูว่ารอยไหนคือเกวียนของคนขโมยข้าว',
      async play(g, ctx) {
        const ok = await stretch(g, ctx, 'ทางแยกรอยล้อ', 'รอยล้อหลายคันตัดกันตรงนี้ เกวียนที่ต้องการบรรทุกข้าวหนัก และออกจากยุ้งตอนกลางคืน', [
          { label: 'รอยตื้น มีฟางหล่นตามทาง', value: 'hay', miss: 'รอยพาไปถึงกองฟางของคนเลี้ยงแกะ เขาโบกมือให้ คุณโบกตอบแล้วย้อนกลับมาที่เดิม' },
          { label: 'รอยลึก มีรอยเท้าคนเดินนำหน้าล้อ', value: 'deep' }, { label: 'รอยลึก เลี้ยวกลับเข้าถนนใหญ่', value: 'road', miss: 'รอยขึ้นถนนใหญ่แล้วไปปนกับเกวียนพ่อค้าหลายสิบคัน คนที่ไม่อยากให้ใครเห็นคงไม่ไปทางนี้ คุณย้อนกลับมาที่เดิม' }],
          { id: 'deep', text: 'มีคนเดินนำหน้าเกวียนเพื่อคลำทาง เพราะไม่กล้าจุดตะเกียง รอยเลี้ยวเข้าป่าทางตะวันตก ข้างทางมีเมล็ดข้าวหล่นอยู่สามเม็ด' });
        if (!ok) return 'skip'; set(g, 'rice', 2); return 'done' } },
    { id: 'rice2', quest: 'กระสอบที่เบาลง', place: 'cartStop', placeName: 'เกวียนในป่า', location: 'forest', on: g => num(fl(g, 'rice')) === 2,
      goal: 'ตามรอยเข้าป่าทางตะวันตก หาเกวียนคันนั้น', hint: 'มีคนคุมเกวียนอยู่ เตรียมทีมก่อนไป',
      async play(g, ctx) {
        if (!fl(g, 'cartWon')) {
          await ctx.scene('เกวียนในป่า', [tell('เกวียนจอดใต้ร่มไม้ ชายคนหนึ่งนั่งเย็บปากกระสอบด้วยด้ายสีแดง อีกสามคนยืนเร่งอยู่ข้างหลัง'), say('sqCarter', 'ข้าขับอย่างเดียว ข้าบอกแล้วว่าขอขับอย่างเดียว')]);
          if (await ctx.battle('bandit', .3, { n: 3, obj: '', roster: ['bandit'] }) !== 'win') return 'lost'; set(g, 'cartWon', true);
          await ctx.scene('', [tell('คนคุมเกวียนทิ้งอาวุธวิ่งหายเข้าป่า คนขับเกวียนยังนั่งอยู่ที่เดิม เข็มยังคาอยู่ในกระสอบ'),
            say('sqCarter', 'ข้าวไปโรงสีเก่าบนเนิน ที่นั่นมีคนอยู่เป็นสิบ ข้าติดหนี้เขา เขาให้ใช้คืนเป็นเที่ยวเกวียน เหลืออีกหกเที่ยว')]) }
        const v = await ctx.choose('คนขับเกวียน', 'เขาไม่ได้หนี และไม่ได้ขอร้อง แค่มองกระสอบที่เย็บค้างไว้', [
          { label: 'จับส่งให้โอเรน พร้อมข้าวคันนี้', value: 'caught', desc: 'ข้าวคันนี้กลับถึงยุ้งทันที ได้เสบียง 6 ห่อ แต่พวกในโรงสีจะรู้ตัวว่าเกวียนไม่กลับมา' },
          { label: 'ปล่อยเขาไป แลกกับทางเข้าหลังโรงสี', value: 'freed', desc: 'ข้าวคันนี้ยังไม่ได้คืน แต่ได้ทางเข้าที่ไม่มียาม ไม่ต้องผ่านลานเกวียน' }]);
        if (!v) return 'skip'; set(g, 'driver', v);
        if (v === 'caught') { ctx.passTime(4); ctx.S.food += 6; ctx.rep('village', 1, 'เอาข้าวคืนมาหนึ่งเกวียน'); ctx.toast('ข้าวหนึ่งเกวียนกลับถึงยุ้ง · เสบียง +6');
          await ctx.scene('', [tell('โอเรนรับกระสอบคืนทีละใบ แล้วรับคนขับไว้เป็นใบสุดท้าย เขาหาชามข้าวต้มให้ก่อนจะถามอะไร'), say('elder', 'นั่งก่อน ข้าจะถามพรุ่งนี้ คืนนี้กินให้อิ่ม'), tell('บนเนินทางตะวันตก มีไฟดวงหนึ่งสว่างขึ้นหน้าโรงสี แล้วตามด้วยดวงที่สอง')]) }
        else await ctx.scene('', [say('sqCarter', 'หลังโรงสีมีช่องเทแกลบ แผ่นไม้แผ่นที่สามไม่ได้ตอกตะปู ข้าเป็นคนถอนเอง เผื่อวันหนึ่งจะกล้าหนี'), tell('เขาปลดม้าออกจากเกวียน แล้วเดินจูงมันไปทางใต้ ไม่ได้ขี่ เหมือนยังไม่แน่ใจว่าตัวเองไปได้จริงๆ')]);
        set(g, 'rice', 3); return 'done' } },
    { id: 'rice3', quest: 'กระสอบที่เบาลง', place: 'mill', placeName: 'โรงสีเก่า', location: 'supply-warehouse', on: g => num(fl(g, 'rice')) === 3,
      goal: 'บุกโรงสีเก่าบนเนินทางตะวันตกของเฟิร์นเวล', hint: 'เหมาะกับเลเวล 4 ขึ้นไป · การ์ดที่มีรูประฆังทำให้เกิดเสียง เสียงดังครบแล้วยามจะเรียกพวก',
      async play(g, ctx) { const r = await millArea(g, ctx); return r === 'win' ? 'done' : r === 'lost' ? 'lost' : 'skip' } },
    { id: 'rice4', quest: 'กระสอบที่เบาลง', place: 'mill', placeName: 'โรงสีเก่า', location: 'supply-warehouse', on: g => num(fl(g, 'rice')) === 4,
      goal: 'ตัดสินใจเรื่องหัวหน้าโจรที่โรงสีเก่า', hint: 'เขานั่งรออยู่ในคลัง ไม่ได้หนีไปไหน',
      async play(g, ctx) { return await millDecide(g, ctx) ? 'done' : 'skip' } },
    { id: 'rice5', quest: 'กระสอบที่เบาลง', person: 'ผู้ใหญ่บ้านโอเรน', town: HOME, villager: 'oren', location: 'granary', on: g => num(fl(g, 'rice')) === 5,
      goal: 'กลับไปบอกผู้ใหญ่บ้านโอเรนที่เฟิร์นเวล', hint: 'มองหา ◆ เหนือโอเรนในหมู่บ้าน',
      async play(g, ctx) {
        const law = fl(g, 'millEnd') === 'law', caught = fl(g, 'driver') === 'caught';
        await ctx.scene('กระสอบที่เบาลง', [tell('โอเรนชั่งกระสอบใบเดิมอีกครั้ง คราวนี้เขาอ่านตัวเลขออกเสียงให้คนในยุ้งได้ยิน'),
          say('elder', law ? 'ทหารรับตัวไปแล้ว ข้าเขียนในใบส่งตัวว่าไม่มีใครตาย จะได้ไม่ต้องมีใครตายเพิ่ม' : 'ให้เขาขนข้าวมาคืนเองหรือ… ถ้าเขามาครบเดือน ข้าจะเลิกนับกระสอบต่อหน้าเขา'),
          say('elder', caught ? 'ส่วนคนขับ ข้าให้เขาอยู่ช่วยยุ้ง เขาเย็บปากกระสอบได้ดีกว่าใคร แต่ข้าเปลี่ยนด้ายให้เป็นสีเดียวกันแล้ว' : 'มีคนวางเข็มเย็บกระสอบกับด้ายแดงไว้หน้ายุ้งเมื่อเช้า ไม่มีชื่อ ข้าเดาว่าเจ้ารู้ว่าของใคร')]);
        ctx.S.gold += GOLD.rice; ctx.S.food += 6; ctx.rep('village', 2, 'ตามข้าวคืนให้เฟิร์นเวล'); ctx.toast(`+${GOLD.rice} เหรียญ · เสบียง +6`); set(g, 'rice', 6); return 'done' } },

    /* ---------- letters · Joe ---------- */
    { id: 'letters0', quest: 'จดหมายที่โจไม่ได้ส่ง', person: 'โจ', town: HOME, villager: 'joe', location: 'square', on: g => early(g) && joeHere(g) && !num(fl(g, 'joe')), offer: true,
      goal: 'คุยกับโจในเฟิร์นเวล', hint: 'โจเลิกเล่าเรื่องปลามาสองวันแล้ว',
      async play(g, ctx) {
        await ctx.scene('จดหมายที่โจไม่ได้ส่ง', [tell('โจหยิบกล่องเหยื่อขึ้นมาเปิด ข้างในไม่มีเหยื่อ มีจดหมายห้าฉบับผูกด้วยเอ็นตกปลา'), say('joe', 'ปีละฉบับ เขียนถึงป้ากรีตาที่วิลโลว์ชอร์ ไม่ได้ส่งสักฉบับ'), say('hero', 'ทำไมไม่ส่ง'),
          say('joe', 'วันที่ข้าออกมา ข้าบอกป้าว่าจะกลับไปด้วยเรือของตัวเอง ป่านนี้ข้ายังยืมเรือคนอื่นอยู่เลย'), say('joe', 'ปลาตัวเท่าเรือน่ะข้าโม้ได้ แต่กับป้า ข้าโม้ไม่ออก เจ้าผ่านไปทางนั้นก็ช่วยเอาไปที จะให้หรือไม่ให้ เจ้าดูหน้าป้าก่อนแล้วกัน')]);
        set(g, 'joe', 1); return 'done' } },
    { id: 'letters1', quest: 'จดหมายที่โจไม่ได้ส่ง', person: 'ป้ากรีตา', town: 'willowshore', on: g => num(fl(g, 'joe')) === 1,
      goal: 'เอาจดหมายของโจไปหาป้ากรีตาที่วิลโลว์ชอร์', hint: 'ป้ากรีตาขายปลาอยู่ที่วิลโลว์ชอร์',
      async play(g, ctx) {
        await ctx.scene('ป้ากรีตา', [tell('กรีตาขอดเกล็ดปลาไปคุยไป มีดหยุดกลางตัวปลาเมื่อได้ยินชื่อโจ'), say('sqGreta', 'เขายังกินข้าวตรงเวลาไหม'), say('hero', 'กินที่โรงแรมทุกเย็น กับเรื่องปลาที่ยาวขึ้นทุกวัน'), say('sqGreta', 'งั้นก็ยังเป็นคนเดิม… แล้วทำไมไม่กลับมาบ้าน')]);
        const v = await ctx.choose('จดหมายห้าฉบับ', 'จดหมายอยู่ในกระเป๋า เอ็นที่ผูกไว้ยังไม่เคยแก้', [
          { label: 'ยื่นจดหมายให้ทั้งห้าฉบับ', value: 'sent', desc: 'กรีตาจะได้อ่านคำของโจเอง แล้วเธอจะเป็นฝ่ายเดินทางไปเฟิร์นเวล' },
          { label: 'เล่าให้ฟังเอง แล้วเอาจดหมายไปคืนโจ', value: 'told', desc: 'โจจะรู้ว่าป้าไม่ได้โกรธ แล้วเขาจะเป็นฝ่ายเดินทางมาหาเธอเอง' }]);
        if (!v) return 'skip'; set(g, 'letters', v);
        await ctx.scene('', v === 'sent' ? [tell('กรีตาเช็ดมือสองรอบก่อนรับ เธอไม่แก้เอ็น แต่ค่อยๆ ดึงฉบับแรกออกมาทั้งอย่างนั้น'), say('sqGreta', 'เรือหรือ… ห้าปีนี่เพราะเรือหรือ'), say('sqGreta', 'บอกเขาว่าไม่ต้องหาเรือแล้ว ข้าเดินเป็น')]
          : [tell('คุณเล่าเรื่องกล่องเหยื่อ เรื่องเรือ และเรื่องห้าปี โดยไม่บอกว่าจดหมายอยู่ในกระเป๋า'), say('sqGreta', 'เด็กโง่ ข้าขายปลา ข้าไม่ได้ขาดเรือ'), say('sqGreta', 'เอาปลาแห้งนี่ไปให้เขา แล้วบอกว่าถ้าอยากกินสดๆ ต้องมาเอง')]);
        if (v === 'told') { ctx.S.food += 2; ctx.toast('ปลาแห้งของกรีตา · เสบียง +2') } set(g, 'joe', 2); return 'done' } },
    { id: 'letters2', quest: 'จดหมายที่โจไม่ได้ส่ง', person: 'โจ', town: HOME, villager: 'joe', location: 'square', on: g => num(fl(g, 'joe')) === 2 && joeHere(g),
      goal: 'กลับไปบอกโจที่เฟิร์นเวล', hint: 'มองหา ◆ เหนือโจในหมู่บ้าน',
      async play(g, ctx) {
        await ctx.scene('จดหมายที่โจไม่ได้ส่ง', fl(g, 'letters') === 'sent' ? [say('hero', 'ป้าอ่านแล้ว ทั้งห้าฉบับ แล้วบอกว่าไม่ต้องหาเรือ ป้าเดินเป็น'), tell('โจอ้าปากจะเล่าเรื่องปลา แล้วก็หุบ เขานั่งลงบนลังเหมือนขาไม่ยอมฟัง'), say('joe', 'ป้าจะมาหรือ… บ้านข้ารกขนาดนี้ ข้าต้องกวาดบ้าน! กี่วัน เจ้าว่ากี่วันถึงจะถึง')]
          : [tell('คุณวางจดหมายห้าฉบับคืนลงในกล่องเหยื่อ แล้ววางปลาแห้งทับข้างบน'), say('hero', 'ป้าบอกว่าถ้าอยากกินสดๆ ต้องไปเอง'), say('joe', 'ป้าไม่ถามเรื่องเรือหรือ'), say('hero', 'ป้าบอกว่าขายปลา ไม่ได้ขาดเรือ'), say('joe', 'งั้น… ข้าจะไปเช้านี้ ก่อนที่ข้าจะคิดออกว่ามีข้ออ้างอะไรอีก')]);
        endLetters(g, ctx); return 'done' } },
    /* the call-up took Joe before you were back: Oren sends word after him */
    { id: 'letters2b', quest: 'จดหมายที่โจไม่ได้ส่ง', person: 'ผู้ใหญ่บ้านโอเรน', town: HOME, villager: 'oren', location: 'square', on: g => num(fl(g, 'joe')) === 2 && !joeHere(g),
      goal: 'โจถูกเกณฑ์ไปแล้ว ฝากข่าวของป้ากรีตาไว้กับโอเรน', hint: 'มองหา ◆ เหนือโอเรนในหมู่บ้าน',
      async play(g, ctx) {
        await ctx.scene('จดหมายที่โจไม่ได้ส่ง', [tell('บ้านของโจปิดอยู่ กล่องเหยื่อวางอยู่หน้าประตู โอเรนยืนรออยู่ก่อนแล้ว'), say('elder', 'เขาไปกับพวกที่ถูกเรียกตัว ก่อนไปเขาฝากถามว่าเจ้ากลับมาหรือยัง'),
          say('hero', fl(g, 'letters') === 'sent' ? 'ป้าอ่านครบทุกฉบับแล้ว บอกเขาว่าไม่ต้องหาเรือ' : 'บอกเขาว่าป้าไม่ได้รอเรือ ป้ารอเขา'), say('elder', 'ข้าจะเขียนตามนั้น แล้วส่งไปกับเกวียนพรุ่งนี้ ข่าวแบบนี้ไม่ควรอยู่ในกล่อง')]);
        endLetters(g, ctx); return 'done' } },

    /* ---------- bees · Odric ---------- */
    { id: 'bees0', quest: 'รังที่ย้ายหนี', person: 'ลุงโอดริก', town: 'brookmere', location: 'wheat-field', on: g => early(g) && !num(fl(g, 'bees')), offer: true,
      goal: 'คุยกับลุงโอดริกที่บรู๊คเมียร์', hint: 'โอดริกยืนฟังรังผึ้งที่ไม่มีเสียง',
      async play(g, ctx) {
        await ctx.scene('รังที่ย้ายหนี', [tell('โอดริกแนบหูกับรังไม้ แล้วเคาะเบาๆ ไม่มีอะไรตอบ เขาปิดฝาเหมือนปิดประตูห้องคนหลับ'), say('sqOdric', 'รังใหญ่สุดของข้า แยกฝูงไปเมื่อเช้า ไปทั้งหมดเลย ไม่เหลือไว้สักตัว'),
          say('sqOdric', 'มันไปลงโพรงไม้ในป่าทางตะวันตกเฉียงใต้ ข้าเห็น แต่ข้าก็เห็นด้วยว่าใครนั่งอยู่หน้าโพรง ตัวใหญ่ ขนดำ และอารมณ์ไม่ดี'), say('sqOdric', 'เอากระบุงนี่ไป ถ้าได้นางพญากลับมา ที่เหลือจะตามมาเอง')]);
        set(g, 'bees', 1); return 'done' } },
    { id: 'bees1', quest: 'รังที่ย้ายหนี', place: 'hive', placeName: 'โพรงผึ้ง', location: 'forest', on: g => num(fl(g, 'bees')) === 1,
      goal: 'ไปที่โพรงผึ้งในป่าทางตะวันตกเฉียงใต้ของบรู๊คเมียร์', hint: 'มีหมีเฝ้าโพรงอยู่ จะไล่หรือจะแบ่งก็ได้',
      async play(g, ctx) {
        await ctx.scene('โพรงผึ้ง', [tell('หมีนั่งพิงต้นไม้ อุ้งเท้าข้างหนึ่งบวมเพราะถูกต่อย มันเลียรวงผึ้งที่ตกพื้นช้าๆ แล้วเงยหน้ามองคุณ'), say('sib', 'มันไม่ได้หวงผึ้งหรอก มันหวงมื้อเย็น')]);
        const v = await ctx.choose('หมีหน้าโพรง', 'ในโพรงมีรวงเต็ม นางพญาอยู่ลึกเข้าไปข้างใน', [
          { label: 'ไล่หมีออกไป แล้วเอาไปทั้งรัง', value: 'all', desc: 'ต้องสู้กับหมี ได้น้ำผึ้งทั้งหมด น้ำผึ้งจากพ่อค้าเร่จะถูกลง' },
          { label: 'รอให้มันอิ่ม แล้วแบ่งรวงไว้ให้ครึ่งหนึ่ง', value: 'share', desc: 'ใช้เวลา 8 ชั่วโมง ได้น้ำผึ้งครึ่งเดียว แต่หมีในป่านี้จะไม่ทำร้ายเราอีก' }]);
        if (!v) return 'skip';
        if (v === 'all') { if (await ctx.battle('forestBear', .4, { n: 1, obj: '', roster: ['forestBear'] }) !== 'win') return 'lost'; ctx.goods('energyDrink', 4);
          await ctx.scene('', [tell('หมีถอยเข้าป่าไปทั้งที่ยังคาบรวงไว้ชิ้นหนึ่ง คุณตัดรวงที่เหลือลงกระบุงจนหมด โพรงว่างเปล่าเหมือนไม่เคยมีใครอยู่')]) }
        else { ctx.passTime(8); ctx.goods('energyDrink', 2); await ctx.scene('', [tell('คุณนั่งรอใต้ลมจนแดดคล้อย หมีกินจนพอใจแล้วก็นอนลง คุณตัดรวงครึ่งหนึ่งลงกระบุง อีกครึ่งวางไว้ให้มันเห็น'), tell('ตอนเดินผ่าน มันลืมตาข้างหนึ่ง แล้วก็หลับต่อ')]) }
        set(g, 'hive', v); set(g, 'bees', 2); ctx.toast('น้ำผึ้งป่าเข้มข้น ×' + (v === 'all' ? 4 : 2)); return 'done' } },
    { id: 'bees2', quest: 'รังที่ย้ายหนี', person: 'ลุงโอดริก', town: 'brookmere', location: 'wheat-field', on: g => num(fl(g, 'bees')) === 2,
      goal: 'เอานางพญากลับไปให้ลุงโอดริกที่บรู๊คเมียร์', hint: 'โอดริกเปิดฝารังรอไว้แล้ว',
      async play(g, ctx) {
        const all = fl(g, 'hive') === 'all';
        await ctx.scene('รังที่ย้ายหนี', [tell('โอดริกปล่อยนางพญาลงรังด้วยมือเปล่า ไม่นานฝูงก็ตามมาเป็นเส้นยาวเหมือนควันไหลกลับเข้าปล่อง'),
          say('sqOdric', all ? 'มาครบทั้งรวงทั้งฝูง ปีนี้ข้าขายถูกลงได้ แล้วหมีล่ะ… ช่างเถอะ ข้าจะเดินป่าเป็นเพื่อนใครสักคนไปก่อน' : 'ครึ่งเดียว แล้วอีกครึ่งให้หมีหรือ ฮะ ข้าเลี้ยงผึ้งมาทั้งชีวิต เพิ่งได้ยามเฝ้าป่าฟรีก็วันนี้'), say('sqOdric', 'เอานี่ไป ค่ากระบุงที่เจ้าถือมาให้ด้วย')]);
        ctx.S.gold += GOLD.bees; ctx.rep('village', 1, 'พาผึ้งกลับบรู๊คเมียร์'); ctx.toast(`+${GOLD.bees} เหรียญ`); set(g, 'bees', 3); return 'done' } },

    /* ---------- seeds · Anna ---------- */
    { id: 'seeds0', quest: 'เมล็ดพันธุ์สองหมู่บ้าน', person: 'ผู้ใหญ่บ้านแอนนา', town: 'brookmere', location: 'wheat-field', on: g => early(g) && !fl(g, 'mill') && !num(fl(g, 'seeds')), offer: true,
      goal: 'คุยกับผู้ใหญ่บ้านแอนนาที่บรู๊คเมียร์', hint: 'แอนนากำลังผูกถุงเมล็ดพันธุ์ขึ้นเกวียน',
      async play(g, ctx) {
        await ctx.scene('เมล็ดพันธุ์สองหมู่บ้าน', [tell('แอนนานับถุงบนเกวียนด้วยการแตะทีละใบ แปดใบ แต่ละใบผูกด้วยเชือกคนละปม'), say('sqAnna', 'ทุกต้นฤดูข้าส่งเมล็ดพันธุ์ให้โอเรน เขาส่งของเขากลับมา ข้าวสองทุ่งเลยไม่เคยป่วยพร้อมกัน'),
          say('sqAnna', 'ปีนี้คนคุมเกวียนของข้าไม่ยอมไป เขาว่าถนนก่อนถึงเฟิร์นเวลมีคนดักอยู่ เกวียนจะออกล่วงหน้าเช้านี้ เจ้าตามไปสมทบก่อนถึงหมู่บ้านให้ที')]);
        set(g, 'seeds', 1); return 'done' } },
    { id: 'seeds1', quest: 'เมล็ดพันธุ์สองหมู่บ้าน', place: 'ambush', placeName: 'เกวียนเมล็ดพันธุ์', location: 'road', on: g => num(fl(g, 'seeds')) === 1,
      goal: 'ไปสมทบกับเกวียนเมล็ดพันธุ์ ก่อนถึงเฟิร์นเวลทางตะวันตก', hint: 'เดินไปที่เครื่องหมายสีฟ้าข้างถนน',
      async play(g, ctx) {
        const late = !!fl(g, 'mill');
        await ctx.scene('เกวียนเมล็ดพันธุ์', [tell('เกวียนจอดเอียงข้างทาง ถุงเมล็ดพันธุ์หายไปครึ่งหนึ่ง คนขับนั่งพิงล้อ กดแขนตัวเองไว้แน่น เลือดซึมผ่านนิ้ว'), say('sqSeedman', 'เพิ่งไปเมื่อกี้ สี่ใบ พวกมันวิ่งขึ้นเนินทางนั้น ถ้าเจ้าวิ่งตอนนี้ยังทัน'), tell('เขาพูดชัดดี แต่มือที่กดแขนเริ่มสั่น')]);
        const v = await ctx.choose('บนถนนก่อนถึงเฟิร์นเวล', 'เสียงฝีเท้ายังได้ยินอยู่ แต่กำลังไกลออกไป', [
          { label: 'ไล่ตามโจรไปเอาเมล็ดพันธุ์คืน', value: 'chase', desc: 'ต้องสู้ ได้เมล็ดพันธุ์คืนครบทุกถุง' },
          { label: 'อยู่ทำแผลให้คนขับก่อน', value: 'stay', desc: late ? 'ใช้เวลา 4 ชั่วโมง เสียเมล็ดพันธุ์ครึ่งหนึ่ง' : 'ใช้เวลา 4 ชั่วโมง เสียเมล็ดพันธุ์ครึ่งหนึ่งไปก่อน แต่คนขับจำได้ว่าพวกนั้นมีกี่คน' }]);
        if (!v) return 'skip';
        if (v === 'chase') { if (await ctx.battle('bandit', .35, { n: 3, obj: '', roster: ['bandit'] }) !== 'win') return 'lost'; await ctx.scene('', [tell('โจรทิ้งถุงแล้ววิ่ง ใบสุดท้ายขาดเป็นรู คุณเดินเก็บเมล็ดย้อนกลับมาตามทางจนถึงเกวียน คนขับพันแผลเองเสร็จแล้วแบบหลวมๆ')]) }
        else { ctx.passTime(4); await ctx.scene('', [tell('คุณล้างแผลแล้วพันให้แน่น คนขับหลับไปพักหนึ่ง ตื่นมาเห็นคุณยังอยู่ก็ทำหน้าแปลกใจ'),
          say('sqSeedman', late ? 'ข้าคิดว่าเจ้าจะไปตามถุงเสียอีก… ขอบใจ' : 'เมื่อคืนข้าเห็นพวกมันที่โรงสีเก่า ลานหน้ามีสี่คน ห้องโม่สามคนกับหมา คลังกระสอบก็สามคนกับหมา ข้านับเพราะข้านอนไม่หลับ')]) }
        set(g, 'convoy', v); set(g, 'seeds', 2); return 'done' } },
    { id: 'seeds2', quest: 'เมล็ดพันธุ์สองหมู่บ้าน', person: 'ผู้ใหญ่บ้านโอเรน', town: HOME, villager: 'oren', location: 'granary', on: g => num(fl(g, 'seeds')) === 2,
      goal: 'ส่งเกวียนเมล็ดพันธุ์ให้ผู้ใหญ่บ้านโอเรนที่เฟิร์นเวล', hint: 'มองหา ◆ เหนือโอเรนในหมู่บ้าน',
      async play(g, ctx) {
        const all = fl(g, 'convoy') === 'chase' || !!fl(g, 'seedsBack');
        await ctx.scene('เมล็ดพันธุ์สองหมู่บ้าน', [tell('โอเรนแก้ปมเชือกแล้วดมเมล็ดในถุงก่อนจะยิ้ม แอนนาผูกปมไม่เหมือนใคร เขาว่าอย่างนั้น'),
          say('elder', all ? 'แปดใบ ครบทุกปม ปีหน้าสองทุ่งจะสุกพร้อมกัน บอกแอนนาว่าของข้าจะออกไปกับเกวียนเที่ยวกลับ' : 'สี่ใบก็ปลูกได้ครึ่งทุ่ง อีกครึ่งใช้ของเก่าไปก่อน คนขับยังเดินได้ นั่นนับเป็นใบที่ห้า')]);
        const n = all ? GOLD.seedsAll : GOLD.seedsHalf; ctx.S.gold += n; ctx.S.food += 4; ctx.rep('village', all ? 2 : 1, 'ส่งเมล็ดพันธุ์ระหว่างสองหมู่บ้าน'); ctx.toast(`+${n} เหรียญ · เสบียง +4`); set(g, 'seeds', 3); return 'done' } }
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

  function endLetters(g, ctx) { ctx.S.gold += GOLD.letters; ctx.rep('village', 1, 'พาข่าวของโจไปถึงป้ากรีตา'); ctx.toast(`+${GOLD.letters} เหรียญ`); set(g, 'joe', 3); set(g, 'joeEnd', fl(g, 'letters')) }

  /* the old mill: the yard (or the back door the driver told of) → the grinding room → the sack store → the store under it. The fields: js/set-pieces.js millYard … millStore */
  const MILL = ['#############', '#############', '###....######', '##.###..#####', '...####......', '##.###..#.###', '###....##.###', '#############', '#############'];
  function millArea(g, ctx) {
    const spots = [], caught = fl(g, 'driver') === 'caught', told = fl(g, 'convoy') === 'stay', count = (name, n) => name + (told ? ' · ' + n : ''), end = r => r === 'win' ? 'gone' : r === 'lose' ? 'finish:lost' : 'back';
    const room = (key, c, r, name, n, scene, foe, after, o = {}) => { if (!fl(g, key)) spots.push({ c, r, icon: '⚔', foe: true, name: count(name, n), async run() {
      const v = await ctx.battle(foe, .5, { n: 3, obj: '', scene, ...o }); if (v !== 'win') return end(v); set(g, key, ctx.last()?.wonBy === 'sealed' ? 'sealed' : 'clear'); await after(); return 'gone' } }) };
    room('millYard', 5, 6, 'ลานเกวียน', 'ยาม 4' + (caught ? ' หมา 1' : ''), caught ? 'millYardAlert' : 'millYard', 'bandit', async () => { ctx.S.food += 2; ctx.say('ค้นเกวียนในลาน · เสบียง +2') });
    if (!fl(g, 'millBack')) spots.push({ c: 5, r: 2, icon: '🚪', name: 'ช่องเทแกลบ', async run() {
      if (caught) { ctx.say('ช่องเทแกลบถูกตอกไม้ปิดจากข้างใน ตะปูยังใหม่ พวกมันรู้ตัวแล้ว ต้องไปทางลานเกวียน'); return 'back' }
      set(g, 'millBack', true); await ctx.scene('ช่องเทแกลบ', [tell('แผ่นไม้แผ่นที่สามหลุดออกมาอย่างที่คนขับบอก ข้างในมืดและมีแกลบสูงถึงเข่า เสียงคนคุยกันอยู่ฝั่งลานเกวียน ไม่มีใครหันมา')]); return 'gone' } });
    room('millWheel', 8, 4, 'ห้องโม่', 'ยาม 3 หมา 1', 'millWheel', 'bandit', async () => { ctx.S.gold += 40; ctx.say('ใต้โม่มีถุงเงินเล็กๆ · <b>+40 เหรียญ</b>') }, { cave: true });
    if (!fl(g, 'millRest')) spots.push({ c: 9, r: 6, icon: '⛺', name: 'ห้องเก็บแป้ง', async run() {
      if (!fl(g, 'millRestSeen')) { await ctx.scene('ห้องเก็บแป้ง', [tell('ที่นอนฟางสิบกว่าที่ปูเรียงกัน บางที่เล็กเกินกว่าจะเป็นของผู้ใหญ่ แต่ฝุ่นจับหนาแล้ว ไม่มีใครนอนมานาน'), tell('บนผนังมีคนเขียนบัญชีไว้ด้วยถ่าน: "ค้างค่าแรง" ตามด้วยชื่อสิบสองชื่อ ไม่มีชื่อไหนถูกขีดออก')]); set(g, 'millRestSeen', true) }
      const v = await ctx.choose('ห้องเก็บแป้ง', 'ประตูลงกลอนจากข้างในได้ พักที่นี่ได้ครั้งเดียว', [{ label: 'พักที่นี่ 6 ชั่วโมง', value: 'rest', desc: 'ใช้เสบียง 2 · ทีมฟื้นเต็ม', disabled: ctx.S.food < 2 }]);
      if (v !== 'rest') return 'back'; ctx.S.food -= 2; ctx.passTime(6); ctx.rest(); set(g, 'millRest', true); ctx.say('พักเต็มอิ่ม ทีมฟื้นเต็ม'); return 'gone' } });
    room('millSacks', 10, 4, 'คลังกระสอบ', 'ยาม 3 หมา 1', 'millSacks', 'bandit', async () => {
      if (told && num(fl(g, 'seeds')) === 2 && !fl(g, 'seedsBack')) { set(g, 'seedsBack', true); await ctx.scene('คลังกระสอบ', [tell('หลังกองกระสอบมีถุงสี่ใบวางแยกไว้ ผูกเชือกคนละปม เมล็ดพันธุ์ของแอนนายังอยู่ครบ')]); ctx.toast('ได้เมล็ดพันธุ์ของแอนนาคืนครบ') }
      else { ctx.S.potions += 1; ctx.say('หลังกองกระสอบมีกล่องยา · ยาฟื้นฟู +1') } }, { cave: true });
    spots.push({ c: 12, r: 4, icon: '☠', foe: true, name: 'คลังใต้โรงสี', async run() {
      if (!fl(g, 'millSeen')) { await ctx.scene('คลังใต้โรงสี', [tell('บันไดลงไปถึงห้องหินใต้โรงสี กระสอบวางเรียงเป็นระเบียบจนน่าแปลกใจ แต่ละใบมีป้ายชื่อหมู่บ้านติดไว้'), say('sqBoss', 'ข้าจดไว้หมดว่าเอามาจากใคร วันหนึ่งข้าจะคืน ข้าพูดแบบนี้มาสองปีแล้ว')]); set(g, 'millSeen', true) }
      const r = await ctx.battle('bandit', .9, { boss: true, cave: true, scene: 'millStore' }); if (r !== 'win') return end(r);
      const talk = ctx.last()?.wonBy === 'talk'; set(g, 'mill', talk ? 'talk' : 'fell'); set(g, 'rice', 4);
      await ctx.scene('คลังใต้โรงสี', [tell(talk ? 'หัวหน้าโจรวางอาวุธลงบนกระสอบช้าๆ เหมือนกลัวว่ามันจะขาด แล้วนั่งลงข้างๆ' : 'หัวหน้าโจรล้มลงนั่งพิงกระสอบ หอบแต่ยังหายใจ เขาปัดอาวุธของตัวเองออกไปให้พ้นมือ'),
        say('sqBoss', 'พวกข้าเคยรับจ้างโม่แป้งที่นี่ พอโรงสีปิด ค่าแรงก็ไม่มา คนแรกที่ขโมยคือข้า ที่เหลือแค่หิวแล้วเดินตาม')]);
      await millDecide(g, ctx); return 'finish:win' } });
    return ctx.area({ title: 'โรงสีเก่า', sub: 'บนเนินทางตะวันตกของเฟิร์นเวล', biome: 'hills', seed: 7118, dang: .5, foes: ['bandit'], map: MILL, spots, start: fl(g, 'millWheel') ? { c: 8, r: 4 } : fl(g, 'millYard') || fl(g, 'millBack') ? { c: 7, r: 4 } : null });
  }
  /* what becomes of the head of the bandits; it can wait (step rice4) */
  async function millDecide(g, ctx) {
    const v = await ctx.choose('หัวหน้าโจร', 'ข้าวส่วนใหญ่ยังอยู่ครบ คนของเขานั่งรวมกันอยู่ที่ลาน รอดูว่าคุณจะทำอะไร', [
      { label: 'ส่งตัวให้ทางการ', value: 'law', desc: `ได้รางวัล ${GOLD.law} เหรียญ ราชสำนักพอใจ ข้าวกลับถึงสองหมู่บ้านในเที่ยวเดียว` },
      { label: 'ให้เขาขนข้าวคืนทั้งสองหมู่บ้าน แล้วปล่อยไป', value: 'repay', desc: 'ไม่ได้รางวัล แต่ได้เสบียง 10 ห่อ และชาวบ้านทั้งสองหมู่บ้านนับถือเรามากขึ้น' }]);
    if (!v) return false; set(g, 'millEnd', v);
    if (v === 'law') { ctx.S.gold += GOLD.law; ctx.rep('crown', 2, 'ส่งตัวหัวหน้าโจรโรงสีเก่า'); ctx.toast(`+${GOLD.law} เหรียญ`); await ctx.scene('', [tell('ทหารมาถึงก่อนค่ำ หัวหน้าโจรส่งสมุดบัญชีข้าวให้คุณก่อนยื่นมือให้มัด'), say('sqBoss', 'ในนั้นมีชื่อหมู่บ้านกับจำนวน ช่วยส่งให้ถูกยุ้งด้วย')]) }
    else { ctx.S.food += 10; ctx.rep('village', 3, 'ให้โจรขนข้าวคืนสองหมู่บ้าน'); ctx.toast('เสบียง +10'); await ctx.scene('', [tell('เกวียนคันแรกออกจากลานตอนเย็น หัวหน้าโจรขับเอง คนของเขาเดินตามหลังโดยไม่มีใครสั่ง'), say('sqBoss', 'บรู๊คเมียร์ก่อน ทางไกลกว่า ถ้าไปเฟิร์นเวลก่อน ข้าอาจเปลี่ยนใจกลางทาง')]) }
    set(g, 'rice', 5); return true;
  }

  /* ---------- what stays changed in the world ---------- */
  /* the pedlar's honey is cheaper once Odric has his whole hive back (js/bag.js) */
  const price = (g, k, p) => k === 'energyDrink' && fl(g, 'hive') === 'all' && num(fl(g, 'bees')) >= 3 ? Math.round(p * .75) : p;
  /* the bears round the hollow leave you alone after the shared honey (js/world-map.js) */
  function calmNear(g, world, G, foe, hex) { if (foe !== 'forestBear' || fl(g, 'hive') !== 'share') return false; const h = locate(world, G, 'hive'); return !!h && G.dist(h, hex) <= 6 }

  /* ---------- reading ---------- */
  const steps = g => { if (!MS() || !g?.village || g.village.story?.mode === 'active') return []; try { return STEPS.filter(s => s.on(g)) } catch (e) { return [] } };
  const inTown = (g, town) => steps(g).filter(s => s.person && !s.villager && townOf(s) === town);
  /* Fernvale villagers with something to say: the village draws ◆ over them; talking plays the step on the world map (V().sqRun) */
  const villagers = g => steps(g).filter(s => s.villager);
  const places = g => steps(g).filter(s => s.place).map(s => ({ id: s.id, key: s.place, name: s.placeName, quiet: !!s.quiet, step: s }));
  /* the tracker lists quests that were taken; an offer shows only as a ◇ at the person in town */
  const trackers = g => steps(g).filter(s => !s.quiet && !s.offer).map(s => ({ id: s.id, title: s.quest, goal: s.goal, hint: s.hint, town: s.person ? townOf(s) : null, townName: s.person ? TOWNS[townOf(s)] : null, person: s.person || null, villager: s.villager || null, place: s.place || null }));
  async function play(g, step, ctx) { return step.play(g, ctx) }

  /* what Renald and Ivy say afterwards (they replace nothing, they join the lines of js/settlements.js) */
  function lines(g, name) {
    const b = fl(g, 'boss'), L = [];
    if (name === 'ป้ากรีตา') { if (fl(g, 'joeEnd') === 'sent') L.push('ข้าไปเฟิร์นเวลมาแล้ว โจทำปลาไหม้ให้กิน ข้ากินหมดจาน', 'จดหมายทั้งห้าฉบับอยู่ในลิ้นชักนี้ ข้าอ่านวันละฉบับ จะได้ไม่หมดเร็ว'); if (fl(g, 'joeEnd') === 'told' && joeHere(g)) L.push('โจมาหาข้าเอง ยืนอยู่ที่ท่าตั้งนานกว่าจะเรียก ข้าเห็นตั้งแต่ก้าวแรกแล้ว', 'เรื่องเรือน่ะ ข้าลืมไปตั้งแต่ปีแรก ข้าไม่ได้ลืมแต่ตัวเขา') }
    if (name === 'ลุงโอดริก' && num(fl(g, 'bees')) >= 3) { if (fl(g, 'hive') === 'all') L.push('รังกลับมาครบ น้ำผึ้งปีนี้ข้าขายถูกลงได้ พ่อค้าเร่มารับไปแล้ว', 'หมีตัวนั้นไม่กลับมาที่โพรงอีก ข้าก็ยังวางใจไม่ค่อยลง'); if (fl(g, 'hive') === 'share') L.push('หมีเฝ้าโพรงนั้นดีกว่าข้าเฝ้าเสียอีก ข้าไปเอารวงของข้า มันไม่เงยหน้าด้วยซ้ำ', 'น้ำผึ้งได้ครึ่งเดียว แต่ป่าแถวนั้นข้าเดินคนเดียวได้แล้ว') }
    if (name === 'ผู้ใหญ่บ้านแอนนา') { if (fl(g, 'convoy') === 'chase' && num(fl(g, 'seeds')) >= 3) L.push('เมล็ดพันธุ์ถึงเฟิร์นเวลครบทุกถุง ปีหน้าทุ่งสองฝั่งจะสุกพร้อมกัน'); if (fl(g, 'convoy') === 'stay') L.push('คนขับของข้าเดินได้แล้ว เขาบอกว่าตื่นมาเห็นเจ้านั่งอยู่ ข้าไม่ลืมเรื่องนี้'); if (fl(g, 'millEnd') === 'repay') L.push('มีเกวียนข้าวมาส่งถึงหน้ายุ้ง คนขับไม่ยอมเงยหน้า ข้าเลยให้น้ำไปหนึ่งขัน'); if (fl(g, 'millEnd') === 'law') L.push('ถนนระหว่างสองหมู่บ้านเงียบดีแล้ว เกวียนของเราออกตอนเช้ามืดได้อีกครั้ง') }
    if (name === 'เรนัลด์') { if (num(fl(g, 'names')) >= 5) L.push('ช่างสำรวจลงชื่อกลับด้วยมือตัวเอง หน้านั้นข้าพับมุมไว้'); if (fl(g, 'map') === 'guild') L.push('สมาคมส่งใบเสร็จมาแล้ว ข่าวก็มาพร้อมกัน มีคนแปลกหน้าถามทางไปปากอุโมงค์สองรายแล้ว');
      if (b === 'fell') L.push('ตั้งแต่ต้นเฒ่าล้ม ลมจากอุโมงค์แรงขึ้น หมาในค่ายเห่าไปทางนั้นทุกคืน'); if (b === 'shore') L.push('ข้าลงชื่อต้นไม้นั่นไว้ในสมุดด้วย ช่องออก เขียนว่า ยังอยู่') }
    if (name === 'ไอวี') { if (fl(g, 'apes') === 'cleared') L.push('เช้านี้มีผลไม้วางอยู่หน้าเต็นท์ข้าสามลูก ข้าไม่ถามว่าใครวาง'); if (fl(g, 'apes') === 'fought') L.push('ป่าทางใต้เงียบดี เงียบจนข้าได้ยินเสียงตัวเองเดิน'); if (b === 'fell') L.push('รอยเท้าใหม่จากฝั่งตะวันออกลึกกว่าเดิม ตัวไหนก็ตามที่เดินมา มันกำลังหงุดหงิด') }
    return L;
  }
  function epilogue(g) {
    const b = fl(g, 'boss'), m = fl(g, 'millEnd'), L = [];
    if (m) L.push({ who: null, text: m === 'law' ? 'โรงสีเก่าทางตะวันตกของเฟิร์นเวลถูกเปิดหน้าต่างทุกบาน โอเรนกับแอนนาแบ่งกันโม่ข้าวคนละสัปดาห์' : 'ทุกต้นเดือนมีเกวียนข้าวจอดหน้ายุ้งของสองหมู่บ้าน คนที่ขนลงเคยขโมยมันขึ้นไป และไม่มีใครต้องเดินคุมเขาอีก' });
    if (!b) return L;
    return [...L, { who: null, text: b === 'fell' ? 'อุโมงค์ใต้เขาตะวันออกกว้างพอให้เกวียนผ่าน คนเริ่มข้ามไปมา แต่ป่าอีกฟากไม่เคยเงียบอีกเลยหลังจากต้นเฒ่าล้ม' : 'เจ้าไม้เฒ่าใต้เขาตะวันออกผลิใบอ่อนในที่ที่แดดส่องไม่ถึง ไม้ค้ำสี่ต้นที่ปากทางยังมีคนมาเปลี่ยนให้ทุกปี' }];
  }
  const api = { STEPS, SPEAKERS, PLACES, TUNNEL, TOWN, HOME, TOWNS, base, placeTown: k => PLACES[k]?.[2] || TOWN, steps, inTown, villagers, price, calmNear, places, locate, trackers, play, lines, epilogue, greetOf, tunnel, mill: millArea, MILL, flag: fl };
  root.SideQuests = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
