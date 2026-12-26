/* v98.1484 · TOWN PEOPLE — who walks in a town on the Fernvale-type map (village-town.html?town=<id>) (TODO 48.15 TB6).
   Before this file the town page ran Fernvale's NPC Life, so Fernvale's villagers (Ren, Dork, Pip …) walked the streets of every other town.
   Now, on a town map (TownMaps.on), js/town-npcs.js takes its roster from here instead:
     • NAMED LOCALS (tier 2) = Settlements.LOCALS[town] (+ their permanent id Settlements.LOCAL_ID) — no new people, no new lines. Each one lives in a real house of the
       map and spends the day at the station of their work (TownWalkMaps.person: the gate guard at the gate, the archaeologist at the museum …, else the people's square),
       standing OUTSIDE it so the player can find them. Talking to one in the game opens the world map's own talk of that person (the 'talk:N' option: Mind.talkLocal —
       memory, no repeats, the knowledge gate); outside the game the page shows their own LOCALS lines. They appear only in the district that holds their station.
     • CROWD (tier 3 · unnamed · no lines — the approved standard docs/TOWN-BUILDER-STANDARD-TH.md TB6: "unnamed crowd by town size, without writing lines") —
       the trades and clothes come from the APPROVED realm sheets of docs/ART-DIRECTION-SETTLEMENTS-TH.md (ข้อ 3 "ผู้คน"). Each lives in a house of the map, walks between
       the places that fit the trade and the square, goes home at night. They cannot be talked to (the role shows on hover only).
   Pure (no DOM): tools/test-town-people.cjs.  API: TownPeople.{ roster(tmap, town), CROWD, REALM_LOOK, count(town, district) } */
(function (root) {
  'use strict';
  const hash = (s, k) => { let h = 2166136261 ^ k; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296 };
  /* crowd size per map (one district of a capital is one map) — the standard asks a capital for "≥ 40 named + crowd": the crowd fills, the named people come from LOCALS */
  const COUNT = { village: 6, town: 8, city: 10 };
  /* Tal'Chor's towns and Palfren: a painted crowd (js/town-folk.js); the other realms wait for painted people in their own clothes */
  const FOLK = realm => realm === 'aldren' || root.TownFolk?.REALMS[realm] ? root.TownFolk || null : null;
  const count = (town, district) => { const S = root.Settlements?.SETTLEMENTS?.[town]; return (S && FOLK(S.realm)?.COUNT[S.size]) ?? COUNT[S?.size] ?? 6 };
  /* the realm's trades (docs/ART-DIRECTION-SETTLEMENTS-TH.md R1–R6 "อาชีพเด่น") · where each trade likes to be (place kinds of the town map) */
  const CROWD = {
    aldren: [['ช่างเหล็ก', 'shop'], ['ชาวนา', 'square'], ['คนตัดไม้', 'square'], ['คนเลี้ยงสัตว์', 'square'], ['เสมียน', 'hall']]   /* ทหารเกณฑ์ · ผู้ลี้ภัยจากทางเหนือ (also on the sheet) are left out: they belong to the war stages (W6 / no speaking ahead) */,
    frostmere: [['ทหารรักษาการณ์', 'gate'], ['คนตีระฆัง', 'hall'], ['ช่างหิน', 'square'], ['คนลากเลื่อน', 'shop'], ['พรานขนสัตว์', 'inn']],
    lakeState: [['คนเก็บค่าผ่าน', 'gate'], ['คนคุมโซ่', 'gate'], ['คนเรือ', 'square'], ['ช่างเรือ', 'shop'], ['ชาวประมงน้ำจืด', 'square'], ['เสมียนท่า', 'hall']],
    westPlains: [['พ่อค้าคาราวาน', 'shop'], ['คนเลี้ยงสัตว์ลาก', 'square'], ['ช่างล้อ', 'shop'], ['คนคุมสัญญา', 'hall'], ['ผู้คุ้มกันคาราวาน', 'inn']],
    riverConf: [['ชาวนาข้าว', 'square'], ['คนทำไร่องุ่น', 'square'], ['คนทำไวน์', 'inn'], ['คนเรือขนส่ง', 'shop'], ['คนดูแลยุ้ง', 'hall'], ['ผู้ดูแลศาลเจ้า', 'hall']],
    saltHaven: [['พ่อค้าสภา', 'hall'], ['คนงานท่า', 'square'], ['คนตากปลา', 'square'], ['คนทำเกลือ', 'shop'], ['เภสัชกร', 'shop'], ['นายหน้า', 'inn'], ['ลูกเรือ', 'inn']]
  };
  /* clothes by realm (same sheets, ข้อ 3 "ผู้คน") → VillagerDraw look: coats · aprons/sashes · hats */
  const REALM_LOOK = {
    aldren: { coat: ['#d9c9a3', '#8a6a45', '#4f6b3a', '#6f5a3e'], apron: ['#3d5a8a', '#8a5a34', null], hat: ['none', 'cap', 'scarf'], hatCol: ['#3d5a8a', '#6a4a2a'] },
    frostmere: { coat: ['#6e6a66', '#4a3a2e', '#5a5048'], apron: ['#7a2a24', null], hat: ['hood', 'cap'], hatCol: ['#5a4a3e', '#7a2a24'] },
    lakeState: { coat: ['#5f9a8a', '#e6eee8', '#4f7f76'], apron: ['#e6eee8', null], hat: ['straw', 'none'], hatCol: ['#cdb98a'] },
    westPlains: { coat: ['#e6d8b8', '#d8c8a0', '#c9b48a'], apron: ['#c0392b', '#e0a020', '#2a7a8a'], hat: ['scarf'], hatCol: ['#efe4cc', '#d8c8a0'] },
    riverConf: { coat: ['#9a4a32', '#6a2f4a', '#b5653f'], apron: ['#6f8a3a', '#e8dcc0'], hat: ['straw', 'none'], hatCol: ['#d8c08a'] },
    saltHaven: { coat: ['#2f3a4a', '#e8e4dc', '#3a4a6a', '#6a3a3a'], apron: ['#e8e4dc', null], hat: ['bandana', 'scarf', 'none'], hatCol: ['#b8463a', '#e8e4dc'] }
  };
  const HAIR = ['#3a2a1a', '#5a3a22', '#8a6a3a', '#2a2018', '#a0a0a0', '#c9862e'];
  const pick = (a, r) => a[Math.floor(r * a.length) % a.length];
  /* the kind of a place of the town map (from its anchors / id) */
  function kindOf(id, acts) {
    const a = (acts || []).join(' ');
    if (/^link-/.test(id)) return 'link'; if (/^npc-house/.test(id)) return 'house'; if (id === 'square') return 'square';
    if (/at:(inn|lodge)/.test(a)) return 'inn'; if (/at:(shop|depot|guild)/.test(a)) return 'shop'; if (/at:(hall|temple|museum|tower|faith)/.test(a)) return 'hall';
    if (/at:(gate|wall|mine)/.test(a)) return 'gate'; if (/at:(people|board|rest|fire|camp)/.test(a)) return 'square';
    return 'other';
  }
  function roster(tmap, town) {
    if (!tmap || !town) return [];
    const places = (tmap.base || []).map(b => ({ id: b[0], name: b[1], kind: kindOf(b[0], tmap.acts?.[b[0]]) })), out = [];
    /* homes: the houses of the map · a map without houses (the hand-made main district of lakenhold) → they come from the other districts (the district gates) or the buildings */
    let houses = places.filter(p => p.kind === 'house'); if (!houses.length) houses = places.filter(p => p.kind === 'link'); if (!houses.length) houses = places.filter(p => ['inn', 'shop', 'hall'].includes(p.kind));
    if (!houses.length) return out;
    const of = k => places.filter(p => p.kind === k).map(p => p.id), seed = town + '~' + (tmap.district || ''), R = k => hash(seed, k);
    const ST = root.Settlements, realm = ST?.SETTLEMENTS?.[town]?.realm || 'aldren', trades = CROWD[realm] || CROWD.aldren, LK = REALM_LOOK[realm] || REALM_LOOK.aldren;
    /* ---- named locals: their station (TownWalkMaps.person) must be in THIS map ---- */
    const TW = root.TownWalkMaps, full = (() => { try { return TW?.mapOf?.(town) || null } catch (e) { return null } })();
    (ST?.LOCALS?.[town] || []).forEach(([name, role, lines], i) => {
      let anchor = null; try { anchor = TW?.person?.(null, name, town, full) || 'at:people' } catch (e) { anchor = 'at:people' }
      const work = places.find(p => (tmap.acts?.[p.id] || []).includes(anchor)); if (!work) return;
      const id = ST.localId?.(town, name) || town + '.local' + i, r = k => hash(id, k), home = houses[Math.floor(r(1) * houses.length)].id;
      const look = { coat: pick(LK.coat, r(2)), apron: pick(LK.apron, r(3)), hair: pick(HAIR, r(4)), hat: /ทหาร|จ่า|ยาม|ผู้กอง/.test(role) ? 'helm' : pick(LK.hat, r(5)), hatCol: pick(LK.hatCol, r(6)), longHair: /ท่านหญิง|ป้า|นาง|แม่/.test(name + role) };
      out.push({ id, name, role, home, stops: [work.id, work.id, 'square'], stand: [work.id, 'square'], pause: [40, 90], look, speed: .85, local: { town, name }, lines: { morning: [], day: [].concat(lines || []), evening: [] } });
    });
    /* ---- crowd ---- */
    const n = count(town, tmap.district);
    for (let i = 0; i < n; i++) {
      const folk = FOLK(realm), dressed = folk && folk.look(i, Math.floor(R(5) * folk.SPAN), realm), [role, likes] = trades.find(t => t[0] === dressed?.role) || pick(trades, R(10 + i)), r = k => R(100 + i * 17 + k), home = houses[Math.floor(r(1) * houses.length)].id;
      const fav = of(likes).length ? of(likes) : of('square'), other = [...of('shop'), ...of('inn'), ...of('hall'), ...of('square')].filter(x => !fav.includes(x));
      const stops = [pick(fav, r(2)), 'square', ...(other.length && r(3) < .6 ? [pick(other, r(4))] : []), ...(of('link').length && r(5) < .35 ? [pick(of('link'), r(6))] : [])];
      const look = { coat: pick(LK.coat, r(7)), apron: pick(LK.apron, r(8)), hair: pick(HAIR, r(9)), hat: /ทหาร|รักษาการณ์/.test(role) ? 'helm' : pick(LK.hat, r(10)), hatCol: pick(LK.hatCol, r(11)), longHair: r(12) < .45, beard: r(13) < .25 ? pick(HAIR, r(14)) : undefined };
      if (look.apron === look.coat) look.apron = null;
      if (dressed) look.sprite = dressed.sprite;
      out.push({ id: 'crowd-' + (tmap.district || 'main') + '-' + i, name: role, role, home, stops, stand: ['square', ...of('link').filter(x => x !== home)], look, speed: .8 + r(15) * .45, crowd: true, folk: !!folk, mute: true, lines: { morning: [], day: [], evening: [] } });
    }
    return out;
  }
  root.TownPeople = { roster, CROWD, REALM_LOOK, COUNT, count, kindOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TownPeople;
})(typeof window !== 'undefined' ? window : globalThis);
