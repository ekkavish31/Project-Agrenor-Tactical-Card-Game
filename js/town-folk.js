/* v98.1624 · TOWN FOLK — the unnamed townspeople of Fernvale and Tal'Chor's towns (user, 24 Dec 2026: heads of the shop and guild staff, other hair / skin / hats, light faded clothes, never the face of a named character).
   10 painted looks = pictures assets/village-town/npc/tf01 … tf10 (SW + NE, stand + 12 walking pictures, 9 for NE where `ne` says so; SE / NW are the mirrored ones), drawn by js/villager-draw.js, made by tools/characters/townsfolk.py
   at the art master's size (330 px = 1.70 m), so their size setting is the same for all: js/character-scale-adjust-data.js tf01 … tf10 = 1.6 / 1.45.
   They replace the first set (v98.1600, folk01 … folk27), which wore the heads of the named characters.
   Fernvale: roster() adds them to the villagers. Tal'Chor's other towns: js/town-people.js dresses its unnamed crowd with look(). Other realms keep their code-drawn crowd (REALM_LOOK).
   Never more people on a map than looks: nobody meets their double. They have no name and no talk window; what they say aloud is small talk only (no story, no canon).
   Pure (no DOM): tools/test-town-folk.cjs.  API: TownFolk.{ LOOKS, sprite, look, roster, line, emoji, COUNT } */
(function (root) {
  'use strict';
  const LOOKS = [12, 9, 12, 12, 12, 12, 12, 12, 12, 12].map((ne, i) => { const id = 'tf' + String(i + 1).padStart(2, '0'); return { id, like: id, old: false, ne } });
  const COUNT = { fernvale: 10, village: 8, town: 10, city: 10 };   /* per map, at most LOOKS.length · with the named people it stays under the 48 characters js/town3d/actors3d.js draws */
  const LINES = {
    morning: ['สวัสดีตอนเช้า', 'สายแล้ว ๆ', 'ขนมปังร้อน ๆ หอมจัง'],
    day: ['ขอทางหน่อยจ้า!', 'วันนี้อากาศดีจัง', 'ลืมซื้อเกลืออีกแล้ว', 'เดี๋ยวแวะน้ำพุก่อน', 'ใครเห็นแมวข้าบ้าง?', 'วันนี้คนเยอะจริง ๆ'],
    evening: ['กลับบ้านกันเถอะ', 'วันนี้เหนื่อยจัง', 'เย็นนี้กินอะไรดีนะ']
  };
  const EMOJI = ['😊', '🎵', '💭', '😄', '🤔', '🥰', '😩', '👋'];
  const pick = (a, r) => a[Math.floor(r * a.length) % a.length];
  const sprite = i => LOOKS[((i % LOOKS.length) + LOOKS.length) % LOOKS.length];
  /* steps of 7 mix women and men, and nobody repeats within one round (the number of looks must not be a multiple of 7) */
  const look = (i, base = 0) => ({ sprite: sprite(base + i * 7).id });
  const roster = n => Array.from({ length: n ?? COUNT.fernvale }, (_, i) => { const L = sprite(i * 7); return { id: 'folk-' + i, name: 'ชาวเมือง', role: 'ชาวเมือง', home: 'square', stops: [], look: { sprite: L.id }, speed: L.old ? .62 : .85 + (i * 5 % 9) * .045, folk: true, crowd: true, mute: true, lines: { morning: [], day: [], evening: [] } } });
  const line = (period, r = Math.random()) => pick(period === 'night' || period === 'evening' ? LINES.evening : r < .5 ? LINES[period] || LINES.day : LINES.day, r * 2 % 1);
  const emoji = (r = Math.random()) => pick(EMOJI, r);
  root.TownFolk = { LOOKS, LINES, EMOJI, COUNT, sprite, look, roster, line, emoji };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TownFolk;
})(typeof window !== 'undefined' ? window : globalThis);
