/* v98.1648 · GEAR AND CARDS FROM THE BOSSES (values: proposal doc set 2 and 3, approved by the owner 25 Dec 2026 "ตามที่เสนอเลย").
   What a boss leaves depends on how the fight ended: each ending gives something of about the same worth, so nobody has to kill for loot.
   Read from flags only (js/side-quests.js 'sq_…' · the ice queen's lair), never from the fight itself: a save that finished a quest before this version gets its piece too.
   v.bossGear[key] = 1 once handed over, so nothing comes twice (also when the piece was sold).
     due(g, { queen })    → the list still owed
     settle(g, { queen }) → hands it over and returns [{ kind:'gear'|'good'|'card', id, name, text }] for the page to tell
   Dungeon cards were left there by people (canon: monsters never carry cards) and are the same for every ending. */
(function (root) {
  'use strict';
  const fl = (g, k) => { try { return root.SideQuests?.flag(g, k) } catch (e) { return null } };
  const LIST = [
    { key: 'oldHeart', good: 'oldHeart', on: g => fl(g, 'boss') === 'fell', text: 'แก่นไม้จากเจ้าไม้เฒ่า ให้ช่างตีเป็นไม้เท้าหรือธนูได้อย่างใดอย่างหนึ่ง' },
    { key: 'oldSprig', gear: 'oldSprig', on: g => fl(g, 'boss') === 'shore', text: 'กิ่งอ่อนที่เจ้าไม้เฒ่าปล่อยให้หลุดจากราก' },
    { key: 'banditAxe', gear: 'banditAxe', on: g => fl(g, 'millEnd') === 'law', text: 'ทหารไม่ได้ขอคืน หัวหน้าโจรก็ไม่ขอ' },
    { key: 'millerVest', gear: 'millerVest', on: g => fl(g, 'millEnd') === 'repay', text: 'หัวหน้าโจรถอดเสื้อช่างโม่ตัวเก่าให้ก่อนขึ้นเกวียน' },
    { key: 'keeperMaul', gear: 'keeperMaul', on: g => fl(g, 'lake') === 'fell', text: 'ข้อหินของผู้เฝ้าที่ยังไม่แตก ต่อด้ามแล้วใช้เป็นค้อนได้' },
    { key: 'calmCrystal', gear: 'calmCrystal', on: g => fl(g, 'lake') === 'sluice', text: 'ผลึกดวงเดียวที่หล่นลงมาตอนน้ำนิ่ง แล้วยังไม่ดับ' },
    { key: 'yetiPike', gear: 'yetiPike', on: g => fl(g, 'north') === 'fell', text: 'เขาข้างที่หักของเยติจ่าฝูง ต่อเข้ากับด้ามหอกในคลังของป้อม' },
    { key: 'fireCloak', gear: 'fireCloak', on: g => fl(g, 'north') === 'fire', text: 'ผ้าคลุมของคนเฝ้าไฟรุ่นก่อน แขวนอยู่ข้างเตาใบที่สาม' },
    { key: 'shrineRapier', gear: 'shrineRapier', on: (g, o) => !!o.queen, text: 'ดาบถวายของศาลหิมะ ปักอยู่ในน้ำแข็งหลังบัลลังก์' },
    { key: 'c:propRoot', card: 'propRoot', on: g => !!fl(g, 'boss'), text: 'แผ่นการ์ดของช่างเหมืองรุ่นเก่า เสียบอยู่ในไม้ค้ำ' },
    { key: 'c:sackSwing', card: 'sackSwing', on: g => !!fl(g, 'millEnd'), text: 'แผ่นการ์ดของคนโม่แป้ง ลืมไว้ในคลังกระสอบ' },
    { key: 'c:gateWave', card: 'gateWave', on: g => !!fl(g, 'lake'), text: 'แผ่นการ์ดของคนเฝ้าประตูน้ำรุ่นก่อน อยู่ในกล่องหิน' },
    { key: 'c:yardGust', card: 'yardGust', on: g => !!fl(g, 'north'), text: 'แผ่นการ์ดของทหารที่เคยประจำป้อม อยู่ใต้เตียงในโรงนอน' }
  ];
  const due = (g, o = {}) => { const v = g?.village; if (!v) return []; const had = v.bossGear || {}; return LIST.filter(x => !had[x.key] && x.on(g, o)) };

  function giveGear(g, id) {
    const r = root.Progression?.ZONE_RECIPES?.[id]; if (!r) return false;
    const inv = g.inventory ||= [], next = Math.max(g.nextId || 1, 1 + inv.reduce((m, x) => Math.max(m, +x.id || 0), 0));
    inv.push({ id: next, kind: r.kind, recipe: id, quality: ['armor', 'trinket', 'offhand'].includes(r.kind) ? 1 : 3 }); g.nextId = next + 1; return true;
  }
  /* the game page (this frame or a parent) owns the collection and the "new card" scene */
  function gamePage() { let w = root; for (let i = 0; i < 5; i++) { try { if (w.StarterKit?.unlock) return w } catch (e) { return null } let p; try { p = w.parent } catch (e) { return null } if (!p || p === w) return null; w = p } return null }
  function giveCard(g, id, text) {
    const w = gamePage(), v = g.village;
    if (w) { w.StarterKit.unlock([{ group: 'combat', id, n: 1 }], { kicker: 'พบในดันเจี้ยน', text: text + ' · เพิ่มเข้าคอลเลกชันแล้ว' })?.catch?.(() => { }); return true }
    if (v.cardPool) { const p = v.cardPool.combat ||= {}; p[id] = (p[id] || 0) + 1 }   /* a page opened on its own · a save without cardPool owns every card already */
    return true;
  }
  function settle(g, o = {}) {
    const out = [];
    for (const x of due(g, o)) {
      const v = g.village; let name = '';
      if (x.gear) { if (!giveGear(g, x.gear)) continue; name = root.Progression.ZONE_RECIPES[x.gear].name }
      else if (x.good) { const b = v.bag ||= {}; b[x.good] = (b[x.good] || 0) + 1; name = root.ADVENTURE_DATA?.GOODS?.[x.good]?.name || 'แก่นไม้เฒ่า' }
      (v.bossGear ||= {})[x.key] = 1;
      if (x.card) { giveCard(g, x.card, x.text); name = 'การ์ด' + (root.TacticsDecks?.COMBAT?.[x.card]?.name || CARD_NAME[x.card]) }
      out.push({ kind: x.gear ? 'gear' : x.good ? 'good' : 'card', id: x.gear || x.good || x.card, name, text: x.text });
    }
    return out;
  }
  const CARD_NAME = { propRoot: 'รากค้ำยัน', sackSwing: 'เหวี่ยงกระสอบ', gateWave: 'คลื่นประตูน้ำ', yardGust: 'ลมกวาดลาน' };   /* the world map does not load the card list */
  const api = { LIST, due, settle };
  root.BossGear = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
