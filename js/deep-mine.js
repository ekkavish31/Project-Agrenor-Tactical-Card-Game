/* v98.1669 · THE DEEP MINE of the finale — the missing miners (the crossroad boudilList, played instead of read).
   Boudil's paper says one thing about each person. Down here nobody answers to a voice, only to their OWN name: look at what a person still does, find the line on the paper that fits, call that name.
     right name → they wake and follow you · wrong name → what listens in the dark comes instead (a fight), then you may try again
     no paper (the crossroad was not taken) → there is no name to call: only the two nearest the light can be led by the hand, and they stay nameless
   Whoever follows you is safe once you walk back to the stairs, or leave with ↩. Three or more brought out = the root in the middle of the last room is not fed any more (js/set-pieces.js hungerPitFreed).
   The last person is past waking (Canon A7: winning does not bring the deep stage back): the right name moves a hand, nothing more. Nobody dies here.
   Names, notes and scenes are PROPOSALS until the creator approves them: change them in PEOPLE only.
   Flags (MainStory): dm_<id> = 'with' (follows) | 'out' (up in the light) | 'stay' (the last one, found) · dmLamp = the lamp was left with the last one.
   Pure, no DOM (tools/test-deep-mine.cjs). ctx = { scene(title, pages), ask(title, o) → value | null, battle(foe, dang, o) → 'win' | …, passTime(h), toast, log, area(o) → 'win' | 'left' } — js/world-map.js finaleScene */
(function (root) {
  'use strict';
  const MS = () => root.MainStory, fl = (g, k) => MS()?.flag(g, k), set = (g, k, v) => MS()?.set(g, k, v);
  const tell = text => ({ who: null, text }), say = (who, text, face) => ({ who, text, ...(face ? { face } : {}) });
  const TITLE = 'เหมืองชั้นล่าง';
  /* near = the light of the stairs still reaches them (can be led without a name) · deep = does not come back */
  const PEOPLE = [
    { id: 'holt', name: 'ฮอลต์', near: true, c: 2, r: 1, spot: 'เสียงเคาะ', note: 'ถนัดซ้าย พันผ้าแดงไว้ที่ด้ามพลั่ว บอกว่าจับแล้วไม่ลื่น',
      see: ['ชายคนหนึ่งยืนหันหน้าเข้าผนัง เคาะหินช้าๆ ด้วยพลั่วที่หัวหลุดไปแล้ว', 'ผ้าที่พันด้ามซีดจนเกือบขาว เหลือสีแดงอยู่แค่ตรงรอยพับ'], wake: 'พลั่วหยุดกลางอากาศ เขามองมันเหมือนเพิ่งรู้ว่าถืออะไรอยู่ "…ข้าอยู่กะไหน" เขาถาม แล้วมองคุณ "กะของข้าเลิกหรือยัง"', led: 'คุณจับแขนเขาหันมาทางแสง เขาเดินตาม แต่ไม่ยอมปล่อยด้ามพลั่ว' },
    { id: 'venna', name: 'เวนนา', near: true, c: 2, r: 7, spot: 'ลมหายใจเป็นจังหวะ', note: 'ผิวปากทำนองเดิมทุกครั้งที่เลิกกะ ลูกสาวจำได้ตั้งแต่ยังเดินไม่เป็น',
      see: ['หญิงคนหนึ่งนั่งพิงลังเปล่า ริมฝีปากห่อไว้ เป่าลมออกมาเป็นจังหวะโดยไม่มีเสียง', 'สั้น สั้น ยาว แล้วหยุด แล้วเริ่มใหม่ตั้งแต่ต้น'], wake: 'ลมที่ไม่มีเสียงกลายเป็นเสียงผิวปากแหบๆ หนึ่งตัวโน้ต เธอสะดุ้งกับเสียงของตัวเอง "ลูกข้า… ใครให้ข้าวลูกข้า"', led: 'เธอลุกตามแรงดึง ริมฝีปากยังเป่าลมจังหวะเดิมไปตลอดทาง' },
    { id: 'pip', name: 'พิป', c: 7, r: 1, spot: 'รอยเท้าลาก', note: 'อายุน้อยที่สุดในกะ ใส่รองเท้าของพี่ชาย ใหญ่ไปสองเบอร์',
      see: ['รอยลากเท้ายาวเป็นทางไปจบที่คนตัวเล็กซึ่งนั่งกอดเข่าอยู่ในช่องหิน', 'ข้างตัวมีรองเท้าบูตคู่หนึ่งวางเรียงกันเรียบร้อย ปลายรองเท้ายัดผ้าขี้ริ้วไว้จนแน่น'], wake: 'เด็กหนุ่มเงยหน้าทันทีเหมือนคนที่กลัวโดนดุว่าหลับ "ข้าไม่ได้ทำหาย" เขาคว้ารองเท้ามากอด "รองเท้าพี่ ข้าไม่ได้ทำหาย"' },
    { id: 'marek', name: 'มาเรก', c: 7, r: 7, spot: 'คนข้างเสาค้ำ', note: 'นับเสาค้ำทุกต้นก่อนเข้ากะ ไม่ครบไม่ยอมเข้า โดนหักค่าแรงก็ไม่ยอม',
      see: ['ชายสูงอายุเดินวนอยู่ระหว่างเสาสองต้น แตะต้นหนึ่ง เดินไปแตะอีกต้น แล้วส่ายหน้า', 'บนพื้นมีรอยขีดชอล์กเป็นชุด ชุดละห้า ทุกชุดขาดไปหนึ่งขีด'], wake: 'มือที่แตะเสาหยุดนิ่ง "ขาดไปต้นหนึ่ง" เขาบอกคุณด้วยเสียงคนที่พูดเรื่องนี้มานานมาก "ข้าบอกพวกเขาแล้วว่าขาดไปต้นหนึ่ง"' },
    { id: 'alda', name: 'อัลดา', deep: true, c: 10, r: 7, spot: 'ขนมปังเรียงแถว', note: 'เก็บขอบขนมปังไว้ให้หนูในเหมืองทุกวัน บอกว่าถ้าหนูยังอยู่ แปลว่าอากาศยังดี',
      see: ['หญิงคนหนึ่งนั่งหลังตรงในที่ที่แสงตะเกียงไปไม่ถึง ตาทั้งสองข้างเป็นควันดำ', 'บนหินตรงหน้ามีขอบขนมปังแห้งแข็งวางเรียงเป็นแถว ยาวจนนับวันได้ ไม่มีชิ้นไหนถูกแทะเลย'] }
  ];
  const byId = Object.fromEntries(PEOPLE.map(p => [p.id, p]));
  const st = (g, id) => fl(g, 'dm_' + id), paper = g => !!fl(g, 'listKept');
  const having = (g, v) => PEOPLE.filter(p => st(g, p.id) === v), following = g => having(g, 'with'), out = g => having(g, 'out');
  /* the names the player really learned (with the paper) — the nameless ones count, but are never named by the story */
  const named = g => paper(g) ? out(g).map(p => p.name) : [];
  const FREED = 3, freed = g => out(g).length >= FREED;
  /* the last fight reads what was done: brought out ≥ 3 → Freed · how the collar was opened: free → Voice (he helps once) · trade → Seal (he is gone) · broke by itself → the plain scene */
  /* v98.1682 · the armour of the dull metal: whoever delivered it, and never let the smith or the list of names know, meets it again on Darren's men */
  const tired = g => !!fl(g, 'armorSupplied') && !fl(g, 'armorFlaw') && !['gus', 'list'].includes(fl(g, 'r2Told'));
  const sceneId = g => 'hungerPit' + (freed(g) ? 'Freed' : '') + ({ free: 'Voice', trade: 'Seal' }[fl(g, 'finaleRelease')] || '') + (root.Endings?.helpers?.(g) || []).map(h => '.' + (h === 'crown' && tired(g) ? 'crownTired' : h)).join('') + (+(fl(g, 'sq_kierOutN') || 0) > 0 ? '.knights' : '') + (+(fl(g, 'sq_olwen5') || 0) === 2 ? '.texia' : '') + (root.MipName?.knows(g) ? '.name' : '');   /* + who comes down with you (js/endings.js helpers) */

  async function deliver(g, ctx) {
    const L = following(g); if (!L.length) return false; for (const p of L) set(g, 'dm_' + p.id, 'out');
    const know = paper(g), n = out(g).length;
    await ctx.scene(TITLE, [tell(L.length > 1 ? 'อัศวินของดาร์เรนรับพวกเขาต่อที่หัวบันได ทีละคน ไม่มีใครวิ่ง ไม่มีใครพูด จนคนแรกเห็นแสงวันแล้วหยุดเดินไปเฉยๆ' : 'อัศวินของดาร์เรนรับเขาต่อที่หัวบันได คนที่เพิ่งตื่นหยุดเดินเมื่อเห็นแสงวัน แล้วยืนอยู่อย่างนั้นครู่หนึ่ง'),
      know ? tell('ข้างบนมีเสียงโบดิลอ่านชื่อ ' + L.map(p => p.name).join(' ') + ' แล้วมีเสียงดินสอขีดกระดาษ') : say('darren', 'ไม่มีใครรู้ว่าพวกเขาชื่ออะไร ข้าจะถามทีละคน… ถ้าพวกเขายังตอบได้', 'worry'),
      ...(n >= FREED && n - L.length < FREED ? [say('darren', 'เสียงข้างล่างเบาลง ตอนที่คนพวกนี้เดินผ่านข้าไป… ปมกลางห้องนั่นกินจากพวกเขามาตลอด', 'think')] : [])]);
    ctx.log('⛏ พาคนงานขึ้นจากเหมืองแล้ว ' + n + ' คน'); ctx.toast(n >= FREED && n - L.length < FREED ? 'ปมหิวกลางห้องไม่มีใครป้อนแล้ว' : 'พาขึ้นไปแล้ว ' + n + ' คน'); return true;
  }

  async function meet(g, p, ctx) {
    const L = p.see.map(tell);
    if (!paper(g)) {
      if (!p.near) { await ctx.scene(TITLE, [...L, tell('คุณเรียก "นี่" เรียก "ท่าน" เรียก "ได้ยินไหม" ไม่มีคำไหนเป็นของคนตรงหน้า'), say('sib', 'ถ้าเรารู้ชื่อสักคน…', 'sad')]); return 'back' }
      const v = await ctx.ask(TITLE, { lines: L, text: 'ไม่รู้ว่าคนนี้ชื่ออะไร', options: [{ label: 'จับแขนแล้วพาเดิน', desc: 'พากลับไปที่บันได', value: 'go' }, { label: 'ยังก่อน', value: null, quiet: true }] });
      if (v !== 'go') return 'back'; ctx.passTime(1); set(g, 'dm_' + p.id, 'with'); await ctx.scene(TITLE, [tell(p.led)]); ctx.toast('มีคนตามคุณมา ' + following(g).length + ' คน · พากลับไปที่บันได'); return 'gone';
    }
    const left = PEOPLE.filter(x => !st(g, x.id));
    const v = await ctx.ask('รายชื่อของโบดิล', { lines: L, text: 'คนตรงหน้าคือใครในกระดาษแผ่นนี้', options: [...left.map(x => ({ label: x.name, desc: x.note, value: x.id })), { label: 'ยังไม่เรียก ไปดูรอบๆ ก่อน', value: null, quiet: true }] });
    if (!v) return 'back';
    if (v !== p.id) {
      await ctx.scene(TITLE, [say('hero', byId[v].name), tell('ชื่อนั้นไม่ใช่ของคนตรงหน้า เสียงสะท้อนวิ่งลงไปข้างล่าง แล้วมีบางอย่างที่ไม่ใช่เสียงสะท้อนตอบกลับมา')]);
      await ctx.battle('murk', .8, { n: 2, obj: '', cave: true, roster: ['murk', 'bat'] }); return 'back';
    }
    ctx.passTime(1);
    if (p.deep) {
      const lamp = await ctx.ask(TITLE, { lines: [say('hero', p.name), tell('นิ้วของเธอขยับไปแตะขอบขนมปังชิ้นสุดท้าย เลื่อนมันให้ตรงแถว แล้วนิ่งไปอีกครั้ง ควันในตาไม่จางลงเลย'), say('sib', 'เธอได้ยิน… แต่เธอไม่ได้อยู่ตรงนี้แล้วใช่ไหม', 'sad')], text: 'เรียกอีกกี่ครั้งก็เหมือนเดิม',
        options: [{ label: 'วางตะเกียงไว้ข้างเธอ', desc: 'ให้มีแสงอยู่ตรงนี้ จนกว่าจะมีคนลงมารับ', value: 'lamp' }, { label: 'จำที่ไว้ แล้วไปต่อ', value: 'go' }] });
      set(g, 'dm_' + p.id, 'stay'); if (lamp === 'lamp') { set(g, 'dmLamp', true); await ctx.scene(TITLE, [tell('คุณวางตะเกียงลงที่ปลายแถวขนมปัง เงาของเธอทอดไปบนผนัง ดูเหมือนคนนั่งพักธรรมดาคนหนึ่ง')]) }
      ctx.log('⛏ พบ' + p.name + ' แต่เธอไม่ตื่น'); return 'gone';
    }
    set(g, 'dm_' + p.id, 'with'); await ctx.scene(TITLE, [say('hero', p.name), tell(p.wake)]); ctx.log('⛏ พบ' + p.name + ' แล้ว'); ctx.toast(p.name + ' ตื่นแล้ว · พากลับไปที่บันได'); return 'gone';
  }

  /* before the last room: the ones who follow you are still behind you */
  async function beforeLair(g, ctx) {
    const L = following(g); if (!L.length) return true;
    const v = await ctx.ask(TITLE, { lines: [tell('คนที่ตามคุณมา ' + L.length + ' คนหยุดเดินพร้อมกัน ไม่มีใครยอมก้าวต่อ มือที่จับชายเสื้อคุณอยู่สั่น')], text: 'ข้างหน้าคือห้องที่พวกเขาหนีมา',
      options: [{ label: 'พากลับไปที่บันไดก่อน', desc: 'ยิ่งมีคนพ้นไปมาก ก้อนหิวยิ่งมีคนป้อนน้อยลง', value: 'back' }, { label: 'ให้พวกเขารอตรงนี้ แล้วเข้าไป', desc: 'จบศึกแล้วค่อยพาขึ้นไปพร้อมกัน', value: 'go' }] });
    return v === 'go';
  }

  const MAP = ['#############', '##..##..#####', '###.###.##.##', '###.##.##.###', '.............', '###.##.##.###', '###.###.##.##', '##..##..##.##', '#############'];
  const FOES = [[5, 4, 'murk'], [7, 6, 'bat'], [8, 4, 'golem']];
  function spots(g, ctx) {
    const L = PEOPLE.filter(p => !st(g, p.id)).map(p => ({ c: p.c, r: p.r, icon: '👤', name: p.spot, run: () => meet(g, p, ctx) }));
    L.push({ c: 0, r: 4, icon: '🏮', name: 'บันไดขึ้น', quiet: true, async run() { if (!await deliver(g, ctx)) ctx.say?.('🏮 แสงจากหัวบันได · พาคนงานมาที่นี่แล้วพวกเขาจะปลอดภัย'); return 'stay' } });
    for (const [c, r, foe] of FOES) if (!(fl(g, 'convoyFollowed') && c === 5)) L.push(   /* who followed the convoy saw from the hill where the guards of the first gallery stand */
      { c, r, kind: 'foe', foe });
    L.push({ c: 6, r: 1, kind: 'chest' }, { c: 10, r: 2, kind: 'spring' }, { c: 6, r: 7, kind: 'lore' }, { c: 12, r: 4, kind: 'lair' });
    return L;
  }
  const status = g => { const w = following(g).length, o = out(g).length; return (w ? ' · ตามมา ' + w + ' คน' : '') + (o ? ' · พาขึ้นไปแล้ว ' + o + ' คน' : '') };
  async function run(g, D, ctx, seed) {
    if (paper(g) && !fl(g, 'dmTold')) { set(g, 'dmTold', true); await ctx.scene(TITLE, [tell('คุณคลี่กระดาษของโบดิลใต้แสงตะเกียง มีห้าชื่อที่เขาวงไว้ เพราะหายไปหลังสุด ข้างแต่ละชื่อเขาเขียนอะไรบางอย่างไว้ด้วย ไม่ใช่รูปร่างหน้าตา แต่เป็นเรื่องที่คนทำงานด้วยกันเท่านั้นจะรู้'), say('darren', 'เรียกพวกเขาว่า "เฮ้" ไม่มีใครหันหรอก ข้าลองแล้ว ต้องเรียกชื่อ และต้องถูกคน', 'worry')]) }
    const r = await ctx.area({ title: D.title, sub: paper(g) ? 'ใครบางคนในกระดาษของโบดิลอยู่ที่นี่ · ก้อนหิวอยู่ลึกสุด' : D.sub, biome: D.biome, seed, dang: .95, foes: D.foes, roster: D.roster, map: MAP, spots: spots(g, ctx), status: () => status(g),
      boss: { ...D.boss, scene: () => sceneId(g), before: () => beforeLair(g, ctx) }, loreText: D.loreText, lairText: D.lairText });
    if (r === 'win') for (const p of following(g)) set(g, 'dm_' + p.id, 'out'); else await deliver(g, ctx);   /* ↩ out = up the stairs, with whoever follows */
    return r;
  }
  const api = { tired, PEOPLE, MAP, FREED, run, meet, deliver, spots, out, following, named, freed, sceneId, beforeLair, status };
  root.DeepMine = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
