/* v98.1600 · TOWN FOLK — the unnamed townspeople who make a town busy (user, 24 Dec 2026: "npc ในเมืองเดินกันขวักไขว่ มีโป่งพูด มี emoji อารมณ์บนหัว").
   27 painted looks = pictures assets/village-town/npc/folk01 … folk27 (SW + NE, stand + 12 walking pictures, 9 for NE where `ne` says so; SE / NW are the mirrored ones), drawn by js/villager-draw.js.
   Their colours are already softer than the named characters', so the people of the story stand out (that is baked into the pictures: no canvas filter per frame).
   Fernvale: roster() adds them to the villagers. Tal'Chor's other towns: js/town-people.js dresses its unnamed crowd with look(). Other realms keep their own clothes (REALM_LOOK)
   until they have painted people of their own. They have no name and no talk window; what they say aloud is small talk only (no story, no canon).
   Pure (no DOM): tools/test-town-folk.cjs.  API: TownFolk.{ LOOKS, sprite, look, roster, line, emoji, COUNT } */
(function (root) {
  'use strict';
  /* look → the named character whose size it shares (js/villager-draw.js `like`: same body, other clothes / head) */
  const LIKE = ['mother', 'mother', 'mother', 'mother', 'mira', 'mira', 'mira', 'ella', 'ella', 'tess', 'tess', 'hilda', 'hilda', 'hilda', 'may', 'may', 'lin', 'lin', 'oren', 'oren', 'oren', 'oren', 'graven', 'graven', 'graven', 'berg', 'berg'];
  /* v98.1623 · these people got smaller heads and a new size factor; the townspeople's pictures did not change, so they keep the old factor under their own key */
  const SIZE = { mother: 'folk-mother', ella: 'folk-ella', tess: 'folk-tess', mira: 'folk-mira', may: 'folk-may', graven: 'folk-graven' };
  const LOOKS = LIKE.map((like, i) => ({ id: 'folk' + String(i + 1).padStart(2, '0'), like, size: SIZE[like] || like, old: like === 'lin', ne: like === 'mira' ? 9 : 12 }));
  const COUNT = { fernvale: 24, village: 18, town: 22, city: 26 };   /* per map · with the named people it stays under the 48 characters js/town3d/actors3d.js draws */
  const LINES = {
    morning: ['สวัสดีตอนเช้า', 'สายแล้ว ๆ', 'ขนมปังร้อน ๆ หอมจัง'],
    day: ['ขอทางหน่อยจ้า!', 'วันนี้อากาศดีจัง', 'ลืมซื้อเกลืออีกแล้ว', 'เดี๋ยวแวะน้ำพุก่อน', 'ใครเห็นแมวข้าบ้าง?', 'วันนี้คนเยอะจริง ๆ'],
    evening: ['กลับบ้านกันเถอะ', 'วันนี้เหนื่อยจัง', 'เย็นนี้กินอะไรดีนะ']
  };
  const EMOJI = ['😊', '🎵', '💭', '😄', '🤔', '🥰', '😩', '👋'];
  const pick = (a, r) => a[Math.floor(r * a.length) % a.length];
  const sprite = i => LOOKS[((i % LOOKS.length) + LOOKS.length) % LOOKS.length];
  /* 7 is coprime with 27: neighbours in the list never share a body, and nobody repeats before 27 people */
  const look = (i, base = 0) => ({ sprite: sprite(base + i * 7).id });
  const roster = n => Array.from({ length: n ?? COUNT.fernvale }, (_, i) => { const L = sprite(i * 7); return { id: 'folk-' + i, name: 'ชาวเมือง', role: 'ชาวเมือง', home: 'square', stops: [], look: { sprite: L.id }, speed: L.old ? .62 : .85 + (i * 5 % 9) * .045, folk: true, crowd: true, mute: true, lines: { morning: [], day: [], evening: [] } } });
  const line = (period, r = Math.random()) => pick(period === 'night' || period === 'evening' ? LINES.evening : r < .5 ? LINES[period] || LINES.day : LINES.day, r * 2 % 1);
  const emoji = (r = Math.random()) => pick(EMOJI, r);
  root.TownFolk = { LOOKS, LINES, EMOJI, COUNT, sprite, look, roster, line, emoji };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TownFolk;
})(typeof window !== 'undefined' ? window : globalThis);
