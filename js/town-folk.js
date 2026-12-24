/* v98.1631 · TOWN FOLK — the unnamed townspeople of Fernvale and Tal'Chor's towns. EMPTY FOR NOW: nobody walks from here until new pictures are approved.
   The first set (v98.1600, folk01 … folk27) wore the heads and bodies of the named characters in other colours, so the streets looked full of copies; Arze had it taken out (24 Dec 2026).
   Its pictures are in the history of agrenor-assets (commit 1379a53b).
   The second set (v98.1624, tf01 … tf10) put shop-staff heads on those bodies; Arze found the proportions wrong and had it taken out the same day (commit aab22f5e; its generator tools/characters/townsfolk.py is in the history of this repository).
   What stays here is what a new set needs: the list of looks, the crowd sizes, the small talk. How they walk and speak is in js/town-npcs.js (folkStep, folkSay).
   To fill the streets again: put the looks in LOOKS ({ id, size, old, ne } — id = picture folder in assets/village-town/npc/, size = key of its size factor in js/character-scale-adjust-data.js, ne = number of NE walking pictures) and set COUNT.
   With no looks, roster() is empty and Tal'Chor's towns have no crowd. Other realms are not touched: js/town-people.js draws theirs in code.
   Pure (no DOM): tools/test-town-folk.cjs.  API: TownFolk.{ LOOKS, sprite, look, roster, line, emoji, COUNT } */
(function (root) {
  'use strict';
  const LOOKS = [];
  const COUNT = { fernvale: 0, village: 0, town: 0, city: 0 };   /* people per map (the first set had 24 · 18 · 22 · 26) · with the named people it must stay under the 48 characters js/town3d/actors3d.js draws */
  const LINES = {
    morning: ['สวัสดีตอนเช้า', 'สายแล้ว ๆ', 'ขนมปังร้อน ๆ หอมจัง'],
    day: ['ขอทางหน่อยจ้า!', 'วันนี้อากาศดีจัง', 'ลืมซื้อเกลืออีกแล้ว', 'เดี๋ยวแวะน้ำพุก่อน', 'ใครเห็นแมวข้าบ้าง?', 'วันนี้คนเยอะจริง ๆ'],
    evening: ['กลับบ้านกันเถอะ', 'วันนี้เหนื่อยจัง', 'เย็นนี้กินอะไรดีนะ']
  };
  const EMOJI = ['😊', '🎵', '💭', '😄', '🤔', '🥰', '😩', '👋'];
  const pick = (a, r) => a[Math.floor(r * a.length) % a.length];
  const sprite = i => LOOKS[((i % LOOKS.length) + LOOKS.length) % LOOKS.length];
  /* steps of 7: neighbours in the list do not share a body (the number of looks must not be a multiple of 7, or people repeat early) */
  const look = (i, base = 0) => ({ sprite: sprite(base + i * 7).id });
  const roster = n => !LOOKS.length ? [] : Array.from({ length: n ?? COUNT.fernvale }, (_, i) => { const L = sprite(i * 7); return { id: 'folk-' + i, name: 'ชาวเมือง', role: 'ชาวเมือง', home: 'square', stops: [], look: { sprite: L.id }, speed: L.old ? .62 : .85 + (i * 5 % 9) * .045, folk: true, crowd: true, mute: true, lines: { morning: [], day: [], evening: [] } } });
  const line = (period, r = Math.random()) => pick(period === 'night' || period === 'evening' ? LINES.evening : r < .5 ? LINES[period] || LINES.day : LINES.day, r * 2 % 1);
  const emoji = (r = Math.random()) => pick(EMOJI, r);
  root.TownFolk = { LOOKS, LINES, EMOJI, COUNT, sprite, look, roster, line, emoji };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TownFolk;
})(typeof window !== 'undefined' ? window : globalThis);
