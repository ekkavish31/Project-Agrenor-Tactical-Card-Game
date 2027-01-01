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
   v98.1632 · Phase 2 set 2 (stories, choices and results approved 24 Dec 2026; the wording is a proposal): Willowshore and Chorasa. Offered from 'signs' until the deep mine ('mine').
     light   แสงที่ไม่มีใครพายเข้าใกล้ (Fergus) → shore: told | secret  (told = a free rest inside, but the chests were opened first · secret = full chests) · lake: fell | sluice (how the hall ended; the light goes out | stays)
     nets    อวนที่ขาดเหมือนกัน (Greta)       → nest: burnt | moved   (burnt = food ×.8 in Willowshore, townPrice · moved = one leech less in every room before the keeper)
     divers  ย่านริมน้ำหลังระฆังสอง (Harold)   → divers: caught | hired (caught = crown +2 · hired = the side gate opens, round the sunken stair)
     slab    แผ่นหินนอกทะเบียน (Odette)       → slab: odette | silas   (odette = the plan: foes counted + the room behind the wall · silas = one lever is enough in the lever room)
     The slab shows water works only: no old name, nothing about the stone disc or the thing under the mine.
   v98.1634 · Phase 2 set 3 (stories, choices and results approved 24 Dec 2026; the wording is a proposal): the Mirnul pass (northgate) and Deepcairn. Same time as set 2.
     fort    ด่านก่อนด่านนี้ (Rowland)      → help: men | early     (men = two soldiers shield the leader's fires twice · early = the wind starts late in the first two rooms) · north: fell | fire (fell = fewer foes round the fort and the pass, calmRoad · fire = the fort is a free rest for good, step fortBed)
     run     ยี่สิบเอ็ดรอบ (Toby)          → toby: ran | back      (ran = he becomes a runner · back = the wind in the fort is known two rounds ahead)
     warm    ผลึกที่อุ่น (Thelma)          → crystals: bury | sell (bury = a cut crystal · sell = much money, Thelma asks nothing of you again). Nobody knows why they are warm: do not explain it here.
     ore     ทางขนแร่สายเก่า (Bodil)       → road: short | long    (short = ore ×.8 in both towns, orePrice · long = half the foes along the way between them, calmRoad)
     No dungeon in Deepcairn's lower mine: it belongs to the main story.
   v98.1639 · The living world, pilot set (fort Talmir and two hamlets near Fernvale; places and wording are proposals, the hamlets' names wait for the creator).
     winch   กว้านสองด้าม (fort Talmir)      → chain: low | high     (low = no toll into Urathal, noToll, food ×.8 in Chorasa · high = half the foes round the fort, calmRoad, and its inn is free). Offered with sets 2 and 3.
     red     รอยแดงที่หายทุกคืน (logham)     → marks: old | new      (old = the great grove stays: a free rest and herbs, step redBed · new = wood ×.8 in Fernvale and Chorasa, orePrice)
     raft    แพที่กลับมาเอง (raftham)        → landing: build | elder (build = 4 wood and a fight; half the walking time and no toll round the landing, wayTime, noToll · elder = inn ×.5 and food ×.7 in the hamlet)
     towers  ลายมือในหอร้าง (secret)        five empty towers round Fernvale (tw1 … tw5, any order). step.secret = never told or tracked, a tower on the map without a sign; the hamlets' people hint at it. All five = towers 1, the fog round them lifts.
     The fort quest does not mention Urathal's rice buying: that belongs to a story side line.
   A step's town: step.town (default thornwatch). villager: 'oren' | 'joe' = a Fernvale villager — ◆ over them in the village (js/story-quests.js), not on the town's list. step.location = the picture behind the talk (js/dialogue-backdrops.js).
   Nothing here blocks the main story. A lost fight keeps the step. NEW people (creator gives name + picture): surveyor · caretaker · the cart driver · the seed driver · the head of the bandits — shown by their role until then.
   Pure, no DOM (tools/test-side-quests.cjs). Flags live in MainStory flags as sq_<key>.
   API: STEPS · steps(g) · inTown(g, town) · places(g) → [{id,key,name}] · locate(world, G, key) → hex · trackers(g) · play(g, step, ctx) · lines(g, name) · epilogue(g) · tunnel(g, ctx)
     ctx = { S, scene(title, pages), choose(title, text, options), battle(foe, dang, o) → 'win'|…, last() → the fight's result, passTime(h), toast, log, wood(n), area(o) } */
(function (root) {
  'use strict';
  const MS = () => root.MainStory, num = x => Number.isFinite(+x) ? +x : 0;
  const fl = (g, k) => MS()?.flag(g, 'sq_' + k), set = (g, k, v) => MS()?.set(g, 'sq_' + k, v), at = (g, id) => !!MS()?.atLeast(g, id);
  const TOWN = 'thornwatch', HOME = 'fernvale', TOWNS = { thornwatch: 'ธอร์นวอตช์', fernvale: 'เฟิร์นเวล', brookmere: 'บรู๊คเมียร์', willowshore: 'วิลโลว์ชอร์', lakenhold: 'ชอราซา', northgate: 'ด่านเมียร์นูล', deepcairn: 'ดีปแคร์น', talmir: 'ป้อมทาลมีร์', logham: 'บ้านรอยขวาน', raftham: 'บ้านแพสองฝั่ง' };
  const townOf = s => s.town || TOWN;
  /* a flag of the main story */
  const story = (g, k) => MS()?.flag(g, k);
  /* the first quests of the game are offered once the prologue is over, until the war moves (from 'release' on the crossroads granaryAsk / brookBees tell about the same people) */
  const early = g => at(g, 'free') && !at(g, 'release');
  /* the lake's quests: once the war is heard, until the deep mine */
  const lakeTime = g => at(g, 'signs') && !at(g, 'mine');
  /* the hamlets near Fernvale: from the end of the prologue until the deep mine */
  const nearTime = g => at(g, 'free') && !at(g, 'mine');
  /* Joe may be away with the army (js/village-life.js drafted) */
  const joeHere = g => !root.VillageLife?.drafted?.('joe', g);
  /* who speaks: name on screen (no pictures yet) */
  const SPEAKERS = { sqRenald: { name: 'เรนัลด์', color: '#d8c08a' }, sqIvy: { name: 'ไอวี', color: '#9fcf8f' }, sqSurveyor: { name: 'ช่างสำรวจ', color: '#e0b48a' }, sqKeeper: { name: 'ผู้ดูแลสำนัก', color: '#b8d8d0' },
    sqAnna: { name: 'ผู้ใหญ่บ้านแอนนา', color: '#e6c87a' }, sqOdric: { name: 'ลุงโอดริก', color: '#e8b45a' }, sqGreta: { name: 'ป้ากรีตา', color: '#9fc8e0' }, sqCarter: { name: 'คนขับเกวียน', color: '#c9b090' }, sqSeedman: { name: 'คนขับเกวียนเมล็ดพันธุ์', color: '#c8d090' }, sqBoss: { name: 'หัวหน้าโจร', color: '#d89080' },
    sqFergus: { name: 'ลุงเฟอร์กัส', color: '#a8c8b0' }, sqHarold: { name: 'จ่าฮาโรลด์', color: '#c8b8a0' }, sqOdette: { name: 'ท่านหญิงโอเดตต์', color: '#d8b8e0' }, sqSilas: { name: 'อาจารย์ซีลัส', color: '#a8b8e8' }, sqDiver: { name: 'คนดำน้ำ', color: '#90c8d8' },
    sqRowland: { name: 'ผู้กองโรว์แลนด์', color: '#a8b8d0' }, sqToby: { name: 'โทบี', color: '#e8c090' }, sqScout: { name: 'ทหารลาดตระเวน', color: '#b0c0b8' }, sqTelma: { name: 'เทลมา', color: '#c0d8f0' }, sqTrader: { name: 'พ่อค้าผลึก', color: '#d8b070' }, sqBodil: { name: 'โบดิล', color: '#d0a888' },
    sqWarden: { name: 'นายด่าน', color: '#c8b8a0' }, sqWharf: { name: 'นายท่าอูราทาล', color: '#90c8d8' }, sqForeman: { name: 'หัวหน้าคนตัดไม้', color: '#d0a878' }, sqGranny: { name: 'ยายท้ายหมู่บ้าน', color: '#e8a8a0' }, sqElder: { name: 'ผู้ใหญ่ท่าแพ', color: '#a8c8b0' }, sqRafter: { name: 'คนถ่อแพ', color: '#98b8d8' },
    sqGateDay: { name: 'ยามเวรเช้า', color: '#b0b8c8' }, sqGateNight: { name: 'ยามเวรดึก', color: '#8898b8' }, sqTea: { name: 'คนขายชา', color: '#c8a878' }, sqCandle: { name: 'หญิงขายเทียน', color: '#e8d090' }, sqShield: { name: 'ตัวแทนสาย Guardian', color: '#88a8d0' }, sqVessel: { name: 'ผู้กองเวสเซล', color: '#c0b0a0' }, sqEdwin: { name: 'เอ็ดวิน', color: '#a8b8c8' }, sqHunter: { name: 'นักล่าค่าหัว', color: '#c89878' }, sqWorker: { name: 'คนงานเหมือง', color: '#c8b090' }, sqWhite: { name: 'คนงานหนวดขาว', color: '#d8d0c0' }, sqMum: { name: 'แม่ของเอ็ดวิน', color: '#e8c0b8' }, darren: { name: 'เซอร์ดาร์เรน', color: '#b8c0d0' }, sqKid: { name: 'เด็กคนเล็ก', color: '#b8d090' }, bram: { name: 'บรัม', color: '#c8a070' } };
  const say = (who, text) => ({ who, text }), tell = text => ({ who: null, text });
  /* the sibling speaks as the younger sister or the elder brother · a companion who travels with the team */
  const sibling = (sister, brother) => { let f = false; try { f = root.HeroVariant?.get?.() === 'female' } catch (e) { } return say('sib', f ? brother : sister) };
  const travels = (g, key) => (g?.village?.party || []).some(p => p.key === key);
  /* v98.1779 · Bram's unlocks, one per part (numbers approved 31 Dec 2026; the effects are js/flat-battle.js LEARN) */
  const UNLOCK = { count: ['สถานะ', 'นับให้ครบ', 'เริ่มศึก คนที่ยืนติดบรัมได้เกราะ 4'], calm: ['สกิล', 'วางลงก่อน', 'ศัตรู 1 ตัวในระยะ 2 ช่องอ่อนแรงแน่นอน'], gate: ['สกิล', 'ประตูไม่ปิด', 'รับดาเมจแทนคนที่ยืนติดเขา 1 รอบ ดาเมจลดลง 30%'], shield: ['อุปกรณ์ประจำตัว', 'โล่ของบรัม', 'HP สูงสุด +6 เกราะ +1'], gateFull: ['สกิลขั้นเต็ม', 'ประตูไม่ปิด', 'อยู่ได้ 2 รอบ และศัตรูเดินผ่านช่องข้างตัวเขาไม่ได้'] };
  const soon = (id, U = UNLOCK, who = 'บรัม') => `จบตอนนี้${who}ปลดล็อก${U[id][0]} "${U[id][1]}"`;
  /* where Edwin is, also for a save that answered the old crossroad */
  /* v98.1796 · from part 3 on a companion's quest asks for closeness +7 (the approved system, 31 Dec 2026). While it is missing the tracker says so */
  const close7 = (g, who = 'bram') => !root.Bond || root.Bond.aff(who) >= root.Bond.CAP;
  const mumOpen = g => !at(g, 'climax') && (num(fl(g, 'bram2')) === 2 || !fl(g, 'bram2') && !!story(g, 'bramChoice')) && !fl(g, 'bram3') && travels(g, 'bram');
  const edwinOf = g => fl(g, 'edwin') || { help: 'free', report: 'law', ignore: 'caught' }[story(g, 'bramChoice')];
  const GOLD = { guildMap: 180, pelts: 120, trackThanks: 40, names: 60, rice: 80, law: 120, letters: 30, bees: 40, seedsAll: 70, seedsHalf: 40, light: 150, nets: 60, divers: 80, diverPay: 60, slab: 90, chest: 70, chestLeft: 20, plan: 80, fort: 220, run: 70, warm: 60, warmSell: 260, ore: 90, winch: 140, watch: 15, red: 50, raft: 50, towers: 120 };
  /* v98.1639 · a choice is asked aloud by the sibling, inside the talk (Arze 25 Dec 2026: choose by playing, or in a dialogue scene with portraits) · title of the choice → the line */
  const ASK = {
    ...Object.fromEntries(['เกวียนผ้าใบสีเทา', 'เกวียนผ้าใบสีน้ำตาล', 'เกวียนผ้าใบปะ', 'เกวียนผ้าใบใหม่', 'เกวียนผ้าใบเปียก'].map(k => [k, 'คันนี้หรือเปล่า'])),   /* js/cart-yard.js CARTS */
    'ตราสาย Guardian': 'เด็กๆ รออยู่นะ เอาอีกรอบไหม',
    'แผนที่ปากอุโมงค์': 'มีฉบับเดียวด้วย จะให้ใครดี',
    'รอยเท้าแรก': 'รอยมันหายไปเฉยๆ ดูอะไรต่อดี',
    'ลานหินกระเทาะ': 'รอยปนกันหมดเลย เริ่มจากตรงไหนดี',
    'ฝูงลิงหน้าช่องลม': 'พวกมันยังไม่ไปไหน เอาอย่างไรดี',
    'ดงไม้ข้างกระท่อมเก่า': 'จะเอาไม้จากตรงไหนดี',
    'อุโมงค์เหมืองเก่า': 'จะลอดไปอีกรอบไหม',
    'ทางแยกรอยล้อ': 'รอยล้อเยอะไปหมด คันไหนของเรา',
    'คนขับเกวียน': 'เขารอฟังอยู่ จะเอาอย่างไรกับเขาดี',
    'จดหมายห้าฉบับ': 'ยังไม่มีใครแกะเลยนะ จะทำอย่างไรกับมันดี',
    'หมีหน้าโพรง': 'มันขวางอยู่พอดี เอาอย่างไรดี',
    'บนถนนก่อนถึงเฟิร์นเวล': 'ยังตามทันอยู่นะ จะตามไหม',
    'แสงจากสามเกาะ': 'สามเกาะเห็นคนละทาง แล้วแสงมันอยู่ตรงไหนกันแน่',
    'บันไดใต้น้ำ': 'เรื่องบันไดนี่ จะบอกใครไหม',
    'อวนผืนที่ห้า': 'สามอย่างนี้ อันไหนบอกได้ว่าใครตัดอวน',
    'รังปลิงยักษ์': 'พูดเบาๆ นะ พวกมันยังไม่รู้ตัว เอาอย่างไรดี',
    'คนดำน้ำสามคน': 'หนาวจนตัวสั่นแล้วยังกอดถุงไว้อีก เอาอย่างไรดี',
    'แผ่นหินสลัก': 'ยื่นมือมาพร้อมกันเลย จะให้ใครดี',
    'หน่วยลาดตระเวน': 'พวกเขาเดินไหวไม่หมดทุกคน เอาอย่างไรดี',
    'ป้อมหิมะเก่า': 'เตายังอุ่นอยู่เลย พักหน่อยไหม',
    'หอสัญญาณแรก': 'ใกล้มืดแล้ว ใช้อะไรก่อไฟดี',
    'หอสุดท้าย': 'ข้างหน้าโล่งหมดเลย จะให้ใครไป',
    'ผลึกที่อุ่น': 'ฝังหรือขาย',
    'ทางขนแร่สายเก่า': 'เลือกแล้วเขาใช้ไปอีกนานเลยนะ ทางไหนดี',
    'สมุดเวรสองเล่ม': 'สองเล่มโทษกันไปมา ต้องมีอะไรบอกได้สิ ดูตรงไหนก่อนดี',
    'โซ่ข้ามแม่น้ำ': 'เขาหันมามองเรากันหมดเลย จะเอาโซ่ไว้ตรงไหนดี',
    'รอยเท้าในดงไม้': 'มีสามรอย รอยไหนของคนลบสี',
    'ดงไม้ใหญ่': 'มีม้านั่งมาตั้งให้ด้วย พักหน่อยไหม',
    'ท่าแพท้ายบ้าน': 'แพใกล้ออกแล้ว จะตามไปอย่างไรดี',
    'ท่าน้ำครึ่งเดียว': 'คนเดียวคงอีกเดือนกว่าจะเสร็จ ช่วยเขาไหม',
    'ห้องพักคนงาน': 'ตรงนี้ปลอดภัยดี พักก่อนไหม',
    'ห้องเก็บแป้ง': 'ลงกลอนได้ด้วย พักก่อนไหม',
    'หัวหน้าโจร': 'คนของเขารอดูเราอยู่ เอาอย่างไรดี',
    'ชานพักแห้ง': 'ตรงนี้น้ำไม่ถึง พักก่อนไหม',
    'โรงนอน': 'ข้างในไม่มีลมเลย พักก่อนไหม'
  };
  const RAFT_WOOD = 4;
  /* [columns east, rows south, the town it is counted from (default thornwatch)]; locate() takes the nearest free walkable hex */
  const PLACES = { camp1: [4, -2], camp2: [9, 3], mouth: [14, 0], track1: [3, 4], track2: [8, 6], track3: [13, 3], grove: [5, 1],
    cartTrack: [-3, -2, HOME], cartStop: [-7, 2, HOME], mill: [-10, 1, HOME], ambush: [-16, -1, HOME], hive: [-5, 6, 'brookmere'],
    /* the great lake lies between Willowshore (west shore) and Chorasa (east shore) */ pier: [5, 1, 'willowshore'], stair: [7, -1, 'willowshore'], nets: [5, 3, 'willowshore'], nest: [6, 5, 'willowshore'], quay: [0, 2, 'lakenhold'], mound: [-5, -2, 'lakenhold'],
    /* the fort lies south of the ridge, on the Talchor side of the pass */ patrol: [5, 2, 'northgate'], fort: [8, 3, 'northgate'], barn: [-5, 1, 'northgate'], beacon1: [2, 5, 'northgate'], beacon2: [-4, 6, 'northgate'], cairn: [-8, 2, 'deepcairn'], post: [-5, 4, 'deepcairn'], oreway: [2, -7, 'deepcairn'],
    redwood: [2, -2, 'logham'], raftend: [1, 1, 'raftham'], tower1: [1, -8, HOME], tower2: [8, 0, HOME], tower3: [7, 12, HOME], tower4: [-4, 12, HOME], tower5: [-6, -5, HOME] };
  const TOWERS = ['tower1', 'tower2', 'tower3', 'tower4', 'tower5'];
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
    if (ctx.area && root.TrackWalks?.has(title)) { if (!await root.TrackWalks.play(title, { ctx, text, options, right })) return false; await ctx.scene('', [tell(right.text)]); return true }   /* v98.1778 · walked, not picked (js/track-walks.js) · the list below is the fallback */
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
        const n = all ? GOLD.seedsAll : GOLD.seedsHalf; ctx.S.gold += n; ctx.S.food += 4; ctx.rep('village', all ? 2 : 1, 'ส่งเมล็ดพันธุ์ระหว่างสองหมู่บ้าน'); ctx.toast(`+${n} เหรียญ · เสบียง +4`); set(g, 'seeds', 3); return 'done' } },

    /* ---------- light · Fergus (the hall under the lake) ---------- */
    { id: 'light0', quest: 'แสงที่ไม่มีใครพายเข้าใกล้', person: 'ลุงเฟอร์กัส', town: 'willowshore', on: g => lakeTime(g) && !num(fl(g, 'light')), offer: true,
      goal: 'คุยกับลุงเฟอร์กัสที่วิลโลว์ชอร์', hint: 'เฟอร์กัสผูกเรือด้วยเชือกสองเส้น ทั้งที่คืนนี้ไม่มีลม',
      async play(g, ctx) {
        await ctx.scene('แสงที่ไม่มีใครพายเข้าใกล้', [tell('เฟอร์กัสผูกเชือกเส้นที่สองเสร็จแล้วยังไม่ลุก เขามองน้ำกลางทะเลสาบอยู่นาน'), say('sqFergus', 'แสงใต้น้ำน่ะ เมื่อก่อนเดือนหนึ่งเห็นสักคืน เดี๋ยวนี้เห็นทุกคืนที่น้ำลด'),
          say('sqFergus', 'ผู้โดยสารถามผมว่าอะไร ผมก็ตอบว่าดวงจันทร์ คืนก่อนเด็กคนหนึ่งชี้ให้ดูว่าดวงจันทร์อยู่อีกฝั่ง'), say('hero', 'ลุงอยากรู้ไหมว่ามันคืออะไร'),
          say('sqFergus', 'ผมอยากรู้ว่ามันอยู่ตรงไหน จะได้พายอ้อมถูก เรือเล็กผมจอดอยู่ท่าเก่าริมทะเลสาบ ทางตะวันออกของหมู่บ้าน เอาไปใช้ได้ แต่ผมไม่ไปด้วยนะ')]);
        set(g, 'light', 1); return 'done' } },
    { id: 'light1', quest: 'แสงที่ไม่มีใครพายเข้าใกล้', place: 'pier', placeName: 'ท่าเรือเก่า', location: 'willowshore', on: g => num(fl(g, 'light')) === 1,
      goal: 'เอาเรือของเฟอร์กัสออกจากท่าเก่า ไปดูแสงจากสามเกาะ', hint: 'เดินไปที่เครื่องหมายสีฟ้า · จะรอจนค่ำแล้วค่อยออกเรือ',
      async play(g, ctx) {
        tillNight(ctx);
        await ctx.scene('ท่าเรือเก่า', [tell('คุณรอจนมืดแล้วจึงแก้เชือก น้ำนิ่งจนไม้พายดังกว่าที่อยากให้ดัง'), tell('เกาะเหนือ: จากหาดกรวด แสงสีฟ้าอยู่ทางใต้ตรงหน้าพอดี'), tell('เกาะตะวันออก: ปีนขึ้นไปบนก้อนหิน แสงเดียวกันอยู่ทางตะวันตกตรงๆ และไกลจนเกือบถึงอีกฝั่ง'),
          tell('เกาะใต้: หันหน้าไปทางเหนือ แสงเยื้องไปทางซ้ายมือ ไม่ได้อยู่ตรงหน้า'), say('sib', 'สามเกาะ สามทิศ ถ้าลากเส้นให้ถูก มันต้องไปเจอกันที่เดียว')]);
        const ok = await stretch(g, ctx, 'แสงจากสามเกาะ', 'เกาะเหนือเห็นแสงทางใต้ตรงๆ · เกาะตะวันออกเห็นทางตะวันตกตรงๆ และไกล · เกาะใต้เห็นเยื้องไปทางซ้ายเมื่อหันหน้าไปทางเหนือ แสงอยู่ตรงไหน', [
          { label: 'อ่าวตื้นข้างเกาะตะวันออก', value: 'bay', miss: 'ในอ่าวมีแต่กอกกกับน้ำมืดๆ จากเกาะตะวันออกแสงอยู่ไกลกว่านี้มาก คุณพายกลับมาตั้งต้นใหม่' },
          { label: 'กลางน้ำ ตรงหน้าเกาะใต้พอดี', value: 'mid', miss: 'กลางน้ำไม่มีอะไรเลยนอกจากเงาดาว จากเกาะใต้แสงไม่ได้อยู่ตรงหน้าแบบนี้ คุณพายกลับมาตั้งต้นใหม่' },
          { label: 'แนวหินริมฝั่งตะวันตก ตรงใต้เกาะเหนือ', value: 'rocks' }],
          { id: 'rocks', text: 'ใต้แนวหินมีบันไดเก่าทอดลงไปในน้ำ แต่ละขั้นกว้างพอให้คนสี่คนเดินเรียงกัน แสงสีฟ้าลอดขึ้นมาจากข้างล่าง แล้วน้ำก็ค่อยๆ ลดลงทีละขั้นต่อหน้าคุณ' });
        if (!ok) return 'skip'; set(g, 'light', 2); return 'done' } },
    { id: 'light2', quest: 'แสงที่ไม่มีใครพายเข้าใกล้', person: 'ลุงเฟอร์กัส', town: 'willowshore', on: g => num(fl(g, 'light')) === 2,
      goal: 'กลับไปหาลุงเฟอร์กัส แล้วตัดสินใจว่าจะบอกใครเรื่องบันไดใต้น้ำ', hint: 'เฟอร์กัสอยู่ที่วิลโลว์ชอร์',
      async play(g, ctx) {
        await ctx.scene('บันไดใต้น้ำ', [say('hero', 'มันเป็นบันได ลุง อยู่ใต้แนวหินฝั่งตะวันตก มีคนสร้างไว้'), tell('เฟอร์กัสวางไม้พายลงช้าๆ เขาพายผ่านแนวหินนั้นวันละสองเที่ยวมาทั้งชีวิต'), say('sqFergus', 'ถ้าเจ้าจะลงไป คนทั้งหมู่บ้านช่วยได้ แต่ถ้ารู้กันทั้งหมู่บ้าน ก็รู้กันทั้งทะเลสาบ')]);
        const v = await ctx.choose('บันไดใต้น้ำ', 'ตอนนี้มีแค่เรากับเฟอร์กัสที่รู้ว่าบันไดอยู่ตรงไหน', [
          { label: 'บอกชาวบ้าน', value: 'told', desc: 'มีคนถือเชือกรออยู่หน้าทางเข้า และส่งอาหารลงมาให้ พักข้างในได้โดยไม่เสียเสบียง แต่จะมีคนลงไปค้นหีบก่อนเรา' },
          { label: 'เก็บเป็นความลับ', value: 'secret', desc: 'ไม่มีใครมาแย่งของข้างใน แต่ต้องใช้เสบียงของเราเองตอนพัก' }]);
        if (!v) return 'skip'; set(g, 'shore', v);
        await ctx.scene('', v === 'told' ? [tell('เย็นนั้นคนครึ่งหมู่บ้านมายืนที่แนวหิน บางคนถือเชือก บางคนถือหม้อซุป ป้ากรีตาถือทั้งสองอย่าง'), say('sqFergus', 'มีเด็กสองคนลงไปถึงขั้นล่างแล้วด้วย ผมเรียกกลับมาทัน แต่กระเป๋ามันตุงแปลกๆ')]
          : [tell('เฟอร์กัสพยักหน้า แล้วแก้เชือกเรือเส้นที่สองออก'), say('sqFergus', 'งั้นผมก็ยังไม่เห็นอะไร ดวงจันทร์คืนนี้สวยดีนะ')]);
        set(g, 'light', 3); return 'done' } },
    { id: 'light3', quest: 'แสงที่ไม่มีใครพายเข้าใกล้', place: 'stair', placeName: 'บันไดใต้น้ำ', location: 'ruins', on: g => num(fl(g, 'light')) === 3,
      goal: 'ลงไปในโถงใต้ทะเลสาบ', hint: 'แนะนำเลเวล 6–7 · เรื่องของกรีตา จ่าฮาโรลด์ และโอเดตต์ช่วยให้ข้างในง่ายขึ้น · ออกมาพักข้างนอกได้',
      async play(g, ctx) { const r = await lakeArea(g, ctx); return r === 'win' ? 'done' : r === 'lost' ? 'lost' : 'skip' } },
    { id: 'light4', quest: 'แสงที่ไม่มีใครพายเข้าใกล้', person: 'ลุงเฟอร์กัส', town: 'willowshore', on: g => num(fl(g, 'light')) === 4,
      goal: 'กลับไปบอกลุงเฟอร์กัสว่าใต้น้ำมีอะไร', hint: 'เฟอร์กัสอยู่ที่วิลโลว์ชอร์',
      async play(g, ctx) {
        const dark = fl(g, 'lake') === 'fell';
        await ctx.scene('แสงที่ไม่มีใครพายเข้าใกล้', [say('hero', 'เป็นโถงหิน ลุง ใหญ่กว่าตลาดชอราซา มีผลึกเต็มเพดาน แสงมาจากตรงนั้น'), say('sqFergus', 'แล้วใครสร้าง'), say('hero', 'ไม่มีใครเขียนชื่อไว้'),
          ...(dark ? [tell('คืนนั้นกลางทะเลสาบมืดสนิทเป็นครั้งแรก เฟอร์กัสนั่งมองอยู่จนเทียนดับ'), say('sqFergus', 'ผมกลัวมันมาทั้งชีวิต พอมันหายไปแล้ว ผมกลับไม่รู้ว่าจะพายไปทางไหน')]
            : [tell('คืนนั้นแสงยังอยู่ที่เดิม นิ่งและไม่กะพริบเหมือนเคย เฟอร์กัสลงเรือโดยไม่จุดตะเกียง'), say('sqFergus', 'สว่างพอให้เห็นหินทุกก้อน ผมพายอ้อมมันมาตลอด ทั้งที่มันส่องทางให้ผมอยู่')])]);
        ctx.S.gold += GOLD.light; ctx.rep('village', 2, 'ไขเรื่องแสงใต้ทะเลสาบ'); ctx.toast(`+${GOLD.light} เหรียญ`); set(g, 'light', 5); return 'done' } },

    /* ---------- nets · Greta ---------- */
    { id: 'nets0', quest: 'อวนที่ขาดเหมือนกัน', person: 'ป้ากรีตา', town: 'willowshore', on: g => lakeTime(g) && !num(fl(g, 'nets')), offer: true,
      goal: 'คุยกับป้ากรีตาที่วิลโลว์ชอร์', hint: 'กรีตาซ่อมอวนผืนที่สี่ของเช้านี้',
      async play(g, ctx) {
        await ctx.scene('อวนที่ขาดเหมือนกัน', [tell('กรีตากางอวนสี่ผืนซ้อนกัน รูขาดของทุกผืนตรงกันพอดี เหมือนเจาะด้วยเหล็กอันเดียว'), say('sqGreta', 'อวนของสี่บ้าน ลงคนละที่ แต่ขาดที่ความลึกเดียวกัน ปลาไม่ทำแบบนี้'),
          say('sqGreta', 'ถ้าขาดอีกสองวัน ข้าไม่มีด้ายจะซ่อม แล้วก็ไม่มีปลาจะขาย อวนผืนที่ห้ายังลงน้ำอยู่ ทางตะวันออกเฉียงใต้ของหมู่บ้าน ช่วยไปดูก่อนมันจะขาดที')]);
        set(g, 'nets', 1); return 'done' } },
    { id: 'nets1', quest: 'อวนที่ขาดเหมือนกัน', place: 'nets', placeName: 'อวนผืนที่ห้า', location: 'coast', on: g => num(fl(g, 'nets')) === 1,
      goal: 'ไปดูอวนผืนที่ห้า ทางตะวันออกเฉียงใต้ของวิลโลว์ชอร์', hint: 'เดินไปที่เครื่องหมายสีฟ้าริมน้ำ',
      async play(g, ctx) {
        await ctx.scene('อวนผืนที่ห้า', [tell('ทุ่นอวนกระตุกอยู่ก่อนแล้วตอนคุณไปถึง')]);
        const ok = await stretch(g, ctx, 'อวนผืนที่ห้า', 'คุณสาวอวนขึ้นมาบนหาด มีสามอย่างที่ไม่ใช่ของชาวประมง', [
          { label: 'รอยขาดตรงๆ ที่ขอบอวน', value: 'edge', miss: 'รอยนี้เก่าแล้ว มีคนเย็บค้างไว้ครึ่งหนึ่ง คุณเดินย้อนกลับมาที่อวน' },
          { label: 'เมือกใสที่ติดรอบรูกลม', value: 'slime' },
          { label: 'เกล็ดปลาตัวใหญ่', value: 'scale', miss: 'ปลาตัวนั้นหลุดออกไปทางรูที่ขาดอยู่ก่อนแล้ว มันไม่ได้เป็นคนทำ คุณเดินย้อนกลับมาที่อวน' }],
          { id: 'slime', text: 'รูกลมมีรอยฟันเล็กๆ เรียงเป็นวง ขอบรูลื่นด้วยเมือกใส เมือกหยดเป็นทางเลียบฝั่งลงไปทางใต้' });
        if (!ok) return 'skip'; set(g, 'nets', 2); return 'done' } },
    { id: 'nets2', quest: 'อวนที่ขาดเหมือนกัน', place: 'nest', placeName: 'รังปลิงยักษ์', location: 'swamp', on: g => num(fl(g, 'nets')) === 2,
      goal: 'ตามรอยเมือกเลียบฝั่งทะเลสาบลงไปทางใต้', hint: 'จะทำลายรังหรือย้ายที่หาปลาก็ได้',
      async play(g, ctx) {
        const late = !!fl(g, 'lake');
        await ctx.scene('รังปลิงยักษ์', [tell('น้ำตรงโค้งฝั่งอุ่นและขุ่น ใต้รากไม้มีถุงไข่เรียงเป็นแถว ปลิงตัวเท่าแขนนอนทับกันอยู่ พวกมันไม่ได้ตามอวน มันตามปลาที่อยู่ในอวน')]);
        const v = await ctx.choose('รังปลิงยักษ์', 'พวกมันยังไม่รู้ว่าคุณอยู่ตรงนี้', [
          { label: 'ทำลายรัง', value: 'burnt', desc: 'ต้องสู้ ชาวบ้านจับปลาได้เต็มที่ เสบียงที่วิลโลว์ชอร์ถูกลงหนึ่งในห้า' },
          { label: 'ช่วยย้ายที่หาปลาไปอีกฝั่ง', value: 'moved', desc: 'ใช้เวลา 8 ชั่วโมง ไม่ต้องสู้ ปลิงกระจายตามปลาออกไปน้ำลึก' + (late ? '' : ' ในโถงใต้ทะเลสาบจะเหลือน้อยลง') }]);
        if (!v) return 'skip';
        if (v === 'burnt') { if (await ctx.battle('leech', .55, { n: 3, obj: '', roster: ['leech'] }) !== 'win') return 'lost'; await ctx.scene('', [tell('คุณลากถุงไข่ขึ้นมาตากบนหินทีละถุงจนหมดแถว น้ำที่โค้งฝั่งค่อยๆ ใสขึ้นจนเห็นก้น')]) }
        else { ctx.passTime(8); await ctx.scene('', [tell('คุณย้ายทุ่นทีละลูกกับชาวประมงสองลำ กว่าจะเสร็จก็เกือบมืด ปลาว่ายตามอวนใหม่ไป แล้วเงายาวๆ ก็ว่ายตามปลาออกไปกลางน้ำ'), tell('ไม่มีใครเหลียวกลับมามองรังที่ว่างเปล่า')]) }
        set(g, 'nest', v); set(g, 'nets', 3); return 'done' } },
    { id: 'nets3', quest: 'อวนที่ขาดเหมือนกัน', person: 'ป้ากรีตา', town: 'willowshore', on: g => num(fl(g, 'nets')) === 3,
      goal: 'กลับไปบอกป้ากรีตาที่วิลโลว์ชอร์', hint: 'กรีตาขายปลาอยู่ที่วิลโลว์ชอร์',
      async play(g, ctx) {
        const burnt = fl(g, 'nest') === 'burnt';
        await ctx.scene('อวนที่ขาดเหมือนกัน', [tell('กรีตายกอวนผืนใหม่ส่องกับแดด ไล่ดูทีละตาจนสุดผืน ไม่มีรูเลย'),
          say('sqGreta', burnt ? 'ปลาเต็มลำทุกเรือ พรุ่งนี้ข้าต้องลดราคาแล้ว ไม่งั้นเน่าหมด นานแล้วที่ข้าไม่ได้บ่นเรื่องแบบนี้' : 'พายไกลขึ้นครึ่งชั่วโมง แต่ได้อวนกลับมาครบผืน ข้าซ่อมอวนมาทั้งชีวิต เพิ่งรู้ว่าย้ายที่ลงมันง่ายกว่า'), say('sqGreta', 'เอานี่ไป ปลาแห้งกับค่าด้ายที่ข้าไม่ต้องซื้อ')]);
        ctx.S.gold += GOLD.nets; ctx.S.food += 4; ctx.rep('village', 1, 'แก้เรื่องอวนขาดที่วิลโลว์ชอร์'); ctx.toast(`+${GOLD.nets} เหรียญ · เสบียง +4`); set(g, 'nets', 4); return 'done' } },

    /* ---------- divers · Harold ---------- */
    { id: 'divers0', quest: 'ย่านริมน้ำหลังระฆังสอง', person: 'จ่าฮาโรลด์', town: 'lakenhold', on: g => lakeTime(g) && !num(fl(g, 'dive')), offer: true,
      goal: 'คุยกับจ่าฮาโรลด์ที่ประตูเมืองชอราซา', hint: 'ฮาโรลด์ถามทุกคนที่ผ่านประตูว่าเมื่อคืนนอนที่ไหน',
      async play(g, ctx) {
        await ctx.scene('ย่านริมน้ำหลังระฆังสอง', [tell('ฮาโรลด์กางฝ่ามือออก มีเศษผลึกสีฟ้าเล็กเท่าเล็บวางอยู่ ยังเปียก'), say('sqHarold', 'ขายกันในตลาดเช้า ไม่มีตราเหมือง ไม่มีใบภาษี คนขายบอกว่าเก็บได้ริมน้ำ'),
          say('sqHarold', 'ข้าบอกเจ้าแล้วว่าอย่าเดินย่านริมน้ำตอนกลางคืน คราวนี้ข้าขอถอนคำ หลังระฆังสองมีเรือไม่จุดตะเกียงเข้าเทียบท่าหินใต้เมือง ข้าทิ้งประตูไปดูเองไม่ได้')]);
        set(g, 'dive', 1); return 'done' } },
    { id: 'divers1', quest: 'ย่านริมน้ำหลังระฆังสอง', place: 'quay', placeName: 'ท่าหินใต้ชอราซา', location: 'market-alley', on: g => num(fl(g, 'dive')) === 1,
      goal: 'ไปเฝ้าท่าหินทางใต้ของชอราซาตอนกลางคืน', hint: 'เดินไปที่เครื่องหมายสีฟ้า · จะรอจนถึงระฆังสอง',
      async play(g, ctx) {
        const late = !!fl(g, 'lake'); tillNight(ctx);
        await ctx.scene('ท่าหินใต้ชอราซา', [tell('ระฆังสองดังไม่ทันขาดเสียง เรือลำเล็กก็เทียบท่าเงียบๆ สามคนในเรือเปียกโชกตั้งแต่หัวจดเท้า คนหนึ่งกอดถุงผ้าที่เรืองแสงสีฟ้าจางๆ'), say('sqDiver', 'อย่าเพิ่งเรียกยาม ผลึกพวกนี้ร่วงอยู่ก้นทะเลสาบ ฝั่งวิลโลว์ชอร์โน่น เราแค่ดำลงไปเก็บ'),
          say('sqDiver', late ? 'ใต้แนวหินฝั่งนั้นมีโถงเก่า ช่วงนี้น้ำเงียบไป เราเลยดำได้ลึกกว่าเดิม' : 'ใต้แนวหินฝั่งนั้นมีโถงเก่า มีประตูน้ำบานเล็กอยู่ข้างบันได เปิดได้จากข้างนอก ถ้ารู้ว่าต้องงัดตรงไหน')]);
        const v = await ctx.choose('คนดำน้ำสามคน', 'พวกเขาตัวสั่นเพราะน้ำเย็น แต่ยังไม่ปล่อยถุง', [
          { label: 'จับส่งจ่าฮาโรลด์', value: 'caught', desc: 'พวกเขาจะขัดขืน ต้องสู้ ราชสำนักนับถือเรามากขึ้น' },
          { label: `จ้างพวกเขา (${GOLD.diverPay} เหรียญ)`, value: 'hired', disabled: num(ctx.S.gold) < GOLD.diverPay, desc: late ? 'พวกเขาจะเลิกขายผลึก แล้วมารับงานซ่อมท่าแทน' : 'พวกเขาจะเปิดประตูน้ำบานเล็กในโถงใต้ทะเลสาบให้หนึ่งครั้ง ผ่านบันไดจมได้โดยไม่ต้องสู้' }]);
        if (!v) return 'skip';
        if (v === 'caught') { if (await ctx.battle('bandit', .5, { n: 3, obj: '', roster: ['bandit'] }) !== 'win') return 'lost'; await ctx.scene('', [tell('ทั้งสามนั่งลงบนท่าโดยไม่มีใครหนี คนที่กอดถุงยื่นมันให้คุณเอง'), say('sqDiver', 'บอกจ่าว่าเราไม่ได้ขโมยของใคร ข้างล่างนั่นไม่มีเจ้าของมานานแล้ว')]) }
        else { ctx.S.gold -= GOLD.diverPay; await ctx.scene('', [tell('คุณนับเหรียญวางบนหินทีละเหรียญ คนดำน้ำมองเหรียญ แล้วมองถุง แล้วเทผลึกคืนลงน้ำ'), say('sqDiver', late ? 'เงินนี้ซื้อผ้าห่มได้สามผืน พรุ่งนี้เราจะไปถามเรื่องงานซ่อมท่า' : 'หนึ่งครั้งนะ เราจะงัดค้างไว้ให้ ถ้าน้ำแรงเกินไปเราก็ไม่อยู่รอเหมือนกัน')]) }
        set(g, 'divers', v); set(g, 'dive', 2); return 'done' } },
    { id: 'divers2', quest: 'ย่านริมน้ำหลังระฆังสอง', person: 'จ่าฮาโรลด์', town: 'lakenhold', on: g => num(fl(g, 'dive')) === 2,
      goal: 'กลับไปรายงานจ่าฮาโรลด์ที่ชอราซา', hint: 'ฮาโรลด์อยู่ที่ประตูเมือง',
      async play(g, ctx) {
        const caught = fl(g, 'divers') === 'caught';
        await ctx.scene('ย่านริมน้ำหลังระฆังสอง', caught ? [tell('ฮาโรลด์จดชื่อทั้งสามคนลงสมุดเวร แล้วหาผ้าห่มมาให้ก่อนจะปิดประตูห้องขัง'), say('sqHarold', 'ปรับกับทำงานซ่อมท่าหนึ่งเดือน ข้าเขียนให้เบาที่สุดเท่าที่กฎให้เขียน'), say('sqHarold', 'ผู้บัญชาการถามว่าใครจับ ข้าบอกชื่อเจ้าไป')]
          : [say('hero', 'ต่อไปนี้จะไม่มีเรือเข้าท่านั้นตอนกลางคืนอีก'), tell('ฮาโรลด์มองรองเท้าที่เปียกของคุณ แล้วมองกระเป๋าเงินที่แฟบลง'), say('sqHarold', 'ข้าถามว่ามีเรือเข้าท่าไหม เจ้าตอบว่าไม่มีแล้ว ข้าก็จดตามนั้น'), say('sqHarold', 'ถ้าเศษผลึกไม่โผล่ในตลาดอีก ข้าก็ไม่มีอะไรต้องถามต่อ')]);
        ctx.S.gold += GOLD.divers; if (caught) ctx.rep('crown', 2, 'จับคนดำน้ำลักผลึกที่ชอราซา'); ctx.toast(`+${GOLD.divers} เหรียญ`); set(g, 'dive', 3); return 'done' } },

    /* ---------- slab · Odette ---------- */
    { id: 'slab0', quest: 'แผ่นหินนอกทะเบียน', person: 'ท่านหญิงโอเดตต์', town: 'lakenhold', location: 'museum', on: g => lakeTime(g) && !num(fl(g, 'slabQ')), offer: true,
      goal: 'คุยกับท่านหญิงโอเดตต์ที่พิพิธภัณฑ์ชอราซา', hint: 'โอเดตต์วัดรอยฝุ่นบนชั้นที่ว่างเปล่า',
      async play(g, ctx) {
        await ctx.scene('แผ่นหินนอกทะเบียน', [tell('บนชั้นล่างสุดมีรอยฝุ่นเป็นรูปสี่เหลี่ยม ตรงกลางสะอาดเอี่ยม โอเดตต์วางไม้บรรทัดทาบไว้'), say('sqOdette', 'แผ่นหินสลักจากริมทะเลสาบ เป็นผังทางน้ำ ไม่มีตัวอักษรสักตัว ข้าเลยไม่ได้ลงทะเบียนไว้'),
          say('sqOdette', 'ของที่ไม่อยู่ในทะเบียน พอหายไปก็แจ้งยามไม่ได้ ตลกดีไหม'), say('sqOdette', 'มีรอยเท้าสามนิ้วเต็มพื้น กับเศษดินแดงแบบเดียวกับเนินนอกเมืองทางตะวันตกเฉียงเหนือ ข้าว่าคนร้ายสูงไม่ถึงเอวข้า')]);
        set(g, 'slabQ', 1); return 'done' } },
    { id: 'slab1', quest: 'แผ่นหินนอกทะเบียน', place: 'mound', placeName: 'เนินดินแดง', location: 'quarry', on: g => num(fl(g, 'slabQ')) === 1,
      goal: 'ไปที่เนินดินแดงทางตะวันตกเฉียงเหนือของชอราซา', hint: 'มีโคโบลด์อยู่ในโพรง เตรียมทีมก่อนไป',
      async play(g, ctx) {
        await ctx.scene('เนินดินแดง', [tell('ปากโพรงบนเนินปิดด้วยแผ่นหินสลักพอดีราวกับสั่งทำ มีคนเอาดอกหญ้าเสียบประดับไว้ตรงขอบด้วย'), say('sib', 'มันขโมยมาทำประตูบ้าน…'), tell('แผ่นหินขยับ ตาหลายคู่มองออกมาจากความมืด')]);
        if (await ctx.battle('kobold', .5, { n: 4, obj: '', roster: ['kobold'] }) !== 'win') return 'lost';
        await ctx.scene('', [tell('โคโบลด์วิ่งหนีออกทางหลังโพรงกันหมด คุณยกแผ่นหินออก แล้วเอาแผ่นไม้มาปิดแทนให้'), tell('บนหินมีเส้นคดเคี้ยวกับช่องสี่เหลี่ยมห้าช่อง ช่องใหญ่สุดอยู่ใต้เส้นหยักที่ดูเหมือนผิวน้ำ')]);
        set(g, 'slabQ', 2); return 'done' } },
    { id: 'slab2', quest: 'แผ่นหินนอกทะเบียน', person: 'ท่านหญิงโอเดตต์', town: 'lakenhold', location: 'museum', on: g => num(fl(g, 'slabQ')) === 2,
      goal: 'เอาแผ่นหินกลับไปที่พิพิธภัณฑ์ชอราซา', hint: 'อาจารย์ซีลัสจากหอคอยมารออยู่ด้วย',
      async play(g, ctx) {
        const late = !!fl(g, 'lake');
        await ctx.scene('แผ่นหินนอกทะเบียน', [tell('ซีลัสมาถึงก่อนคุณ เขายืนอยู่ข้างชั้นที่ว่าง ส่วนโอเดตต์ยืนขวางระหว่างเขากับชั้น'), say('sqOdette', 'มันเป็นของพิพิธภัณฑ์ คราวนี้ข้าเขียนทะเบียนรอไว้แล้ว'), say('sqSilas', 'เป็นผังกลไกน้ำ ถ้าวางไว้ในตู้ก็เป็นแค่หินสวยๆ ให้ข้ายืมไปทดลองกับอ่างน้ำสักคืนเถอะ')]);
        const v = await ctx.choose('แผ่นหินสลัก', 'ทั้งสองคนยื่นมือมาพร้อมกัน', [
          { label: 'คืนให้โอเดตต์', value: 'odette', desc: late ? 'แผ่นหินได้เข้าทะเบียน และเด็กๆ ในเมืองได้มาดู' : 'ได้ผังโถงใต้ทะเลสาบ รู้ว่าแต่ละห้องมีศัตรูเท่าไร และมีห้องที่ซ่อนอยู่หลังผนัง' },
          { label: 'ให้ซีลัสเอาไปศึกษา', value: 'silas', desc: late ? 'ซีลัสได้ทดลองกลไกน้ำที่หอคอย' : 'รู้ว่าคันโยกอันไหนคุมน้ำห้องไหน ในห้องคันโยกดึงอันเดียวก็พอ' }]);
        if (!v) return 'skip'; set(g, 'slab', v);
        await ctx.scene('', v === 'odette' ? [tell('โอเดตต์ทาบกระดาษคัดลายให้คุณหนึ่งแผ่น ก่อนวางหินลงตรงรอยฝุ่นเดิมพอดี'), say('sqOdette', 'ช่องนี้ไม่มีทางเข้า คนสลักไม่ได้ลืมหรอก เขาไม่อยากให้เห็นต่างหาก'), say('sqSilas', 'ข้าจะมาดูทุกวัน เปิดกี่โมง')]
          : [tell('รุ่งเช้าซีลัสกลับมา ชายเสื้อคลุมเปียกถึงเข่า แต่ยิ้มอยู่'), say('sqSilas', 'น้ำท่วมห้องข้าสองรอบ แต่รู้แล้ว ห้องที่มีคันโยกสามอัน อันทางเหนืออันเดียวที่ต่อกับประตู อีกสองอันคุมน้ำห้องอื่น'), say('sqOdette', 'ข้าจะลงทะเบียนว่า "ยืม" แล้วขีดเส้นใต้สองเส้น')]);
        ctx.S.gold += GOLD.slab; ctx.rep('crown', 1, 'ตามแผ่นหินสลักคืนให้ชอราซา'); ctx.toast(`+${GOLD.slab} เหรียญ`); set(g, 'slabQ', 3); return 'done' } },

    /* ---------- the old snow fort · Rowland ---------- */
    { id: 'fort0', quest: 'ด่านก่อนด่านนี้', person: 'ผู้กองโรว์แลนด์', town: 'northgate', on: g => lakeTime(g) && !num(fl(g, 'fort')), offer: true,
      goal: 'คุยกับผู้กองโรว์แลนด์ที่ด่านเมียร์นูล', hint: 'โรว์แลนด์ยืนหันหลังให้ทิศเหนือ มองลงมาทางใต้',
      async play(g, ctx) {
        await ctx.scene('ด่านก่อนด่านนี้', [tell('ทหารทั้งกำแพงมองไปทางเหนือ มีโรว์แลนด์คนเดียวที่มองกลับลงมาทางใต้ บนโต๊ะข้างเขามีถ้วยชาสี่ใบคว่ำไว้'), say('sqRowland', 'ก่อนมีด่านนี้ เรามีป้อมอีกหลังอยู่ในเขาทางตะวันออกเฉียงใต้ เก่าจนไม่มีใครจำชื่อ ข้าส่งคนสี่คนไปดูว่ายังใช้การได้ไหม'),
          say('sqRowland', 'ควรกลับเมื่อสามวันก่อน ข้าส่งคนไปตามอีกไม่ได้ ถ้ากำแพงนี้บางลง คนข้างล่างทั้งหมดก็ไม่มีกำแพง'), say('hero', 'พวกเราไม่ได้อยู่บนกำแพง'), say('sqRowland', 'ข้ากำลังจะพูดแบบนั้นพอดี รอยของพวกเขาเริ่มที่ทางลาดหลังด่าน')]);
        set(g, 'fort', 1); return 'done' } },
    { id: 'fort1', quest: 'ด่านก่อนด่านนี้', place: 'patrol', placeName: 'รอยหน่วยลาดตระเวน', location: 'snow', on: g => num(fl(g, 'fort')) === 1,
      goal: 'ตามรอยหน่วยลาดตระเวนไปทางตะวันออกเฉียงใต้ของด่าน', hint: 'มีหมาป่าน้ำแข็งแถวนั้น เตรียมทีมก่อนไป',
      async play(g, ctx) {
        if (!fl(g, 'patrolSafe')) {
          await ctx.scene('รอยในหิมะ', [tell('รอยรองเท้าสี่คู่เดินเรียงกันมา แล้วกลายเป็นสามคู่กับรอยลากหนึ่งรอย ข้างรอยลากมีรอยอุ้งเท้าเดินตามมาไม่ห่าง'), tell('โล่สี่ใบตั้งพิงกันเป็นเพิงใต้ชะง่อนหิน หมาป่าสีน้ำเงินเดินวนอยู่ข้างนอก ไม่รีบร้อน')]);
          if (await ctx.battle('frostWolf', .6, { n: 4, obj: '', roster: ['frostWolf'] }) !== 'win') return 'lost'; set(g, 'patrolSafe', true) }
        await ctx.scene('ใต้โล่สี่ใบ', [tell('ทหารสี่คนนั่งเบียดกันอยู่ใต้โล่ คนหนึ่งขาหัก อีกคนมือชาจนกำอะไรไม่ได้ แต่ทุกคนยังนับชื่อกันอยู่ทุกชั่วโมง'), say('sqScout', 'เราถึงหน้าป้อมแล้ว แต่ลมข้างในผลักคนล้มได้ มีตัวขาวตัวใหญ่อยู่ในลาน ลมผลักมันไม่ได้'),
          say('sqScout', 'พายุรอบหน้ามาเย็นนี้ ถ้าจะไปก็ต้องไปตอนนี้ เรามีฟืนกับเสบียงพอเดินกลับกันเองช้าๆ ไม่ต้องห่วง')]);
        const v = await ctx.choose('หน่วยลาดตระเวน', 'ทหารสองคนยังเดินไหว อีกสองคนต้องพยุง', [
          { label: 'พาคนเจ็บกลับด่านก่อน', value: 'men', desc: 'ใช้เวลาครึ่งวัน ทหารสองคนที่ยังไหวจะมาช่วยถือโล่บังกองไฟให้ในลานของเยติ' },
          { label: 'ไปต่อก่อนพายุจะมา', value: 'early', desc: 'ทิ้งยาไว้ให้ 1 ขวด ทหารเดินกลับกันเอง เราถึงป้อมก่อนพายุ ในกำแพงนอกและลานเปิดลมจะเริ่มพัดช้าลง 2 รอบ', disabled: ctx.S.potions < 1 }]);
        if (!v) return 'skip'; set(g, 'help', v); if (v === 'men') ctx.passTime(12); else ctx.S.potions -= 1;
        await ctx.scene('', v === 'men' ? [tell('คุณพยุงคนขาหักกลับถึงด่านตอนไฟบนกำแพงติดพอดี โรว์แลนด์หงายถ้วยชาขึ้นทีละใบจนครบสี่'), say('sqScout', 'ขอโล่ใบใหม่สองใบ แล้วเราจะไปยืนบนกำแพงป้อมให้ ยืนเฉยๆ เราถนัด')]
          : [tell('ทหารคนที่มือชารับขวดยาด้วยสองมือ แล้วชี้ทางลัดหลังชะง่อนหินให้'), say('sqScout', 'เดินให้ทันเงาเขา ถ้าเงาถึงกำแพงก่อนเจ้า แปลว่าสายแล้ว')]);
        if (v === 'early') await ctx.scene('', [tell('ก่อนค่ำวันนั้น ทหารบนด่านเมียร์นูลเห็นคนสี่คนเดินขึ้นทางลาดมาช้าๆ ครบทุกคน')]);
        ctx.rep('garrison', 1, 'ช่วยหน่วยลาดตระเวนที่หายไป'); set(g, 'fort', 2); return 'done' } },
    { id: 'fort2', quest: 'ด่านก่อนด่านนี้', place: 'fort', placeName: 'ป้อมหิมะเก่า', location: 'snow', on: g => num(fl(g, 'fort')) === 2,
      goal: 'เข้าไปในป้อมหิมะเก่า', hint: 'แนะนำเลเวล 8–9 · เรื่องของโทบีช่วยให้ข้างในง่ายขึ้น · ออกมาพักข้างนอกได้',
      async play(g, ctx) { const r = await fortArea(g, ctx); return r === 'win' ? 'done' : r === 'lost' ? 'lost' : 'skip' } },
    { id: 'fort3', quest: 'ด่านก่อนด่านนี้', person: 'ผู้กองโรว์แลนด์', town: 'northgate', on: g => num(fl(g, 'fort')) === 3,
      goal: 'กลับไปรายงานผู้กองโรว์แลนด์ที่ด่านเมียร์นูล', hint: 'โรว์แลนด์อยู่บนกำแพงด่าน',
      async play(g, ctx) {
        const fire = fl(g, 'north') === 'fire';
        await ctx.scene('ด่านก่อนด่านนี้', fire ? [tell('คืนนั้นมีแสงไฟสามจุดบนเขาทางตะวันออกเฉียงใต้ ทหารบนกำแพงหันมาดูทีละคน จนไม่มีใครมองทางเหนืออยู่ครู่หนึ่ง'), say('sqRowland', 'ข้าจะส่งคนไปเติมฟืนทุกสามวัน ถ้าวันหนึ่งกำแพงนี้ต้องเปิด คนข้างล่างจะได้มีที่ให้ถอยไป'), say('hero', 'เยติยังอยู่แถวนั้น'), say('sqRowland', 'มันอยู่มาก่อนเรา ให้มันได้ฝั่งที่ไม่มีไฟไปก็แล้วกัน')]
          : [say('hero', 'ตัวใหญ่ในลานไม่อยู่แล้ว ฝูงของมันแตกขึ้นเขาไป'), tell('โรว์แลนด์เขียนลงสมุดหนึ่งบรรทัด แล้วพลิกกลับไปขีดคำว่า "ไม่กลับ" ที่เขียนค้างไว้สี่ครั้งออกทีละคำ'), say('sqRowland', 'ทางเขาทางนั้นเงียบมาสองคืนแล้ว คนส่งฟืนเพิ่งถามข้าว่าเดินคนเดียวได้หรือยัง ข้าตอบว่าได้')]);
        ctx.S.gold += GOLD.fort; ctx.rep('garrison', 2, 'เปิดป้อมหิมะเก่า'); ctx.toast(`+${GOLD.fort} เหรียญ`); set(g, 'fort', 4); return 'done' } },
    { id: 'fortBed', quest: 'ป้อมหิมะเก่า', place: 'fort', placeName: 'ป้อมหิมะเก่า', location: 'snow', quiet: true, on: g => num(fl(g, 'fort')) >= 4 && fl(g, 'north') === 'fire',
      goal: '', hint: '',
      async play(g, ctx) {
        const v = await ctx.choose('ป้อมหิมะเก่า', 'เตาสามใบยังติดอยู่ มีฟืนแห้งกองใหม่กับผ้าห่มพับไว้ข้างเตา ทหารของโรว์แลนด์เพิ่งมา', [{ label: 'พักที่นี่ 6 ชั่วโมง', value: 'rest', desc: 'ไม่เสียเสบียงและไม่เสียเงิน · ทีมฟื้นเต็ม' }]);
        if (v !== 'rest') return 'skip'; ctx.passTime(6); ctx.rest(); ctx.toast('พักเต็มอิ่ม ทีมฟื้นเต็ม'); return 'done' } },

    /* ---------- the twenty-first round · Toby ---------- */
    { id: 'run0', quest: 'ยี่สิบเอ็ดรอบ', person: 'โทบี', town: 'northgate', on: g => lakeTime(g) && !num(fl(g, 'run')), offer: true,
      goal: 'คุยกับโทบีที่ค่ายในด่านเมียร์นูล', hint: 'โทบีนั่งหอบอยู่ข้างกองฟืน แต่ยังไม่ยอมนั่งพื้น',
      async play(g, ctx) {
        await ctx.scene('ยี่สิบเอ็ดรอบ', [tell('โทบีขีดถ่านลงบนเสาเต็นท์เป็นขีดที่ยี่สิบ แล้วมองออกไปนอกกำแพง ที่นั่นมีหอเตี้ยๆ สามหลังเรียงกันไปบนเนิน ไม่มีหลังไหนมีไฟ'), say('sqToby', 'พี่! ผมวิ่งครบยี่สิบรอบแล้ว แต่ไฟหอสัญญาณดับหมดทั้งสามหลัง ถ้ามืดแล้วยังไม่ติด คนลาดตระเวนจะหาทางกลับไม่ถูก'),
          say('sqToby', 'พวกพี่ทหารลงจากกำแพงไม่ได้ ผมเลยบอกว่าผมไปเอง เขาหัวเราะ… พี่ไปกับผมหน่อยได้ไหม ผมถือน้ำมันได้สองกระป๋องเลยนะ')]);
        set(g, 'run', 1); return 'done' } },
    { id: 'run1', quest: 'ยี่สิบเอ็ดรอบ', place: 'beacon1', placeName: 'หอสัญญาณแรก', location: 'snow', on: g => num(fl(g, 'run')) === 1,
      goal: 'จุดไฟหอสัญญาณแรก ใต้ด่านเมียร์นูล', hint: 'เดินไปที่เครื่องหมายสีฟ้า',
      async play(g, ctx) {
        await ctx.scene('หอสัญญาณแรก', [tell('ฟืนในเตาเปียกหิมะทั้งกอง โทบีเทน้ำมันลงไปครึ่งกระป๋อง ไฟลุกพรึบแล้วก็ดับ'), say('sqToby', 'มันไม่ยอมติด! ต้องหาอะไรแห้งๆ มารองข้างล่างก่อนใช่ไหมพี่')]);
        const ok = await stretch(g, ctx, 'หอสัญญาณแรก', 'รอบหอมีของสามอย่างที่น่าจะใช้ก่อไฟได้ ฟ้าเริ่มเป็นสีส้มแล้ว', [
          { label: 'กิ่งสนที่ร่วงอยู่บนหิมะ', value: 'snow', miss: 'กิ่งสนส่งเสียงฉ่าแล้วมีแต่ควัน ข้างในมันชุ่มน้ำแข็ง โทบีไอจนน้ำตาไหล ต้องเริ่มใหม่' },
          { label: 'แผ่นไม้ใต้บันไดหอ', value: 'stair' },
          { label: 'ตะไคร่บนกำแพงฝั่งเหนือ', value: 'moss', miss: 'ตะไคร่ฝั่งเหนือไม่เคยโดนแดดเลย มันอมน้ำเหมือนฟองน้ำ ต้องเริ่มใหม่' }],
          { id: 'stair', text: 'ใต้บันไดหิมะเข้าไม่ถึง แผ่นไม้แห้งกรอบ ไฟติดตั้งแต่ครั้งแรก บนแผ่นไม้มีรอยขีดนับรอบเหมือนที่เสาเต็นท์ของโทบี แต่เก่ากว่าหลายสิบปี' });
        if (!ok) return 'skip'; await ctx.scene('', [say('sqToby', 'มีคนวิ่งก่อนผมด้วย… เขาทำได้สิบเก้ารอบเอง!')]); set(g, 'run', 2); return 'done' } },
    { id: 'run2', quest: 'ยี่สิบเอ็ดรอบ', place: 'beacon2', placeName: 'หอสัญญาณที่สอง', location: 'snow', on: g => num(fl(g, 'run')) === 2,
      goal: 'จุดไฟหอสัญญาณที่สองก่อนมืด', hint: 'เดินไปที่เครื่องหมายสีฟ้า ทางตะวันตกเฉียงใต้ของด่าน',
      async play(g, ctx) {
        const late = !!fl(g, 'north');
        await ctx.scene('หอสัญญาณที่สอง', [tell('ไฟหอที่สองติดง่ายกว่าหอแรก แต่พอหันกลับมา เงาเขาก็ทาบมาถึงตีนหอแล้ว หอสุดท้ายอยู่บนเนินไกลลิบ'), say('sqToby', 'ผมวิ่งถึงแน่ พี่เดินถึงตอนมืดพอดี แต่ผมวิ่งถึงก่อนมืด ผมนับก้าวไว้แล้ว'), tell('มือข้างที่ถือกระป๋องน้ำมันสั่นนิดๆ เขาเลยเอามืออีกข้างมาช่วยจับ')]);
        const v = await ctx.choose('หอสุดท้าย', 'ทางไปหอสุดท้ายเป็นเนินโล่ง มองเห็นได้ตลอดทางจากตรงนี้', [
          { label: 'ให้โทบีวิ่งหอสุดท้าย', value: 'ran', desc: 'เรายืนดูจากตรงนี้ตลอดทาง ถ้าไฟติดทัน กองทหารจะรับโทบีเป็นคนส่งสารจริงๆ' },
          { label: 'ส่งโทบีกลับ แล้วไปเอง', value: 'back', desc: late ? 'โทบีจะงอน แต่เราได้เห็นหุบเขาทั้งผืนจากหอสุดท้าย' : 'โทบีจะงอน แต่จากหอสุดท้ายมองเห็นแนวหิมะเหนือป้อมเก่า จะรู้ทิศลมข้างในล่วงหน้า 2 รอบ' }]);
        if (!v) return 'skip'; set(g, 'toby', v);
        if (v === 'ran') { ctx.passTime(1); await ctx.scene('', [tell('โทบีออกวิ่งก่อนคุณพูดจบ จุดเล็กๆ ไต่เนินขึ้นไป ล้มหนึ่งครั้ง ลุกขึ้น แล้ววิ่งต่อโดยไม่ปัดหิมะ'), tell('แสงสุดท้ายหายไปหลังเขา ทุกอย่างมืดอยู่สามลมหายใจ แล้วไฟหอที่สามก็ลุกขึ้น มีเงาคนตัวเล็กกระโดดอยู่หน้าเปลวไฟ')]) }
        else { ctx.passTime(4); await ctx.scene('', [say('sqToby', 'ผมทำได้นะ… ก็ได้ ผมจะไปบอกบนกำแพงว่าให้รอดู'), tell('คุณถึงหอที่สามตอนมืดสนิท พอไฟติด หุบเขาทั้งผืนก็ปรากฏขึ้น เห็นหิมะเหนือซากป้อมเก่าถูกลมกวาดเป็นริ้ว ริ้วแรกไปทางหนึ่ง ริ้วถัดไปเปลี่ยนทาง ซ้ำกันเป็นรอบ'), say('sib', 'ลมข้างในนั้นมีลำดับของมัน จดไว้สิ')]) }
        set(g, 'run', 3); return 'done' } },
    { id: 'run3', quest: 'ยี่สิบเอ็ดรอบ', person: 'โทบี', town: 'northgate', on: g => num(fl(g, 'run')) === 3,
      goal: 'กลับไปหาโทบีที่ด่านเมียร์นูล', hint: 'โทบีอยู่ที่ค่ายในด่าน',
      async play(g, ctx) {
        const ran = fl(g, 'toby') === 'ran';
        await ctx.scene('ยี่สิบเอ็ดรอบ', ran ? [tell('โทบีใส่ปลอกแขนคนส่งสารที่ใหญ่เกินไปสองเบอร์ เขาต้องพับชายขึ้นสามทบ'), say('sqToby', 'ผู้กองให้ผมเลือกเองว่าจะเอาปลอกแขนพอดีหรือปลอกแขนจริง ผมเอาอันจริง'), tell('บนเสาเต็นท์มีขีดที่ยี่สิบเอ็ด ยาวกว่าขีดอื่นทั้งหมด')]
          : [tell('โทบีนั่งหันหลังให้ แต่ขยับที่ข้างๆ ให้ว่าง บนเสาเต็นท์มีขีดที่ยี่สิบเอ็ดครึ่งขีด'), say('sqToby', 'ครึ่งหลังเป็นของพี่… ผู้กองบอกว่าคนส่งสารที่ดีต้องรู้ว่าเมื่อไรควรกลับ ผมยังไม่เห็นด้วยนะ แต่ผมจดไว้แล้ว')]);
        ctx.S.gold += GOLD.run; ctx.S.food += 3; ctx.rep('garrison', 1, 'จุดไฟหอสัญญาณทั้งสาม'); ctx.toast(`+${GOLD.run} เหรียญ · เสบียง +3`); set(g, 'run', 4); return 'done' } },

    /* ---------- the warm crystals · Thelma ---------- */
    { id: 'warm0', quest: 'ผลึกที่อุ่น', person: 'เทลมา', town: 'deepcairn', on: g => lakeTime(g) && !num(fl(g, 'warm')), offer: true,
      goal: 'คุยกับเทลมาที่ดีปแคร์น', hint: 'เทลมาใส่ถุงมือหนาทั้งที่นั่งอยู่ข้างเตา',
      async play(g, ctx) {
        await ctx.scene('ผลึกที่อุ่น', [tell('บนโต๊ะเจียมีผลึกอยู่สองกอง กองหนึ่งใสและเย็น อีกกองวางอยู่ในถาดเหล็กคลุมผ้าไว้ ผ้าแห้งเป็นวงตรงที่ทับมัน'), say('sqTelma', 'กองนี้ข้าไม่เจีย มันอุ่น… วางไว้ข้างนอกทั้งคืนหิมะไม่เกาะเลย'), say('hero', 'ทำไมมันถึงอุ่น'), say('sqTelma', 'ข้าไม่รู้ แล้วก็ไม่อยากให้เด็กๆ ในหมู่บ้านเป็นคนหาคำตอบ'),
          say('sqTelma', 'ช่วยเอามันออกไปให้พ้นหมู่บ้านที มีหลุมหินแห้งอยู่ทางตะวันตกเฉียงใต้ ฝังให้ลึก แล้วอย่าจับมันนาน')]);
        set(g, 'warm', 1); return 'done' } },
    { id: 'warm1', quest: 'ผลึกที่อุ่น', place: 'cairn', placeName: 'หลุมหินแห้ง', location: 'quarry', on: g => num(fl(g, 'warm')) === 1,
      goal: 'เอาผลึกไปฝังที่หลุมหินแห้ง ทางตะวันตกเฉียงใต้ของดีปแคร์น', hint: 'เดินไปที่เครื่องหมายสีฟ้า · อาจมีอะไรตามผลึกมา',
      async play(g, ctx) {
        if (!fl(g, 'warmBats')) { await ctx.scene('หลุมหินแห้ง', [tell('ถาดหนักขึ้นทุกครั้งที่หยุดพัก ใกล้ถึงหลุมหินแล้ว ค้างคาวฝูงหนึ่งบินออกมาทั้งที่ยังมีแดด แล้ววนอยู่เหนือถาดในมือคุณ')]);
          if (await ctx.battle('bat', .55, { n: 4, obj: '', roster: ['bat'] }) !== 'win') return 'lost'; set(g, 'warmBats', true) }
        await ctx.scene('หลุมหินแห้ง', [tell('พ่อค้าในเสื้อคลุมขนสัตว์นั่งรออยู่บนขอบหลุม มีเกวียนเปล่าหนึ่งคัน และตาชั่งที่ตั้งไว้แล้ว'), say('sqTrader', 'ข้าเสนอราคาให้ช่างเจียสามครั้ง ปฏิเสธสามครั้ง ข้าเลยมารอตรงที่คนเอาของมาทิ้ง'), say('sqTrader', 'ลูกค้าที่นครหลวงจ่ายสองเท่าถ้ามันยังอุ่นอยู่ ข้าไม่ถามว่าเขาเอาไปทำอะไร เจ้าก็ไม่ต้องถามข้า')]);
        const v = await ctx.choose('ผลึกที่อุ่น', 'หลุมอยู่ข้างซ้าย ตาชั่งอยู่ข้างขวา', [
          { label: 'ฝังลงหลุม', value: 'bury', desc: 'เทลมาจะเจียผลึกก้อนที่เย็นให้หนึ่งก้อนเป็นการขอบคุณ' },
          { label: 'ขายให้พ่อค้า', value: 'sell', desc: `ได้ ${GOLD.warmSell} เหรียญ แต่เทลมาจะรู้ และจะไม่รับงานเราอีก` }]);
        if (!v) return 'skip'; set(g, 'crystals', v);
        if (v === 'bury') { ctx.passTime(3); await ctx.scene('', [tell('คุณวางผลึกลงก้นหลุมทีละก้อน แล้วเรียงหินทับจนมองไม่เห็นแสง พ่อค้ามองอยู่จนหินก้อนสุดท้าย'), say('sqTrader', 'เจ้ารู้ไหมว่าเพิ่งฝังบ้านไปหนึ่งหลัง… เอาเถอะ ข้าจะไปขายเกลือ')]) }
        else { ctx.S.gold += GOLD.warmSell; ctx.toast(`+${GOLD.warmSell} เหรียญ`); await ctx.scene('', [tell('พ่อค้านับเหรียญเร็วมาก แล้วห่อผลึกด้วยผ้าสี่ชั้น เกวียนออกไปทางใต้โดยไม่จุดตะเกียง'), say('sib', 'เขาใส่ถุงมือตั้งแต่ก่อนเราจะเปิดผ้าอีก')]) }
        set(g, 'warm', 2); return 'done' } },
    { id: 'warm2', quest: 'ผลึกที่อุ่น', person: 'เทลมา', town: 'deepcairn', on: g => num(fl(g, 'warm')) === 2,
      goal: 'กลับไปหาเทลมาที่ดีปแคร์น', hint: 'เทลมาอยู่ที่ร้านเจียผลึก',
      async play(g, ctx) {
        const b = fl(g, 'crystals') === 'bury';
        await ctx.scene('ผลึกที่อุ่น', b ? [tell('เทลมาถอดถุงมือออก แล้วหยิบผลึกก้อนที่เย็นที่สุดจากกองใสขึ้นมา เธอเจียอยู่จนเทียนหมดไปครึ่งเล่ม'), say('sqTelma', 'ก้อนนี้ธรรมดา ข้าตรวจสามรอบแล้ว มันแค่สวยเฉยๆ ข้าชอบของที่แค่สวยเฉยๆ')]
          : [tell('ถุงมือสองข้างของเทลมาวางพับอยู่บนโต๊ะ ข้างๆ มีผ้าสี่เหลี่ยมผืนหนึ่ง แบบเดียวกับที่พ่อค้าใช้ห่อ'), say('sqTelma', 'เขาแวะมาอวด… ข้าขอให้เจ้าเอามันออกไปให้พ้นคน ไม่ใช่เอาไปให้คนอื่น'), say('sqTelma', 'ข้าไม่โกรธ แต่ข้าจะไม่ฝากอะไรเจ้าอีก')]);
        if (b) { ctx.goods('glowCrystal', 1); ctx.S.gold += GOLD.warm; ctx.rep('village', 1, 'เอาผลึกอุ่นออกจากดีปแคร์น'); ctx.toast(`ได้ผลึกเจีย ×1 · +${GOLD.warm} เหรียญ`) } else ctx.rep('village', -1, 'ขายผลึกที่เทลมาฝากฝัง');
        set(g, 'warm', 3); return 'done' } },

    /* ---------- the old ore road · Bodil ---------- */
    { id: 'ore0', quest: 'ทางขนแร่สายเก่า', person: 'โบดิล', town: 'deepcairn', on: g => lakeTime(g) && !num(fl(g, 'ore')), offer: true,
      goal: 'คุยกับโบดิลที่ปากเหมืองดีปแคร์น', hint: 'โบดิลนับเกวียนแร่ที่จอดค้างอยู่',
      async play(g, ctx) {
        await ctx.scene('ทางขนแร่สายเก่า', [tell('เกวียนแร่หกคันจอดเรียงอยู่หน้าเหมือง คันหน้าสุดมีรอยบุบขนาดเท่ากำปั้นเต็มข้าง'), say('sqBodil', 'ลิงขว้างหิน ยึดทางขนแร่สายเก่าไว้ทั้งช่อง คนของข้าขนแร่ออกไปไม่ได้ แร่ก็กองอยู่อย่างนี้'),
          say('sqBodil', 'มีสองทาง ทางสั้นตัดกลางที่มันอยู่ ทางอ้อมต้องเดินไกลกว่า แต่มันไม่เคยลงไปถึง ไม่มีใครปักหมุดทางอ้อมมาตั้งแต่สมัยพ่อข้า ไปดูให้ที แล้วเลือกมาว่าจะเอาทางไหน')]);
        set(g, 'ore', 1); return 'done' } },
    { id: 'ore1', quest: 'ทางขนแร่สายเก่า', place: 'oreway', placeName: 'ช่องเขาขนแร่', location: 'quarry', on: g => num(fl(g, 'ore')) === 1,
      goal: 'ไปที่ช่องเขาขนแร่ ทางเหนือของดีปแคร์น', hint: 'จะเปิดทางสั้นหรือปักหมุดทางอ้อมก็ได้',
      async play(g, ctx) {
        await ctx.scene('ช่องเขาขนแร่', [tell('ลิงขว้างหินนั่งเรียงอยู่สองข้างช่องเขา ทุกตัวมีกองหินส่วนตัว ตัวหนึ่งเรียงหินตามขนาด อีกตัวแอบหยิบของเพื่อน'), tell('ทางซ้ายเป็นรางเก่าที่ยังตรงดี ทางขวาเป็นทางเดินเลาะเชิงเขา มีหลักไม้ผุปักอยู่ห่างๆ กัน')]);
        const v = await ctx.choose('ทางขนแร่สายเก่า', 'เกวียนของโบดิลจะใช้ทางที่คุณเลือกไปอีกนาน', [
          { label: 'เปิดทางสั้น', value: 'short', desc: 'ต้องสู้กับฝูงลิง แร่ที่ดีปแคร์นและด่านเมียร์นูลจะถูกลงหนึ่งในห้า' },
          { label: 'ปักหมุดทางอ้อม', value: 'long', desc: 'ใช้เวลาครึ่งวัน ไม่ต้องสู้ มีคนเดินทางนี้ทุกวัน ศัตรูระหว่างสองเมืองจึงน้อยลงครึ่งหนึ่ง' }]);
        if (!v) return 'skip';
        if (v === 'short') { if (await ctx.battle('rockApe', .6, { n: 4, obj: '', roster: ['rockApe'] }) !== 'win') return 'lost'; await ctx.scene('', [tell('ฝูงลิงย้ายขึ้นไปบนยอดผา ขนกองหินของตัวเองไปด้วยทีละก้อน ตัวที่ชอบขโมยหินต้องเดินหลายรอบที่สุด')]) }
        else { ctx.passTime(12); await ctx.scene('', [tell('คุณถอนหลักผุออกแล้วปักหลักใหม่ไปจนสุดทาง ลิงตัวหนึ่งเดินตามดูอยู่บนผา พอคุณปักหลักสุดท้าย มันก็กลับไปนั่งที่เดิม'), tell('ตอนขากลับมีคนเดินสวนมาแล้วสองคน คนหนึ่งแบกหม้อ อีกคนแบกเด็ก')]) }
        set(g, 'road', v); set(g, 'ore', 2); return 'done' } },
    { id: 'ore2', quest: 'ทางขนแร่สายเก่า', person: 'โบดิล', town: 'deepcairn', on: g => num(fl(g, 'ore')) === 2,
      goal: 'กลับไปบอกโบดิลว่าเลือกทางไหน', hint: 'โบดิลอยู่ที่ปากเหมืองดีปแคร์น',
      async play(g, ctx) {
        await ctx.scene('ทางขนแร่สายเก่า', fl(g, 'road') === 'short' ? [tell('เกวียนคันแรกออกไปก่อนคุณพูดจบ โบดิลเดินตามไปสิบก้าว แล้วค่อยเดินกลับมา'), say('sqBodil', 'วันเดียวถึง เท่ากับสมัยพ่อข้าเลย แร่จะได้ไม่ต้องขายแพงเพราะค่าหญ้าม้า')]
          : [tell('โบดิลลูบหลักไม้ตัวอย่างที่คุณถือกลับมา แล้วพยักหน้าให้คนขับทีละคน'), say('sqBodil', 'ช้ากว่าสองวัน แต่ไม่มีใครต้องก้มหัวหลบหิน ดี คนของข้าหายไปมากพอแล้ว ข้าไม่อยากเสียใครไปกับลิง')]);
        ctx.S.gold += GOLD.ore; ctx.goods('iron', 3); ctx.rep('village', 1, 'เปิดทางขนแร่ให้ดีปแคร์น'); ctx.toast(`+${GOLD.ore} เหรียญ · เหล็ก ×3`); set(g, 'ore', 3); return 'done' } },

    /* ---------- v98.1679 · the cart that is heavy going in · Deepcairn (js/cart-yard.js) ---------- */
    { id: 'cart0', quest: 'เกวียนที่หนักขาไป', person: 'โบดิล', town: 'deepcairn', on: g => !!root.CartYard?.open(g) && !num(fl(g, 'cart')), offer: true,
      goal: 'คุยกับโบดิลที่ดีปแคร์น', hint: 'โบดิลยืนนับเกวียนที่ลานหลังเหมือง', play: (g, ctx) => root.CartYard.play(g, ctx) },
    { id: 'cart1', quest: 'เกวียนที่หนักขาไป', person: 'โบดิล', town: 'deepcairn', on: g => num(fl(g, 'cart')) === 1 && !at(g, 'climax'),
      goal: 'หาเกวียนที่ขนคนในลานหลังเหมืองดีปแคร์น', hint: 'คันที่ใช่ต้องตรงกับทุกเรื่องที่รู้มา ถ้ายังรู้ไม่ครบ ค้นในลานได้ แต่ค้นนานยามจะสังเกต', play: (g, ctx) => root.CartYard.play(g, ctx) },

    /* ---------- the winch with two handles · fort Talmir ---------- */
    { id: 'winch0', quest: 'กว้านสองด้าม', person: 'นายด่าน', town: 'talmir', on: g => lakeTime(g) && !num(fl(g, 'winch')), offer: true,
      goal: 'คุยกับนายด่านที่ป้อมทาลมีร์', hint: 'นายด่านยืนกอดอกอยู่ข้างกว้านตั้งแต่เช้า',
      async play(g, ctx) {
        await ctx.scene('กว้านสองด้าม', [tell('โซ่เส้นหนากว่าแขนพาดข้ามแม่น้ำอยู่แค่ครึ่งเดียว อีกครึ่งจมหายไปในน้ำ เรือสินค้าสามลำจอดรอ ไม่กล้าลอดและไม่กล้ากลับ'),
          say('sqWarden', 'โซ่ค้างมาห้าวันแล้ว กว้านมีสองด้าม อยู่ฝั่งละด้าม ต้องหมุนพร้อมกันมันถึงจะขยับ ข้าพร้อมตั้งแต่วันแรก รอแต่ฝั่งโน้น'), say('hero', 'แล้วฝั่งโน้นว่าอย่างไร'),
          say('sqWarden', 'ว่ารอข้าอยู่ ข้าไม่ได้ข้ามไปถามหรอกนะ ข้าอ่านเอาจากหน้าเขา'), say('sib', 'แม่น้ำกว้างขนาดนี้ เห็นหน้ากันด้วยหรือ'), say('sqWarden', '…เจ้าข้ามไปถามให้ข้าที นายท่าของเขาชอบยืนอยู่ปลายสะพาน')]);
        set(g, 'winch', 1); return 'done' } },
    { id: 'winch1', quest: 'กว้านสองด้าม', person: 'นายท่าอูราทาล', town: 'talmir', on: g => num(fl(g, 'winch')) === 1,
      goal: 'ถามนายท่าฝั่งอูราทาลที่ป้อมทาลมีร์ แล้วเทียบสมุดเวรของสองฝั่ง', hint: 'นายท่าอยู่ปลายสะพานของป้อมทาลมีร์',
      async play(g, ctx) {
        await ctx.scene('กว้านสองด้าม', [tell('นายท่าอูราทาลยืนกอดอกอยู่ข้างกว้านอีกตัว ท่าเดียวกันกับนายด่านไม่มีผิด'), say('sqWharf', 'เราพร้อมตั้งแต่คืนแรก รอแต่ฝั่งทาลชอร์มาขอโทษ เขาปล่อยด้ามก่อน โซ่ถึงได้ร่วง สมุดเวรของเราเขียนไว้ชัด'),
          say('hero', 'สมุดของฝั่งโน้นเขียนว่าฝั่งนี้ปล่อยก่อน'), say('sqWharf', 'งั้นก็เอามาวางเทียบกันเลย'), tell('สมุดทาลชอร์: "เช้าวันที่สิบสอง โซ่หลุดจากฝั่งโน้น" สมุดอูราทาล: "คืนวันที่สิบเอ็ด โซ่หลุดจากฝั่งโน้น" ลายมือคนละคน แต่กดปากกาแรงเท่ากัน')]);
        const ok = await stretch(g, ctx, 'สมุดเวรสองเล่ม', 'สองเล่มโทษกันไปมา มีอะไรในนั้นที่บอกได้ว่าคืนนั้นเกิดอะไรขึ้น', [
          { label: 'ดูว่าใครเซ็นชื่อ', value: 'sign', miss: 'ชื่อครบทุกเวรทั้งสองเล่ม ทุกคนอยู่ตรงที่ควรอยู่ คุณปิดสมุดแล้วเปิดใหม่ตั้งแต่ต้น' },
          { label: 'ดูว่าวันที่ไม่ตรงกันเพราะอะไร', value: 'date' }, { label: 'ดูว่าใครเก็บค่าผ่านทางคืนนั้น', value: 'toll', miss: 'คืนนั้นไม่มีเรือผ่านเลยสักลำ ทั้งสองเล่มลงว่าศูนย์เท่ากัน คุณปิดสมุดแล้วเปิดใหม่ตั้งแต่ต้น' }],
          { id: 'date', text: 'ฝั่งหนึ่งขึ้นวันใหม่ตอนฟ้าสาง อีกฝั่งขึ้นวันใหม่ตอนเที่ยงคืน สองเล่มพูดถึงชั่วโมงเดียวกัน ก่อนรุ่งสางนิดเดียว ไม่มีใครปล่อยด้าม ทั้งสองฝั่งเห็นโซ่ร่วงพร้อมกัน' });
        if (!ok) return 'skip';
        await ctx.scene('', [tell('คุณเปิดฝาครอบกว้าน ฟันเฟืองซี่หนึ่งสึกจนเรียบ มันแค่ลื่นหลุดเพราะเก่า'), say('sqWharf', 'เฟืองตัวนี้… ปู่ของนายด่านกับปู่ของข้าช่วยกันใส่ไว้'), say('sqWharf', 'ข้ามีเฟืองสำรอง บอกเขาว่าคืนนี้ ถ้าเขามา ข้าก็มา ไม่ต้องขอโทษใครทั้งนั้น')]);
        set(g, 'winch', 2); return 'done' } },
    { id: 'winch2', quest: 'กว้านสองด้าม', person: 'นายด่าน', town: 'talmir', on: g => num(fl(g, 'winch')) === 2,
      goal: 'กลับไปหานายด่านที่ป้อมทาลมีร์ แล้วซ่อมกว้านคืนนี้', hint: 'จะรอจนค่ำแล้วค่อยเริ่มซ่อม · มีสัตว์น้ำอยู่ใต้โซ่ เตรียมทีมก่อน',
      async play(g, ctx) {
        if (!fl(g, 'winchWon')) {
          tillNight(ctx);
          await ctx.scene('กว้านสองด้าม', [tell('ตะเกียงสองดวงเดินมาเจอกันกลางสะพาน ไม่มีใครพูดอะไรอยู่พักใหญ่ แล้วคนหนึ่งก็ส่งค้อนให้อีกคน'), say('sqWarden', 'เฟืองเข้าแล้ว เหลือดึงโซ่ขึ้น'), tell('โซ่กระตุก ไม่ใช่เพราะคนดึง มีอะไรหลายตัวเกาะอยู่ใต้น้ำ และพวกมันกำลังปีนขึ้นมา'), say('sqWarden', 'โซ่จะอยู่หรือไป เจ้าเลือกหน้างานเลย หมุนกว้านสองฝั่งพร้อมกันโซ่ก็ขึ้น ศัตรูจะเข้าใกล้ป้อมยาก'), say('sqWharf', 'หรือตอกสลักที่เสากลางสะพานให้หลุด โซ่ก็จมไปเลย เรือกับคนจะผ่านได้โดยไม่ต้องจ่าย ข้าสองคนตกลงกันแล้วว่าจะไม่เถียง')]);
          if (await ctx.battle('leech', .5, { n: 3, obj: '', scene: 'winchBridge' }) !== 'win') return 'lost';
          const by = ctx.last()?.wonBy; set(g, 'winchWon', by === 'chain' || by === 'drop' ? by : 'clear');
          await ctx.scene('', [tell(fl(g, 'winchWon') === 'chain' ? 'โซ่ตึงเป็นเส้นตรงเหนือน้ำ เงาดำใต้สะพานคลายตัวแล้วไหลไปตามกระแส' : fl(g, 'winchWon') === 'drop' ? 'สลักกระเด็นลงน้ำ โซ่รูดตามลงไปทั้งเส้น เงาดำที่เกาะอยู่ถูกลากลงไปด้วยกันหมด' : 'ตัวสุดท้ายหล่นจากราวสะพาน โซ่ที่ไม่มีใครเกาะแล้วเบาขึ้นมาก'), tell('นายด่านกับนายท่าออกมาจากหอเดียวกัน คนละประตู')]);
        }
        /* the fight was the answer: raised at the winches or dropped at the pin · asked in the talk only when the field gave none */
        const v = { chain: 'high', drop: 'low' }[fl(g, 'winchWon')] || await ctx.choose('โซ่ข้ามแม่น้ำ', 'กว้านหมุนได้แล้ว ทั้งสองคนหันมาทางคุณ เพราะไม่มีใครอยากเป็นคนพูดก่อนว่าจะเอาโซ่ไว้ตรงไหน', [
          { label: 'ปล่อยโซ่ลงถาวร', value: 'low', desc: 'เรือและคนผ่านได้ตลอด เข้าแดนอูราทาลไม่เสียค่าผ่านด่านอีก เสบียงที่ชอราซาถูกลงหนึ่งในห้า' },
          { label: 'ยกโซ่ขึ้น ถือกุญแจฝั่งละดอก', value: 'high', desc: 'ศัตรูรอบป้อมน้อยลงครึ่งหนึ่ง และพักที่ป้อมทาลมีร์ได้โดยไม่เสียเงิน ค่าผ่านด่านยังเก็บเหมือนเดิม' }]);
        if (!v) return 'skip'; set(g, 'chain', v);
        await ctx.scene('', v === 'low' ? [tell('โซ่จมลงช้าๆ จนเหลือแต่ฟอง เรือลำแรกลอดไปโดยคนเรือก้มหัวให้ทั้งสองฝั่ง ฝั่งละครั้ง เท่ากัน'), say('sqWharf', 'ไม่มีโซ่แล้ว จะให้ข้ายืนเฝ้าอะไร'), say('sqWarden', 'มายืนเฝ้ากาน้ำชากับข้าสิ')]
          : [tell('กุญแจสองดอกหน้าตาเหมือนกันทุกอย่าง ทั้งคู่จึงใช้เวลานานมากในการเลือกว่าใครเอาดอกไหน'), say('sqWarden', 'ห้องบนหอว่างอยู่ห้องหนึ่ง เป็นของเจ้า ไม่ต้องจ่าย'), say('sqWharf', 'หมอนเป็นของฝั่งข้านะ จดไว้ด้วย')]);
        ctx.S.gold += GOLD.winch; ctx.rep('garrison', 1, 'ซ่อมกว้านป้อมทาลมีร์'); ctx.toast(`+${GOLD.winch} เหรียญ`); set(g, 'winch', 3); return 'done' } },

    /* ---------- the red marks · logham ---------- */
    { id: 'red0', quest: 'รอยแดงที่หายทุกคืน', person: 'หัวหน้าคนตัดไม้', town: 'logham', on: g => nearTime(g) && !num(fl(g, 'red')), offer: true,
      goal: 'คุยกับหัวหน้าคนตัดไม้ที่บ้านรอยขวาน', hint: 'หัวหน้าคนตัดไม้ถือกระป๋องสีแดงที่เหลือก้นกระป๋อง',
      async play(g, ctx) {
        await ctx.scene('รอยแดงที่หายทุกคืน', [tell('กระป๋องสีเปล่าหกใบเรียงอยู่หน้าลานเลื่อย คนงานนั่งกินข้าวกันเป็นสองวง ไม่มีวงไหนหันไปมองอีกวง'), say('sqForeman', 'ข้าทาสีแดงไว้ที่ต้นที่จะตัด เช้ามารอยหาย ทาใหม่ก็หายอีก หกคืนติดแล้ว'),
          say('sqForeman', 'ตอนนี้ครึ่งหมู่บ้านว่าอีกครึ่งเป็นคนทำ ข้าเองก็เริ่มมองมือคนก่อนมองหน้า'), say('hero', 'คืนนี้เราไปเฝ้าให้'), say('sqForeman', 'ดงไม้ใหญ่อยู่ทางตะวันออกเฉียงเหนือ ข้าทาไว้ห้าต้น นี่สีกระป๋องสุดท้ายแล้วนะ')]);
        set(g, 'red', 1); return 'done' } },
    { id: 'red1', quest: 'รอยแดงที่หายทุกคืน', place: 'redwood', placeName: 'ดงไม้ใหญ่', location: 'forest-camp', on: g => num(fl(g, 'red')) === 1,
      goal: 'ไปเฝ้าดงไม้ใหญ่ใกล้บ้านรอยขวานตอนกลางคืน', hint: 'เดินไปที่เครื่องหมายสีฟ้า · จะรอจนมืด',
      async play(g, ctx) {
        tillNight(ctx);
        await ctx.scene('ดงไม้ใหญ่', [tell('ต้นไม้แถวนี้ใหญ่จนสามคนโอบไม่รอบ รอยแดงห้ารอยยังสดอยู่ คุณซ่อนหลังพุ่มไม้และพยายามไม่หลับ'), say('sib', 'ใครหลับก่อนแพ้'), tell('คุณสองคนตื่นขึ้นมาพร้อมกัน รอยแดงหายไปแล้วสี่รอย พื้นยังมีรอยเท้าใหม่อยู่')]);
        const ok = await stretch(g, ctx, 'รอยเท้าในดงไม้', 'รอยเท้าใหม่มีสามทาง ทางไหนเป็นของคนที่ลบรอยแดง', [
          { label: 'รอยรองเท้าหนังคู่ใหญ่', value: 'boot', miss: 'รอยพาไปถึงหัวหน้าคนตัดไม้ที่แอบมาเฝ้าเหมือนกัน เขาหลับพิงต้นไม้อยู่ คุณย่องกลับมาที่เดิม' },
          { label: 'รอยเล็กๆ ที่มีรูกลมอยู่ข้างๆ', value: 'cane' }, { label: 'รอยลากยาวบนใบไม้', value: 'drag', miss: 'เม่นตัวหนึ่งลากผ้าขี้ริ้วเปื้อนสีแดงกลับรัง มันดูภูมิใจมาก คุณย้อนกลับมาที่เดิม' }],
          { id: 'cane', text: 'รูกลมคือรอยไม้เท้า คุณตามไปจนทันที่ต้นที่ห้า ยายคนหนึ่งกำลังเอาผ้าชุบน้ำมันถูรอยแดงออกอย่างตั้งใจ ฮัมเพลงไปด้วย' });
        if (!ok) return 'skip';
        await ctx.scene('', [say('sqGranny', 'อ้าว ตื่นกันแล้วหรือ เห็นหลับสบาย ยายเลยไม่กล้าปลุก'), say('hero', 'ยายลบรอยแดงทำไม'), say('sqGranny', 'ก็มีคนทาผิดต้นน่ะสิ ทาผิดทุกคืนเลย เด็กสมัยนี้ ยายอายุป่านนี้ยังต้องมาแก้ให้'), say('sqGranny', 'ว่างๆ แวะไปหายายที่บ้านท้ายหมู่บ้านนะ ยายจะเล่าให้ฟังว่าสีแดงแปลว่าอะไร')]);
        set(g, 'red', 2); return 'done' } },
    { id: 'red2', quest: 'รอยแดงที่หายทุกคืน', person: 'ยายท้ายหมู่บ้าน', town: 'logham', on: g => num(fl(g, 'red')) === 2,
      goal: 'ไปฟังยายท้ายหมู่บ้านที่บ้านรอยขวาน', hint: 'บ้านยายมีผ้าเปื้อนสีแดงตากอยู่เต็มราว',
      async play(g, ctx) {
        await ctx.scene('รอยแดงที่หายทุกคืน', [tell('ผ้าหกผืนตากเรียงกันอยู่หน้าบ้าน ซักแล้วแต่ยังแดง ไม่มีใครในหมู่บ้านเดินมาถึงท้ายสุดนี่เลยมาหลายวัน'), say('sqGranny', 'สมัยยายสาวๆ สีแดงแปลว่าห้ามตัด ต้นที่เป็นร่มให้ต้นอื่น เขาทาแดงไว้ คนตัดไม้เห็นแล้วก็เดินอ้อม'),
          say('sqGranny', 'พอยายเห็นต้นเล็กต้นผอมโดนทาแดง ก็รู้เลยว่ามีคนจำผิด เลยช่วยลบให้ หกคืนแล้วนะ ไม่เห็นมีใครมาขอบใจสักคน'), say('sib', 'หัวหน้าเขาทาต้นที่จะตัดน่ะยาย'), tell('ยายเงียบไปครู่หนึ่ง แล้วมองผ้าทั้งหกผืนทีละผืน'), say('sqGranny', '…ตายจริง งั้นใครเปลี่ยนความหมายไปตอนที่ยายไม่ได้มอง')]);
        set(g, 'red', 3); return 'done' } },
    { id: 'red3', quest: 'รอยแดงที่หายทุกคืน', person: 'หัวหน้าคนตัดไม้', town: 'logham', on: g => num(fl(g, 'red')) === 3,
      goal: 'กลับไปบอกหัวหน้าคนตัดไม้ที่บ้านรอยขวาน', hint: 'ทั้งหมู่บ้านรอฟังอยู่ที่ลานเลื่อย',
      async play(g, ctx) {
        await ctx.scene('รอยแดงที่หายทุกคืน', [tell('คุณเล่าจบ คนสองวงที่ลานเลื่อยหันมามองกันเป็นครั้งแรกในรอบหกวัน แล้วมีคนหลุดหัวเราะ'), say('sqForeman', 'ยายสอนข้าจับเลื่อยด้วยซ้ำ เรื่องสีแดงยายก็คงสอน ข้าคงไม่ได้ฟัง'), say('sqForeman', 'แต่หมู่บ้านใช้สองความหมายพร้อมกันไม่ได้ สีเหลือกระป๋องเดียว ใครถือกระป๋อง คนนั้นบอกว่าสีแดงแปลว่าอะไร เจ้าเป็นคนนอก ไม่เข้าข้างใคร เอาไปให้คนที่ควรถือที'), tell('กระป๋องสีแดงหนักกว่าที่คิด ยายยืนอยู่ท้ายหมู่บ้าน หัวหน้ายังรออยู่ตรงนี้')]);
        set(g, 'red', 3.5); ctx.toast('ได้กระป๋องสีแดงใบสุดท้าย เดินไปยื่นให้ยาย หรือหัวหน้าคนตัดไม้'); return 'done' } },
    /* the tin is handed over by walking up to one of the two · walk: in the town's own streets, not from its menu */
    ...[['redOld', 'old', 'ยายท้ายหมู่บ้าน', 'ยื่นกระป๋องสีให้ยาย: สีแดงแปลว่าห้ามตัด ดงไม้ใหญ่อยู่ต่อ พักที่นั่นได้ฟรีและเก็บสมุนไพรได้'], ['redNew', 'new', 'หัวหน้าคนตัดไม้', 'คืนกระป๋องสีให้หัวหน้า: สีแดงแปลว่าตัดได้ ไม้ถูกลงหนึ่งในห้า แต่ดงไม้ใหญ่จะหายไป']].map(([id, v, person, goal]) => ({ id, quest: 'รอยแดงที่หายทุกคืน', person, town: 'logham', walk: true, on: g => num(fl(g, 'red')) === 3.5, goal, hint: 'กระป๋องมีใบเดียว ให้ได้คนเดียว เดินไปหาคนที่จะให้ในหมู่บ้าน',
      async play(g, ctx) {
        set(g, 'marks', v);
        await ctx.scene('', [tell(v === 'old' ? 'คุณยื่นกระป๋องให้ยาย ยายเปิดฝาดูแล้วปิดคืน เหมือนกลัวสีจะหนาว' : 'คุณวางกระป๋องคืนในมือหัวหน้า เขาไม่ได้เปิดฝา แต่หันไปมองท้ายหมู่บ้านก่อน'), ...(v === 'new' ? [say('sqForeman', 'ข้าจะถือกระป๋อง แต่ยายเป็นคนชี้ต้น ข้าจำผิดมารอบหนึ่งแล้ว')] : [say('sqGranny', 'ให้ยายจริงหรือ… งั้นพรุ่งนี้ตื่นเช้าหน่อยนะ ยายเดินช้า')])]);
        await ctx.scene('', v === 'old' ? [tell('เช้าวันรุ่งขึ้น ยายเดินทาสีแดงรอบดงไม้ใหญ่ทุกต้น หัวหน้าคนตัดไม้ถือกระป๋องตาม'), say('sqForeman', 'ต้นนี้ด้วยหรือยาย'), say('sqGranny', 'ต้นนี้ยายชอบเฉยๆ ทาไปเถอะ')]
          : [tell('ยายเดินดูทีละต้น เคาะฟังเสียง แล้วค่อยพยักหน้าให้ทา คนตัดไม้ยืนรอเงียบๆ ไม่มีใครเร่ง'), say('sqGranny', 'ต้นนี้แก่แล้ว ไปได้ ต้นนี้ก็แก่ แต่ยังไม่พร้อม เหมือนยาย'), say('sqForeman', 'งั้นข้ามต้นนั้นไปก่อน')]);
        ctx.S.gold += GOLD.red; ctx.rep('village', 1, 'สืบเรื่องรอยแดงที่บ้านรอยขวาน'); ctx.toast(`+${GOLD.red} เหรียญ`); set(g, 'red', 4); return 'done' } })),
    { id: 'redBed', quest: 'ดงไม้ใหญ่', place: 'redwood', placeName: 'ดงไม้ใหญ่', location: 'forest-camp', quiet: true, on: g => num(fl(g, 'red')) >= 4 && fl(g, 'marks') === 'old',
      goal: '', hint: '',
      async play(g, ctx) {
        const v = await ctx.choose('ดงไม้ใหญ่', 'รอยแดงยังสดอยู่ทุกต้น ใต้ต้นที่ใหญ่ที่สุดมีม้านั่งตัวหนึ่ง คงมีคนยกมาให้ยาย', [{ label: 'พักที่นี่ 6 ชั่วโมง', value: 'rest', desc: 'ไม่เสียเสบียงและไม่เสียเงิน · ทีมฟื้นเต็ม · เก็บสมุนไพรได้วันละครั้ง' }]);
        if (v !== 'rest') return 'skip'; ctx.passTime(6); ctx.rest(); const day = num(ctx.S.day), fresh = fl(g, 'redHerb') !== day; if (fresh) { set(g, 'redHerb', day); ctx.goods('herb', 2) } ctx.toast('พักเต็มอิ่ม ทีมฟื้นเต็ม' + (fresh ? ' · สมุนไพร ×2' : '')); return 'done' } },

    /* ---------- the raft that comes back alone · raftham ---------- */
    { id: 'raft0', quest: 'แพที่กลับมาเอง', person: 'ผู้ใหญ่ท่าแพ', town: 'raftham', on: g => nearTime(g) && !num(fl(g, 'raft')), offer: true,
      goal: 'คุยกับผู้ใหญ่ท่าแพที่บ้านแพสองฝั่ง', hint: 'ผู้ใหญ่ท่าแพกำลังจ้องเงื่อนเชือกเส้นหนึ่งอยู่',
      async play(g, ctx) {
        await ctx.scene('แพที่กลับมาเอง', [tell('แพเล็กผูกอยู่ท้ายท่า เงื่อนเรียบร้อยเกินไปจนดูน่าสงสัย บนแพไม่มีคน มีแต่ขี้เลื่อยกับตะปูงอสามตัว'), say('sqElder', 'มันหายไปทุกเย็น แล้วกลับมาเองทุกคืน ไม่มีคนลงจากแพ เด็กๆ บอกว่าผีถ่อ'), say('hero', 'ผีผูกเงื่อนเป็นด้วยหรือ'),
          say('sqElder', 'นั่นสิ แล้วผีจะเอาตะปูไปทำอะไร… ข้าแก่แล้ว แอบบนแพไม่ไหว เจ้าไปดูให้ข้าทีเถอะ แล้วกลับมาบอก อะไรที่เห็นก็บอกตามนั้น')]);
        set(g, 'raft', 1); return 'done' } },
    { id: 'raft1', quest: 'แพที่กลับมาเอง', place: 'raftend', placeName: 'ท่าแพท้ายบ้าน', location: 'forest-stream', on: g => num(fl(g, 'raft')) === 1,
      goal: 'ไปท่าแพท้ายบ้านแพสองฝั่ง แล้วดูว่าใครเอาแพไป', hint: 'เดินไปที่เครื่องหมายสีฟ้า · จะรอจนค่ำ · ถ้าจะช่วยต่อท่า ใช้ไม้ 4 และอาจต้องสู้',
      async play(g, ctx) {
        if (!fl(g, 'raftSeen')) {
          tillNight(ctx);
          const ok = await stretch(g, ctx, 'ท่าแพท้ายบ้าน', 'อีกไม่นานแพจะออก จะตามไปอย่างไรไม่ให้คนถ่อรู้ตัว', [
            { label: 'พายเรือเล็กตามหลัง', value: 'boat', miss: 'ไม้พายดังจ๋อมครั้งเดียว แพก็เลี้ยวกลับทันที คุณต้องรออีกพักใหญ่' }, { label: 'ซ่อนใต้ผ้าใบบนแพ', value: 'sheet' },
            { label: 'ว่ายน้ำเกาะท้ายแพ', value: 'swim', miss: 'น้ำเย็นจนฟันกระทบกันดังไปถึงหัวแพ คนถ่อหันมามองแล้วเลี้ยวกลับ คุณต้องรออีกพักใหญ่' }],
            { id: 'sheet', text: 'ผ้าใบเหม็นปลาแต่มิดชิด ไม่นานก็มีคนก้าวลงมาเบาๆ แล้วแพก็ออก เขาถ่อเก่งจนแทบไม่มีเสียงน้ำ' });
          if (!ok) return 'skip';
          await ctx.scene('ฝั่งตรงข้าม', [tell('แพแตะฝั่ง ตะเกียงถูกจุดขึ้น ใต้แสงมีท่าน้ำที่ต่อไปได้ครึ่งเดียว เสาตรง ไม้เรียบ ตะปูงอเต็มพื้น'), say('sqRafter', 'ใต้ผ้าใบนั่นออกมาเถอะ แพหนักกว่าทุกคืน ผมรู้ตั้งแต่ออกจากฝั่งแล้ว'),
            say('sqRafter', 'เด็กฝั่งนี้ข้ามไปเรียนฝั่งโน้นตรงที่น้ำแรงที่สุด เพราะท่าเก่าอยู่ตรงนั้น ผมขอผู้ใหญ่ย้ายท่า เขาบอกว่าไม่ได้ ท่านั้นพ่อเขาสร้าง'), say('sqRafter', 'ผมก็เลยไม่ได้ย้าย ผมแค่สร้างเพิ่ม ตอนที่ไม่มีใครถาม'), say('sib', 'แล้วแพกลับไปเองได้อย่างไร'), say('sqRafter', 'ผมถ่อไปผูกคืนไว้ แล้วว่ายกลับมาทำต่อ เช้าก็ว่ายข้ามไปอีกรอบ น้ำตรงนี้เบาพอจะว่ายได้ ผมถึงเลือกตรงนี้ แต่ก็เหนื่อยเหมือนกันครับ')]);
          set(g, 'raftSeen', true);
        }
        /* the landing is the answer: take up the hammer (and fight what sleeps under the pier), or step on the raft · asked in the talk only when the field gave none */
        const enough = num(g.village?.materials?.wood) >= RAFT_WOOD, r = await ctx.battle('leech', .4, { n: 3, obj: '', scene: enough ? 'raftLanding' : 'raftLandingPoor' });
        if (r === 'flee') return 'skip'; if (r !== 'win') return 'lost';
        const v = { build: 'build', raft: 'elder' }[ctx.last()?.wonBy] || await ctx.choose('ท่าน้ำครึ่งเดียว', 'ปลายท่าโล่งแล้ว ท่าใหม่เหลืออีกครึ่ง คนถ่อแพทำคนเดียวคงอีกเดือน', [
          { label: 'ช่วยต่อให้เสร็จคืนนี้', value: 'build', desc: `ใช้ไม้ ${RAFT_WOOD} · เดินทางรอบท่าแพเร็วขึ้นเท่าตัวและไม่เสียค่าผ่านด่านตรงนี้`, disabled: !enough },
          { label: 'ชวนผู้ใหญ่ท่าแพข้ามมาดูก่อน', value: 'elder', desc: 'ท่าจะเสร็จช้ากว่า · โรงเตี๊ยมและเสบียงที่บ้านแพสองฝั่งถูกลงตลอดไป' }]);
        if (!v) return 'skip';
        if (v === 'build') { ctx.wood(-RAFT_WOOD); ctx.passTime(6);
          await ctx.scene('', [tell('ตะปูตัวสุดท้ายเข้าไปตอนฟ้าเริ่มขาว ไม่งอเลยสักนิด คนถ่อแพเดินไปสุดท่าแล้วกระโดดสองที ท่าไม่ขยับ'), say('sqRafter', 'ตะปูดีๆ นี่ผมไม่ได้ซื้อนะ มันวางอยู่บนแพทุกเช้า ห่อผ้าไว้อย่างดี ผมนึกว่าพี่เป็นคนเอามาวางเสียอีก')]) }
        else await ctx.scene('', [say('hero', 'ให้เขามาเห็นเองดีกว่า บางทีเขาอาจไม่ได้หวงท่าเก่าอย่างที่คิด'), say('sqRafter', 'ถ้าเขารื้อ ผมจะโทษพี่นะ… อ้อ แล้วพี่ช่วยถามเขาทีว่าใครเอาตะปูดีๆ มาวางไว้บนแพทุกเช้า')]);
        set(g, 'landing', v); set(g, 'raft', 2); return 'done' } },
    { id: 'raft2', quest: 'แพที่กลับมาเอง', person: 'ผู้ใหญ่ท่าแพ', town: 'raftham', on: g => num(fl(g, 'raft')) === 2,
      goal: 'กลับไปบอกผู้ใหญ่ท่าแพที่บ้านแพสองฝั่ง', hint: 'ผู้ใหญ่ท่าแพรออยู่ที่ท่า มีห่อผ้าเล็กๆ อยู่ข้างตัว',
      async play(g, ctx) {
        const b = fl(g, 'landing') === 'build'; if (!b) ctx.passTime(6);
        await ctx.scene('แพที่กลับมาเอง', b ? [say('hero', 'ไม่ใช่ผี ท่าใหม่ฝั่งโน้นเสร็จแล้ว'), tell('ผู้ใหญ่ท่าแพไม่ได้ถามว่าท่าอะไร เขาแค่มองข้ามแม่น้ำไป แล้วยกมือบังแดดทั้งที่ไม่มีแดด'), say('sqElder', 'ตะปูพอไหม'), say('hero', '…ลุงรู้อยู่แล้ว'), say('sqElder', 'ข้าห้ามเขาไปแล้ว จะเปลี่ยนคำพูดก็เสียหน้า เลยได้แต่เปลี่ยนตะปู ของเขางอทุกตัว')]
          : [tell('ผู้ใหญ่ท่าแพนั่งแพข้ามไปโดยไม่พูดอะไรสักคำ เขาเดินไปสุดท่าครึ่งเดียวนั้น แล้วเอาส้นเท้ากระทืบเบาๆ'), say('sqElder', 'เสาตรงดี แต่ตะปูเอ็งแย่มาก ข้าถึงต้องเอาของดีมาวางให้ทุกเช้า'), say('sqRafter', '…ลุงเองหรือ'), say('sqElder', 'พรุ่งนี้ข้าจะเอาคนมาช่วย ท่าของพ่อข้าก็อยู่ของมันไป ท่านี้ให้เด็กเดิน'), tell('ขากลับ สองคนนั้นแย่งกันถ่อแพ')]);
        ctx.S.gold += GOLD.raft; ctx.rep('village', 1, 'เรื่องแพที่กลับมาเอง'); ctx.toast(`+${GOLD.raft} เหรียญ`); set(g, 'raft', 3); return 'done' } },

    /* ---------- the secret: one hand in five empty towers ---------- */
    ...[
      ['หอทิศเหนือ', ['หอเฝ้าเก่าไม่มีประตู บันไดหายไปสามขั้น บนยอดมีรังนกกับตัวหนังสือเล็กๆ เขียนเรียงบนคาน หมึกยังดำอยู่', '"จากตรงนี้ มองตามแม่น้ำไปทางตะวันออกเฉียงใต้ จะเห็นหออีกหลังที่เอียงนิดหน่อย มันไม่ได้เอียง คนที่ยืนดูต่างหากที่เอียง พื้นหอนี้ทรุด"']],
      ['หอทิศตะวันออก', ['หอนี้ตรงดีทุกอย่าง ลายมือเดียวกันเขียนไว้ข้างหน้าต่าง', '"ถูกแล้ว ตรงใช่ไหมล่ะ ทีนี้มองลงใต้ หอหลังถัดไปมีต้นไม้งอกออกมาจากหลังคา ข้าเถียงกับตัวเองอยู่ครึ่งวันว่าควรวาดเป็นหอหรือเป็นต้นไม้"']],
      ['หอหลังคาต้นไม้', ['ต้นไม้งอกทะลุหลังคาจริงๆ รากกอดผนังไว้แน่น ตัวหนังสืออยู่ใต้ราก ต้องก้มอ่าน', '"ข้าวาดเป็นต้นไม้ที่ใส่เสื้อเป็นหอ ถัดไปทางตะวันตก หอที่นั่นมองเห็นควันจากป้อมริมน้ำตอนเช้า ถ้าควันมีสองสาย แปลว่าสองฝั่งต้มชาคนละกา"']],
      ['หอทิศใต้', ['บนยอดมีเก้าอี้ตัวหนึ่ง หันไปทางป้อมทาลมีร์ มีถ้วยชาแห้งกรังวางอยู่ข้างขา', '"ข้านั่งนับควันอยู่สามเช้า ไม่ได้วาดอะไรเลย เป็นสามเช้าที่ดีที่สุดของงานนี้ หออีกหลังอยู่ทางเหนือเฉียงตะวันตก ใกล้เฟิร์นเวล ใครๆ ก็เดินผ่าน ไม่มีใครขึ้น"']],
      ['หอทิศตะวันตก', ['หอเตี้ยที่สุดในบรรดาหอทั้งหมด จากตรงนี้เห็นหลังคาบ้านในเฟิร์นเวลทุกหลัง', '"หอเตี้ยแต่เห็นบ้านคนชัดที่สุด ข้าเลยไม่ได้วาดบ้านใครลงแผนที่ มันดูเหมือนแอบมอง ทางเหนือมีหออีกหลังอยู่ริมถนน ถ้ายังไม่ได้ขึ้น ก็ขึ้นเสีย"']]
    ].map(([name, L], i) => ({ id: 'tower' + (i + 1), quest: 'ลายมือในหอร้าง', place: TOWERS[i], placeName: name, location: 'forest', quiet: true, secret: true, on: g => at(g, 'free') && !fl(g, 'tw' + (i + 1)), goal: '', hint: '',
      async play(g, ctx) {
        const n = TOWERS.filter((k, j) => fl(g, 'tw' + (j + 1))).length; ctx.passTime(1);
        await ctx.scene(name, [...L.map(tell), ...(n === 0 ? [say('sib', 'ใครปีนขึ้นมาเขียนอะไรไว้บนนี้ แล้วเขียนให้ใครอ่าน')] : n === 1 ? [say('sib', 'ลายมือเดิมเลย ตัวหนังสือเอียงไปทางเดียวกันหมด')] : [])]);
        set(g, 'tw' + (i + 1), true); ctx.log('หอร้าง ' + (n + 1) + ': ' + L[1]); if (n + 1 < TOWERS.length) { ctx.toast('อ่านลายมือในหอร้างแล้ว ' + (n + 1) + ' หอ'); return 'done' }
        const met = num(fl(g, 'names')) >= 4;
        await ctx.scene('ลายมือในหอร้าง', [tell('ข้างใต้มีอีกบรรทัด เขียนเล็กกว่าเดิม: "ถ้าอ่านมาครบห้าหอ ล้วงใต้คานซ้าย ไม่ต้องรีบ มันไม่หนีไปไหน"'), tell('ใต้คานมีแผนที่พับไว้หนึ่งแผ่น ไม่มีมาตราส่วน ไม่มีชื่อเมือง มีแต่ที่ที่ลมเย็น ที่ที่หมาไม่เห่า และที่ที่เห็นดาวชัด'),
          tell('"สมาคมจ้างให้วาดเฉพาะของที่ขายได้ แผ่นนี้วาดเพราะอยากวาด ยกให้คนที่ขึ้นบันไดทั้งที่ไม่มีใครจ้าง"'),
          ...(met ? [say('hero', 'ลายมือนี้… กระดาษใต้ก้อนหินที่ค่ายแรก ช่างสำรวจของเรนัลด์'), say('sib', 'แปดวันในเพิงนั้น เขายังกอดม้วนแผนที่ไว้ไม่ให้ยับ เข้าใจแล้วว่าทำไม')] : [say('sib', 'ไม่ได้ลงชื่อไว้ มีแค่คำว่า ช่างสำรวจ'), say('hero', 'ถ้าเจอตัว จะได้บอกว่ามีคนอ่านจนจบ')])]);
        set(g, 'towers', 1); ctx.S.gold += GOLD.towers; ctx.reveal?.(TOWERS, 6); ctx.toast(`ได้แผนที่ที่วาดเล่น · หมอกรอบหอทั้งห้าเปิดแล้ว · +${GOLD.towers} เหรียญ`); return 'done' } })),
    /* ---------- v98.1772 · the team's paths, part 1 (script: "บทเต็ม: บรัมกับสาย Guardian", approved for building 30 Dec 2026) ----------
       Bram · "เวรสุดท้าย": sq_bram1 0 → 1 (he hides from the gate) → 2 (the evening on the steps) → 3 (over). sq_bramPage: 'have' → 'given' | 'kept' (a kept page can still be handed over later).
       sq_bramCoat (his old uniform) and sq_bramCandle (the candle seller who was outside) wait for parts 3 and 4. */
    { id: 'bram0', quest: 'เวรสุดท้าย', person: 'ยามเวรเช้า', town: 'lakenhold', offer: true, walk: true, on: g => at(g, 'free') && !at(g, 'climax') && !fl(g, 'bram1') && travels(g, 'bram'),
      goal: 'ถามยามที่ประตูว่าทำไมบรัมถึงหลบหน้า', hint: 'ยามเวรเช้ายืนอยู่ที่จัตุรัสชอราซา · ' + soon('count'),
      async play(g, ctx) {
        await ctx.scene('เวรสุดท้าย', [tell('หน้าประตูเหนือ บรัมหยุดเดินกลางประโยค ดึงฮู้ดขึ้น แล้วเลี้ยวเข้าร้านซาลาเปา'), say('bram', 'ข้าหิว เจ้าไปก่อนเลย'), sibling('เจ้าเพิ่งกินไปสามลูกนะ', 'เมื่อกี้เจ้ายังบ่นว่าแน่นท้องอยู่เลย'), say('bram', 'นั่นมันมื้อเช้า'),
          tell('ยามที่ประตูมองตามหลังเขาอยู่นาน แล้วหันมาทางเรา'), say('sqGateDay', 'นั่นบรัมใช่ไหม บอกเขาด้วยว่าตะขอแขวนหมวกของเขายังว่างอยู่ ไม่มีใครกล้าใช้'), say('sqGateDay', 'อยากรู้อะไรก็ไปดูเอาเองเถอะ ห้องเก็บของยามไม่ได้ล็อก ตั้งแต่เขาไปก็ไม่มีใครอยากเข้า')]);
        set(g, 'bram1', 1); return 'done' } },
    ...[['bramTea', 'bramTea', 'คนขายชาข้างประตู', 'ถามคนขายชาเรื่องบรัม', () => [say('sqTea', 'บรัมน่ะหรือ เขาบอกข้าว่าเบื่อ ยืนเฉยทั้งวันใครจะไม่เบื่อ แต่คนเบื่อเขาไม่คืนค่าแรงเดือนสุดท้ายหรอกนะ')]],
      ['bramNight', 'bramNight', 'ยามเวรดึก', 'ถามยามเวรดึกเรื่องบรัม', () => [say('sqGateNight', 'เขาลาออกตอนเช้า ยังไม่ทันถอดถุงมือเลย มือเขาแดงเป็นรอยด้ามกว้าน'), say('sqGateNight', 'ข้าถามว่าเกิดอะไรขึ้น เขาถามข้ากลับว่า ข้างนอกหนาวไหม')]],
      ['bramCandle', 'bramCandle', 'หญิงขายเทียน', 'ถามหญิงขายเทียนเรื่องคืนที่ประตูปิด', () => [say('sqCandle', 'ข้าอยู่ข้างนอกคืนนั้น เราสิบสี่คนนั่งพิงประตูกัน เพราะไม้มันอุ่นกว่าหิน'), say('sqCandle', 'มีคนเคาะตอบจากข้างใน ทั้งคืนเลย เคาะทีละครั้ง เหมือนอยากให้รู้ว่ายังมีคนอยู่ ข้าไม่เคยรู้ว่าเป็นใคร')]]
    ].map(([id, key, person, goal, talk]) => ({ id, quest: 'เวรสุดท้าย', person, town: 'lakenhold', on: g => num(fl(g, 'bram1')) === 1 && !fl(g, key), goal, hint: 'ในจัตุรัสชอราซา ถามใครก่อนก็ได้',
      async play(g, ctx) { await ctx.scene('เวรสุดท้าย', talk()); set(g, key, true); return 'done' } })),
    { id: 'bramRoom', quest: 'เวรสุดท้าย', person: 'ห้องเก็บของยาม', town: 'lakenhold', on: g => num(fl(g, 'bram1')) === 1 && !(fl(g, 'bramCoat') && fl(g, 'bramPage')),
      goal: 'สำรวจห้องเก็บของยาม', hint: 'ประตูเล็กข้างศาลาว่าการเมืองชอราซา ไม่ได้ล็อก', async play(g, ctx) { const had = !!fl(g, 'bramPage'); await guardRoom(g, ctx); return !had && fl(g, 'bramPage') ? 'done' : 'skip' } },
    { id: 'bramEve', quest: 'เวรสุดท้าย', person: 'บรัมบนบันไดหิน', town: 'lakenhold', on: g => num(fl(g, 'bram1')) === 1 && !!fl(g, 'bramPage') && ['bramTea', 'bramNight', 'bramCandle'].some(k => fl(g, k)),
      goal: 'ไปหาบรัมที่บันไดหินตอนเย็น', hint: 'บันไดหินกลางจัตุรัสชอราซา ถ้ายังไม่เย็นจะนั่งรอจนถึงเย็น · อยากถามใครเพิ่มให้ถามก่อน',
      async play(g, ctx) {
        const h = num(ctx.S.hour); if (h < 17 || h >= 21) ctx.passTime((18 - h + 24) % 24);
        await ctx.scene('เวรสุดท้าย', [tell('ตกเย็น บรัมนั่งอยู่บนบันไดหินที่มองเห็นประตู ข้างตัวมีซาลาเปาห้าลูกที่ไม่ได้กิน'), say('bram', 'เจ้าไปถามมาแล้วสินะ'), ...(fl(g, 'bramCoat') ? [say('bram', '… นั่นชุดข้านี่ กระดุมเม็ดที่สามยังหลวมอยู่เลย')] : []), say('bram', 'ข้าไม่ได้โกหกนะ ข้าเบื่อจริง เบื่อที่ได้ยินเสียงกว้านทุกครั้งที่หลับตา'),
          tell('หน้าสมุดเวรพับอยู่ในมือคุณ เขายังไม่เห็นมัน ฝั่งตรงข้าม คนขายชากำลังจะเก็บร้าน')]);
        set(g, 'bram1', 2); ctx.toast('เดินไปยื่นหน้าสมุดเวรให้บรัม หรือเก็บไว้แล้วไปซื้อชาร้อนมานั่งข้างเขา'); return 'done' } },
    /* the answer is a walk: the page to him, or tea and silence */
    { id: 'bramGive', quest: 'เวรสุดท้าย', person: 'บรัมบนบันไดหิน', town: 'lakenhold', walk: true, on: g => num(fl(g, 'bram1')) === 2, goal: 'ยื่นหน้าสมุดเวรให้บรัม: เขาจะได้เก็บมันไว้เอง', hint: 'ทำได้อย่างเดียวในเย็นนี้ เดินไปหาคนที่เลือก', async play(g, ctx) { return givePage(g, ctx) } },
    { id: 'bramKeep', quest: 'เวรสุดท้าย', person: 'คนขายชาข้างประตู', town: 'lakenhold', walk: true, on: g => num(fl(g, 'bram1')) === 2, goal: 'เก็บกระดาษไว้ แล้วซื้อชาร้อนไปนั่งข้างบรัม: ยังคืนให้เขาได้ทีหลัง', hint: 'ทำได้อย่างเดียวในเย็นนี้ เดินไปหาคนที่เลือก',
      async play(g, ctx) {
        await ctx.scene('เวรสุดท้าย', [say('sqTea', 'สองถ้วยหรือ … เอาไปเถอะ ถ้วยของเขาข้าไม่คิดเงิน'), tell('คุณพับกระดาษเก็บ แล้วนั่งลงบนขั้นเดียวกับเขา บรัมมองถ้วยชา แล้วแบ่งซาลาเปาให้'), say('bram', 'ลูกนี้ไส้หมู ข้าเก็บไว้ให้ตัวเองนะ … เอาไปเถอะ'), tell('ไม่มีใครพูดเรื่องประตูอีก กว้านหมุนปิดตอนฟ้ามืด เขาหลับตาจนเสียงเงียบไป')]);
        set(g, 'bramPage', 'kept'); set(g, 'bram1', 3); return 'done' } },
    { id: 'bramLater', quest: 'เวรสุดท้าย', person: 'บรัมบนบันไดหิน', town: 'lakenhold', quiet: true, on: g => num(fl(g, 'bram1')) === 3 && fl(g, 'bramPage') === 'kept' && travels(g, 'bram'),
      goal: 'คืนหน้าสมุดเวรให้บรัม', hint: 'บันไดหินกลางจัตุรัสชอราซา', async play(g, ctx) { return givePage(g, ctx) } },
    /* v98.1796 · −9: he shut the gate himself; opening it is the last way back (js/bond-dark.js) */
    ...(root.BondDark ? [root.BondDark.openStep] : []),
    /* Guardian · "รับตรา": asked for at the registrar's counter of the guild (js/guild-desk.js · desk), a practice fight that costs nothing (js/world-map.js practice) */
    { id: 'guardSeal', quest: 'ตราสาย Guardian', person: 'ฟรีดา', desk: 'registrar', inner: true, town: HOME, offer: true, on: g => !!root.Progression?.giveSeal && !root.Progression.hasSeal(g, 'guardian'),
      goal: 'ขอลองสาย Guardian', hint: 'เคาน์เตอร์ทะเบียน สมาคมนักผจญภัยในเฟิร์นเวล',
      async play(g, ctx) {
        const bram = travels(g, 'bram'), T = bram ? 'bram' : 'sqShield';
        if (!fl(g, 'sealSeen')) {
          await ctx.scene('ตราสาย Guardian', [tell('ฟรีดาเปิดสมุดผนึกไปหน้าว่าง แล้ววางตราเหล็กเก่าลงข้างๆ โดยยังไม่ประทับ บนตรามีหอสองหอกับโซ่ที่คล้องถึงกัน'), say('clerk', 'ยืมได้หนึ่งบ่าย ผ่านแล้วข้าค่อยประทับจริง'), say('clerk', 'คนส่วนใหญ่ถามข้าว่าสายนี้ล้มอะไรได้บ้าง ถ้าเจ้าจะถามแบบนั้น ข้าแนะนำโต๊ะข้างๆ')]);
          await ctx.scene('ลานหลังสมาคม', [tell('หลังสมาคมมีคอกแพะที่กำลังย้าย เด็กสี่คนอาสาเป็นชาวบ้านหนีภัย' + (bram ? ' บรัมเดินไปยืนที่ช่องรั้วเหมือนเคยยืนมาทั้งชีวิต' : ' หญิงร่างเล็กที่ถือโล่สูงเท่าตัวยืนรออยู่ เธอคือตัวแทนสายของสมาคม')), say(T, bram ? 'กฎข้อแรก อย่ามองคนที่วิ่งมาหาเจ้า มองช่องข้างตัวเจ้า' : 'กฎข้อแรก อย่ามองคนที่วิ่งมาหาคุณ มองช่องข้างตัวคุณ'), say(T, 'ข้อสอง กินข้าวก่อน'), sibling('มีข้อสามไหม', 'แค่สองข้อเองหรือ'),
            ...(bram ? [say('bram', 'คนข้างหลังเจ้ากลัวกว่าเจ้าเสมอ พูดอะไรกับเขาบ้าง')] : [say('sqShield', 'ข้อสามคุณต้องหาเอง ของฉันใช้เวลาสิบปี')]), tell('แล้วเชือกคอกก็ขาด')]);
          set(g, 'sealSeen', true);
        }
        for (;;) {
          if (await ctx.battle('goat', .2, { n: 3, obj: '', scene: 'guardYard', practice: true }) === 'win') break;
          await ctx.scene('ลานหลังสมาคม', [tell('เด็กทั้งสี่คนปีนรั้วหนีเองจนหมด แล้วหันมาหัวเราะใส่คุณจากข้างบน'), say(T, 'ไม่มีใครเจ็บ ก็ถือว่าไม่แย่ เอาใหม่')]);
          if (await ctx.choose('ตราสาย Guardian', 'แพะกลับเข้าคอกแล้ว เด็กๆ ปีนลงมายืนรอที่เดิม', [{ label: 'กลับไปยืนที่ช่องรั้ว', value: 'again', desc: 'ลองใหม่ได้เรื่อยๆ ไม่เสียอะไร' }]) !== 'again') return 'lost';
        }
        root.Progression.giveSeal(g, 'guardian');
        await ctx.scene('ตราสาย Guardian', [tell('เด็กคนเล็กสุดเดินกลับมาหยุดตรงหน้าคุณ'), say('sqKid', 'ข้าไม่ได้กลัวนะ ข้าแค่เดินเร็ว'), say('clerk', 'ครบสี่คน … หน้านี้เป็นของเจ้าแล้ว'), tell('ตราเหล็กกดลงบนหน้ากระดาษ หอสองหอติดอยู่ในสมุดผนึกของคุณ')]);
        ctx.toast('ได้ตราสาย Guardian แล้ว ทั้งทีมวางการ์ดคลาสนี้ได้ที่หน้าอาชีพ'); return 'done' } },
    /* ---------- v98.1775 · the team's paths, part 2 ----------
       Bram · "ค่าหัวผู้หนีทัพ" (takes the place of the crossroad 'bram'): sq_bram2 0 → 1 (the race is on, until the end of day sq_bramDue) → 2 (over). sq_edwin: 'free' | 'law' | 'caught'.
       sq_bramRace 'early' | 'late' = who reached the barn first (kept through a lost fight). bramChoice (help / report / ignore) is still written: js/village-lines.js and js/endings.js read it. */
    { id: 'edwin0', quest: 'ค่าหัวผู้หนีทัพ', person: 'รูปวาดบนกระดานค่าหัว', town: 'northgate', offer: true, walk: true, on: g => at(g, 'signs') && !at(g, 'climax') && num(MS()?.war?.(g)) >= 2 && num(fl(g, 'bram1')) === 3 && !fl(g, 'bram2') && !story(g, 'bramChoice') && travels(g, 'bram'),
      goal: 'ดูรูปวาดที่บรัมยืนจ้องอยู่', hint: 'กระดานข่าวในด่านเมียร์นูล · ' + soon('calm'),
      async play(g, ctx) {
        await ctx.scene('ค่าหัวผู้หนีทัพ', [tell('บนกระดานมีรูปวาดยามหนุ่มจมูกเบี้ยว ใต้รูปเขียนว่า "ค่าหัวผู้หนีทัพ" บรัมเอานิ้วโป้งถูตรงจมูกในรูปจนหมึกเลอะ'), say('bram', 'เอ็ดวิน เขาเคยยืนเวรคู่กับข้า … แม่เขาป่วย เขาขอลาสามครั้ง ครั้งที่สี่เขาไม่ได้ขอ'), sibling('แล้วเจ้าจะไปหาเขาไหม', 'จะไปหาเขาหรือ'), say('bram', 'ข้าไม่ได้จะให้เจ้าทำอะไรนะ ข้าแค่บอกว่าจมูกเขาไม่ได้เบี้ยว'),
          tell('ชายเสื้อหนังยาวดึงประกาศแผ่นเดียวกันลงไปพับใส่กระเป๋า'), say('sqHunter', 'โรงนาร้างทางตะวันตก คนเลี้ยงแพะเห็นควันไฟ ถ้ารู้จักเขาก็ภาวนาให้เขาเดินเองได้ ข้าไม่ชอบแบก')]);
        set(g, 'bram2', 1); set(g, 'bramDue', num(g.day) + 2); ctx.toast('ไปโรงนาร้างก่อนนักล่าค่าหัว หรือบอกผู้กองโรว์แลนด์ให้ส่งทหารไปแทน · มีเวลาสองวัน'); return 'done' } },
    { id: 'edwinBarn', quest: 'ค่าหัวผู้หนีทัพ', place: 'barn', placeName: 'โรงนาร้าง', on: g => num(fl(g, 'bram2')) === 1 && !edwinLate(g), goal: 'ไปโรงนาร้างทางตะวันตกของด่านเมียร์นูลกับบรัม', hint: 'ถนนสั้นแต่นักล่าค่าหัวเห็น ทางป่าอ้อมกว่าแต่ไม่มีใครเห็น · ต้องไปภายในสองวัน',
      async play(g, ctx) {
        if (!travels(g, 'bram')) { ctx.toast('ต้องพาบรัมมาด้วย เอ็ดวินไม่ไว้ใจคนอื่น'); return 'skip' }
        if (!fl(g, 'bramRace')) { const v = await barnRace(g, ctx); if (!['early', 'late'].includes(v)) return 'skip'; set(g, 'bramRace', v) }
        const early = fl(g, 'bramRace') === 'early';
        if (await ctx.battle('bandit', .5, { n: 3, obj: '', scene: early ? 'barnEarly' : 'barnLate' }) !== 'win') { ctx.toast('นักล่าค่าหัวยังล้อมโรงนาอยู่ พักแล้วกลับไปใหม่ได้ก่อนครบสองวัน'); return 'lost' }
        await ctx.scene('โรงนาร้าง', [tell('ดาบยามหล่นลงพื้น นักล่าค่าหัวมองมัน มองบรัม แล้วถอยออกไปหนึ่งก้าว'), say('sqHunter', early ? 'พวกเจ้ามาถึงก่อน ถือว่าเป็นของพวกเจ้า ข้าไม่ชอบแบกอยู่แล้ว' : 'คนที่วางของลงเองไม่มีค่าหัวให้ข้าหรอก เสียเวลาทั้งบ่าย'), say('sqEdwin', 'บรัม … เจ้ามาจับข้าหรือมากินข้าว'), say('bram', 'มีข้าวหรือ'), say('sqEdwin', 'มีหัวผักกาดหัวเดียว'), say('bram', 'งั้นข้ามาหาเฉย ๆ'),
          tell('บรัมหักหัวผักกาดเป็นสองท่อน แล้วยื่นท่อนใหญ่กว่ากลับไป'), say('sqEdwin', 'ข้าไม่ได้หนีสงครามนะ แม่ข้าอยู่ในกำแพง ที่วิหารข้างประตูเหนือ หมอบอกว่าไม่เกินเดือน ข้าขอคืนเดียว แล้วข้าจะเดินกลับไปมอบตัวเอง'), say('sqEdwin', 'เจ้ายังฝันเห็นประตูนั้นไหม'), say('bram', '… กินผักกาดเถอะ')]);
        ctx.rep('garrison', -1, 'ช่วยผู้หนีทัพ'); ctx.rep('village', 2, 'ช่วยผู้หนีทัพ'); return edwinEnd(g, 'free', 'help') } },
    { id: 'edwinLaw', quest: 'ค่าหัวผู้หนีทัพ', person: 'ผู้กองโรว์แลนด์', town: 'northgate', walk: true, on: g => num(fl(g, 'bram2')) === 1 && !edwinLate(g), goal: 'หรือบอกผู้กองโรว์แลนด์: ทหารจะไปถึงก่อน เอ็ดวินไม่เจ็บแต่ถูกขัง', hint: 'ผู้กองยืนอยู่ที่ประตูกำแพงด่านเมียร์นูล',
      async play(g, ctx) {
        await ctx.scene('ค่าหัวผู้หนีทัพ', [say('sqRowland', 'ถ้าคนของข้าไปถึงก่อน เขาจะได้เดินกลับมาเอง และข้าจะเขียนเรื่องแม่เขาลงในสำนวนด้วย แต่ข้าปล่อยเขาไม่ได้'), ...(travels(g, 'bram') ? [say('bram', 'เขียนให้อ่านออกด้วยนะ')] : [])]);
        ctx.passTime(6); await ctx.scene('ห้องขังใต้กำแพง', [tell('ก่อนมืด เอ็ดวินเดินเข้าด่านมาระหว่างทหารสองคน ไม่มีใครผูกมือเขา'), ...edwinBars(g)]);
        ctx.rep('crown', 1, 'แจ้งผู้หนีทัพโดยมีเงื่อนไข'); ctx.rep('village', 1, 'ขอให้ลดโทษ'); return edwinEnd(g, 'law', 'report') } },
    { id: 'edwinLate', quest: 'ค่าหัวผู้หนีทัพ', person: 'ผู้กองโรว์แลนด์', town: 'northgate', walk: true, on: g => num(fl(g, 'bram2')) === 1 && edwinLate(g), goal: 'ครบสองวันแล้ว ไปดูว่าเกิดอะไรกับเอ็ดวิน', hint: 'ผู้กองโรว์แลนด์ยืนอยู่ที่ประตูกำแพงด่านเมียร์นูล',
      async play(g, ctx) {
        await ctx.scene('ห้องขังใต้กำแพง', [say('sqRowland', 'นักล่าค่าหัวลากเขากลับมาเมื่อคืน ขาเขาเดินไม่ค่อยได้ ข้าให้หมอดูแล้ว'), ...edwinBars(g)]);
        ctx.rep('garrison', 1, 'ไม่ยุ่งเรื่องผู้หนีทัพ'); return edwinEnd(g, 'caught', 'ignore') } },
    /* Guardian · "เวรยามคืนหนึ่ง" (takes the place of the crossroad 'jobWatch' for whoever holds the seal): sq_guard2 0 → 1 (the night is over, the report waits) → 2 (over).
       sq_watch 'post' | 'mine' = where you stood in the second watch · sq_watchHeard = you know it is not the wind · sq_watchHurt = the sleepwalker fell · sq_watchStamp 'wind' | 'knock' | 'none' */
    { id: 'watch0', quest: 'เวรยามคืนหนึ่ง', person: 'เซอร์ดาร์เรนหน้าปากเหมือง', town: 'deepcairn', offer: true, walk: true, on: g => at(g, 'release') && !at(g, 'climax') && !!root.Progression?.hasSeal?.(g, 'guardian') && num(root.Progression.teamLevel?.(g, 'guardian')) >= 5 && !fl(g, 'guard2') && !fl(g, 'watch') && !story(g, 'r3Job'),
      goal: 'ยืนเวรแทนทหารที่ป่วยหนึ่งคืน', hint: 'เซอร์ดาร์เรนอยู่หน้าปากเหมืองดีปแคร์น',
      async play(g, ctx) { return watchNight(g, ctx) } },
    /* the third watch was lost: it can be stood again */
    { id: 'watch1', quest: 'เวรยามคืนหนึ่ง', person: 'เซอร์ดาร์เรนหน้าปากเหมือง', town: 'deepcairn', walk: true, on: g => !!fl(g, 'watch') && !fl(g, 'guard2'), goal: 'กลับไปยืนยามสามกับดาร์เรนให้จบคืน', hint: 'เซอร์ดาร์เรนอยู่หน้าปากเหมืองดีปแคร์น', async play(g, ctx) { return watchNight(g, ctx) } },
    ...[['watchWind', 'wind', 'สมุดรายงานเวร', 'ประทับ "ลม" ในสมุดรายงาน เหมือนทุกคืน', 'บนโต๊ะบ้านหัวหน้าหมู่บ้าน', () => true, g => [tell('ตรากดลงใต้คำว่า "ลม" อีกสิบคำที่เรียงกันเป็นแถวตรง'), say('darren', fl(g, 'watchHeard') ? 'ข้าเข้าใจ … ข้าก็เขียนแบบนี้' : 'คืนที่สิบเอ็ด ขอบใจที่ยืนแทน')]],
      ['watchKnock', 'knock', 'เซอร์ดาร์เรนหน้าปากเหมือง', 'ขอตรา "เสียงเคาะ" จากดาร์เรน: จะมีรายงานจริงหนึ่งฉบับ', 'ดาร์เรนยืนอยู่หน้าปากเหมือง', g => !!fl(g, 'watchHeard'), () => [say('darren', 'เสียงเคาะ … สิบเอ็ดคืนแล้วที่ข้าอยากเห็นคนอื่นเขียนคำนี้'), tell('เขาฉีกสำเนาหนึ่งแผ่น พับเก็บไว้ใต้เกราะ ไม่ได้ส่งไปพร้อมสมุด')]],
      ['watchNone', 'none', 'กองไฟหลังออกเวร', 'ไม่ประทับอะไรเลย ไปกินซุปกับคนงานที่กองไฟ', 'กองไฟพักเหนื่อยในดีปแคร์น', () => true, () => [tell('คนงานตักซุปให้คุณก่อนโดยไม่ถาม ในสมุดมีช่องว่างหนึ่งช่อง และไม่มีใครเดินไปเติม'), say('darren', 'ช่องว่างก็เป็นรายงานแบบหนึ่ง')]]
    ].map(([id, v, person, goal, hint, when, talk]) => ({ id, quest: 'เวรยามคืนหนึ่ง', person, town: 'deepcairn', walk: true, on: g => num(fl(g, 'guard2')) === 1 && when(g), goal, hint: hint + ' · เลือกได้อย่างเดียว',
      async play(g, ctx) { await ctx.scene('สมุดรายงานเวร', talk(g)); set(g, 'watchStamp', v); set(g, 'guard2', 2); return 'done' } })),
    /* ---------- v98.1779 · the team's paths, part 3 ----------
       Bram · "แม่ที่ป่วย": sq_bram3 0 → 1 (asked; until the end of day sq_mumDue) → 2 (over). sq_mum 'met' | 'missed' · sq_mumIn = the way in ('gutter' | 'door' | 'front') · sq_mumSeen = the guards saw you · sq_mumBell 1 left in time | 2 stayed past the second bell · sq_edwinExit 'post' | 'pier' (Edwin free) | 'cell' (he sat behind bars).
       sq_bramDoor = nobody was left behind: kept for part 5 ("ประตูไม่ปิด" itself comes from ending part 3 either way, js/progression.js allyLearned; the full form of part 5 will ask for it). */
    { id: 'mumWait', quest: 'แม่ที่ป่วย', on: g => mumOpen(g) && !close7(g),   /* told in the tracker only: no place to go */
      goal: 'บรัมมีเรื่องค้างใจ แต่ยังไม่พร้อมเล่า', hint: 'ความสัมพันธ์กับบรัมต้องถึง +7 · คุยข้างกองไฟหรือให้ของที่เขาชอบ', async play() { return 'skip' } },
    { id: 'mum0', quest: 'แม่ที่ป่วย', person: 'บรัมหน้าประตูเหนือ', town: 'lakenhold', offer: true, walk: true, on: g => mumOpen(g) && close7(g),
      goal: 'บรัมหยุดยืนห่างจากประตูเหนือยี่สิบก้าว ไปถามเขา', hint: 'หน้าประตูเมืองชอราซา · ' + soon('gate'),
      async play(g, ctx) { const free = edwinOf(g) === 'free';
        await ctx.scene('แม่ที่ป่วย', [tell('บรัมยืนนิ่งอยู่ห่างจากประตูยี่สิบก้าว เท่าเดิมทุกครั้งที่ผ่านมา'), ...(free ? [say('sqEdwin', 'หมอฝากข่าวมา แม่ข้าเหลือไม่กี่วัน'), tell('เอ็ดวินเดินเข้าเมืองมาในผ้าคลุมของคนขายฟาง ไม่มีใครมองเขาสองครั้ง')] : [say('bram', 'เขาย้ายเอ็ดวินมาขังที่ป้อมข้างประตูนี้ แม่เขาอยู่ที่วิหารห่างไปร้อยก้าว หมอบอกว่าเหลือไม่กี่วัน')]),
          say('bram', 'กว้านอยู่ซ้าย บันไดขั้นที่สามเอี๊ยด ยามเปลี่ยนเวรตอนระฆังที่สอง … ข้ารู้จักประตูนี้ดีกว่าบ้านตัวเองอีก'), sibling('งั้นคืนนี้เจ้านำทางนะ', 'งั้นคืนนี้เจ้าเดินนำ'), say('bram', free ? 'พาลูกไปหาแม่ แล้วพาออกมาให้ครบ' : 'พาแม่ไปหาลูก แล้วพากลับให้ครบ')]);
        set(g, 'bram3', 1); set(g, 'mumDue', num(g.day) + 3); ctx.toast('มีเวลาสามวัน'); return mumNight(g, ctx) } },
    { id: 'mum1', quest: 'แม่ที่ป่วย', person: 'บรัมหน้าประตูเหนือ', town: 'lakenhold', walk: true, on: g => num(fl(g, 'bram3')) === 1 && !mumLate(g), goal: 'กลับไปหน้าประตูเหนือกับบรัมตอนกลางคืน', hint: 'หน้าประตูเมืองชอราซา · ต้องไปภายในสามวัน',
      async play(g, ctx) { if (!travels(g, 'bram')) { ctx.toast('ต้องพาบรัมมาด้วย ไม่มีใครรู้จักประตูนี้เท่าเขา'); return 'skip' } return mumNight(g, ctx) } },
    { id: 'mumLate', quest: 'แม่ที่ป่วย', person: 'บรัมหน้าประตูเหนือ', town: 'lakenhold', walk: true, on: g => num(fl(g, 'bram3')) === 1 && mumLate(g), goal: 'ครบสามวันแล้ว ไปที่ประตูเหนือ', hint: 'หน้าประตูเมืองชอราซา',
      async play(g, ctx) { await ctx.scene('แม่ที่ป่วย', [tell('หน้าวิหารข้างประตูมีเทียนเล่มใหม่หนึ่งเล่ม'), say('sqCandle', 'ยายหลับไปเมื่อคืนก่อน ไม่เจ็บ แกถามถึงลูกครั้งเดียว แล้วบอกว่าไม่เป็นไร เขาคงติดเวร'), ...(travels(g, 'bram') ? [tell('บรัมเคาะประตูไม้หนึ่งครั้ง แล้วยืนรออยู่นาน ไม่มีใครเคาะตอบ')] : [])]); set(g, 'mum', 'missed'); set(g, 'bram3', 2); return 'done' } },
    /* Guardian · "โล่สองบาน": sq_guard3 0 → 1 (the line is made) → 2 (the night is over). sq_pairs 0..5 = pairs that fit (the workers who come later) · sq_pairHelp = one more pair stands after a lost night */
    { id: 'pair0', quest: 'โล่สองบาน', person: 'โบดิลกับกองประตูตู้', town: 'deepcairn', offer: true, walk: true, on: g => at(g, 'release') && !at(g, 'climax') && !fl(g, 'guard3') && num(root.Progression?.teamLevel?.(g, 'guardian')) >= 10,
      goal: 'สอนคนงานสิบคนให้ยืนเป็นแถวก่อนมืด', hint: 'โบดิลลากประตูตู้มากองไว้ข้างกองไฟในดีปแคร์น · จบแล้วได้การ์ดต่อสู้ "ยืนเวร"',
      async play(g, ctx) {
        await ctx.scene('โล่สองบาน', [tell('โบดิลลากประตูตู้เก่าบานที่สิบมาวางซ้อนกันกลางลาน'), say('sqBodil', 'ไม่มีโล่ มีแต่ประตู ตัดหูจับไว้ให้แล้ว'), say('sqWhite', 'ข้าขุดหินมาสามสิบปี ไม่เคยต้องยืนรอให้หินวิ่งเข้าหา'), ...(travels(g, 'bram') ? [say('bram', 'ข้าเคยยืนรอมาทั้งชีวิต เดี๋ยวข้าสอน')] : [sibling('ยืนเฉย ๆ น่ะยากที่สุดเลยนะ', 'ยืนเฉย ๆ น่ะยากกว่าขุดหินอีก')]), tell(fl(g, 'watchHurt') ? 'คนที่เข่าถลอกคืนนั้นมาสาย กว่าจะครบสิบคนแดดก็เริ่มคล้อยแล้ว' : 'คืนที่คุณยืนเวรไม่มีใครเจ็บ ทั้งสิบคนจึงมารอตั้งแต่ก่อนเที่ยง')]);
        const n = await pairUp(g, ctx); if (n == null) return 'skip'; set(g, 'pairs', n); set(g, 'guard3', 1); return doorNight(g, ctx) } },
    { id: 'pair1', quest: 'โล่สองบาน', person: 'โบดิลกับกองประตูตู้', town: 'deepcairn', walk: true, on: g => num(fl(g, 'guard3')) === 1, goal: 'กลับไปตั้งแถวกับคนงานให้จบคืน', hint: 'โบดิลอยู่ข้างกองไฟในดีปแคร์น', async play(g, ctx) { return doorNight(g, ctx) } },
    /* ---------- v98.1797 · the last two parts of Bram's path ----------
       "คนออกคำสั่ง": sq_bram4 0 → 1 (at the checkpoint, until dusk) → 2 (over). Time for two of four things: sq_vLog 'real' | 'none' (the clerk's log) · sq_vCandle · sq_vEdwin · sq_vYard (the people outside sit in the stable).
         Bram decides by what he has seen (vesselSum): sq_vessel 'told' (he says it before the whole guard) | 'left'. The card "เรียกบรัม" comes either way.
       "ประตูที่เปิดไว้": sq_bram5 0 → 1 (the first run is over, some are still inside) → 2 (over). sq_doorIn = '0110000', who is still inside after the first run · sq_doorAll = all seven came out · sq_doorLost = how many did not. */
    { id: 'postWait', quest: 'คนออกคำสั่ง', on: g => postOpen(g) && !close7(g), goal: 'บรัมได้ยินชื่อผู้กองเวสเซล แต่ยังไม่พร้อมไปหา', hint: 'ความสัมพันธ์กับบรัมต้องกลับมาถึง +7 · คุยข้างกองไฟหรือให้ของที่เขาชอบ', async play() { return 'skip' } },
    { id: 'post', quest: 'คนออกคำสั่ง', place: 'post', placeName: 'ด่านตรวจของเวสเซล', on: g => postOpen(g) && close7(g) || num(fl(g, 'bram4')) === 1, goal: 'ไปด่านตรวจของผู้กองเวสเซลกับบรัม', hint: 'บนถนนไปดีปแคร์น · จบตอนนี้ได้การ์ดต่อสู้ "เรียกบรัม"',
      async play(g, ctx) { if (!travels(g, 'bram')) { ctx.toast('ต้องพาบรัมมาด้วย เรื่องนี้เป็นของเขา'); return 'skip' } return vesselDay(g, ctx) } },
    { id: 'doorWait', quest: 'ประตูที่เปิดไว้', on: g => doorOpen(g) && !close7(g), goal: 'บรัมยืนมองปากเหมืองอยู่นานแล้ว', hint: 'ความสัมพันธ์กับบรัมต้องกลับมาถึง +7 ก่อนลงชั้นล่าง', async play() { return 'skip' } },
    { id: 'door', quest: 'ประตูที่เปิดไว้', person: 'บรัมหน้าปากเหมือง', town: 'deepcairn', walk: true, on: g => doorOpen(g) && close7(g) || num(fl(g, 'bram5')) === 1 && !story(g, 'ending'), goal: 'ไปช่วยคนงานที่ติดอยู่กับบรัม ก่อนลงศึกสุดท้าย', hint: 'หน้าปากเหมืองดีปแคร์น · จบตอนนี้บรัมได้โล่ของตัวเอง',
      async play(g, ctx) { if (!travels(g, 'bram')) { ctx.toast('ต้องพาบรัมมาด้วย ประตูนี้ไม่มีกว้าน'); return 'skip' } return stoneNight(g, ctx) } }
  ];

  /* what the caretaker says depends on two things you did: cut the living trees · felled the old tree */
  /* v98.1798 · Kier's five parts live in js/quests-kier.js: his tables join the ones here */
  const makeKier = root.KierQuests || (typeof module !== 'undefined' && module.exports ? require('./quests-kier.js') : null), KIER = makeKier ? makeKier({ fl, set, at, num, say, tell, sibling, travels, story, MS, hexDist: (a, b) => hexDist(a, b), soon, close7 }) : null;
  /* v98.1799 · Sigrid's: js/quests-sigrid.js */
  const makeSigrid = root.SigridQuests || (typeof module !== 'undefined' && module.exports ? require('./quests-sigrid.js') : null), SIGRID = makeSigrid ? makeSigrid({ fl, set, at, num, say, tell, sibling, travels, story, MS, hexDist: (a, b) => hexDist(a, b), soon, close7 }) : null;
  /* v98.1801 · Ren's and Berg's: js/quests-ren-berg.js */
  const makeRB = root.RenBergQuests || (typeof module !== 'undefined' && module.exports ? require('./quests-ren-berg.js') : null), RB = makeRB ? makeRB({ fl, set, at, num, say, tell, sibling, travels, story, hexDist: (a, b) => hexDist(a, b), soon, close7 }) : null;
  /* v98.1802 · Luna's: js/quests-luna.js */
  const makeLuna = root.LunaQuests || (typeof module !== 'undefined' && module.exports ? require('./quests-luna.js') : null), LUNA = makeLuna ? makeLuna({ fl, set, at, num, say, tell, sibling, travels, story, MS, hexDist: (a, b) => hexDist(a, b), soon, close7 }) : null;
  if (LUNA) { STEPS.push(...LUNA.STEPS); for (const k in LUNA.SPEAKERS) SPEAKERS[k] ||= LUNA.SPEAKERS[k]; Object.assign(PLACES, LUNA.PLACES); Object.assign(ASK, LUNA.ASK) }
  /* v98.1803 · Nadia's: js/quests-nadia.js */
  const makeNadia = root.NadiaQuests || (typeof module !== 'undefined' && module.exports ? require('./quests-nadia.js') : null), NADIA = makeNadia ? makeNadia({ fl, set, at, num, say, tell, sibling, travels, story, MS, hexDist: (a, b) => hexDist(a, b), soon, close7 }) : null;
  if (NADIA) { STEPS.push(...NADIA.STEPS); for (const k in NADIA.SPEAKERS) SPEAKERS[k] ||= NADIA.SPEAKERS[k]; Object.assign(PLACES, NADIA.PLACES); Object.assign(ASK, NADIA.ASK) }
  /* v98.1804 · Olwen's: js/quests-olwen.js */
  const makeOlwen = root.OlwenQuests || (typeof module !== 'undefined' && module.exports ? require('./quests-olwen.js') : null), OLWEN = makeOlwen ? makeOlwen({ fl, set, at, num, say, tell, sibling, travels, story, MS, hexDist: (a, b) => hexDist(a, b), soon, close7 }) : null;
  if (OLWEN) { STEPS.push(...OLWEN.STEPS); for (const k in OLWEN.SPEAKERS) SPEAKERS[k] ||= OLWEN.SPEAKERS[k]; Object.assign(PLACES, OLWEN.PLACES); Object.assign(ASK, OLWEN.ASK) }
  /* v98.1805 · Orla's: js/quests-orla.js */
  const makeOrla = root.OrlaQuests || (typeof module !== 'undefined' && module.exports ? require('./quests-orla.js') : null), ORLA = makeOrla ? makeOrla({ fl, set, at, num, say, tell, sibling, travels, story, MS, hexDist: (a, b) => hexDist(a, b), soon, close7 }) : null;
  if (ORLA) { STEPS.push(...ORLA.STEPS); for (const k in ORLA.SPEAKERS) SPEAKERS[k] ||= ORLA.SPEAKERS[k]; Object.assign(PLACES, ORLA.PLACES); Object.assign(ASK, ORLA.ASK) }
  /* v98.1806 · Mil's: js/quests-mil.js */
  const makeMil = root.MilQuests || (typeof module !== 'undefined' && module.exports ? require('./quests-mil.js') : null), MILQ = makeMil ? makeMil({ fl, set, at, num, say, tell, sibling, travels, story, MS, hexDist: (a, b) => hexDist(a, b), soon, close7 }) : null;
  if (MILQ) { STEPS.push(...MILQ.STEPS); for (const k in MILQ.SPEAKERS) SPEAKERS[k] ||= MILQ.SPEAKERS[k]; Object.assign(PLACES, MILQ.PLACES); Object.assign(ASK, MILQ.ASK) }
  /* v98.1813 · the front line at Mirnul: js/war-front.js */
  const WF = root.WarFront || (typeof module !== 'undefined' && module.exports ? require('./war-front.js') : null), FRONT = WF ? WF.make({ fl, set, say, tell }) : null;
  if (FRONT) { STEPS.push(...FRONT.STEPS); Object.assign(SPEAKERS, FRONT.SPEAKERS) }
  if (RB) { STEPS.push(...RB.STEPS); for (const k in RB.SPEAKERS) SPEAKERS[k] ||= RB.SPEAKERS[k]; Object.assign(PLACES, RB.PLACES); Object.assign(ASK, RB.ASK) }
  if (SIGRID) { STEPS.push(...SIGRID.STEPS); for (const k in SIGRID.SPEAKERS) SPEAKERS[k] ||= SIGRID.SPEAKERS[k]; Object.assign(PLACES, SIGRID.PLACES); Object.assign(ASK, SIGRID.ASK) }
  if (KIER) { STEPS.push(...KIER.STEPS); Object.assign(SPEAKERS, KIER.SPEAKERS); Object.assign(PLACES, KIER.PLACES); Object.assign(ASK, KIER.ASK) }
  /* v98.1817 · the seals of the classes: js/quests-class.js */
  const makeClass = root.ClassQuests || (typeof module !== 'undefined' && module.exports ? require('./quests-class.js') : null), CLASSQ = makeClass ? makeClass({ fl, set, at, num, say, tell, sibling, travels, HOME, guardian: () => STEPS.find(s => s.id === 'guardSeal') }) : null;
  if (CLASSQ) { STEPS.push(...CLASSQ.STEPS); Object.assign(SPEAKERS, CLASSQ.SPEAKERS) }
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

  /* wait until it is dark (21:00); nothing if it already is */
  function tillNight(ctx) { const h = num(ctx.S.hour); if (h < 21 && h >= 4) ctx.passTime(21 - h) }

  /* the hall under the lake: the sunken stair (or the side gate the divers hold open) → the pillars → the levers → the keeper. The fields: js/set-pieces.js sunkStair … sluiceHall */
  const LAKE = ['#############', '#############', '###....######', '##.###..#####', '...####......', '##.###..#.###', '###....##.###', '#############', '#############'];
  const LAKE_PLAN = LAKE.map((r, y) => y === 3 ? '##.###..#.###' : y === 2 ? '###....##.###' : r);   /* Odette's plan shows the room behind the wall */
  function lakeArea(g, ctx) {
    const few = fl(g, 'nest') === 'moved' ? 'Few' : '', plan = fl(g, 'slab') === 'odette', silas = fl(g, 'slab') === 'silas', told = fl(g, 'shore') === 'told', leech = few ? 1 : 2;
    const spots = [], end = r => r === 'win' ? 'gone' : r === 'lose' ? 'finish:lost' : 'back';
    /* a chest: the village children were here first if the stair is no secret */
    const chest = (what, potion) => { const n = told ? GOLD.chestLeft : GOLD.chest; ctx.S.gold += n; if (!told && potion) ctx.S.potions += potion; ctx.say(told ? what + 'ถูกเปิดไปก่อนแล้ว เหลือติดก้นอยู่ <b>+' + n + ' เหรียญ</b>' : what + 'ยังปิดสนิท · <b>+' + n + ' เหรียญ</b>' + (potion ? ' · ยาฟื้นฟู +' + potion : '')) };
    const room = (key, c, r, name, n, scene, foe, after) => { if (!fl(g, key)) spots.push({ c, r, icon: '⚔', foe: true, name: name + (plan ? ' · ' + n : ''), async run() {
      const v = await ctx.battle(foe, .7, { n: 3, obj: '', scene, cave: true }); if (v !== 'win') return end(v); set(g, key, ctx.last()?.wonBy === 'sluice' ? 'sluice' : 'clear'); after(); return 'gone' } }) };
    room('lakeStair', 5, 6, 'บันไดจม', 'ปลิง ' + (leech + 1), 'sunkStair' + few, 'leech', () => chest('หีบใต้บันได', 1));
    if (!fl(g, 'lakeSide')) spots.push({ c: 5, r: 2, icon: '🚪', name: 'ประตูน้ำบานเล็ก', async run() {
      if (fl(g, 'divers') !== 'hired') { ctx.say('ประตูน้ำบานเล็กปิดสนิท งัดจากข้างในไม่ขยับ ต้องไปทางบันไดจม'); return 'back' }
      set(g, 'lakeSide', true); await ctx.scene('ประตูน้ำบานเล็ก', [tell('เสียงเคาะสามครั้งดังจากอีกฝั่ง แล้วบานหินก็เผยอขึ้นพอให้คนคลานผ่าน มือเปียกๆ ข้างหนึ่งโบกเรียก'), say('sqDiver', 'หนึ่งครั้งตามที่ตกลง เร็วเข้า แขนข้าไม่ใช่เสา')]); return 'gone' } });
    room('lakePillars', 8, 4, 'โถงเสา', 'รูปสลัก 1 ปลิง ' + leech, 'pillarRoom' + few, 'golem', () => chest('หีบข้างเสาต้นสุดท้าย', 0));
    if (plan && !fl(g, 'lakePlan')) spots.push({ c: 9, r: 2, icon: '✦', name: 'ห้องหลังผนัง', async run() {
      await ctx.scene('ห้องหลังผนัง', [tell('ผนังตรงที่ผังบอกไว้กลวง คุณดันหินก้อนที่สามแล้วมันก็หมุนเปิด ข้างในเป็นห้องเล็กแห้งสนิท มีม้านั่งหินตัวเดียวกับช่องมองลงไปเห็นโถงใหญ่'), tell('คนที่นั่งตรงนี้คงเฝ้าดูน้ำขึ้นลงทั้งวัน บนม้านั่งมีรอยขีดเป็นคู่ๆ ขึ้นหนึ่ง ลงหนึ่ง ไม่เคยขาดสักคู่')]);
      ctx.S.gold += GOLD.plan; ctx.S.potions += 2; set(g, 'lakePlan', true); ctx.toast(`+${GOLD.plan} เหรียญ · ยาฟื้นฟู +2`); return 'gone' } });
    if (!fl(g, 'lakeRest')) spots.push({ c: 9, r: 6, icon: '⛺', name: 'ชานพักแห้ง', async run() {
      if (!fl(g, 'lakeRestSeen')) { await ctx.scene('ชานพักแห้ง', [tell('ชานหินยกสูงเหนือคราบน้ำ มีตะขอเหล็กเรียงบนผนังสำหรับแขวนเสื้อเปียก ตะขออันล่างสุดอยู่ต่ำพอสำหรับเด็ก'), ...(told ? [tell('ตะกร้าใบหนึ่งห้อยลงมากับเชือกจากช่องข้างบน ในนั้นมีซุปยังอุ่น กับกระดาษเขียนว่า "กระตุกสองครั้งถ้าจะกลับ"')] : [])]); set(g, 'lakeRestSeen', true) }
      const v = await ctx.choose('ชานพักแห้ง', 'น้ำขึ้นมาไม่ถึงตรงนี้ พักได้ครั้งเดียว', [{ label: 'พักที่นี่ 6 ชั่วโมง', value: 'rest', desc: told ? 'ชาวบ้านส่งอาหารลงมาให้ · ทีมฟื้นเต็ม' : 'ใช้เสบียง 2 · ทีมฟื้นเต็ม', disabled: !told && ctx.S.food < 2 }]);
      if (v !== 'rest') return 'back'; if (!told) ctx.S.food -= 2; ctx.passTime(6); ctx.rest(); set(g, 'lakeRest', true); ctx.say('พักเต็มอิ่ม ทีมฟื้นเต็ม'); return 'gone' } });
    room('lakeLevers', 10, 4, 'ห้องคันโยก', 'รูปสลัก 1 ปลิง ' + leech, (silas ? 'leverRoomKnown' : 'leverRoom') + few, 'golem', () => chest('หีบใต้โซ่', 1));
    spots.push({ c: 12, r: 4, icon: '☠', foe: true, name: 'ห้องประตูน้ำ', async run() {
      if (!fl(g, 'lakeSeen')) { await ctx.scene('ห้องประตูน้ำ', [tell('เพดานเต็มไปด้วยผลึกสีฟ้า แสงสะท้อนน้ำขึ้นไปแล้วตกกลับลงมาเหมือนฝน นี่เองที่คนบนเรือเห็นทุกคืน'), tell('รูปสลักหินยืนอยู่หน้าประตูน้ำ โซ่จากคันโยกสามอันลากมารวมกันที่เท้าของมัน'), say('sib', 'มันไม่ได้เฝ้าสมบัติ… มันเฝ้าน้ำ')]); set(g, 'lakeSeen', true) }
      const r = await ctx.battle('golem', 1, { boss: true, cave: true, scene: 'sluiceHall' }); if (r !== 'win') return end(r);
      const by = ctx.last()?.wonBy === 'sluice' ? 'sluice' : 'fell'; set(g, 'lake', by); set(g, 'light', 4);
      if (by === 'fell') { ctx.S.gold += 100; ctx.S.potions += 2; ctx.toast('+100 เหรียญ · ยาฟื้นฟู +2') }
      await ctx.scene('ห้องประตูน้ำ', by === 'fell' ? [tell('ผู้เฝ้าทรุดลงทีละข้อต่อ เสียงหินกระทบน้ำดังไปถึงบันได แล้วผลึกบนเพดานก็ดับทีละดวงจากขอบเข้าหากลาง'), tell('ในกล่องหินหลังประตูน้ำมีของที่คนเฝ้ารุ่นก่อนเก็บไว้ คุณต้องคลำหาในความมืด')]
        : [tell('โซ่เส้นสุดท้ายตึง ประตูน้ำเลื่อนลงจนสนิท ผู้เฝ้าหยุดกลางก้าว แล้วเดินกลับไปยืนที่เดิมของมัน'), tell('น้ำในแอ่งนิ่งเป็นครั้งแรก แสงบนเพดานยังอยู่ครบทุกดวง และไม่กะพริบอีก')]);
      return 'finish:win' } });
    return ctx.area({ title: 'โถงใต้ทะเลสาบ', sub: 'ใต้แนวหินริมฝั่งตะวันตกของทะเลสาบ ใกล้วิลโลว์ชอร์', biome: 'mine', seed: 7119, dang: .7, foes: ['leech'], map: plan ? LAKE_PLAN : LAKE, spots, start: fl(g, 'lakePillars') ? { c: 8, r: 4 } : fl(g, 'lakeStair') || fl(g, 'lakeSide') ? { c: 7, r: 4 } : null });
  }

  /* the old snow fort: the outer wall → the open yard → the bunk room (one rest) → the beacon tower → the inner yard. The fields: js/set-pieces.js fortWall … snowFort */
  const FORT = ['#############', '#############', '#############', '#######..####', '...####......', '##.###..#.###', '###....##.###', '#############', '#############'];
  function fortArea(g, ctx) {
    const early = fl(g, 'help') === 'early' ? 'Early' : '', far = fl(g, 'toby') === 'back' ? 'Far' : '', men = fl(g, 'help') === 'men' ? 'Men' : '';
    const spots = [], end = r => r === 'win' ? 'gone' : r === 'lose' ? 'finish:lost' : 'back';
    const room = (key, c, r, name, scene, foe, after) => { if (!fl(g, key)) spots.push({ c, r, icon: '⚔', foe: true, name, async run() {
      const v = await ctx.battle(foe, .75, { n: 3, obj: '', scene }); if (v !== 'win') return end(v); set(g, key, ctx.last()?.wonBy === 'fire' ? 'fire' : 'clear'); after(fl(g, key) === 'fire'); return 'gone' } }) };
    room('fortWall', 5, 6, 'กำแพงนอก', 'fortWall' + early + far, 'snowKobold', () => { ctx.S.gold += 70; ctx.say('ใต้หิมะข้างกำแพงมีหีบเงินเดือนเก่า · <b>+70 เหรียญ</b>') });
    room('fortYard', 8, 4, 'ลานเปิด', 'fortYard' + early + far, 'frostWolf', lit => { ctx.S.potions += lit ? 2 : 1; ctx.say(lit ? 'ไฟสองกองส่องให้เห็นกล่องยาที่ฝังอยู่ในหิมะ · ยาฟื้นฟู +2' : 'พบกล่องยาในหิมะ · ยาฟื้นฟู +1') });
    if (!fl(g, 'fortRest')) spots.push({ c: 9, r: 6, icon: '⛺', name: 'โรงนอน', async run() {
      if (!fl(g, 'fortRestSeen')) { await ctx.scene('โรงนอน', [tell('เตียงไม้ยี่สิบเตียงเรียงชิดกันเพื่อเอาไออุ่น บนเสามีรอยขีดนับรอบวิ่ง สูงขึ้นไปทีละปีตามความสูงของคนขีด'), tell('รอยสุดท้ายสูงเท่าไหล่ผู้ใหญ่ ข้างๆ เขียนว่า "ย้ายไปด่านใหม่ เอาฟืนไปด้วย"')]); set(g, 'fortRestSeen', true) }
      const v = await ctx.choose('โรงนอน', 'ประตูยังปิดได้ ลมเข้าไม่ถึง พักได้ครั้งเดียว', [{ label: 'พักที่นี่ 6 ชั่วโมง', value: 'rest', desc: 'ใช้เสบียง 2 · ทีมฟื้นเต็ม', disabled: ctx.S.food < 2 }]);
      if (v !== 'rest') return 'back'; ctx.S.food -= 2; ctx.passTime(6); ctx.rest(); set(g, 'fortRest', true); ctx.say('พักเต็มอิ่ม ทีมฟื้นเต็ม'); return 'gone' } });
    room('fortTower', 10, 4, 'ยอดหอสัญญาณ', 'fortTower' + far, 'snowKobold', lit => { ctx.S.gold += lit ? 110 : 80; ctx.say((lit ? 'ไฟสัญญาณติด มีแสงตอบกลับมาจากด่านเมียร์นูลหนึ่งครั้ง · ' : 'ในรังโคโบลด์มีของที่เก็บมาจากทั้งป้อม · ') + '<b>+' + (lit ? 110 : 80) + ' เหรียญ</b>') });
    spots.push({ c: 12, r: 4, icon: '☠', foe: true, name: 'ลานใน', async run() {
      if (!fl(g, 'fortSeen')) { await ctx.scene('ลานใน', [tell('ลานในกว้างกว่าลานแรก เตาเหล็กสามใบยังตั้งอยู่ครบ ลมพัดหิมะผ่านไปเป็นคลื่น ทุกอย่างในลานไหวตาม ยกเว้นตัวเดียว'), tell('เยติจ่าฝูงนั่งหันหลังให้ลม ลูกฝูงตัวเล็กๆ ซุกอยู่ในขนของมัน'), ...(men ? [tell('บนกำแพงด้านหลัง ทหารสองคนยกโล่ขึ้นให้สัญญาณว่าถึงที่แล้ว')] : []), say('sib', 'มันไม่ชอบไฟ… ถ้าเตาติดครบสามใบ มันอาจจะไปเองก็ได้')]); set(g, 'fortSeen', true) }
      const r = await ctx.battle('yeti', 1, { boss: true, scene: 'snowFort' + men + far }); if (r !== 'win') return end(r);
      const by = ctx.last()?.wonBy === 'fire' ? 'fire' : 'fell'; set(g, 'north', by); set(g, 'fort', 3);
      if (by === 'fell') { ctx.S.gold += 120; ctx.goods('bearPelt', 2); ctx.toast('+120 เหรียญ · หนังสัตว์ ×2') }
      await ctx.scene('ลานใน', by === 'fell' ? [tell('เยติจ่าฝูงทรุดลงแล้วไม่ลุกขึ้นสู้อีก มันค่อยๆ ลากตัวเองออกทางกำแพงที่พัง ลูกฝูงวิ่งตามหลังไปบนเขา'), tell('ลมยังพัดอยู่ในลาน แต่ไม่มีอะไรขยับแล้ว')]
        : [tell('ไฟสามกองลุกพร้อมกัน หิมะบนลานเริ่มยุบ เยติมองเตาทีละใบ แล้วใช้แขนกันลูกฝูงให้เดินออกไปก่อน'), tell('ตัวมันเองออกไปเป็นตัวสุดท้าย ก่อนพ้นกำแพง มันหยุดดูไฟอยู่ครู่หนึ่ง เหมือนจำได้ว่าที่นี่เคยอุ่น')]);
      return 'finish:win' } });
    return ctx.area({ title: 'ป้อมหิมะเก่า', sub: 'บนเขาทางตะวันออกเฉียงใต้ของด่านเมียร์นูล', biome: 'snow', seed: 7120, dang: .75, foes: ['snowKobold', 'frostWolf'], map: FORT, spots, start: fl(g, 'fortYard') ? { c: 8, r: 4 } : fl(g, 'fortWall') ? { c: 7, r: 4 } : null });
  }

  /* v98.1772 · the guards' store room in Chorasa: two things to pick up, in any order */
  const GUARD_ROOM = ['#############', '#############', '####.....####', '####.###.####', '.........####', '####.###.####', '####.....####', '#############', '#############'];
  function guardRoom(g, ctx) {
    const spots = [], both = () => fl(g, 'bramCoat') && fl(g, 'bramPage') ? 'finish:done' : 'gone';
    if (!fl(g, 'bramCoat')) spots.push({ c: 6, r: 2, icon: '🧥', name: 'ชั้นผ้าเก่า', async run() { await ctx.scene('ห้องเก็บของยาม', [tell('ชุดยามพับเรียบร้อยอยู่ใต้ผ้าห่มสามผืน ไหล่กว้างกว่าทุกชุดบนชั้น มีเศษขนมปังแห้งในกระเป๋า'), tell('เก็บชุดยามเก่าของบรัมไว้แล้ว')]); set(g, 'bramCoat', true); ctx.say('ได้ชุดยามเก่าของบรัม'); return both() } });
    if (!fl(g, 'bramPage')) spots.push({ c: 8, r: 6, icon: '📄', name: 'ตะขอแขวนหมวก', async run() { await ctx.scene('ห้องเก็บของยาม', [tell('ตะขอทุกอันมีหมวก ยกเว้นอันเดียว ข้างหลังมันมีกระดาษพับซ่อนอยู่ เป็นหน้าที่ถูกฉีกจากสมุดเวร มีลายมือสองคน'), tell('"ปิดประตูตามเวลา ไม่มีผู้ใดอยู่ภายนอก"'), tell('ลายมือที่สองตัวเล็กและกดหนักจนกระดาษเป็นรอย เขียนไว้แค่ "สิบสี่คน"')]); set(g, 'bramPage', 'have'); ctx.say('ได้หน้าหนึ่งจากสมุดเวร'); return both() } });
    return ctx.area({ title: 'ห้องเก็บของยาม', sub: 'หลังประตูเหนือของชอราซา', biome: 'mine', seed: 7121, dang: .1, foes: [], map: GUARD_ROOM, spots, lit: true });
  }
  async function givePage(g, ctx) {
    await ctx.scene('เวรสุดท้าย', [tell('คุณยื่นกระดาษให้ บรัมจำมันได้ก่อนจะคลี่ออกเสียอีก'), say('bram', 'ลายมือเอ็ดวิน … ข้านึกว่าเขาเผามันไปแล้ว'), say('bram', 'ข้าเก็บเองได้ไหม มันหนักอยู่ แต่มันเป็นของข้า'), tell('เขาพับมันกลับตามรอยเดิม แล้วสอดไว้ในเสื้อ ข้างเดียวกับที่ถือโล่')]);
    set(g, 'bramPage', 'given'); set(g, 'bram1', 3); return 'done';
  }

  /* ---------- v98.1775 · part 2 of the team's paths ---------- */
  const edwinLate = g => num(g.day) > num(fl(g, 'bramDue'));
  const edwinBars = g => [say('sqEdwin', 'ข้าไม่ได้หนีสงครามนะ แม่ข้าอยู่ในกำแพง ที่วิหารข้างประตูเหนือ หมอบอกว่าไม่เกินเดือน ข้าขอแค่คืนเดียว'), ...(travels(g, 'bram') ? [tell('บรัมนั่งลงฝั่งนี้ของลูกกรง ยื่นซาลาเปาเข้าไปครึ่งลูก')] : []), say('sqEdwin', travels(g, 'bram') ? 'ครั้งนี้เจ้าไม่ได้เป็นคนปิดนะ แต่เจ้าก็ยืนอยู่ข้างนอกอยู่ดี' : 'บอกบรัมด้วยว่าครั้งนี้เขาไม่ได้เป็นคนปิด')];
  function edwinEnd(g, how, old) { set(g, 'edwin', how); set(g, 'bram2', 2); MS()?.set(g, 'bramChoice', old); return 'done' }
  /* the race to the barn: the hunter rides the road (row 4). Seen on the road within three hexes = he spurs his horse, a hex for each of your steps; unseen he takes a step for every two of yours */
  const BARN_WAY = ['##.....######', '#...........#', '............#', '.####.#####.#', '.............', '.####.#####.#', '#...........#', '##.......####', '#############'];
  function barnRace(g, ctx) {
    let h = 4, n = 0, seen = false;
    return ctx.area({ title: 'ทางไปโรงนาร้าง', sub: 'ทางตะวันตกของด่านเมียร์นูล', biome: 'forest', seed: 7741, dang: .1, foes: [], map: BARN_WAY, lit: true, road: (c, r) => r === 4 && ['#a8895c', '#b0925f'][c & 1], start: { c: 0, r: 4 },
      status: () => seen ? ' · นักล่าค่าหัวเห็นคุณแล้ว กำลังเร่งม้า' : ' · ถนนตรงกลางเขามองเห็น ทางป่าเขามองไม่เห็น',
      spots: [{ id: 'hunter', kind: 'mark', c: h, r: 4, icon: '🐎', name: 'นักล่าค่าหัว' }, { c: 12, r: 4, icon: '🏚', name: 'โรงนาร้าง', run: async () => 'finish:early' }],
      onStep(pos, live) {
        n++; const was = seen; if (!seen && pos.r === 4 && Math.abs(pos.c - h) <= 3) { seen = true; ctx.say('นักล่าค่าหัวหันมาเห็นคุณบนถนน แล้วกระทุ้งม้าให้วิ่ง') }
        if (pos.c === 12 && pos.r === 4) return; if (seen || n % 2 === 0) h++; if (h >= 12) return 'finish:late'; live.put('hunter', h, 4, { icon: '🐎', name: 'นักล่าค่าหัว' }); if (seen && !was) return 'stop' } });
  }
  /* the night watch: first a sleepwalker (stand in his way, he turns round), then the choice of the second watch: the knocking at the mine or the gap in the fence. Everything moves with your steps */
  const CAMP = ['#############', '#...........#', '#.##.....##.#', '#...........#', '.............', '#...........#', '#.##.....##.#', '#...........#', '#############'];
  const SLEEP = [[3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [8, 1], [9, 1], [10, 1], [11, 1], [11, 2], [11, 3]];
  function nightWatch(g, ctx) {
    let i = 0, phase = 1, left = 12, fresh = false; const W = { icon: '🚶', name: 'คนงานละเมอ' };
    const second = live => { phase = 2; fresh = true; live.drop('sleep'); live.drop('next'); live.put('wolf1', 1, 1, { icon: '🐺', name: 'หมาป่า' }); live.put('wolf2', 1, 7, { icon: '🐺', name: 'หมาป่า' }) };
    const at2 = (say2, v) => async () => { if (phase === 2 && !fresh) return 'finish:' + v; if (phase === 1) ctx.say(say2); return 'back' };
    return ctx.area({ title: 'ค่ายคนงานดีปแคร์น', sub: 'เวรกลางคืน', biome: 'mine', seed: 7755, dang: .1, foes: [], map: CAMP, lit: true, road: (c, r) => r === 4 && ['#5a5058', '#61565c'][c & 1], start: { c: 6, r: 4 },
      status: () => phase === 1 ? ' · ยามหนึ่ง: ไปยืนขวางหน้าคนงานละเมอ เขาเดินทีละช่องตามก้าวของคุณ' : ` · ยามสอง: ไปฟังเสียงเคาะที่ปากเหมือง หรือไปยืนที่ช่องรั้ว ได้ที่เดียว · หมาป่าเข้าค่ายในอีก ${left} ก้าว`,
      spots: [{ ...W, id: 'sleep', kind: 'mark', c: 3, r: 1 }, { id: 'next', kind: 'mark', c: 4, r: 1, icon: '👣', name: '' }, { c: 12, r: 4, icon: '⛏', name: 'ปากเหมือง', run: at2('ปากเหมืองเงียบอยู่ แต่คนงานคนหนึ่งกำลังเดินละเมอมาทางนี้', 'mine') }, { c: 0, r: 4, icon: '🛡', name: 'ช่องรั้ว', run: at2('ช่องรั้วยังเรียบร้อยดี คนงานที่เดินละเมออยู่ทางเต็นท์', 'post') }],
      onStep(pos, live) {
        fresh = false; if (phase === 2) return --left <= 0 ? 'finish:slow' : undefined;
        const nx = SLEEP[i + 1], on = p => p && p[0] === pos.c && p[1] === pos.r;
        if (on(nx) || on(SLEEP[i])) { second(live); ctx.say('คนงานเดินชนโล่ของคุณเบาๆ แล้วหันหลังกลับเข้าเต็นท์ทั้งที่ยังหลับ · มีเสียงเคาะดังจากปากเหมือง และหมาป่าสองตัวกำลังมุดรั้ว', 7000); return 'stop' }
        i++; if (i >= SLEEP.length - 1) { set(g, 'watchHurt', true); second(live); ctx.say('คนงานสะดุดล้มหน้าปากเหมือง เข่าถลอก แล้วเดินกลับไปเอง · มีเสียงเคาะดังจากข้างใน และหมาป่าสองตัวกำลังมุดรั้ว', 7000); return 'stop' }
        live.put('sleep', SLEEP[i][0], SLEEP[i][1], W); live.put('next', SLEEP[i + 1][0], SLEEP[i + 1][1], { icon: '👣', name: '' }) } });
  }

  async function watchNight(g, ctx) {
    if (!fl(g, 'watch')) {
      await ctx.scene('เวรยามคืนหนึ่ง', [say('darren', 'ทหารเวรล้มป่วยไปสองคน คนที่ถือโล่เป็นยืนแทนได้ไหม คืนเดียว'), say('darren', 'ถ้าได้ยินอะไรจากชั้นล่าง ในรายงานให้เขียนว่าลม'), sibling('แล้วมันใช่ลมไหม', 'ลมแบบไหนถึงต้องสั่งไว้ก่อน'), say('darren', '… ข้าเขียนว่าลมมาทุกคืน')]);
      { const h = num(ctx.S.hour); if (h < 21 && h >= 4) ctx.passTime(21 - h) }
      const v = await nightWatch(g, ctx); if (!['post', 'mine', 'slow'].includes(v)) return 'skip';
      if (v === 'mine') { set(g, 'watchHeard', true); await ctx.scene('ปากเหมือง', [tell('คุณแนบหูกับไม้ค้ำ เสียงเคาะสามครั้ง เว้น แล้วสามครั้ง ห่างเท่ากันทุกรอบ ลมไม่เคยนับ'), ...(travels(g, 'bram') ? [tell('บรัมหยิบหินขึ้นมาเคาะตอบหนึ่งครั้ง'), say('bram', 'ใครอยู่ข้างในจะได้รู้ว่ามีคนได้ยิน'), tell('ข้างในเงียบไปนาน แล้วเคาะกลับมาสองครั้ง')] : []), tell('ข้างหลังคุณ มีเสียงผ้าเต็นท์ขาด')]) }
      else await ctx.scene('รั้วค่ายคนงาน', [tell(v === 'post' ? 'หมาป่าสองตัวชะงักเมื่อเห็นคุณยืนอยู่ตรงช่องรั้ว แล้วถอยกลับไปในความมืด เสียงเคาะจากเหมืองเงียบไปเอง' : 'หมาป่าลอดรั้วเข้ามาก่อนที่คุณจะตัดสินใจ เสียงเคาะจากเหมืองเงียบไปแล้ว')]);
      set(g, 'watch', v === 'post' ? 'post' : 'mine');
    }
    const post = fl(g, 'watch') === 'post';
    if (await ctx.battle('wolf', .5, { n: 4, obj: '', scene: post ? 'watchFence' : 'watchCamp' }) !== 'win') { ctx.toast('คนงานช่วยกันจุดคบไล่หมาป่าไว้ได้ แต่คืนยังไม่จบ พักแล้วกลับมายืนยามสามใหม่ได้'); return 'lost' }
    { const h = num(ctx.S.hour); ctx.passTime((6 - h + 24) % 24) }
    await ctx.scene('เช้าหลังเวร', [tell('ฟ้าสว่าง คนงานออกจากเต็นท์มาล้างหน้า' + (post ? ' ไม่มีใครรู้ว่าเมื่อคืนมีอะไรมาถึงรั้ว' : ' แล้วยืนนับรอยเท้าหมาป่ากลางค่ายกันเงียบๆ')), ...(fl(g, 'watchHurt') ? [say('sqWorker', 'ข้าตื่นมาเข่าถลอก แล้วไปนอนอยู่ปากเหมืองได้ยังไง')] : [say('sqWorker', 'เมื่อคืนข้าฝันว่าเดินชนกำแพง กำแพงใจดีมาก')]),
      tell('สมุดรายงานวางอยู่บนโต๊ะบ้านหัวหน้าหมู่บ้าน ข้างมันมีตรายางคำว่า "ลม"' + (fl(g, 'watchHeard') ? ' ส่วนตรา "เสียงเคาะ" ดาร์เรนกำไว้ในมือโดยไม่พูดอะไร' : ''))]);
    ctx.S.gold += GOLD.watch; ctx.rep('garrison', 2, 'ยืนเวรแทนทหารที่ดีปแคร์น'); story(g, 'r3Job') || MS()?.set(g, 'r3Job', 'watch'); set(g, 'guard2', 1); ctx.toast(`ได้ค่าเวร +${GOLD.watch} เหรียญ · เหลือลงรายงาน เดินไปหาตราที่จะใช้`); return 'done'
  }
  /* ---------- v98.1779 · part 3 of the team's paths ---------- */
  const mumLate = g => num(g.day) > num(fl(g, 'mumDue'));
  /* the gate by night: two lanterns walk up and down, a hex for each of your steps; within one hex they see you. In the old uniform the road (row 4) is safe: a guard who walks on the road is a guard */
  const NORTH_GATE = ['#############', '#.........###', '#..#.....####', '#........####', '..........###', '#........####', '#..#.....####', '#.........###', '#############'];
  const LANTERN = [[4, 1, 7, 0], [7, 1, 7, 6]], lanternAt = (i, n) => { const [c, a, b, p] = LANTERN[i], L = b - a, k = (n + p) % (2 * L); return { c, r: a + (k <= L ? k : 2 * L - k) } };
  const hexDist = (a, b) => { const q = x => [x.c - (x.r - (x.r & 1)) / 2, x.r], [aq, ar] = q(a), [bq, br] = q(b); return (Math.abs(aq - bq) + Math.abs(ar - br) + Math.abs(aq + ar - bq - br)) / 2 };
  const BRIBE = 40;
  function gateWalk(g, ctx) {
    let n = 0; const coat = !!fl(g, 'bramCoat'), W = { icon: '🏮', name: 'ยาม' }, hid = p => coat && p.r === 4, near = p => !hid(p) && LANTERN.some((_, i) => hexDist(p, lanternAt(i, n)) <= 1);
    return ctx.area({ title: 'หน้าประตูเหนือยามดึก', sub: 'ตะเกียงเดินขึ้นลงทีละช่องเมื่อคุณก้าว · อยู่ห่างอย่างน้อย 2 ช่อง' + (coat ? ' · ใส่ชุดยามเก่าของบรัมแล้ว เดินบนถนนได้ไม่มีใครสงสัย' : ''), biome: 'mine', seed: 7791, dang: .1, foes: [], map: NORTH_GATE, lit: true, pace: .05, road: (c, r) => r === 4 && ['#6a6258', '#72695e'][c & 1], start: { c: 0, r: 4 },
      status: () => fl(g, 'mumSeen') ? ' · ยามเห็นเงาแล้ว ขาออกจะมียามเพิ่ม' : ' · ถ้าถูกเห็น จะต้องเริ่มใหม่ และขาออกจะมียามเพิ่ม',
      spots: [...LANTERN.map((_, i) => ({ id: 'l' + i, kind: 'mark', ...lanternAt(i, 0), ...W })), { c: 9, r: 1, icon: '🚪', name: `ประตูเล็ก · จ่ายคนเฝ้า ${BRIBE} เหรียญ`, run: async () => { if (ctx.S.gold < BRIBE) { ctx.say('คนเฝ้าประตูเล็กแบมือค้างไว้ คุณมีเงินไม่ถึง ' + BRIBE + ' เหรียญ'); return 'back' } return 'finish:door' } },
        { c: 9, r: 4, icon: '⛩', name: coat ? 'ประตูหน้า · เข้าไปในชุดยาม' : 'ประตูหน้า · ต้องมีชุดยาม', run: async () => { if (coat) return 'finish:front'; ctx.say('ประตูปิดสนิท ถ้ามีชุดยามก็คงเดินเข้าไปเฉย ๆ ได้'); return 'back' } }, { c: 9, r: 7, icon: '💧', name: 'รางน้ำใต้กำแพง · บรัมไปล่อยาม', run: async () => 'finish:gutter' }],
      onStep(pos, live) { if (near(pos)) return 'finish:seen'; n++; LANTERN.forEach((_, i) => { const q = lanternAt(i, n); live.put('l' + i, q.c, q.r, W) }); return near(pos) ? 'finish:seen' : null } });
  }
  /* beside the bed (or the bars): how long you stay is up to you; the bells tell what it costs */
  const BED_ROOM = ['#############', '#############', '####.....####', '####.....####', '.........####', '####.....####', '####.....####', '#############', '#############'];
  function bedSide(g, ctx) {
    const free = edwinOf(g) === 'free'; let n = 0;
    const talk = [[tell(free ? 'แม่จับมือลูกไว้ข้างหนึ่ง อีกข้างกวักเรียกบรัม' : 'แม่สอดมือผ่านลูกกรงไปจับมือลูก แล้วกวักเรียกบรัมให้เข้ามาใกล้'), say('bram', 'ข้าควรจะเปิด ไม่ใช่เคาะ'), say('sqMum', 'ก็ควรนะ … แต่ลูกข้าบอกว่าคนข้างนอกเขานับเสียงเคาะกันจนเช้า จะได้ไม่หลับ เจ้ารู้ไหมว่าคืนนั้นถ้าหลับมันแปลว่าอะไร'), tell('บรัมไม่ตอบ ระฆังแรกดังจากหอ')],
      [say('sqMum', 'ตอนเขาหกขวบ เขาเปิดประตูเล้าไก่ให้หมาจรเข้าไปนอน เช้ามาไก่อยู่ครบ หมาก็อยู่ ข้าตีเขาไม่ลง'), say('sqEdwin', 'แม่เล่าเรื่องนี้ทุกปี'), say('sqMum', 'ปีหน้าเจ้าก็เล่าเองแล้วกัน'), tell('ไม่มีใครพูดอะไรอีก เสียงระฆังที่สองดังขึ้น และมีเสียงรองเท้าหลายคู่บนบันไดหอ')]];
    return ctx.area({ title: free ? 'ห้องพักในวิหาร' : 'ห้องขังข้างประตูเหนือ', sub: 'อยู่ต่อหรือออกไป คุณเป็นคนเลือก', biome: 'mine', seed: 7792, dang: 0, foes: [], map: BED_ROOM, lit: true, pace: .05, start: { c: 5, r: 4 },
      status: () => [' · ยังไม่มีเสียงระฆัง', ' · ระฆังแรกดังแล้ว ถ้านั่งต่อจนระฆังที่สอง ขาออกจะมียามเพิ่ม', ' · ระฆังที่สองดังแล้ว ต้องไปเดี๋ยวนี้'][n],
      spots: [{ c: 8, r: 3, icon: '🕯️', name: 'นั่งข้างแม่ของเอ็ดวิน', async run() { if (n > 1) { ctx.say('แม่หลับตาลงแล้ว ยังยิ้มอยู่'); return 'back' } await ctx.scene('แม่ที่ป่วย', talk[n]); n++; if (n === 2) set(g, 'mumTale', true); return 'back' } },
        { c: 0, r: 4, icon: '🚪', name: 'ออกไป', async run() { if (!n) { ctx.say('ยังไม่ทันได้นั่งเลย'); return 'back' } return n > 1 ? 'finish:late' : 'finish:out' } }] });
  }
  async function mumNight(g, ctx) {
    const free = edwinOf(g) === 'free'; { const h = num(ctx.S.hour); if (h < 21 && h >= 4) ctx.passTime(21 - h) }
    if (!fl(g, 'mumIn')) {
      for (;;) { const v = await gateWalk(g, ctx); if (v === 'seen') { set(g, 'mumSeen', true); await ctx.scene('หน้าประตูเหนือ', [tell('แสงตะเกียงหันมาโดนพอดี คุณมุดกลับไปหลังกองฟาง ยามเดินมาดู แล้วบ่นเรื่องแมว'), say('bram', 'เขาจะบอกเวรต่อไปแน่ … เอาใหม่')]); continue }
        if (!['door', 'front', 'gutter'].includes(v)) return 'skip';
        if (v === 'door') { ctx.S.gold -= BRIBE; ctx.toast(`−${BRIBE} เหรียญ`) }
        await ctx.scene('ประตูเหนือ', v === 'gutter' ? [tell('บรัมลองแอบหลังถังน้ำก่อน ถังล้มไปสามใบ หมาเห่าทั้งซอย'), say('bram', '… ข้าไปยืนให้เขาเห็นดีกว่า ข้าถนัดกว่า'), tell('เขาชวนยามคุยเรื่องซาลาเปาอยู่สิบนาที ระหว่างนั้นคุณลอดรางน้ำเข้าไปแล้ว')]
          : v === 'door' ? [tell('คนเฝ้านับเหรียญสองรอบ แล้วมองหน้าคุณนานเท่ากับที่มองเหรียญ'), say('sqGateNight', 'ข้าจำหน้าคนเก่ง แต่คืนนี้มืด')]
          : [say('sqGateNight', 'ใครน่ะ'), say('bram', 'เวรสอง'), say('sqGateNight', 'เวรสองตัวใหญ่ขนาดนี้เลยหรือ'), say('bram', 'ข้าวหลวงดี'), tell('ประตูเปิดออก บรัมเดินผ่านโดยไม่หายใจ กระดุมเม็ดล่างติดไม่ได้แล้ว')]);
        set(g, 'mumIn', v); break }
    }
    if (!fl(g, 'mumBell')) {
      await ctx.scene(free ? 'วิหารข้างประตู' : 'ห้องขังข้างประตูเหนือ', [...(free ? [say('sqMum', 'ผอมลงนะ … แล้วพ่อตัวใหญ่นี่ใคร')] : [tell('คุณพาแม่ของเอ็ดวินออกจากวิหารทางประตูหลัง แกเดินช้า แต่ไม่ยอมให้อุ้ม'), say('sqMum', 'ผอมลงนะ … แล้วพ่อตัวใหญ่ที่เดินมาด้วยนี่ใคร')]), say('sqEdwin', 'บรัมไงแม่ คนที่ข้าเล่าให้ฟัง'), say('sqMum', 'อ๋อ คนที่เคาะประตูทั้งคืน')]);
      const v = await bedSide(g, ctx); if (!['out', 'late'].includes(v)) return 'skip'; set(g, 'mumBell', v === 'late' ? 2 : 1);
      await ctx.scene('ลานประตูเหนือ', [tell('มียามเห็นประตูวิหารแง้มอยู่ ระฆังเตือนดังรัว'), ...(free ? [say('sqEdwin', 'ซ้ายคือป้อมยาม ถ้าข้าเดินเข้าไปเองมันคือมอบตัว ขวาคือท่าเรือ เรือออกก่อนสาง … เจ้าพาข้าไปทางไหนข้าก็ไป')] : [say('sqMum', 'ซ้ายใกล้กว่านะลูก แต่ยายว่าคนเยอะ ทางขวาอ้อมท่าเรือก็ได้ ยายยังเดินไหว')]), say('bram', 'ข้างหลังข้า ยืนติดข้าไว้')]);
    }
    const late = num(fl(g, 'mumBell')) === 2 || !!fl(g, 'mumSeen');
    if (await ctx.battle('soldier', .5, { n: 3, obj: '', scene: (free ? 'edwinRun' : 'mumRun') + (late ? 'Late' : '') }) !== 'win') { ctx.toast('คุณถอยกลับเข้าไปหลบได้ครบทุกคน พักแล้วลองพาออกไปใหม่ก่อนครบสามวัน'); return 'lost' }
    const pier = ctx.last()?.wonBy === 'pier';
    await ctx.scene(pier ? 'ท่าเรือก่อนสาง' : free ? 'ป้อมยาม' : 'หน้าวิหาร', [...(free ? pier ? [tell('เอ็ดวินก้าวลงเรือไปวิลโลว์ชอร์ หมอไอรีนต้องการคนยกเปล และไม่เคยถามว่าใครมาจากไหน'), say('sqEdwin', 'ข้าจะเขียนจดหมายไว้ฉบับหนึ่ง เรื่องคืนนั้น ใครถามก็ให้เขาอ่าน')] : [tell('เอ็ดวินวางดาบยามลงบนโต๊ะนายเวรด้วยตัวเอง บรัมยืนข้างเขาจนลงชื่อเสร็จ'), say('sqEdwin', 'ข้าบอกแล้วว่าขอคืนเดียว')] : [tell(pier ? 'แม่ของเอ็ดวินหยุดดูเรือที่ท่าอยู่ครู่หนึ่ง บอกว่าไม่ได้เห็นน้ำมาตั้งแต่ปีก่อน' : 'แม่ของเอ็ดวินนั่งลงบนเตียงแล้วถอดรองเท้าเอง บอกว่าคืนนี้เดินเยอะดี')]),
      sibling('เจ็บไหม', 'แผลไม่ลึก เจ้าโชคดีนะ'), say('bram', 'ข้านับอยู่ เข้าไปกี่คน ออกมากี่คน'), tell('เขานับนิ้วช้า ๆ สองรอบ'), say('bram', '… ครบ คืนนี้มันครบ')]);
    set(g, 'edwinExit', free ? pier ? 'pier' : 'post' : 'cell'); set(g, 'mum', 'met'); set(g, 'bramDoor', true); set(g, 'bram3', 2);
    if (free) ctx.rep('garrison', pier ? -1 : 1, pier ? 'พาผู้หนีทัพลงเรือ' : 'พาผู้หนีทัพมามอบตัว'); ctx.rep('village', 1, 'พาลูกไปหาแม่'); return 'done';
  }

  /* ten workers, five pairs. Touch once = hear them, touch again = they come along, touch another you have heard = the two stand together. A pair can be taken apart again by touching it */
  const WORKERS = [
    { id: 'pa', n: 'คนงานรุ่นพ่อ', t: 'หันไปมองลูกชายทุกครั้งที่มีเสียงดัง', s: 'ข้าไม่ได้ห่วงนะ ข้าแค่หันไปดูบ่อย ถ้ามีใครชวนคุยไม่หยุดข้าคงลืมหัน', with: 'talk' }, { id: 'talk', n: 'คนช่างคุย', t: 'พูดได้ทั้งคืนไม่ซ้ำเรื่อง', s: 'ให้ข้ายืนกับใครก็ได้ ขอแค่เขาฟัง เรื่องแพะข้ายังเล่าไม่จบเลย', with: 'pa' },
    { id: 'son', n: 'ลูกชายคนงาน', t: 'ชอบพุ่งออกไปข้างหน้า', s: 'ข้าไม่อยากยืนข้างพ่อ เขาจะเอาแต่ดูข้า … แล้วเวลาตื่นเต้นข้าชอบวิ่งออกไปก่อนทุกที', with: 'grip' }, { id: 'grip', n: 'หญิงแบกแร่', t: 'จับเข็มขัดคนข้าง ๆ ไว้เสมอ', s: 'เวลายืนข้างหน้าผาข้าจับเข็มขัดคนข้าง ๆ ไว้ ใครพุ่งออกไปข้าก็ดึงกลับ', with: 'son' },
    { id: 'deaf', n: 'คนงานหูตึง', t: 'ยืนแน่นที่สุด แต่ไม่ได้ยินคำสั่ง', s: 'อะไรนะ … ยืนน่ะข้ายืนได้ทั้งวัน แต่ต้องมีคนแตะไหล่บอกว่าเมื่อไร', with: 'tap' }, { id: 'tap', n: 'ช่างเชือก', t: 'ตบไหล่คนอื่นก่อนพูดทุกครั้ง', s: 'ตบไหล่คุณดังปุ แล้วค่อยพูด: ข้าติดนิสัย พูดกับใครก็ต้องแตะตัวก่อน', with: 'deaf' },
    { id: 'old', n: 'คนงานหนวดขาว', t: 'ใจนิ่ง แต่เข่าไม่ดี เดินไปบอกใครไม่ไหว', s: 'ข้าเห็นก่อนใครเสมอว่าหินจะลงตรงไหน แต่เข่าข้าไปบอกใครไม่ทัน', with: 'fast' }, { id: 'fast', n: 'หนุ่มขาไว', t: 'ไม่อยากถือประตู อยากวิ่งส่งข่าว', s: 'ให้ข้าวิ่งบอกข่าวเถอะ ใครเห็นอะไรก่อนบอกข้า ข้าไปถึงทุกช่องก่อนเขาพูดจบ', with: 'old' },
    { id: 'pay1', n: 'คนทวงค่าแรง', t: 'โกรธคนติดค่าแรง แต่รู้ใจกันดี', s: 'มันยืมค่าแรงข้าไปสองเดือน … แต่ตอนหินถล่มปีก่อน มันเป็นคนขุดข้าออกมา', with: 'pay2' }, { id: 'pay2', n: 'คนติดค่าแรง', t: 'มีเงินมาคืนแล้ว ยังไม่กล้าเดินไปหา', s: 'ข้ามีเงินครบแล้ว แค่ไม่รู้จะเริ่มพูดยังไง ถ้าได้ยืนข้างกันก็คงพูดออก', with: 'pay1' }];
  const YARD = ['#############', '#...........#', '#...........#', '#...........#', '.............', '#...........#', '#...........#', '#...........#', '#############'], PLACE = [[2, 2], [8, 6], [4, 1], [6, 7], [6, 2], [2, 6], [10, 6], [4, 6], [8, 1], [10, 2]];
  async function pairUp(g, ctx) {
    const heard = {}, pairs = [], light = fl(g, 'watchHurt') ? 130 : 160; let left = light, mate = null, L = null;
    const W = id => WORKERS.find(w => w.id === id), home = w => PLACE[WORKERS.indexOf(w)], fits = p => W(p[0]).with === p[1], good = () => pairs.filter(fits).length;
    const icon = w => mate === w ? '🫱' : heard[w.id] ? '👷' : '💬', label = w => w.n + (mate === w ? ' · กำลังเดินตามคุณ' : heard[w.id] ? ' · ' + w.t : '');
    const spot = w => { const [c, r] = home(w); return { id: w.id, c, r, icon: icon(w), name: label(w), run: () => touch(w) } }, show = w => L.add(spot(w));
    const pairSpot = p => { const [c, r] = home(W(p[0])), ok = fits(p); return { id: p.join('+'), c, r, icon: ok ? '🛡️' : '🚪', name: W(p[0]).n + ' + ' + W(p[1]).n + (ok ? ' · ยืนนิ่งเป็นแถวเดียว' : ' · หันไปคนละทาง'), async run() { if (mate) { ctx.say('พาคนที่เดินตามอยู่ไปจับคู่ก่อน'); return 'back' } pairs.splice(pairs.indexOf(p), 1); L.drop(p.join('+')); L.add(spot(W(p[0]))); L.add(spot(W(p[1]))); ctx.say('ทั้งสองวางประตูลง แล้วเดินกลับไปที่เดิม'); return 'back' } } };
    async function touch(w) {
      if (!heard[w.id]) { heard[w.id] = 1; show(w); ctx.say('<b>' + w.n + '</b>: ' + w.s, 9000); return 'back' }
      if (!mate) { mate = w; show(w); ctx.say(w.n + 'ยกประตูขึ้นแล้วเดินตามคุณ'); return 'back' }
      if (mate === w) { mate = null; show(w); ctx.say(w.n + 'วางประตูลงที่เดิม'); return 'back' }
      const p = [mate.id, w.id]; mate = null; pairs.push(p); L.drop(p[0]); L.drop(p[1]); L.add(pairSpot(p)); ctx.say(fits(p) ? W(p[0]).n + 'กับ' + W(p[1]).n + 'ตั้งประตูชิดกันโดยไม่ต้องบอก' : W(p[0]).n + 'กับ' + W(p[1]).n + 'ตั้งประตูได้ แต่มีช่องว่างตรงกลาง · แตะคู่นี้อีกครั้งเพื่อแยก', 6000); return 'back';
    }
    const v = await ctx.area({ title: 'ลานกลางค่ายดีปแคร์น', sub: 'แตะครั้งแรกฟังเขาพูด แตะอีกครั้งพาเดินไปหาคู่ · คู่ที่เข้ากันจะถือช่องของแถวได้คืนนี้', biome: 'mine', seed: 7793, dang: 0, foes: [], map: YARD, lit: true, pace: .05, start: { c: 0, r: 4 },
      status: () => ` · คู่ที่ยืนนิ่ง ${good()}/5 · มืดในอีก ${Math.max(0, left)} ก้าว` + (mate ? ' · ' + mate.n + 'เดินตามอยู่' : ''),
      spots: [...WORKERS.map(spot), { c: 12, r: 4, icon: '🔔', name: 'บอกว่าพร้อมแล้ว', run: async () => { if (!pairs.length) { ctx.say('ยังไม่มีคู่ไหนยืนเลย'); return 'back' } return 'finish:ready' } }],
      onStep(pos, live) { L = live; return --left <= 0 ? 'finish:dark' : null } });
    return ['ready', 'dark'].includes(v) ? good() : null;
  }
  async function doorNight(g, ctx) {
    const n = num(fl(g, 'pairs')), hold = Math.min(5, n + (fl(g, 'pairHelp') ? 1 : 0)); { const h = num(ctx.S.hour); if (h < 21 && h >= 4) ctx.passTime(21 - h) }
    if (await ctx.battle('pest', .5, { n: 4, obj: '', scene: 'doorLine' + hold }) !== 'win') { const more = !fl(g, 'pairHelp') && n < 5; set(g, 'pairHelp', true); ctx.toast(more ? 'คนงานถอยไปตั้งหลักหลังเต็นท์ได้ครบ คราวหน้าจะมีอีกคู่ลุกมายืนด้วย' : 'คนงานถอยไปตั้งหลักหลังเต็นท์ได้ครบ พักแล้วกลับมาตั้งแถวใหม่ได้'); return 'lost' }
    { const h = num(ctx.S.hour); ctx.passTime((6 - h + 24) % 24) }
    await ctx.scene('เช้าหลังตั้งแถว', [tell(n >= 4 ? 'ประตูตู้ยังตั้งเรียงกันอยู่ ไม่มีบานไหนล้ม คนข้างหลังมันหลับทั้งยืน' : n ? 'ประตูตู้บางบานยังตั้งอยู่ บางบานล้มไปแล้ว แต่ทุกคนนับเพื่อนครบ' : 'ประตูตู้กองอยู่ที่เดิม คนงานเดินมาดูช่องที่คุณยืน แล้ววัดด้วยไหล่ตัวเอง'), say('sqWhite', 'มันวิ่งเข้าหาจริงด้วย'), say('sqWhite', 'พรุ่งนี้สอนอีกได้ไหม ข้ามีหลานสองคน'), tell('ดาร์เรนยืนอยู่ตรงขอบแสงไฟ คำสั่งห้ามคนงานถืออาวุธพับอยู่ในมือเขา'), say('darren', 'นั่นประตูตู้ ไม่ใช่อาวุธ ข้าดูแล้ว')]);
    ctx.rep('village', n >= 4 ? 2 : 1, 'สอนคนงานดีปแคร์นตั้งแถว'); set(g, 'guard3', 2); (g.village.levelUnlocks ||= []).push({ level: 'quest', title: 'เควส · โล่สองบาน', cards: [{ group: 'combat', id: 'standWatch', n: 1 }] }); return 'done';
  }
  /* ---------- v98.1797 · parts 4 and 5 of Bram's path ---------- */
  const postOpen = g => at(g, 'chase') && !story(g, 'ending') && num(fl(g, 'bram3')) === 2 && !fl(g, 'bram4') && travels(g, 'bram');
  const doorOpen = g => at(g, 'climax') && !story(g, 'ending') && num(fl(g, 'bram4')) === 2 && !fl(g, 'bram5') && travels(g, 'bram');
  const proof = g => fl(g, 'vLog') === 'real' || !!fl(g, 'vCandle') || !!fl(g, 'vEdwin');
  const vesselSum = g => [fl(g, 'bramPage') === 'given', !!fl(g, 'bramDoor'), !!fl(g, 'vYard'), proof(g)].filter(Boolean).length;
  const vesselDone = g => ['vLog', 'vCandle', 'vEdwin', 'vYard'].filter(k => fl(g, k)).length;
  /* outside the fence (left), the gate opening (6,4), the yard: the clerk's room above, the stable below, the captain's table at the end of the road */
  const POST = ['#############', '#.....#.#...#', '#.....#.....#', '#.....#.....#', '............#', '#.....#..####', '#.....#.....#', '#.....#.#...#', '#############'];
  const LOGS = [[9, 1, 'รอยขาดเรียบ', 0], [10, 2, 'รอยขาดเฉียง', 1], [11, 1, 'รอยมีดตัด', 0]], STALLS = [[4, 1], [2, 3], [4, 6]], FAMILIES = [[1, 2, 'หญิงอุ้มผ้าห่ม'], [1, 6, 'ชายแก่กับหลาน'], [3, 7, 'สองพี่น้องรอพ่อ']];
  async function vesselDay(g, ctx) {
    if (!fl(g, 'bram4')) {
      const h = num(ctx.S.hour); if (h < 9 || h > 14) ctx.passTime((14 - h + 24) % 24);
      await ctx.scene('ด่านตรวจของเวสเซล', [tell('ผู้กองวัยเกินห้าสิบเดินกะเผลกออกมารับ เขาเรียกชื่อทหารทุกคนที่เดินผ่าน แล้วรินชาให้บรัมก่อนรินให้ตัวเอง'), say('sqVessel', 'บรัม ข้าเสียดายเจ้านะ เจ้าเป็นคนเดียวที่ข้าไม่เคยต้องสั่งซ้ำ'), say('bram', 'นั่นแหละที่ข้ามาคุย'), say('sqVessel', 'คืนนั้นมีข่าวโจรปนมากับคนเดินทาง ในกำแพงมีคนสามหมื่น ข้างนอกมีสิบสี่ ข้าเลือกแล้ว และถ้าให้เลือกใหม่ข้าก็เลือกเหมือนเดิม'),
        say('bram', 'แล้วทำไมในสมุดถึงเขียนว่าไม่มีใคร'), tell('เวสเซลวางกาน้ำชาลง เป็นครั้งแรกที่เขาไม่ตอบทันที'), say('sqVessel', 'พลบค่ำข้าต้องปิดด่าน คำสั่งเดิม อยากพูดอะไรก็พูดก่อนนั้น'), sibling('นอกรั้วมีคนรอข่าวญาติในเหมืองเกือบยี่สิบคน ประตูปิดแล้วเขาจะไปไหน', 'นอกรั้วมีคนรอข่าวญาติในเหมืองอยู่เกือบยี่สิบคนนะ')]);
      set(g, 'bram4', 1);
    }
    if (vesselDone(g) < 2) { const v = await postWalk(g, ctx); if (v !== 'dusk') return 'skip' }
    { const h = num(ctx.S.hour); if (h < 18 && h >= 4) ctx.passTime(18 - h) }
    const told = vesselSum(g) >= 2, edwin = fl(g, 'vEdwin');
    await ctx.scene('พลบค่ำที่ด่าน', [tell('ทหารสองคนจับด้ามกว้าน เวสเซลยกมือ บรัมเดินไปยืนกลางช่องประตู'), ...(told ? [
      ...(fl(g, 'vLog') === 'real' ? [tell('สมุดเวรเล่มจริงเปิดอยู่บนโต๊ะ รอยขาดเฉียงตรงกับหน้าที่ฉีกไปคืนนั้น')] : []), ...(fl(g, 'vCandle') ? [say('sqCandle', 'เสียงนี้แหละ ข้าจำได้ เสียงที่บอกว่าตามเวลา')] : []), ...(edwin ? [edwin === 'letter' ? tell('จดหมายของเอ็ดวินถูกอ่านออกเสียงจนจบ ไม่มีทหารคนไหนไอเลย') : say('sqEdwin', 'ข้ายืนอยู่อีกฝั่งของกว้าน ข้าก็ได้ยิน')] : []), ...(fl(g, 'vYard') ? [tell('ในโรงม้ามีคนนั่งอยู่เกือบยี่สิบคน บรัมมองไปทางนั้นครั้งหนึ่ง')] : []),
      say('bram', 'ข้าชื่อบรัม ข้าเป็นคนหมุนกว้านคืนนั้น ข้างนอกมีสิบสี่คน เช้ามามีสิบสอง'), say('bram', 'ผู้กองสั่ง ใช่ แต่มือเป็นของข้า ข้าไม่ได้มาโยนให้ท่านคนเดียว ข้ามาขอให้เขียนลงสมุดให้ครบ'), tell('ทหารที่จับกว้านปล่อยมือ ไม่มีใครสั่งเขา'), say('sqVessel', '… เอาปากกามา'), tell('เวสเซลเขียนเอง ลายมือตัวใหญ่สั่นๆ แล้วเขาถอดตราผู้กองวางไว้บนสมุด')]
      : [say('bram', 'ท่านคิดว่าท่านทำถูก'), say('sqVessel', 'ข้าต้องคิดแบบนั้น ไม่งั้นข้านอนไม่หลับ'), say('bram', 'ข้าก็นอนไม่หลับ … ข้านึกว่าถ้ามาถึงตรงนี้แล้วข้าจะอยากตะโกน ข้าแค่อยากกลับไปกินข้าว'), tell('ประตูปิดตามเวลา คืนนั้นมีคนยกฟืนไปวางให้คนนอกรั้ว ไม่มีใครบอกว่าเป็นคำสั่งของใคร')]),
      tell('ขากลับ บรัมเดินช้ากว่าทุกวัน แล้วพูดขึ้นมาเอง'), say('bram', 'คราวหน้าถ้าเจ้าต้องการใครสักคน เรียกชื่อข้าก็พอ ไม่ต้องบอกว่าเรื่องอะไร')]);
    set(g, 'vessel', told ? 'told' : 'left'); set(g, 'bram4', 2); ctx.rep('village', 1, told ? 'ความจริงของคืนที่ประตูปิด' : 'ฟืนนอกรั้วด่าน');
    (g.village.levelUnlocks ||= []).push({ level: 'quest', title: 'เควส · คนออกคำสั่ง', cards: [{ group: 'combat', id: 'callBram', n: 1 }] }); return 'done';
  }
  function postWalk(g, ctx) {
    let L = null, stall = 0, fam = 0, wrong = 0, mate = false; const law = fl(g, 'edwinExit') !== 'pier' && edwinOf(g) !== 'free' || fl(g, 'edwinExit') === 'post', spots = [];
    /* a thing done takes two hours; the second one brings the dusk */
    const over = (key, v) => { set(g, key, v); ctx.passTime(2); return vesselDone(g) >= 2 ? 'finish:dusk' : 'gone' };
    if (!fl(g, 'vLog')) for (const [c, r, t, real] of LOGS) spots.push({ id: 'log' + c, c, r, icon: '📕', name: t, async run() {
      if (real) { await ctx.scene('ห้องเสมียน', [tell('รอยขาดเฉียงตรงกับหน้าที่คุณเจอในชอราซาพอดี บรรทัดที่เหลืออยู่ในสมุดเขียนว่า "สิบสี่" แล้วถูกขีดทับ'), say('bram', 'ข้าไม่ได้ฝันไปเอง')]); for (const x of LOGS) L.drop('log' + x[0]); return over('vLog', 'real') }
      if (++wrong < 2) { ctx.say('รอยไม่ตรงกับหน้าที่เจอในชอราซา หน้านั้นขาดเฉียงจากมุม ไม่ใช่รอยแบบนี้'); return 'back' }
      await ctx.scene('ห้องเสมียน', [tell('เสมียนกลับมาพอดี เขาไม่ได้โกรธ แค่ยืนรอจนคุณวางสมุดคืนครบทุกเล่ม')]); for (const x of LOGS) L.drop('log' + x[0]); return over('vLog', 'none') } });
    const seller = i => ({ id: 'candle', c: STALLS[i][0], r: STALLS[i][1], icon: '🕯️', name: 'หญิงขายเทียน' + (i ? ' · เดินขายต่อ' : ''), async run() {
      if (i < 2) { stall = i + 1; L.drop('candle'); L.add(seller(stall)); ctx.say(['<b>หญิงขายเทียน</b>: ขอขายให้ครบก่อนนะ คนตรงนั้นยังไม่มีไฟ', '<b>หญิงขายเทียน</b>: เดินมาด้วยกันสิ อีกกองเดียว'][i], 5000); return 'back' }
      await ctx.scene('นอกรั้ว', [say('sqCandle', 'คืนนั้นข้าได้ยินเสียงคนสั่งผ่านไม้ประตู เสียงสุภาพมาก บอกว่า "ตามเวลา" เท่านั้นเอง'), say('sqCandle', 'ถ้าได้ยินอีกครั้งข้าจำได้ ข้าจะไปยืนตรงประตูให้')]); return over('vCandle', true) } });
    if (!fl(g, 'vCandle')) spots.push(seller(0));
    if (!fl(g, 'vEdwin')) { const ed = law ? 'เอ็ดวิน' : 'จดหมายของเอ็ดวิน'; spots.push({ id: 'edwin', c: 7, r: 7, icon: law ? '🧍' : '✉️', name: law ? 'เอ็ดวินกับทหารคุมตัว' : 'คนส่งสารจากวิลโลว์ชอร์', async run() {
        mate = true; L.drop('edwin'); ctx.say(law ? '<b>เอ็ดวิน</b>: ข้าพูดเองได้ แต่ต้องมีคนเดินไปกับข้า' : 'ได้จดหมายของเอ็ดวินแล้ว จ่าหน้าถึงผู้กองเวสเซล', 5000); L.add({ id: 'table', c: 11, r: 4, icon: '🫖', name: 'โต๊ะของเวสเซล · พา' + ed + 'ไปที่นี่', async run() {
          await ctx.scene('โต๊ะของเวสเซล', law ? [say('sqEdwin', 'ผู้กอง ข้าเป็นคนฉีกหน้านั้นออกมา ข้ากลัวว่ามันจะหายไปทั้งเล่ม'), say('sqVessel', 'ข้ารู้ ข้าเห็นขอบมันทุกคืน')] : [tell('เวสเซลอ่านจดหมายสองรอบ แล้วพับตามรอยเดิม'), say('sqVessel', 'ลายมือเขาดีขึ้นนะ')]); return over('vEdwin', law ? 'here' : 'letter') } }); return 'back' } }) }
    const family = i => ({ id: 'fam' + i, c: FAMILIES[i][0], r: FAMILIES[i][1], icon: '👪', name: FAMILIES[i][2], async run() { fam++; L.drop('fam' + i); ctx.say(fam < 3 ? FAMILIES[i][2] + 'ลุกขึ้นเดินตามคุณ · อีก ' + (3 - fam) + ' กลุ่ม' : 'ทุกกลุ่มเดินตามคุณแล้ว พาไปที่โรงม้า', 4000); return 'back' } });
    if (!fl(g, 'vYard')) spots.push(...FAMILIES.map((_, i) => family(i)), { id: 'stable', c: 10, r: 7, icon: '🐴', name: 'โรงม้า · ว่างอยู่', async run() {
      if (fam < 3) { ctx.say(fam ? 'ยังมีคนรออยู่นอกรั้วอีก ' + (3 - fam) + ' กลุ่ม' : 'โรงม้าแห้งและอุ่น มีที่พอให้คนนอกรั้วทุกคน'); return 'back' }
      await ctx.scene('โรงม้า', [tell('ยามที่ช่องประตูมองคนเกือบยี่สิบคนเดินผ่าน แล้วหันไปดูฟ้า'), tell('บรัมไม่พูดอะไร เขาขยับถังน้ำมาวางใกล้คนที่นั่งไกลสุด')]); return over('vYard', true) } });
    spots.push({ id: 'bram', c: 8, r: 3, icon: '🛡️', name: 'บรัม · รอพลบค่ำกับเขา', async run() { return 'finish:dusk' } });
    return ctx.area({ title: 'ด่านตรวจของเวสเซล', sub: 'เวลาพอสำหรับสองเรื่องก่อนพลบค่ำ · หน้าสมุดเวรที่เจอในชอราซาขาดเฉียงจากมุมบน', biome: 'grass', seed: 7797, dang: 0, foes: [], map: POST, lit: true, pace: .02, road: (c, r) => r === 4 && ['#8a7a5e', '#927f62'][c & 1], start: { c: 0, r: 4 }, spots,
      status: () => ` · เวลาพออีก ${2 - vesselDone(g)} เรื่อง` + (fam ? ` · คนเดินตาม ${fam}/3 กลุ่ม` : '') + (mate ? law ? ' · เอ็ดวินเดินตามอยู่' : ' · ถือจดหมายอยู่' : ''), onStep(pos, live) { L = live; return null } });
  }
  const INSIDE = 7;
  async function stoneNight(g, ctx) {
    const scene = fl(g, 'vessel') === 'told' ? 'stoneDoorHelp' : 'stoneDoorShut';
    if (!fl(g, 'doorSeen')) { await ctx.scene('ทางลงชั้นล่าง', [tell('พื้นเหมืองสั่นเป็นจังหวะเหมือนหายใจ ก่อนถึงชั้นล่างมีทางแยกเล็กๆ เสียงเคาะเหล็กดังมาจากข้างใน'), sibling('มีคนอยู่ข้างใน หลายห้องเลย', 'ฟังดูไม่ใช่คนเดียว'), say('bram', 'เจ็ด … ข้านับเสียงเคาะ'), tell('แล้วบานหินสองข้างทางก็เริ่มเลื่อนเข้าหากัน')]); set(g, 'doorSeen', true) }
    if (!fl(g, 'bram5')) {
      if (await ctx.battle('murk', .7, { n: 3, obj: '', cave: true, scene }) !== 'win') { ctx.toast('บรัมลากคุณออกมาทันก่อนประตูปิด พักแล้วกลับไปใหม่ได้'); return 'lost' }
      const R = ctx.last()?.rescued || [], still = Array.from({ length: INSIDE }, (_, i) => R[i] ? '0' : '1').join(''); set(g, 'doorIn', still); set(g, 'bram5', 1);
    }
    for (;;) {
      const still = String(fl(g, 'doorIn') || '0000000'), left = still.split('1').length - 1, again = !fl(g, 'doorBack'); if (!left) { await countWalk(g, ctx, 0, false); break }
      const v = await countWalk(g, ctx, left, again); if (v === 'left') return 'skip'; if (v !== 'back') break;
      if (await ctx.battle('murk', .7, { n: 2, obj: '', cave: true, scene: scene + '.b' + still }) !== 'win') { ctx.toast('บรัมยังค้ำอยู่ พักแล้วกลับเข้าไปใหม่ได้'); return 'lost' }
      const R = ctx.last()?.rescued || []; let k = 0; set(g, 'doorIn', still.replace(/1/g, () => R[k++] ? '0' : '1')); set(g, 'doorBack', true);
    }
    const lost = String(fl(g, 'doorIn') || '').split('1').length - 1;
    await ctx.scene('ประตูที่เปิดไว้', [...(lost ? [tell('บานหินปิดสนิท บรัมวางมือบนมันอยู่นาน'), say('bram', 'บอกชื่อพวกเขาให้ข้าฟังที คราวนี้ข้าจะจำให้ครบ')] : [sibling('หมดแล้วบรัม ออกมาได้แล้ว!', 'ครบแล้ว ปล่อยได้แล้ว'), say('bram', 'เจ็ด … เจ็ดจริงด้วย'), tell('เขาก้าวออกมา บานหินชนกันข้างหลังเขา และครั้งนี้ไม่มีใครเคาะจากอีกฝั่ง')]),
      ...(fl(g, 'vessel') === 'told' ? [tell('ทหารที่เคยปล่อยมือจากกว้านยื่นโล่คืนให้ บนโล่มีรอยบุบเป็นแนวยาวจากบานหิน')] : [tell('ทหารที่ถูกสั่งให้มาปิดประตูยืนมองคนที่ออกมา แล้วคนหนึ่งเดินไปเก็บโล่มาคืนให้บรัม')]), say('bram', 'มันบุบแล้ว … ดี จะได้จำได้ว่าอันนี้ของข้า')]);
    set(g, 'doorAll', !lost); set(g, 'doorLost', lost); set(g, 'bram5', 2); ctx.rep('village', lost ? 1 : 2, 'พาคนงานออกจากเหมือง'); return 'done';
  }
  /* the count: walk past everyone who came out, then tell Bram. If the number is short he knows, and there is one way back in */
  const OUTSIDE = ['#############', '#############', '#...........#', '#...........#', '............#', '#...........#', '#...........#', '#############', '#############'], STAND = [[2, 2], [4, 3], [6, 2], [8, 3], [3, 6], [5, 5], [7, 6]];
  function countWalk(g, ctx, left, again) {
    const n = INSIDE - left, seen = new Set(); let L = null;
    const who = i => ({ id: 'p' + i, c: STAND[i][0], r: STAND[i][1], icon: seen.has(i) ? '✅' : '🧍', name: seen.has(i) ? 'คนที่ ' + ([...seen].indexOf(i) + 1) : 'คนที่ออกมา' });
    return ctx.area({ title: 'หน้าบานหิน', sub: 'บรัม: นับอีกที · เดินผ่านทุกคนที่ออกมา แล้วไปบอกเขา', biome: 'mine', seed: 7798, dang: 0, foes: [], map: OUTSIDE, lit: true, pace: .01, start: { c: 0, r: 4 }, status: () => ` · นับแล้ว ${seen.size} คน`,
      spots: [...Array.from({ length: n }, (_, i) => ({ ...who(i), kind: 'mark' })), { id: 'bram', c: 11, r: 4, icon: '🛡️', name: 'บรัม · บอกว่านับได้กี่คน', async run() {
        if (seen.size < n) { ctx.say('<b>บรัม</b>: ยังไม่หมดนะ ข้าเห็นคนที่เจ้ายังไม่ได้เดินผ่าน'); return 'back' }
        if (!left) return 'finish:all';
        L.drop('bram'); if (!again) return 'finish:on'; ctx.say('<b>บรัม</b>: ' + n + ' … ไม่ใช่ เจ็ด ข้าได้ยินเจ็ด ยังมีคนอยู่ข้างใน ' + left + ' คน', 7000);
        L.add({ id: 'in', c: 11, r: 3, icon: '⛏', foe: true, name: 'ลอดกลับเข้าไป · ได้ครั้งเดียว', run: async () => 'finish:back' }); L.add({ id: 'on', c: 11, r: 5, icon: '🪨', name: 'บอกให้บรัมปล่อยบานหิน', run: async () => 'finish:on' }); return 'back' } }],
      onStep(pos, live) { L = live; for (let i = 0; i < n; i++) if (!seen.has(i) && hexDist(pos, { c: STAND[i][0], r: STAND[i][1] }) <= 1) { seen.add(i); live.put('p' + i, STAND[i][0], STAND[i][1], who(i)); ctx.say('<b>บรัม</b>: คนที่ ' + seen.size) } return null } });
  }
  /* ---------- what stays changed in the world ---------- */
  /* the pedlar's honey is cheaper once Odric has his whole hive back (js/bag.js) */
  const price = (g, k, p) => k === 'energyDrink' && fl(g, 'hive') === 'all' && num(fl(g, 'bees')) >= 3 ? Math.round(p * .75) : p;
  /* food in Willowshore is cheaper once the leeches' nest is gone (js/world-map.js, the town's shop) */
  const RAFT = { inn: .5, food: .7 };
  const townPrice = (g, town, k, p) => town === 'talmir' && k === 'inn' && fl(g, 'chain') === 'high' ? 0 : town === 'lakenhold' && k === 'food' && fl(g, 'chain') === 'low' ? Math.max(1, Math.round(p * .8))
    : town === 'raftham' && RAFT[k] && fl(g, 'landing') === 'elder' && num(fl(g, 'raft')) >= 3 ? Math.max(1, Math.round(p * RAFT[k])) : town === 'willowshore' && k === 'food' && fl(g, 'nest') === 'burnt' && num(fl(g, 'nets')) >= 4 ? Math.max(1, Math.round(p * .8)) : p;
  /* ore is cheaper to buy and to sell in both towns once the short road is open (js/settlements.js) */
  const orePrice = (g, town, k, p) => k === 'wood' && (town === 'fernvale' || town === 'lakenhold') && fl(g, 'marks') === 'new' ? Math.max(1, Math.round(p * .8)) : k === 'ore' && (town === 'deepcairn' || town === 'northgate') && fl(g, 'road') === 'short' && num(fl(g, 'ore')) >= 3 ? Math.max(1, Math.round(p * .8)) : p;
  /* chance of an ambush (js/world-map.js): halved along the way between the two towns once people walk Bodil's long road · ×.6 round the fort and the pass once the yetis' leader is gone */
  const ways = new WeakMap();
  /* round a small place of the pilot set */
  const byTown = (world, G, id, hex, n) => { const t = base(world, id); return !!t && G.dist(t, hex) <= n };
  /* the border post (js/world-map.js): no toll into Urathal once the river chain is down for good, nor beside the new landing */
  const noToll = (g, world, G, to, hex) => to === 'riverConf' && fl(g, 'chain') === 'low' || fl(g, 'landing') === 'build' && num(fl(g, 'raft')) >= 2 && byTown(world, G, 'raftham', hex, 4);
  /* walking time round the new landing is halved */
  const wayTime = (g, world, G, hex) => fl(g, 'landing') === 'build' && num(fl(g, 'raft')) >= 2 && byTown(world, G, 'raftham', hex, 4) ? .5 : 1;
  function calmRoad(g, world, G, hex) {
    if (fl(g, 'chain') === 'high' && byTown(world, G, 'talmir', hex, 8)) return .5;
    let m = 1; const n = base(world, 'northgate'), d = base(world, 'deepcairn'); if (!n || !d) return 1;
    if (fl(g, 'road') === 'long') { if (!ways.has(world)) ways.set(world, G.path(world, d, n) || []); if (ways.get(world).some(h => G.dist(h, hex) <= 3)) m *= .5 }
    if (fl(g, 'north') === 'fell' && G.dist(n, hex) <= 14) m *= .6; if (WF && G.dist(n, hex) <= WF.NEAR) m *= WF.road(g); return m }
  /* the bears round the hollow leave you alone after the shared honey (js/world-map.js) */
  function calmNear(g, world, G, foe, hex) { if (foe !== 'forestBear' || fl(g, 'hive') !== 'share') return false; const h = locate(world, G, 'hive'); return !!h && G.dist(h, hex) <= 6 }

  /* ---------- reading ---------- */
  const KEY = { 'บรัม': 'bram', 'เคียร์': 'kier', 'ซิกริด': 'sigrid', 'เรน': 'ren', 'เบิร์ก': 'berg', 'ลูน่า': 'luna', 'นาเดีย': 'nadia', 'โอลเวน': 'olwen', 'ออร์ลา': 'orla', 'มิล': 'mil' };
  const steps = g => { if (!MS() || !g?.village || g.village.story?.mode === 'active') return []; try { return STEPS.filter(s => s.on(g) && !g.village.bonds?.[KEY[TEAM[s.quest]]]?.gone) } catch (e) { return [] } };
  const inTown = (g, town) => steps(g).filter(s => s.person && !s.villager && !s.desk && townOf(s) === town && !(!['bramOpen', 'kierArmour'].includes(s.id) && root.BondDark?.silent(g, town)));   /* v98.1796 · Chorasa does not talk about work for three days after Bram shut its gate */
  /* asked for at a counter of the guild (js/guild-desk.js); played on the world map like a villager's step */
  const desk = g => steps(g).filter(s => s.desk && !(s.inner && CLASSQ));   /* inner = reached through the yard of js/quests-class.js */
  /* Fernvale villagers with something to say: the village draws ◆ over them; talking plays the step on the world map (V().sqRun) */
  const villagers = g => steps(g).filter(s => s.villager);
  const places = g => steps(g).filter(s => s.place).map(s => ({ id: s.id, key: s.place, name: s.placeName, quiet: !!s.quiet, secret: !!s.secret, step: s }));
  /* v98.1769 · quest groups (approved by the creator 30 Dec 2026): saga = a long side story that changes the main one · tale = a town's own story.
     The other groups live elsewhere: main (js/main-quests.js), team (companions and jobs) and work (bounties, guild contracts, requests). A quest without a row in SAGA is a tale. */
  const GROUPS = { main: 'เรื่องหลัก', saga: 'เรื่องใหญ่ข้างทาง', tale: 'เรื่องเล่าในเมือง', team: 'เส้นทางของทีม', work: 'งานจ้าง' };
  const SAGA = { 'ชื่อที่ไม่ได้ลงกลับ': 'สายอุโมงค์เหมืองเก่า', 'รอยที่ใหญ่เกินไป': 'สายอุโมงค์เหมืองเก่า', 'ไม้ค้ำสี่ต้น': 'สายอุโมงค์เหมืองเก่า', 'อุโมงค์เหมืองเก่า': 'สายอุโมงค์เหมืองเก่า' };
  /* how far a quest reaches into the main story: 'none' | 'expands' | 'changes' (it is read by js/endings.js or its flags) · for the makers only, never shown */
  const TIE = { 'ชื่อที่ไม่ได้ลงกลับ': 'changes', 'ไม้ค้ำสี่ต้น': 'changes', 'อุโมงค์เหมืองเก่า': 'changes', 'รอยที่ใหญ่เกินไป': 'expands', 'เกวียนที่หนักขาไป': 'changes', 'เวรสุดท้าย': 'expands', 'ค่าหัวผู้หนีทัพ': 'changes', 'เวรยามคืนหนึ่ง': 'expands', 'แม่ที่ป่วย': 'expands', 'คนออกคำสั่ง': 'changes', 'ประตูที่เปิดไว้': 'changes', 'โล่สองบาน': 'expands' };
  /* the team's paths: whose story it is */
  const TEAM = { 'เวรสุดท้าย': 'บรัม', 'ค่าหัวผู้หนีทัพ': 'บรัม', 'ตราสาย Guardian': 'อาชีพ', 'เวรยามคืนหนึ่ง': 'อาชีพ', 'แม่ที่ป่วย': 'บรัม', 'คนออกคำสั่ง': 'บรัม', 'ประตูที่เปิดไว้': 'บรัม', 'ประตูเหนือปิด': 'บรัม', 'โล่สองบาน': 'อาชีพ' };
  if (LUNA) { Object.assign(TEAM, LUNA.TEAM); Object.assign(TIE, LUNA.TIE) }
  if (NADIA) { Object.assign(TEAM, NADIA.TEAM); Object.assign(TIE, NADIA.TIE) }
  if (OLWEN) { Object.assign(TEAM, OLWEN.TEAM); Object.assign(TIE, OLWEN.TIE) }
  if (ORLA) { Object.assign(TEAM, ORLA.TEAM); Object.assign(TIE, ORLA.TIE) }
  if (CLASSQ) Object.assign(TEAM, CLASSQ.TEAM);
  if (MILQ) { Object.assign(TEAM, MILQ.TEAM); Object.assign(TIE, MILQ.TIE) }
  if (RB) { Object.assign(TEAM, RB.TEAM); Object.assign(TIE, RB.TIE) }
  if (SIGRID) { Object.assign(TEAM, SIGRID.TEAM); Object.assign(TIE, SIGRID.TIE) }
  if (KIER) { Object.assign(TEAM, KIER.TEAM); Object.assign(TIE, KIER.TIE) }
  const groupOf = q => TEAM[q] ? 'team' : SAGA[q] ? 'saga' : 'tale', tieOf = q => TIE[q] || 'none';
  /* the tracker lists quests that were taken; an offer shows only as a ◇ at the person in town */
  const trackers = g => steps(g).filter(s => !s.quiet && !s.offer).map(s => ({ id: s.id, title: s.quest, group: groupOf(s.quest), groupName: GROUPS[groupOf(s.quest)], saga: SAGA[s.quest] || TEAM[s.quest] || null, goal: s.goal, hint: s.hint, town: s.person ? townOf(s) : null, townName: s.person ? TOWNS[townOf(s)] : null, person: s.person || null, villager: s.villager || null, place: s.place || null }));
  /* every choice is a line of talk: what you see is told first, then the sibling asks (ASK) and the options stand under the portraits */
  const asking = ctx => Object.assign(Object.create(ctx), { choose: (title, text, options, o = {}) => ctx.choose(title, ASK[title] || text, options, { who: 'sib', lines: ASK[title] ? [tell(text)] : [], ...o }) });
  /* v98.1779 · every part of a companion's quest unlocks something of his (js/progression.js allyLearned): said when the part ends, whichever way it ended */
  async function play(g, step, ctx) {
    const had = root.Progression?.allyLearned?.(g) || {}, r = await step.play(g, asking(ctx)), now = root.Progression?.allyLearned?.(g) || {};
    for (const k of Object.keys(now)) { const [who, U] = k === 'mil' ? ['มิล', MILQ?.UNLOCK || {}] : k === 'orla' ? ['ออร์ลา', ORLA?.UNLOCK || {}] : k === 'olwen' ? ['โอลเวน', OLWEN?.UNLOCK || {}] : k === 'nadia' ? ['นาเดีย', NADIA?.UNLOCK || {}] : k === 'kier' ? ['เคียร์', KIER?.UNLOCK || {}] : k === 'sigrid' ? ['ซิกริด', SIGRID?.UNLOCK || {}] : k === 'ren' ? ['เรน', RB?.UNLOCK.ren || {}] : k === 'berg' ? ['เบิร์ก', RB?.UNLOCK.berg || {}] : k === 'luna' ? ['ลูน่า', LUNA?.UNLOCK || {}] : ['บรัม', UNLOCK]; for (const id of now[k]) if (!(had[k] || []).includes(id) && U[id]) ctx.toast(who + 'ปลดล็อก' + U[id][0] + ' "' + U[id][1] + '" · ' + U[id][2]) }
    return r }

  /* what Renald and Ivy say afterwards (they replace nothing, they join the lines of js/settlements.js) */
  function lines(g, name) {
    const b = fl(g, 'boss'), L = [];
    if (name === 'ป้ากรีตา') { if (fl(g, 'joeEnd') === 'sent') L.push('ข้าไปเฟิร์นเวลมาแล้ว โจทำปลาไหม้ให้กิน ข้ากินหมดจาน', 'จดหมายทั้งห้าฉบับอยู่ในลิ้นชักนี้ ข้าอ่านวันละฉบับ จะได้ไม่หมดเร็ว'); if (fl(g, 'joeEnd') === 'told' && joeHere(g)) L.push('โจมาหาข้าเอง ยืนอยู่ที่ท่าตั้งนานกว่าจะเรียก ข้าเห็นตั้งแต่ก้าวแรกแล้ว', 'เรื่องเรือน่ะ ข้าลืมไปตั้งแต่ปีแรก ข้าไม่ได้ลืมแต่ตัวเขา') }
    if (name === 'ป้ากรีตา' && num(fl(g, 'nets')) >= 4) L.push(fl(g, 'nest') === 'burnt' ? 'ปลาเต็มแผง ถูกลงกว่าเดิมด้วย ซื้อไปเผื่อทางสิ' : 'พายไกลหน่อย แต่อวนไม่ขาดเลยสักผืน ข้าเลยมีเวลานั่งเฉยๆ บ้าง');
    if (name === 'ลุงเฟอร์กัส' && num(fl(g, 'light')) >= 5) { L.push(fl(g, 'lake') === 'fell' ? 'กลางทะเลสาบมืดสนิทแล้ว ผมต้องจุดตะเกียงทุกคืน เปลืองน้ำมัน แต่ก็หลับสบายขึ้น' : 'ผมพายผ่านแสงนั่นทุกคืน ผู้โดยสารขอให้จอดดูด้วยซ้ำ ผมคิดเพิ่มคนละเหรียญ'); if (fl(g, 'shore') === 'told') L.push('เด็กๆ ในหมู่บ้านเล่นเป็นคนลงบันไดกันทั้งวัน ผมต้องเล่นเป็นรูปสลัก') }
    if (name === 'จ่าฮาโรลด์' && num(fl(g, 'dive')) >= 3) L.push(fl(g, 'divers') === 'caught' ? 'สามคนนั้นซ่อมท่าหินได้ดีกว่าช่างของเมืองอีก ครบเดือนแล้วข้าจะเสนอให้จ้างต่อ' : 'หลังระฆังสองเงียบดี ข้าไม่ได้ถามว่าทำไม และเจ้าก็ไม่ต้องตอบ');
    if (name === 'จ่าฮาโรลด์' && num(fl(g, 'bram1')) >= 3) L.push(fl(g, 'bramPage') === 'given' ? 'เมื่อเช้าบรัมเดินผ่านประตูเหนือโดยไม่ดึงฮู้ด ยามเวรเช้าทำหอกหล่นเลย' : 'บรัมกลับมานั่งบันไดหินตอนเย็นอีกแล้ว ข้าให้คนขายชาเก็บร้านช้าลงหน่อย');
    if (name === 'ท่านหญิงโอเดตต์' && num(fl(g, 'slabQ')) >= 3) { L.push(fl(g, 'slab') === 'odette' ? 'แผ่นหินได้เลขทะเบียนแล้ว ข้าติดกระดิ่งไว้ที่ชั้นล่างด้วย เผื่อคนร้ายตัวเตี้ยกลับมา' : 'ซีลัสยังไม่คืนแผ่นหิน ข้าส่งใบทวงไปสามใบ เขาตอบมาเป็นรูปวาดอ่างน้ำ'); if (fl(g, 'lake')) L.push('โถงใหญ่ขนาดนั้น แต่ไม่มีใครสลักชื่อไว้สักคำ ข้าชอบคนสร้างที่ทำแบบนั้น') }
    if (name === 'อาจารย์ซีลัส' && num(fl(g, 'slabQ')) >= 3) L.push(fl(g, 'slab') === 'silas' ? 'อ่างน้ำของข้าขึ้นลงตรงเวลาแล้ว ศิษย์ขอให้เลิกเพราะพื้นเปียก แต่ข้ายังไม่เลิก' : 'ข้าไปยืนดูแผ่นหินทุกเย็น โอเดตต์เริ่มวางเก้าอี้ไว้ให้แล้ว');
    if (FRONT) L.push(...FRONT.lines(g, name));
    if (name === 'ผู้กองโรว์แลนด์' && num(fl(g, 'fort')) >= 4) { L.push(fl(g, 'north') === 'fire' ? 'ไฟที่ป้อมเก่ายังติดอยู่ ถ้าผ่านไปทางนั้นก็พักได้ ผ้าห่มผืนหนาเป็นของข้า แต่ใช้ได้' : 'ทางเขาฝั่งป้อมเก่าเงียบดี ข้าลดเวรทางนั้นลงคนหนึ่ง ให้ไปนอนแทน'); L.push(fl(g, 'help') === 'men' ? 'คนขาหักเริ่มเดินได้แล้ว เขาขอไปยืนกำแพงป้อมเก่า ข้าบอกให้ยืนสองขาให้ได้ก่อน' : 'สี่คนนั้นเดินกลับมาเอง ช้า แต่ครบ ข้าวัดหน่วยลาดตระเวนที่คำหลังเท่านั้น') }
    if (name === 'ผู้กองโรว์แลนด์' && fl(g, 'edwin')) L.push(edwinOf(g) === 'free' ? 'มีคนมาถามว่าโรงนาทางตะวันตกว่างไหม ข้าตอบว่าไม่เคยมีโรงนา แผนที่ข้าเก่ามาก' : fl(g, 'edwin') === 'law' ? 'ข้าเขียนเรื่องแม่ของเอ็ดวินลงสำนวนแล้ว สองหน้า ตัวหนังสือบรรจงที่สุดในชีวิต' : 'เอ็ดวินเริ่มลงน้ำหนักขาได้แล้ว เขาถามถึงแม่ทุกเช้า ข้าให้คนไปดูที่วิหารมาบอก');
    if (name === 'จ่าฮาโรลด์' && fl(g, 'mum')) L.push(fl(g, 'mum') === 'missed' ? 'มีเทียนจุดหน้าวิหารทุกคืน ข้าให้ยามเดินอ้อมไปอีกทาง จะได้ไม่มีใครเตะล้ม' : fl(g, 'edwinExit') === 'pier' ? 'เช้านั้นเรือไปวิลโลว์ชอร์หนักกว่าในบัญชีหนึ่งคน ข้าเขียนว่ากระสอบเปียก' : fl(g, 'edwinExit') === 'post' ? 'เอ็ดวินเดินมาลงชื่อมอบตัวเอง ลายมือตรงกว่าตอนสมัครเป็นยามอีก' : 'มียายคนหนึ่งถูกพบเดินเล่นกลางดึกกับคนตัวใหญ่ ข้าเขียนในรายงานว่าลมดี');
    if (name === 'จ่าฮาโรลด์' && num(fl(g, 'bram4')) === 2) L.push(fl(g, 'vessel') === 'told' ? 'มีสมุดเวรเก่าส่งกลับมาจากด่านทางเหนือ หน้าที่ขาดถูกแปะคืนแล้ว ข้าอ่านออกเสียงให้ทั้งป้อมฟัง' : 'ด่านทางเหนือเบิกฟืนเพิ่มทุกคืน ช่องเหตุผลเขียนว่า หนาว ข้าอนุมัติไปแล้ว');
    if (name === 'โบดิล' && num(fl(g, 'bram5')) === 2) L.push(fl(g, 'doorLost') ? 'คนที่เจ้าพาออกมานั่งอยู่ข้างกองไฟทั้งคืน ไม่มีใครยอมนอนก่อน' : 'เจ็ดคน! ข้าต้มซุปหม้อใหญ่สุดที่มี พ่อตัวใหญ่ของเจ้ายังนับช้อนอยู่เลย');
    if (name === 'โบดิล' && num(fl(g, 'guard3')) >= 2) L.push(num(fl(g, 'pairs')) >= 4 ? 'พวกนั้นซ้อมตั้งแถวกันทุกเย็นเลย ตู้ข้าไม่มีประตูแล้ว แต่ข้าหลับสนิท' : 'ประตูตู้เหลือพิงอยู่ข้างเต็นท์ มีคนมายกซ้อมคนเดียวตอนดึก ข้าทำเป็นไม่เห็น');
    if (name === 'โบดิล' && fl(g, 'watchStamp')) L.push(fl(g, 'watch') === 'post' ? 'คนงานหลับกันทั้งคืนที่เจ้ายืนเวร มีข้าคนเดียวที่เห็นรอยเท้าหยุดอยู่นอกรั้ว' : 'คืนนั้นเต็นท์ขาดไปสองหลัง คนอยู่ครบ ข้าเย็บเองแหละ เบี้ยวหน่อยแต่กันลมได้');
    if (name === 'โทบี' && num(fl(g, 'run')) >= 4) L.push(fl(g, 'toby') === 'ran' ? 'ผมเป็นคนส่งสารจริงๆ แล้วนะพี่! วันนี้ยี่สิบสามรอบ ได้เงินทุกรอบด้วย' : 'ผมซ้อมวิ่งไปหอที่สามตอนกลางวันแล้ว ถึงก่อนที่พี่บอกอีก คราวหน้าผมไปได้แน่');
    if (name === 'เทลมา' && num(fl(g, 'warm')) >= 3) L.push(fl(g, 'crystals') === 'bury' ? 'ข้าเดินไปดูหลุมหินมาแล้ว หิมะเกาะเหนือหลุมบางกว่าที่อื่นนิดเดียว ข้าจะไม่บอกใคร' : 'ร้านเปิดอยู่ ซื้อได้ตามป้ายราคา… เรื่องอื่นข้าไม่มีจะฝาก');
    if (name === 'โบดิล' && num(fl(g, 'ore')) >= 3) L.push(fl(g, 'road') === 'short' ? 'แร่ออกได้วันละสองเที่ยว ราคาลงแล้ว ลิงยังนั่งดูอยู่บนผา แต่ไม่ขว้าง ข้าว่ามันเบื่อ' : 'ทางอ้อมมีคนเดินทุกวัน มีคนตั้งเพิงขายซุปตรงหลักที่เก้าแล้วด้วย');
    if (name === 'โบดิล' && fl(g, 'cartEnd')) L.push(fl(g, 'cartEnd') === 'darren' ? 'ดาร์เรนอ่านรายงานให้ข้าฟังก่อนส่ง สี่ชื่อ ข้าให้เขาอ่านซ้ำอีกรอบ' : 'เช้านั้นยามนับเกวียนครบห้าคัน แต่ไม่มีใครกล้าบอกว่าอะไรหายไป');
    if (name === 'นายด่าน' && fl(g, 'chain')) L.push(fl(g, 'chain') === 'low' ? 'โซ่นอนก้นแม่น้ำแล้ว เรือผ่านวันละสิบลำ ข้ากับนายท่าเหลือเรื่องเถียงกันแค่ว่าชาใครขมกว่า' : 'กุญแจดอกนี้ข้าคล้องคอไว้ ห้องบนหอยังว่างอยู่ ขึ้นไปนอนได้เลย หมอนอย่าเอาไปนะ เขานับ');
    if (name === 'นายท่าอูราทาล' && fl(g, 'chain')) L.push(fl(g, 'chain') === 'low' ? 'ข้าเลิกเก็บค่าผ่านแล้ว มือว่างจนต้องหัดชงชา นายด่านบอกว่ายังไม่ผ่าน' : 'กุญแจสองดอกเหมือนกันเปี๊ยบ เมื่อวานเราหยิบสลับกัน กว่าจะรู้ก็เย็น โซ่ไม่ว่าอะไร');
    if (name === 'หัวหน้าคนตัดไม้' && fl(g, 'marks')) L.push(fl(g, 'marks') === 'old' ? 'ดงไม้ใหญ่ห้ามตัดแล้ว ใครสงสัยให้ไปถามยาย เตรียมเวลาไว้ครึ่งวันด้วย ยายเล่าละเอียด' : 'ยายทาวันละสามต้น ไม่ให้เกิน ไม้ออกสม่ำเสมอดี ราคาก็ลง ข้าไม่ต้องเถียงกับใครเลย');
    if (name === 'ยายท้ายหมู่บ้าน' && fl(g, 'marks')) L.push(fl(g, 'marks') === 'old' ? 'มีคนยกม้านั่งไปวางในดงไม้ให้ยาย ไม่บอกว่าใคร แต่ยายเห็นขี้เลื่อยบนแขนเสื้อหัวหน้านะ' : 'ดงไม้โล่งขึ้นเยอะ แดดลงถึงพื้นแล้ว กล้าต้นเล็กคงดีใจ ยายก็… คงดีใจด้วย');
    if (name === 'ผู้ใหญ่ท่าแพ' && num(fl(g, 'raft')) >= 3) L.push(fl(g, 'landing') === 'build' ? 'ท่าใหม่เด็กเดินกันทุกเช้า ท่าของพ่อข้าก็ยังอยู่ ข้าเอาไว้นั่งตกปลา' : 'ท่าใหม่เสร็จแล้ว ข้าตอกตะปูเองครึ่งหนึ่ง ครึ่งที่ไม่งอน่ะ พักที่นี่เถอะ คิดราคาคนกันเอง');
    if (name === 'คนถ่อแพ' && num(fl(g, 'raft')) >= 3) L.push(fl(g, 'landing') === 'build' ? 'ไม่ต้องว่ายกลับตอนดึกแล้วครับ นอนเต็มอิ่มเป็นคืนแรกในรอบเดือน' : 'ลุงมาคุมงานทุกวัน บ่นทุกตะปู แต่มาก่อนผมทุกเช้าเลยครับ');
    /* the secret of the five towers: hints until the first is read, a word more while some are missing */
    { const n = TOWERS.filter((k, i) => fl(g, 'tw' + (i + 1))).length;
      if (!fl(g, 'towers') && name === 'คนถ่อแพ') L.push(n ? 'หอร้างแถวนี้มีห้าหลังครับ ล้อมเฟิร์นเวลอยู่พอดี ผมเคยนับตอนถ่อแพเหนื่อยๆ' : 'เมื่อปีกลายมีคนแปลกๆ ปีนหอร้างริมถนนทางเหนือของเฟิร์นเวล ลงมาพร้อมหมึกเต็มมือ แล้วก็ยิ้มอยู่คนเดียว');
      if (!fl(g, 'towers') && name === 'ยายท้ายหมู่บ้าน') L.push(n ? 'หอร้างน่ะ มองจากหลังหนึ่งจะเห็นอีกหลังเสมอ คนสร้างเขาตั้งใจ จะได้ไม่มีหอไหนเหงา' : 'มีคนมาขอหมึกยายไปขวดหนึ่ง บอกจะเอาไปเขียนบนหอร้าง ยายถามว่าใครจะขึ้นไปอ่าน เขาบอกว่านั่นแหละ');
      if (fl(g, 'towers') && num(fl(g, 'names')) >= 5 && name === 'เรนัลด์') L.push('ช่างสำรวจแวะมาลงชื่อเมื่อวาน ข้าบอกว่ามีคนอ่านครบห้าหอแล้ว เขาไม่พูดอะไร แต่เขียนชื่อตัวใหญ่กว่าทุกครั้ง') }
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
    if (fl(g, 'lake')) L.push({ who: null, text: fl(g, 'lake') === 'fell' ? 'ทะเลสาบหน้าวิลโลว์ชอร์มืดสนิทในคืนเดือนดับ เฟอร์กัสแขวนตะเกียงไว้ที่แนวหินดวงหนึ่ง ตรงที่เคยมีแสง' : 'แสงสีฟ้ายังอยู่ใต้ทะเลสาบหน้าวิลโลว์ชอร์ เรือข้ามฟากเที่ยวดึกไม่ต้องจุดตะเกียงอีกแล้ว' });
    if (fl(g, 'north')) L.push({ who: null, text: fl(g, 'north') === 'fire' ? 'ป้อมหิมะเก่าใต้ด่านเมียร์นูลมีไฟสามกองทุกคืน คนที่เดินลงมาจากช่องเขานับไฟก่อนนับก้าว' : 'หิมะกลบลานป้อมเก่าใต้ด่านเมียร์นูลจนเรียบ คนส่งฟืนเดินผ่านทุกเช้าโดยไม่ต้องหันไปมอง' });
    if (fl(g, 'cartEnd')) L.push({ who: null, text: fl(g, 'cartEnd') === 'darren' ? 'รายงานฉบับยาวของดาร์เรนถูกอ่านออกเสียงที่ดีปแคร์น มีสี่ชื่ออยู่ในนั้น หญิงคนหนึ่งลุกขึ้นยืนตอนได้ยินชื่อตัวเอง' : 'ที่กองไฟของผู้แสวงบุญทางเหนือ มีคนสี่คนเล่าเรื่องถนนที่ไม่เคยมีจริงให้เด็กๆ ฟัง และไม่บอกว่าเป็นเรื่องของตัวเอง' });
    if (fl(g, 'chain')) L.push({ who: null, text: fl(g, 'chain') === 'low' ? 'ที่ป้อมทาลมีร์ โซ่ข้ามแม่น้ำขึ้นสนิมอยู่ใต้น้ำ เด็กสองฝั่งจำไม่ได้แล้วว่ามันเคยมีไว้กั้นใคร' : 'ที่ป้อมทาลมีร์ กุญแจสองดอกยังคล้องคออยู่คนละฝั่ง ทุกเช้าโซ่ขยับพร้อมกันโดยไม่ต้องมีใครตะโกนนับ' });
    if (num(fl(g, 'bram5')) === 2) L.push({ who: null, text: fl(g, 'doorLost') ? 'บรัมจำชื่อคนที่เหลือได้ทุกชื่อ เขาบอกว่าคราวนี้อย่างน้อยก็มีชื่อ' : fl(g, 'vessel') === 'told' ? 'ประตูเหนือของชอราซามีม้านั่งฝั่งนอกหนึ่งตัวกับระฆังหนึ่งใบ ใครมาถึงหลังปิดก็สั่นได้ บรัมเป็นคนตอกตะปูตัวสุดท้าย' : 'ทุกฤดูหนาวมีคนเอาฟืนไปวางนอกประตูเหนือ บางปีเป็นบรัม บางปีเป็นชายแก่ที่เดินกะเผลก' });
    if (KIER) L.push(...KIER.epilogue(g)); if (SIGRID) L.push(...SIGRID.epilogue(g)); if (RB) L.push(...RB.epilogue(g)); if (LUNA) L.push(...LUNA.epilogue(g)); if (NADIA) L.push(...NADIA.epilogue(g)); if (OLWEN) L.push(...OLWEN.epilogue(g)); if (ORLA) L.push(...ORLA.epilogue(g)); if (MILQ) L.push(...MILQ.epilogue(g));
    if (!b) return L;
    return [...L, { who: null, text: b === 'fell' ? 'อุโมงค์ใต้เขาตะวันออกกว้างพอให้เกวียนผ่าน คนเริ่มข้ามไปมา แต่ป่าอีกฟากไม่เคยเงียบอีกเลยหลังจากต้นเฒ่าล้ม' : 'เจ้าไม้เฒ่าใต้เขาตะวันออกผลิใบอ่อนในที่ที่แดดส่องไม่ถึง ไม้ค้ำสี่ต้นที่ปากทางยังมีคนมาเปลี่ยนให้ทุกปี' }];
  }
  const api = { CLASSQ, KIER, SIGRID, RB, LUNA, NADIA, OLWEN, ORLA, MILQ, POST, STAND, OUTSIDE, vesselSum, WORKERS, PLACE, NORTH_GATE, lanternAt, hexDist, GROUPS, groupOf, tieOf, STEPS, SPEAKERS, PLACES, TUNNEL, TOWN, HOME, TOWNS, base, placeTown: k => PLACES[k]?.[2] || TOWN, steps, inTown, desk, villagers, price, townPrice, calmNear, places, locate, trackers, play, lines, epilogue, greetOf, tunnel, mill: millArea, MILL, lake: lakeArea, LAKE, LAKE_PLAN, edwinOf, close7, fort: fortArea, FORT, orePrice, calmRoad, noToll, wayTime, TOWERS, ASK, flag: fl };
  root.SideQuests = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
