/* v95.10 · F3 · ways to get new cards after the intro (cards go into the collection s.village.cardPool through StarterKit.unlock).
   1. Card shop at the market ("ร้านการ์ด" at the buy/sell counter): 4 offers a day from the cards the hero does not own yet, priced by tier.
   2. Boss lairs on the world map: beating a destination's boss lets you search its lair — one card someone carried in and lost there (Canon A §6: monsters never make or drop cards), rare tier first.
   3. Trainers in the village: Sigrid (inn), Sister Orla (temple) and Olwen (inn) teach the cards of their own line for gold —
      a "📖 เรียนท่า" button in their talk box (js/interior.js asks CardSources.teaches(id) / CardSources.teach(id)).
   Old saves without a collection already use every card, so the shop says so and sells nothing. */
(function (root) {
  'use strict';
  const G = () => (typeof s !== 'undefined' ? s : null), V = () => G()?.village;
  const D = () => root.TacticsDecks;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const doSave = () => { try { save() } catch (e) { } }, doRender = () => { try { render() } catch (e) { } try { root.VillageTown?.sync?.() } catch (e) { } };
  const toast = (h, k) => root.StoryToast?.(h, k);

  /* tiers (price in gold). Cards not listed here are never sold (basics every deck already has). */
  const TIER = {
    common: { price: 60, label: 'ทั่วไป', cards: ['c:skill', 'c:line', 'c:pull', 'c:wall', 'c:gust', 'c:mend', 'c:aimed', 'c:shieldBash', 'c:warCry', 'c:windBlade', 'c:sweepFoot', 'c:knockback', 'c:staffSpin', 'c:stoneSpike', 'c:arcShot', 'c:backShot', 'c:shieldAura', 'c:sunderRune', 'c:inkPoison', 'c:vineLash', 'c:guardCut', 'c:spearLine', 'm:guardStep', 'm:breathStep', 'm:sprint', 'm:creep'] },
    uncommon: { price: 110, label: 'หายาก', cards: ['c:twin', 'c:whirl', 'c:flame', 'c:frost', 'c:spell', 'c:tide', 'c:formation', 'c:evade', 'c:firstAid', 'c:climb', 'c:volley', 'c:smite', 'c:bless', 'c:emberBurst', 'c:ghostStep', 'c:lightLance', 'c:shadowDrain', 'c:sleepMist', 'c:wallSlam', 'c:vortex', 'c:tideSurge', 'c:hitRun', 'c:vault', 'c:markBrand', 'c:calmMind', 'c:crossSlash', 'c:spearReach', 'c:axeSweep', 'c:pinShot', 'c:runeBolt', 'c:lunge', 'c:tumbleCut', 'c:galeLance', 'c:holyRay', 'c:chillWave', 'c:blinkBolt', 'c:windStep', 'c:emberDash', 'c:pierceShot', 'c:fireArrow', 'c:staffNova', 'c:empowerAura', 'c:vigorAura', 'c:weakCurse', 'c:sealGlyph', 'c:boltRod', 'c:plateCrack', 'c:quickSlit', 'c:fencerTouch', 'm:glide', 'm:chargeRun', 'm:dash'] },
    rare: { price: 180, label: 'หายากมาก', cards: ['c:thunder', 'c:quake', 'c:backstab', 'c:dive', 'c:counter', 'c:ambush', 'c:rockfall', 'c:perch', 'c:cleave', 'c:snipe', 'c:shadowStep', 'c:bounceBall', 'c:slipCut', 'c:rushLine', 'c:hookSwap', 'c:markBurst', 'c:wardVeil', 'c:mirrorCoat', 'c:toxicSpread', 'c:teamStrike', 'c:followUp', 'c:emberTrail', 'c:vitalStab', 'c:groundPound', 'c:rapidShot', 'c:staffCrack', 'c:tomeSlam', 'c:logSplit'] }
  };
  const TRAINERS = {
    sigrid: { line: 'ทหารรับจ้าง · ท่าแนวหน้า', cards: ['c:whirl', 'c:wall', 'c:counter', 'c:twin', 'c:cleave', 'c:shieldBash', 'c:warCry', 'c:knockback', 'c:wallSlam', 'c:throwOver', 'c:teamStrike', 'c:followUp', 'c:slipCut', 'c:crossSlash', 'c:axeSweep', 'c:groundPound', 'c:guardCut', 'c:plateCrack', 'c:logSplit', 'c:spearLine'] },
    orla: { line: 'นักบวชวิหารธาตุดิน · ท่าผืนดินและการรักษา', cards: ['c:mend', 'c:quake', 'c:firstAid', 'c:rockfall', 'c:bless', 'c:smite', 'c:thornBind', 'c:wardVeil', 'c:passBaton', 'c:stonePillar', 'c:stoneSpike', 'c:holyRay', 'c:vineLash'] },
    olwen: { line: 'จอมเวทเกษียณ · ท่าเวท', cards: ['c:spell', 'c:frost', 'c:flame', 'c:thunder', 'c:emberBurst', 'c:lightningArc', 'c:markBrand', 'c:markBurst', 'c:mirrorCoat', 'c:calmMind', 'c:runeBolt', 'c:blinkBolt', 'c:chillWave', 'c:staffNova', 'c:empowerAura', 'c:shieldAura', 'c:weakCurse', 'c:sealGlyph', 'c:sunderRune', 'c:boltRod'] }
  };
  const parse = k => { const [g, id] = k.split(':'); return { group: g === 'm' ? 'movement' : 'combat', id } };
  const tierOf = k => Object.entries(TIER).find(([, t]) => t.cards.includes(k))?.[0] || 'common';
  const nameOf = k => { const { group, id } = parse(k), d = D(); return (group === 'movement' ? d?.MOVE : d?.COMBAT)?.[id]?.name || id };
  const owned = k => { const { group, id } = parse(k); return (V()?.cardPool?.[group]?.[id] || 0) > 0 };
  const legacy = () => !V()?.cardPool;
  const allCards = () => Object.values(TIER).flatMap(t => t.cards);
  function seeded(seed) { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
  function buy(k, price, opt) {
    const v = V(); if (!v) return false; if ((v.coins || 0) < price) { toast('เงินไม่พอ · ต้องใช้ ' + price + ' 💰'); return false }
    v.coins -= price; const c = parse(k); root.StarterKit?.unlock?.([{ group: c.group, id: c.id, n: 1 }], opt); doSave(); doRender(); return true;
  }

  /* ---------- 1 · card shop ---------- */
  function offers() {
    const v = V(), day = G()?.day || 1, sh = (v.cardShop ||= {});
    if (sh.day !== day) { const r = seeded(day * 7919 + 13), pool = allCards().filter(k => !owned(k)); sh.day = day; sh.list = []; sh.sold = [];
      for (let i = 0; i < 4 && pool.length; i++) sh.list.push(pool.splice(Math.floor(r() * pool.length), 1)[0]); doSave() }
    /* v98.955 · card forge extras (js/card-forge.js): one spare copy of a card the hero owns + one mod chip per day (never in the same seed as the new cards above) */
    if (sh.xDay !== day && root.CardForge) { const r2 = seeded(day * 104729 + 7), own = allCards().filter(k => k.startsWith('c:') && (legacy() || owned(k))), kinds = Object.keys(root.CardForge.MODS);
      sh.xDay = day; sh.dup = own.length ? own[Math.floor(r2() * own.length)] : null; sh.dupSold = false; sh.chip = kinds[Math.floor(r2() * kinds.length)]; sh.chipSold = false; doSave() }
    return sh;
  }
  const CHIP_PRICE = 90;
  /* post 'guild' = Oswin's card case at the guild (js/guild-desk.js), otherwise Vera's stall at the market · the window is js/shop-stall.js */
  function renderShop(post) {
    if (!root.ShopStall || typeof villageDialog !== 'function') return;
    const sh = offers(), v = V(), CF = root.CardForge;
    if (legacy() && !CF) { villageDialog('ร้านการ์ด', '<p>เซฟนี้ใช้การ์ดได้ทุกใบอยู่แล้ว (เซฟจากก่อนมีระบบคอลเลกชัน) จึงไม่มีอะไรต้องซื้อ</p>'); return }
    const spend = n => { if ((v.coins || 0) < n) { toast('เงินไม่พอ · ต้องใช้ ' + n + ' 💰'); return false } v.coins -= n; return true }, done = () => { doSave(); doRender(); return 1 };
    const chipK = sh.chip && CF ? CF.MODS[sh.chip] : null, guild = post === 'guild', st = guild && root.GuildDesk?.STAFF.appraiser;
    const goods = () => [...(legacy() ? [] : sh.list.map(k => { const t = TIER[tierOf(k)]; return { id: k, name: nameOf(k), face: face(sid(k)), short: t.label, text: text(k), price: t.price, one: true, off: sh.sold.includes(k) || owned(k) ? 'ซื้อแล้ว' : '' } })),
      ...(sh.dup && CF ? [{ id: 'dup', name: nameOf(sh.dup) + ' ใบซ้ำ', face: face(sid(sh.dup)), short: 'ใบซ้ำ ใช้รวมดาว', text: 'มีใบนี้แล้ว ซื้อเพิ่มไว้รวมเป็นดาวที่หน้าจัดสำรับ', price: TIER[tierOf(sh.dup)].price, one: true, off: sh.dupSold ? 'ซื้อแล้ว' : '' }] : []),
      ...(chipK ? [{ id: 'chip', name: 'ชิป ' + chipK.name, icon: chipK.icon, short: 'ชิปเสริมการ์ด', text: chipK.desc + ' ติดกับการ์ดที่หน้าจัดสำรับ', price: CHIP_PRICE, one: true, off: sh.chipSold ? 'ซื้อแล้ว' : '' }] : [])];
    root.ShopStall.open({ title: 'ร้านการ์ด', coins: () => v.coins || 0, goods, empty: 'มีการ์ดครบทุกใบในร้านแล้ว', note: 'การ์ดเปลี่ยนทุกวัน ได้เพิ่มจากบอสบนแผนที่โลก หรือเรียนท่ากับซิกริด ซิสเตอร์ออร์ลา และโอลเวน',
      who: st ? { name: st.name, role: st.title, src: () => root.LocalFaces?.face(st.vendor)?.src } : root.ShopStall.VERA, hello: st ? st.lines[1] : 'การ์ดวันนี้มีเท่านี้ พรุ่งนี้เปลี่ยนชุดใหม่ ชอบใบไหนอย่ารอ',
      say: { pick: g => st ? 'ดูลายวงจรให้ดี ' + g.name + ' ใบนี้ของแท้' : g.name + 'หรือ ตาแหลมนี่', bought: st ? 'ใส่สมุดผนึกไว้ อย่าให้ยับล่ะ' : 'ขอบใจ ของดีต้องอยู่กับคนดูเป็น' }, tabs: !guild && typeof marketTabs === 'function' ? marketTabs('cards') : [],
      buy: id => {
        if (id === 'dup') { if (sh.dupSold || !spend(TIER[tierOf(sh.dup)].price)) return 0; CF.giveCopy(parse(sh.dup).id, 1); sh.dupSold = true; toast('ได้ใบซ้ำ ' + esc(nameOf(sh.dup)) + ' · รวมเป็นดาวได้ที่ จัดสำรับ → ★ เสริม', 'good'); return done() }
        if (id === 'chip') { if (sh.chipSold || !spend(CHIP_PRICE)) return 0; const u = (v.cardUp ||= {}); u.chips ||= {}; u.cards ||= {}; u.dust ||= 0; u.chips[sh.chip] = (u.chips[sh.chip] || 0) + 1; sh.chipSold = true; toast('ได้ชิป ' + esc(chipK.name), 'good'); return done() }
        if (sh.sold.includes(id) || owned(id) || !buy(id, TIER[tierOf(id)].price, { kicker: 'ร้านการ์ด', title: nameOf(id), text: 'เพิ่มเข้าคอลเลกชันแล้ว · จัดสำรับได้ที่บ้าน' })) return 0; sh.sold.push(id); doSave(); return 1 } });
  }

  /* ---------- 2 · boss drop (called from the world map) ---------- */
  /* v98.1322 · bosses with their own card (docs/PROPOSAL-CARDS-MONSTERS-ITEMS-TH.md §3, approved 24 Nov): that card first while the hero does not own it */
  const BOSS_CARD = { 'ราชินีน้ำแข็งแห่งศาลหิมะ': 'c:frostPath', 'โกเล็มหิน': 'c:stonePillar', 'เจ้าป่ากวางงาม': 'c:thornBind', 'แม่ปลิงบึง': 'c:toxicSpread', 'จ่าฝูงหมาป่า': 'c:pierceDash' };
  function bossDrop(bossName) {
    if (legacy()) { try { root.CardForge?.reward('boss') } catch (e) { } return Promise.resolve(null) }
    const own = BOSS_CARD[bossName], pick = own && !owned(own) ? [own] : ['rare', 'uncommon', 'common'].map(t => TIER[t].cards.filter(k => !owned(k))).find(l => l.length);
    const bonus = () => { try { return root.CardForge?.reward('boss') } catch (e) { return null } };   /* v98.955 · shards + a chip from every boss */
    if (!pick) { const dup = TIER.rare.cards.filter(k => k.startsWith('c:')), k = dup[Math.floor(Math.random() * dup.length)], c = parse(k); try { root.CardForge?.giveCopy(c.id, 1); toast('พบใบซ้ำ ' + esc(nameOf(k)) + ' ในรังบอส · รวมเป็นดาวได้', 'good') } catch (e) { } bonus(); doSave(); return Promise.resolve(null) }
    const k = pick[Math.floor(Math.random() * pick.length)], c = parse(k);
    bonus();
    return Promise.resolve(root.StarterKit?.unlock?.([{ group: c.group, id: c.id, n: 1 }], { kicker: 'พบในรังบอส', title: nameOf(k), text: (bossName ? 'พบในรังของ' + bossName + ' · ' : '') + 'การ์ดที่มีคนเคยพกเข้ามาแล้วทำหล่นไว้ (สัตว์ไม่ได้สร้างการ์ด) · เพิ่มเข้าคอลเลกชันแล้ว' })).then(() => k);
  }

  /* ---------- 3 · trainers ---------- */
  function teaches(id) { return !!TRAINERS[id] && !legacy() }
  /* v98.1823 · the trainer sits at a table with the cards they can teach (js/shop-stall.js) · hello, a card is picked, a card is learned */
  const LESSON = { sigrid: ['guild', 'ดูให้ดีก่อน ท่าพวกนี้ใช้จริง ไม่ได้มีไว้โชว์', 'ใบนี้ใช้ได้ ถ้าขาเจ้าแข็งพอ', 'จำไว้ในแขน ไม่ใช่ในหัว'], orla: ['temple', 'นั่งลงก่อนสิ แล้วค่อย ๆ เลือก ผืนดินไม่เคยเร่งใคร', 'ใบนี้เรียนแล้ว ใช้ปกป้องคนข้าง ๆ ด้วยนะ', 'ดีมาก ขอให้ได้ใช้มันช่วยใครสักคน'], olwen: ['inn', 'ฮึก… เวทหรือ? เรื่องนี้ข้ายังไม่เมา เลือกมาสักใบ', 'โอ้ ใบนี้! … ระวังชั้นหนังสือด้วยล่ะ', 'เห็นไหม ไม่มีอะไรไหม้สักอย่าง … เกือบ'] };
  const sid = k => (parse(k).group === 'movement' ? 'm-' : 'a-') + parse(k).id, face = id => mini => root.CardStudio?.renderCard?.(id, mini ? { mini: true } : {}) || '';
  const text = k => { const c = root.CardStudio?.cardById?.(sid(k)); return [k[0] === 'm' ? (c?.main?.value || '') + ' ' + (c?.main?.label || '') : c?.main?.label, ...(c?.effects || [])].filter(Boolean).join(' · ') };
  function teach(id, known) {
    const T = TRAINERS[id]; if (!T || !root.ShopStall) return;
    const v = V(), P = root.VillageLife?.P?.[id] || {}, who = P.name || id, [room, hello, pick, learned] = LESSON[id], cost = k => Math.round(TIER[tierOf(k)].price * .85);
    root.ShopStall.open({ title: 'เรียนท่ากับ' + who, who: { name: who, up: { sigrid: 50, orla: 66, olwen: 144 }[id], role: (P.role || '').replace(/ *\(.*\)/, ''), src: m => `assets/portraits/${id}-${m}.webp` }, room: `assets/scenes/dialogue/living/fv-${room}-back.webp`, hello, say: { pick: () => pick, bought: learned }, coins: () => v.coins || 0,
      tabs: [{ name: 'ท่าที่เรียนได้', on: !known, go: () => teach(id) }, { name: 'ท่าที่รู้แล้ว', on: !!known, go: () => teach(id, 1) }], note: T.line + ' ถูกกว่าร้านการ์ด 15%', empty: known ? 'ยังไม่ได้เรียนท่าสายนี้เลย' : 'เรียนครบทุกท่าของ' + who + 'แล้ว',
      goods: () => T.cards.filter(k => !!known === owned(k)).map(k => ({ id: k, name: nameOf(k), face: face(sid(k)), short: TIER[tierOf(k)].label, text: text(k), price: cost(k), one: true, off: known ? 'รู้แล้ว' : '' })),
      buy: k => { if (owned(k) || !buy(k, cost(k), { kicker: who + ' สอนท่าใหม่', title: nameOf(k), text: 'เพิ่มเข้าคอลเลกชันแล้ว' })) return 0; try { root.Mind?.emit?.('train:learn', { who: id }) } catch (e) { } return 1 } });
  }

  /* ---------- hooks into the market and the panel system ---------- */
  function hook() {
    if (typeof placeActions === 'function' && !placeActions.cardShop) {
      const base = placeActions;
      placeActions = function () { const a = base.apply(this, arguments); try { if (V()?.location === 'market') a.push({ id: 'cards', name: 'ร้านการ์ด', image: 'action-orders', kind: 'panel', value: 'cardshop', cost: 'วันละ 4 ใบ', effect: 'การ์ดที่ยังไม่มี', with: ['buy', 'sell', 'shop'] }) } catch (e) { } return a };
      placeActions.cardShop = true; for (const k in base) if (!(k in placeActions)) placeActions[k] = base[k];
    }
    if (typeof openPanel === 'function' && !openPanel.cardShop) { const base = openPanel; openPanel = function (w) { if (w === 'cardshop') { renderShop(''); return } return base.apply(this, arguments) }; openPanel.cardShop = true }
  }
  if (document.readyState !== 'loading') setTimeout(hook, 0); else document.addEventListener('DOMContentLoaded', () => setTimeout(hook, 0));
  root.CardSources = { BOSS_CARD, TIER, TRAINERS, offers, renderShop, bossDrop, teaches, teach, hook };
})(globalThis);
