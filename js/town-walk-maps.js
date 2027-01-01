/* v98.1283 · TODO §48.5 (creator 1 Dec 2026 · Canon L4): walkable towns ONLY for the towns that carry the story — ดีปแคร์น · ด่านเมียร์นูล · ชอราซา (one district) · ธอร์นวอตช์.
   Every other town stays a menu.
   • Each map is a sub-map of the 2.5D place engine (village-place.html · kind 'town') with the key m-<town>-square (the same key js/place-catalog.js gives
     "ลานกลางเมือง", so the creator can re-arrange it in the sub-map editor; an edited copy in place-maps-v1 wins over these defaults).
     • Dedicated sprites cover the mine portal, Mirnul gate, and the ten Talchor stations restored in v98.1435.
   • Stations hold ANCHORS (at:*), not actions. The world map sends the town's live options (the same list as the town menu) and each option joins the
     station whose anchor it names (anchor() below) — so every rule stays in js/world-map.js / js/town-services.js / js/story-cast.js.
   API: TownWalkMaps.MAPS · has(town) · key(town) · anchor(value, town, map?) */
(function (root) {
  'use strict';
  const TOWNS = ['deepcairn', 'northgate', 'lakenhold', 'thornwatch'];
  const key = t => 'm-' + t + '-square';
  const P = (art, u, v, s = 1, width) => ({ art, u, v, s, ...(width ? { width } : {}) });
  const ST = (id, name, at, u, v, w, d, door, art, width, staff) => ({ id, name, actions: [].concat(at), u, v, w, d, door, art, width, ...(staff ? { vendor: { kind: staff } } : {}) });
  /* shared stations every walkable town has (positions differ) */
  const board = (u, v) => ST('board', 'กระดานข่าว', 'at:board', u, v, 1, .6, { du: 0, dv: 1.6 }, 'decor:v1-notice-board', 210);
  const people = (u, v, name = 'ลานคนในเมือง') => ST('people', name, 'at:people', u, v, 1.4, .8, { du: 0, dv: 1.6 }, 'img:assets/village-town/props/picnic-bench.webp', 220);
  const MAPS = {
    [key('deepcairn')]: { name: 'หมู่บ้านดีปแคร์น', sub: 'หมู่บ้านเหมืองบนเชิงเขาเหนือ · ปากเหมืองอยู่ท้ายหมู่บ้าน', kind: 'town', town: 'deepcairn', temp: true,
      floor: { w: 12, d: 11, tex: 'soil', walls: false }, exit: { u: 0, v: 10.4 },
      stations: [
        ST('mine', 'ปากเหมือง', 'at:mine', 0, -7.5, 3, 2, { du: 0, dv: 3 }, 'img:assets/village-town/buildings/deepcairn-mine-portal.webp', 430),
        ST('inn', 'โรงเตี๊ยมคนงาน', 'at:inn', -8, -4, 3.4, 3, { du: 3.6, dv: 0 }, 'img:assets/village-town/buildings/towns/deepcairn-inn.webp', 520, 'f1'),
        ST('shop', 'ร้านเสบียงคนงาน', 'at:shop', 8, -4, 2.6, 2.4, { du: -3.4, dv: 0 }, 'img:assets/village-town/buildings/towns/deepcairn-shop.webp', 440, 'm1'),
        ST('hall', 'บ้านหัวหน้าหมู่บ้าน', 'at:hall', -8, 5, 2.6, 2.4, { du: 3.2, dv: 0 }, 'img:assets/village-town/buildings/towns/deepcairn-hall.webp', 420),
        board(3.5, 0.5),
        ST('rest', 'กองไฟพักเหนื่อย', 'at:rest', -3, 3.5, 1, 1, { du: 1.6, dv: 0 }, 'int:fire-pit', 170),
        people(6.5, 5.5, 'ลานคนงานเหมือง')
      ],
      props: [P('img:assets/tactics/props/large/mine-wagon.webp', 3.4, -6.2), P('img:assets/tactics/props/orepile.webp', -3.4, -6.6), P('img:assets/tactics/props/orepile.webp', 4.6, -8.6, .8),
        P('img:assets/tactics/props/crystal.webp', -4.6, -8.8, .8), P('img:assets/tactics/props/large/rock-outcrop.webp', -10.6, -9.4), P('img:assets/tactics/props/large/rock-outcrop.webp', 10.6, -9.4),
        P('img:assets/tactics/props/beam.webp', 1.8, -4.6, .8), P('img:assets/tactics/props/crates.webp', 10.4, -1), P('img:assets/tactics/props/barrel.webp', -10.4, -0.6),
        P('decor:lamp-post', -2.4, -2.6, .5), P('decor:lamp-post', 2.4, -2.6, .5), P('decor:woodpile', -10.6, 8.6), P('decor:cart', 9.8, 9), P('decor:signpost', 3.2, 9.6),
        P('img:assets/tactics/rock.webp', -6, 9.6, .8), P('img:assets/village-town/nature/w1-fir-tree.webp', -11.2, 3), P('img:assets/village-town/nature/w1-fir-tree.webp', 11.2, 2.6)] },
    [key('northgate')]: { name: 'ด่านเมียร์นูล', sub: 'ด่านบนช่องเขาเหนือ · ทหาร ผู้แสวงบุญ และค่ายผู้อพยพอยู่ในกำแพงเดียวกัน', kind: 'town', town: 'northgate', temp: true,
      floor: { w: 12, d: 11, tex: 'paving', walls: false }, exit: { u: 0, v: 10.4 },
      stations: [
        ST('wall', 'ประตูกำแพงด่าน', ['at:wall', 'at:gate'], 0, -8, 3.4, 1.4, { du: 0, dv: 2.6 }, 'img:assets/village-town/buildings/mirnul-gatehouse.webp', 470),
        ST('hall', 'กองบัญชาการด่าน', 'at:hall', -8.5, -4.5, 2.6, 2.4, { du: 3.2, dv: 0 }, 'img:assets/village-town/buildings/towns/northgate-hall.webp', 420),
        ST('depot', 'คลังเสบียงหลวง', ['at:depot', 'at:shop'], 8.5, -4.5, 2, 1.6, { du: -2.8, dv: 0 }, 'img:assets/village-town/buildings/towns/northgate-depot.webp', 300, 'm2'),
        ST('inn', 'โรงเตี๊ยมใต้กำแพง', 'at:inn', -8.5, 3.5, 3.4, 3, { du: 3.6, dv: 0 }, 'img:assets/village-town/buildings/towns/northgate-inn.webp', 500, 'f2'),
        ST('camp', 'ค่ายผู้อพยพ', 'at:camp', 8.5, 4, 2, 1.8, { du: -2.6, dv: 0 }, 'img:assets/village-town/buildings/towns/northgate-camp.webp', 300),
        ST('faith', 'ที่พักผู้แสวงบุญ', 'at:faith', -3.5, 7.5, 1, 1, { du: 1.8, dv: 0 }, 'img:assets/tactics/props/standstone.webp', 200),
        board(3, -1.5),
        ST('rest', 'กองไฟยาม', 'at:rest', -2.5, 1.5, 1, 1, { du: 1.6, dv: 0 }, 'int:fire-pit', 170),
        people(4, 7.5, 'ลานกลางด่าน')
      ],
      props: [P('decor:trail-tent', 10.6, 7.4, .8), P('decor:trail-bedroll-pack', 6.6, 6.2), P('decor:trail-tent', 10.8, 1.4, .7), P('img:assets/tactics/props/b1-barricade.webp', -4, -6.4, .8), P('img:assets/tactics/props/b1-barricade.webp', 4, -6.4, .8),
        P('decor:trail-watch-platform', -10.8, -8.8), P('decor:trail-watch-platform', 10.8, -8.8), P('decor:banner-pole', -2.6, -5.6, .62), P('decor:banner-pole', 2.6, -5.6, .62),
        P('img:assets/village-town/edge/snow-pine-l.webp', -11.4, 8.6), P('img:assets/village-town/edge/snow-rock-m.webp', 11.2, 9.6), P('img:assets/village-town/edge/snowdrift.webp', -6.6, 10.2),
        P('img:assets/village-town/edge/snow-pine-m.webp', -11.6, -1.4), P('int:brazier', -2.2, 8.6, .8), P('img:assets/tactics/props/barrel.webp', 6.6, -2.4), P('decor:signpost', 2.6, 9.8)] },
    [key('lakenhold')]: { name: 'นครหลวงชอราซา · ย่านจัตุรัส', sub: 'ย่านจัตุรัสกลางนครหลวง · สมาคม หอคอย พิพิธภัณฑ์ และมหาวิหารอยู่รอบลาน', kind: 'town', town: 'lakenhold', temp: true,
      floor: { w: 12, d: 11, tex: 'ground/cobble.png', walls: false, fence: 'stone' }, exit: { u: 0, v: 10.4 },
      stations: [
        ST('temple', 'มหาวิหาร', 'at:temple', 0, -8, 3.4, 2.6, { du: 0, dv: 3.4 }, 'img:assets/village-town/buildings/house-02.webp', 480),
        ST('guild', 'สำนักใหญ่สมาคม', 'at:guild', -8.5, -5, 3, 2.6, { du: 3.4, dv: 0 }, 'img:assets/village-town/buildings/house-03.webp', 460),
        ST('museum', 'พิพิธภัณฑ์', 'at:museum', 8.5, -5, 2.6, 2.4, { du: -3.2, dv: 0 }, 'img:assets/objects/house-01.webp', 440),
        ST('tower', 'ลานหอคอยเวท', 'at:tower', 8.5, 2.5, 1.2, 1.2, { du: -2, dv: 0 }, 'int:telescope', 200),
        ST('inn', 'โรงเตี๊ยมริมจัตุรัส', 'at:inn', -8.5, 3, 3.4, 3, { du: 3.6, dv: 0 }, 'img:assets/village-town/buildings/towns/lakenhold-inn.webp', 480, 'f3'),
        ST('shop', 'ร้านค้าในย่าน', ['at:shop', 'at:depot'], -3.5, 7.5, 2.6, 2.4, { du: 3, dv: 0 }, 'img:assets/village-town/buildings/towns/lakenhold-shop.webp', 420, 'm3'),
        ST('hall', 'ศาลาว่าการเมือง', 'at:hall', 4.5, 7.5, 1, .8, { du: -1.8, dv: 0 }, 'int:reg-desk', 200),
        ST('gate', 'ท่าเรือข้ามฟาก', 'at:gate', 11, 8.6, 1.4, 1, { du: -1.8, dv: 0 }, 'decor:v1-rowboat', 240),
        board(-2.5, -3),
        ST('rest', 'น้ำพุกลางจัตุรัส', 'at:rest', 0, 1.5, 2.4, 2.4, { du: 0, dv: 3 }, 'vt:fountain.png', 420),
        people(3.5, -2.5, 'ลานจัตุรัส')
      ],
      props: [P('img:assets/village-town/props/angel-statue.webp', 4.6, -7.4, .8), P('int:statue', 10.6, -1.4, .8), P('decor:lamp-post', -3.6, -1.4, .5), P('decor:lamp-post', 3.6, -1.4, .5), P('decor:lamp-post', -3.6, 5, .5), P('decor:lamp-post', 3.6, 5, .5),
        P('decor:bench', -4.4, 1.5), P('decor:bench', 4.4, 1.5), P('decor:flower-bed', -11, 0), P('decor:flower-bed', 11, 5.2), P('decor:banner-pole', -3.8, 10.2, .62), P('decor:banner-pole', 3.8, 10.2, .62),
        P('img:assets/village-town/props/flower-urn.webp', -5.4, -7.8), P('int:astrolabe-table', 10.4, 4.4, .8), P('img:assets/village-town/nature/tree-round.webp', -11.4, 9.6)] },
    [key('thornwatch')]: { name: 'ธอร์นวอตช์', sub: 'ค่ายชายป่าของสมาคม · ประตูไม้เปิดออกสู่ป่าใหญ่ทางตะวันออก', kind: 'town', town: 'thornwatch', temp: true,
      floor: { w: 12, d: 11, tex: 'soil', walls: false }, exit: { u: 0, v: 10.4 },
      stations: [
        ST('gate', 'ประตูชายป่า', 'at:gate', 0, -8, 3.4, 1.4, { du: 0, dv: 2.6 }, 'decor:v1-town-gate-timber', 520),
        ST('lodge', 'ที่พักพรานนำทาง', 'at:lodge', -8.5, -4.5, 2, 1.6, { du: 3, dv: 0 }, 'decor:trail-map-shelter', 340),
        ST('fire', 'กองไฟเล่าเรื่อง', ['at:fire', 'at:rest'], 0, 0.5, 1, 1, { du: 0, dv: 1.8 }, 'int:fire-pit', 180),
        ST('inn', 'โรงเตี๊ยมพราน', 'at:inn', 8.5, -4, 3.4, 3, { du: -3.6, dv: 0 }, 'img:assets/village-town/buildings/towns/thornwatch-inn.webp', 460, 'f1'),
        ST('shop', 'แผงเสบียง', 'at:shop', 8.5, 4, 2, 1.6, { du: -2.8, dv: 0 }, 'decor:market-stall-red', 300, 'm1'),
        ST('hall', 'บ้านผู้ดูแลค่าย', 'at:hall', -8.5, 4, 2.6, 2.4, { du: 3.2, dv: 0 }, 'img:assets/objects/house-01.webp', 420),
        board(-3.5, -3),
        people(4, 6.5, 'ลานค่าย')
      ],
      props: [P('decor:trail-tent', -10.6, 0, .8), P('decor:trail-tent', 10.8, 8.6, .7), P('decor:trail-watch-platform', 10.8, -9), P('decor:trail-cairn', -5, -8.6), P('decor:trail-milestone', 5, -8.6),
        P('decor:bench', -1.8, 2.6), P('decor:bench', 1.8, 2.6), P('decor:woodpile', -10.8, 8.6), P('decor:v1-chopping-block', -6, 8.4), P('decor:signpost', 3, 9.6),
        P('img:assets/village-town/nature/w1-oak-grove.webp', -11.2, -9.4), P('img:assets/village-town/nature/w1-fir-tree.webp', 11.4, -1.6), P('img:assets/village-town/nature/pine.webp', -11.6, -5.6),
        P('img:assets/village-town/nature/w1-oak-tree.webp', 11.6, 3), P('img:assets/tactics/props/log.webp', 4.4, 2.4, .8), P('img:assets/tactics/decor/fern.webp', -3, -6.6)] }
  };
  /* town-menu value → station anchor (js/world-map.js townVisit options) */
  const ANCHOR = {
    inn: 'at:inn', food: 'at:shop', pot: 'at:shop', trade: 'at:shop', hall: 'at:hall', rumor: 'at:board', event: 'at:board', people: 'at:people',
    'svc:st:news': 'at:board', 'svc:st:epilogue': 'at:board', 'svc:st:collar': 'at:rest', 'svc:st:collarTalk': 'at:rest', 'svc:st:feed': 'at:rest',
    'svc:mine': 'at:mine', 'svc:st:pit': 'at:mine', 'svc:st:finale': 'at:mine',
    'svc:st:camp': 'at:camp', 'svc:st:front': 'at:wall', 'svc:st:faith': 'at:faith', 'svc:st:army': 'at:depot', 'svc:st:trail': 'at:gate',
    'svc:bounty': 'at:guild', 'svc:tower': 'at:tower', 'svc:museum': 'at:museum', 'svc:st:circuit': 'at:museum', 'svc:blessing': 'at:temple', 'svc:ferry': 'at:gate',
    'svc:guide': 'at:lodge', 'svc:tales': 'at:fire', 'svc:st:ruin': 'at:gate'
  };
  /* v98.1284 · TODO §48.5d: who stands where — a person (story cast id, companion id, or a local's Thai name from js/settlements.js LOCALS) waits at the station of their work */
  const PERSON = { corvin: 'at:hall', helga: 'at:faith', darren: 'at:mine', mierris: 'at:fire', lorrik: 'at:gate', ingrid: 'at:camp', torben: 'at:camp', luna: 'at:inn', hugo: 'at:inn', finn: 'at:inn',
    'โบดิล': 'at:mine', 'เทลมา': 'at:shop', 'อาจารย์ซีลัส': 'at:tower', 'ท่านหญิงโอเดตต์': 'at:museum', 'จ่าฮาโรลด์': 'at:gate', 'เรนัลด์': 'at:hall', 'ไอวี': 'at:lodge', 'ผู้กองโรว์แลนด์': 'at:wall', 'โทบี': 'at:camp',
    'แม่ทัพเฝ้าด่าน': 'at:hall', 'ช่องกำแพงเหนือ': 'at:wall', 'ยามเวรเช้า': 'at:board', 'คนขายชาข้างประตู': 'at:shop', 'ยามเวรดึก': 'at:inn', 'หญิงขายเทียน': 'at:temple', 'ห้องเก็บของยาม': 'at:hall', 'บรัมบนบันไดหิน': 'at:rest', 'รูปวาดบนกระดานค่าหัว': 'at:board', 'เซอร์ดาร์เรนหน้าปากเหมือง': 'at:mine', 'สมุดรายงานเวร': 'at:hall', 'กองไฟหลังออกเวร': 'at:rest', 'บรัมหน้าประตูเหนือ': 'at:gate', 'บรัมหน้าปากเหมือง': 'at:mine', 'อัศวินเหมืองใต้กำแพง': 'at:wall', 'เคียร์หน้าค่ายอัศวิน': 'at:hall', 'เคียร์ที่บันไดลานใต้ดิน': 'at:mine', 'เซอร์ดาร์เรนที่บันไดลานใต้ดิน': 'at:mine', 'ทายาทพ่อค้าหน้าโรงเก็บของ': 'at:shop', 'คนส่งจดหมายจากเหนือ': 'at:board', 'ซิกริดกับซองจดหมาย': 'at:rest', 'ซิกริดหน้าประตูใหญ่': 'at:gate', 'แผงของเก่าในธอร์นวอตช์': 'at:shop', 'เบิร์กหน้าทางป่าหลังเหมือง': 'at:mine', 'ห้องพักของลูน่า': 'at:inn', 'ห้องเอกสารของชอราซา': 'at:hall', 'ลูน่ากลางกองกระดาษ': 'at:museum', 'เส้นหมึกที่ปากเหมือง': 'at:mine', 'ซอยหลังบ้านเจ้าเมือง': 'at:hall', 'คนหมวกเขียวที่ท่าเรือ': 'at:gate', 'คนที่ล้อมนาเดียอยู่ริมน้ำพุ': 'at:people', 'ลานเกวียนของเกรเวน': 'at:depot', 'คนงานที่ยังอยู่ใต้เหมือง': 'at:mine', 'ปีกหอสมุดที่ไหม้': 'at:tower', 'ทางขึ้นเชิงเขาเท็กเซีย': 'at:gate', 'เตาหลอมเก่าเชิงเขา': 'at:gate', 'ช่องเขาที่คนอพยพผ่าน': 'at:lodge', 'จุดรักษาหน้าเหมือง': 'at:mine', 'โต๊ะของมิลในโรงเตี๊ยม': 'at:inn', 'ทางเกวียนหน้าเหมือง': 'at:mine', 'โบดิลกับกองประตูตู้': 'at:rest',   /* v98.1772 · Bram's first part (js/side-quests.js bram*): the page is given to him or kept by walking to one of two people */
    'หัวหน้าคนตัดไม้': 'at:hall', 'ยายท้ายหมู่บ้าน': 'at:rest' };   /* v98.1641 · far apart: the paint tin is given by walking to one of them (js/side-quests.js redOld / redNew) */
  /* v98.1353 · TODO 48.15 TB4: every other town is GENERATED by js/town-builder.js from its spec + the READY pictures (TW.builder is set by TownBuilder.install) — a hand-edited copy (place-maps-v1) still wins */
  const gen = t => { try { return root.TownWalkMaps.builder?.canBuild(t) ? root.TownWalkMaps.builder.build(t) : null } catch (e) { return null } };
  const has = t => TOWNS.includes(t) || !!(root.TownWalkMaps && root.TownWalkMaps.builder?.canBuild(t));
  /* the map the player will see: the creator's edited copy (place-maps-v1) first, else the default here */
  function mapOf(t) { try { const all = JSON.parse(root.localStorage?.getItem('place-maps-v1') || '{}') || {}; if (all[key(t)]?.stations?.length) return all[key(t)] } catch (e) { } return MAPS[key(t)] || gen(t) || null }
  /* an option with no station of its anchor in this map goes to the notice board (never lost) */
  function anchor(value, t, map) {
    const m = map || mapOf(t), a = ANCHOR[value] || 'at:board';
    const there = x => (m?.stations || []).some(s => (s.actions || []).includes(x));
    return there(a) ? a : there('at:board') ? 'at:board' : ((m?.stations || [])[0]?.actions || [])[0] || a;
  }
  /* a person's station: their own (PERSON) when this map has it, else the people's square */
  function person(who, name, t, map) {
    const m = map || mapOf(t), there = x => (m?.stations || []).some(s => (s.actions || []).includes(x));
    const a = PERSON[who] || PERSON[name]; return a && there(a) ? a : anchor('people', t, m);
  }
  /* the map WITHOUT hand edits (the engine's DEFAULTS): 'm-<town>-square' → hand-made default or the generated one */
  const defaultOf = place => { const m = /^m-([a-z]+)-square$/.exec(place || ''); return m ? (MAPS[place] || gen(m[1]) || null) : null };
  root.TownWalkMaps = { TOWNS, MAPS, ANCHOR, PERSON, key, has, mapOf, defaultOf, anchor, person, builder: null };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TownWalkMaps;
})(typeof window !== 'undefined' ? window : globalThis);
