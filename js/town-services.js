/* v97.72 · what each new settlement of the Kingdom of Talchor is known for (docs/PROPOSAL-SETTLEMENTS.md · js/settlements.js).
   Buttons on the world-map town card: list(S, id) → [{ key, label, cost, disabled, title }] · run(S, id, key, ctx) → { lines, goto? }.
   ctx (from js/world-map.js) = { passTime(h), healParty(f), reveal(radius), game(), rng }.
     Willowshore  ⛵ ferry to the capital (and back from Chorasa)       Deepcairn ⛏ a shift in the mine: pay, ore, sometimes a crystal
     Thornwatch   🧭 a hunter maps the country around · 🔥 tales of the great forest by the fire
     Vinehollow   ♨ the hot spring: full rest in two hours
     Chorasa    🗼 the mages' tower (job lesson) · 🏛 the museum buys crystals for study · ⛩ the great temple's blessing
   Once-a-day services remember the day in S.svc[id:key]. */
(function (root) {
  'use strict';
  const ST = () => root.Settlements, F = () => root.Factions;
  const day = () => { try { return root.WorldState?.game?.()?.day || 1 } catch (e) { return 1 } };
  const used = (S, id, k) => (S.svc?.[id + ':' + k] || 0) === day(), use = (S, id, k) => { (S.svc ||= {})[id + ':' + k] = day() };
  /* the capital opens when the prologue is over (the villagers' "เส้นทางไปเมืองใหญ่ยังไม่เปิด") — or when the story is switched off */
  function capitalOpen() { try { const st = root.WorldState?.game?.()?.village?.story; return !st || st.mode === 'done' || st.mode === 'off' } catch (e) { return true } }
  const FOREST_TALES = [
    'นายพรานเฒ่าเล่าว่าเคยเห็นแสงลอยเหนือเรือนยอดไม้ลึกเข้าไปในป่า แต่ไม่มีใครตามไปถึง',
    '"เข้าไปเกินสามวันเดิน เข็มทิศจะเริ่มหมุนเอง" — คนในค่ายพูดเหมือนกันทุกคน',
    'มีคนพบหินสลักลายเส้นแปลก ๆ ใต้รากไม้ใหญ่ นักโบราณคดีจากนครหลวงรับซื้อไปหมด',
    'ว่ากันว่าในป่ามีผู้คนอาศัยอยู่ แต่พวกเขาไม่ต้อนรับคนนอก',
    'ทีมสำรวจที่ออกไปเมื่อฤดูก่อนกลับมาไม่ครบ คนที่รอดไม่ยอมเล่าว่าเจออะไร'
  ];
  const SVC = {
    willowshore: [{ key: 'ferry', label: '⛵ เรือข้ามฟากไปนครหลวง', cost: 10, why: () => capitalOpen() ? '' : 'เรือยังไม่รับคนไปนครหลวง' }],
    lakenhold: [
      { key: 'bounty', label: '📜 สำนักใหญ่สมาคม · ประกาศจับ', cost: 0 },   /* v97.73 · T3 */
      { key: 'tower', label: '🗼 หอคอยเวท · เรียนพิเศษ', cost: 40, daily: true },
      { key: 'museum', label: '🏺 พิพิธภัณฑ์ · ขายผลึก', cost: 0, why: S => (S.cargo?.crystal ? '' : 'ไม่มีผลึกในเกวียน') },
      { key: 'nightwatch', label: '🏮 ช่วยยามเวรดึก', cost: 0, daily: true, why: S => (S.hour >= 18 || S.hour < 3 ? '' : 'เวรดึกเริ่มหกโมงเย็น') },   /* v98.1784 · the guards' tea (js/bond.js) */
      { key: 'blessing', label: '⛩ มหาวิหาร · รับพร', cost: 15, daily: true },
      { key: 'ferry', label: '⛵ เรือข้ามฟากไปวิลโลว์ชอร์', cost: 10 }
    ],
    deepcairn: [{ key: 'mine', label: '⛏ ทำงานในเหมือง 4 ชั่วโมง', cost: 0, daily: true }],
    thornwatch: [{ key: 'guide', label: '🧭 จ้างพรานนำทางสำรวจ', cost: 20, daily: true }, { key: 'tales', label: '🔥 ฟังเรื่องป่าใหญ่', cost: 0 }],
    vinehollow: [{ key: 'spring', label: '♨ แช่บ่อน้ำร้อน', cost: 8 }],
    /* v98.1318 · the neighbours' capitals: one service each from their canon role (M3 water way · M4 caravans · M5 grain) */
    nirasa: [{ key: 'barge', label: '⛵ จ้างเรือล่องปากน้ำไปฟาลเฟรน', cost: 18 }],
    nolasa: [{ key: 'caravan', label: '🐎 ร่วมคาราวานไปฟาลเฟรน (ไม่ผ่านด่าน)', cost: 12 }],
    palasa: [{ key: 'granary', label: '🌾 ซื้อข้าวราคาสมาพันธ์ (เสบียง 6 ห่อ)', cost: 12, daily: true }]
  };
  const gm = ctx => { try { return (ctx && ctx.game && ctx.game()) || root.WorldState?.game?.() } catch (e) { return null } };
  /* v98.485 · ปุ่มสถานที่ของเนื้อเรื่องหลัก (js/story-cast.js) ต่อท้ายปุ่มเดิม */
  const storySvc = (S, id) => { const g = gm(); return root.StoryCast && g ? root.StoryCast.services(g, id) : [] };
  function list(S, id) {
    return (SVC[id] || []).concat(storySvc(S, id)).map(o => { const w = (o.why?.(S) || '') || (o.daily && used(S, id, o.key) ? 'วันนี้ใช้ไปแล้ว' : '') || (o.cost && (S.gold || 0) < o.cost ? 'เงินไม่พอ' : '');
      return { key: o.key, label: o.label + (o.cost ? ' · ' + o.cost + ' 💰' : ''), disabled: !!w, title: w } });
  }
  function run(S, id, key, ctx = {}) {
    if (key.startsWith('st:')) { const g = gm(), w0 = list(S, id).find(x => x.key === key); if (!g || !root.StoryCast || !w0) return { lines: [] }; if (w0.disabled) return { lines: [w0.title] }; const o0 = storySvc(S, id).find(x => x.key === key); if (o0?.cost) S.gold -= o0.cost; if (o0?.daily) use(S, id, key); return root.StoryCast.run(g, id, key, S, ctx) }
    const o = (SVC[id] || []).find(x => x.key === key); if (!o) return { lines: [] };
    const w = list(S, id).find(x => x.key === key); if (w.disabled) return { lines: [w.title] };
    if (o.cost) S.gold -= o.cost; if (o.daily) use(S, id, key);
    const r = ctx.rng || Math.random, out = [];
    if (key === 'nightwatch') { const g = gm(ctx); ctx.passTime?.(((30 - S.hour) % 24) || 6); S.fatigue = Math.min(100, (S.fatigue || 0) + 25); const n = root.Bond?.found(g, 'giftTea'); return { lines: ['🏮 เดินตรวจกำแพงชอราซากับยามเวรดึกจนฟ้าสาง ไม่มีอะไรเกิดขึ้น นอกจากแมวหนึ่งตัว', 'ยามเฒ่ารินชาจากกาดำ ๆ ให้แล้วห่อใบชาส่งมา “รสแย่ใช่ไหม แต่ถ้าไม่มีมันพวกข้าก็หลับกันหมดแล้ว”', ...(n ? ['✦ ได้' + n] : [])] } }
    if (key === 'bounty') return { lines: [], panel: 'bounty' };
    if (key === 'barge') { ctx.passTime?.(18); return { lines: ['⛵ เรือของเนียร์ทาลล่องผ่านโซ่สองชั้นที่ปากน้ำ คราวนี้คุณอยู่ฝั่งที่ไม่ต้องจ่ายค่าผ่าน — สิบแปดชั่วโมงถึงทะเล'], goto: 'haven' } }
    if (key === 'caravan') { ctx.passTime?.(44); return { lines: ['🐎 คาราวานโนลูทพาอ้อมทุกด่านของทาลชอร์ — เดินทางเกือบสองวันแต่ไม่มีใครเรียกเก็บอะไร'], goto: 'haven' } }
    if (key === 'granary') { S.food = (S.food || 0) + 6; F()?.add('merchants', 1, 'ซื้อข้าวจากยุ้งสมาพันธ์'); return { lines: ['🌾 ป้าเมริลตักข้าวใส่ถุงให้ "ราคาเดียวกับที่ขายให้ทุกฝ่าย"', '✦ เสบียง +6'] } }
    if (key === 'ferry') { ctx.passTime?.(12); return { lines: ['⛵ ล่องเรือข้ามทะเลสาบสิบสองชั่วโมง ลมเย็นสบาย — เร็วกว่าเดินอ้อมราวสามเท่า'],   /* v98.1306 · the new map: the lake crossing is ~190 km on the lore scale (walking round ~36 h) */ goto: id === 'willowshore' ? 'lakenhold' : 'willowshore' } }
    if (key === 'mine') {
      ctx.passTime?.(4);  S.gold += 12; out.push('⛏ ทำงานกะหนึ่ง ได้ค่าแรง 12 💰');
      const room = () => (ST()?.cargoMax(S) || 12) - (ST()?.load(S) || 0); S.cargo ||= {};
      const ore = Math.min(2, Math.max(0, room())); if (ore) { S.cargo.ore = (S.cargo.ore || 0) + ore; out.push('🪨 หัวหน้าเหมืองแบ่งแร่ให้ ' + ore + ' ก้อน (ใส่เกวียน)') }
      if (r() < .3 && room() > 0) { S.cargo.crystal = (S.cargo.crystal || 0) + 1; out.push('💎 ขุดเจอผลึกเรืองแสงเล็ก ๆ หนึ่งก้อน') }
      F()?.add('crown', 1, 'ช่วยงานเหมืองดีปแคร์น'); return { lines: out };
    }
    if (key === 'guide') { ctx.passTime?.(3); ctx.reveal?.(6); F()?.add('guild', 1, 'สำรวจรอบธอร์นวอตช์'); return { lines: ['🧭 พรานพาเดินสำรวจสามชั่วโมง แผนที่รอบค่ายเปิดกว้างขึ้น'] } }
    if (key === 'tales') return { lines: ['🔥 ' + FOREST_TALES[Math.floor(r() * FOREST_TALES.length)]] };
    if (key === 'spring') { ctx.passTime?.(2); S.hp = S.maxHp; S.fatigue = 0; ctx.healParty?.(1); return { lines: ['♨ แช่บ่อน้ำร้อนสองชั่วโมง หายเหนื่อยทั้งทีม · HP เต็ม'] } }
    if (key === 'tower') {
      const P = root.Progression, g = ctx.game?.(); if (!P || !g) return { lines: ['หอคอยปิด'] };
      const res = P.gainJob(g, 20); out.push('🗼 อาจารย์ในหอคอยสอนพิเศษหนึ่งบท · แต้มอาชีพ +20'); if (res.ups?.length) out.push('⬆ อาชีพเลเวล ' + res.ups[res.ups.length - 1] + '!');
      ctx.passTime?.(2); return { lines: out };
    }
    if (key === 'museum') { const n = S.cargo.crystal, p = Math.round((ST()?.sellPrice('lakenhold', 'crystal') || 20) * 1.3); S.gold += n * p; delete S.cargo.crystal; S.traded = (S.traded || 0) + n; F()?.add('crown', 1, 'ส่งผลึกให้พิพิธภัณฑ์'); return { lines: ['🏺 นักโบราณคดีรับซื้อผลึก ' + n + ' ก้อน ก้อนละ ' + p + ' 💰 เพื่อนำไปศึกษา'] } }
    if (key === 'blessing') { ctx.healParty?.(1); S.hp = S.maxHp; F()?.add('temple', 1, 'รับพรที่มหาวิหารนครหลวง'); return { lines: ['⛩ นักบวชสวดใต้วงแสงสามวง ทั้งทีมรู้สึกสดชื่น · HP เต็ม'] } }
    return { lines: out };
  }
  root.TownServices = { SVC, list, run, capitalOpen, FOREST_TALES };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TownServices;
})(typeof window !== 'undefined' ? window : globalThis);
