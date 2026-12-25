/* v98.1633 · TOWN FOLK — the unnamed townspeople of Fernvale and Tal'Chor's towns. Nobody has a finished picture: the game puts each one together from parts (js/town-folk-kit.js).
   A person = a recipe: body · head · dress colour · hair colour · scarf colour. PAIRS = the body + head pairs that were looked at and fit; never put a body and a head together that are not in this list.
   VARIANTS = the same ten people in other colours, one variant per town, so towns do not look alike. Variant 0 = the colours Arze approved (Fernvale). Within a map nobody shares a body + head pair.
   To add a person: a new line in PAIRS (after looking at it), new parts with tools/characters/townsfolk/kit.py. Rules from Arze: pale, a little pastel, never grey-black · never Vera's head · short necks (seam = how far the head is moved, in pixels).
   Sets before this one, both taken out: folk01 … folk27 (v98.1600) and tf01 … tf10 (v98.1624), in the history of agrenor-assets (1379a53b, aab22f5e).
   How they walk and speak is in js/town-npcs.js (folkStep, folkSay). Other realms are not touched: js/town-people.js draws theirs in code.
   Pure (no DOM): tools/test-town-folk.cjs.  API: TownFolk.{ PAIRS, LOOKS, sprite, look, roster, line, emoji, COUNT } */
(function (root) {
  'use strict';
  const PAIRS = [
    { body: 'mother', head: 'tess', dress: 'blue', hair: 'gold', scarf: 'straw', seam: [0, 7] },
    { body: 'vera', head: 'mira', dress: 'mint', hair: 'black', scarf: 'cream' },
    { body: 'mira', head: 'may', dress: 'rose', hair: 'ash', scarf: 'pink' },
    { body: 'may', head: 'marta', dress: 'lavender', scarf: 'sky' },
    { body: 'marta', head: 'mother', dress: 'peach', hair: 'chestnut' },
    { body: 'hilda', head: 'tess', dress: 'sage', hair: 'copper', scarf: 'peach', seam: [0, 3] },
    { body: 'tess', head: 'hilda', dress: 'butter', hair: 'brown' },
    { body: 'ella', head: 'may', dress: 'teal', hair: 'umber', scarf: 'cream', seam: [0, 4] },
    { body: 'mother', head: 'ella', dress: 'lilac', hair: 'raven', scarf: 'straw', seam: [-1, 6] },
    { body: 'mira', head: 'ash', dress: 'salmon', hair: 'ginger', scarf: 'mint' }
  ];
  const DRESS = ['blue', 'mint', 'rose', 'lavender', 'peach', 'sage', 'butter', 'teal', 'lilac', 'salmon'], HAIR = ['gold', 'chestnut', 'brown', 'copper', 'umber'], SCARF = ['cream', 'straw', 'sky', 'pink', 'mint'], VARIANTS = 4;
  const recipe = (p, v) => { const P = PAIRS[p]; return !v ? P : { ...P, dress: DRESS[(p + v * 3) % DRESS.length], ...(P.hair && !['raven', 'black'].includes(P.hair) ? { hair: HAIR[(p + v * 2) % HAIR.length] } : {}), ...(P.scarf ? { scarf: SCARF[(p + v) % SCARF.length] } : {}) } };
  const LOOKS = Array.from({ length: VARIANTS * PAIRS.length }, (_, i) => ({ id: `kit${Math.floor(i / PAIRS.length)}-${i % PAIRS.length + 1}`, size: 'folkkit', recipe: recipe(i % PAIRS.length, Math.floor(i / PAIRS.length)) }));   /* size = key of the size factor in js/character-scale-adjust-data.js */
  const COUNT = { fernvale: 10, village: 8, town: 10, city: 10 };   /* people per map · never more than PAIRS · with the named people it must stay under the 48 characters js/town3d/actors3d.js draws */
  const LINES = {
    morning: ['สวัสดีตอนเช้า', 'สายแล้ว ๆ', 'ขนมปังร้อน ๆ หอมจัง'],
    day: ['ขอทางหน่อยจ้า!', 'วันนี้อากาศดีจัง', 'ลืมซื้อเกลืออีกแล้ว', 'เดี๋ยวแวะน้ำพุก่อน', 'ใครเห็นแมวข้าบ้าง?', 'วันนี้คนเยอะจริง ๆ'],
    evening: ['กลับบ้านกันเถอะ', 'วันนี้เหนื่อยจัง', 'เย็นนี้กินอะไรดีนะ']
  };
  const EMOJI = ['😊', '🎵', '💭', '😄', '🤔', '🥰', '😩', '👋'];
  const pick = (a, r) => a[Math.floor(r * a.length) % a.length];
  const sprite = (i, v = 0) => LOOKS[(v % VARIANTS) * PAIRS.length + i % PAIRS.length];
  /* person i of a town: steps of 7 (neighbours in the list do not share a body) · base = any whole number from the town's seed: it picks the colours and who comes first */
  const look = (i, base = 0) => ({ sprite: sprite(base + i * 7, 1 + base % (VARIANTS - 1)).id });
  const roster = (n = COUNT.fernvale) => Array.from({ length: n }, (_, i) => ({ id: 'folk-' + i, name: 'ชาวเมือง', role: 'ชาวเมือง', home: 'square', stops: [], look: { sprite: sprite(i * 7).id }, speed: .85 + (i * 5 % 9) * .045, folk: true, crowd: true, mute: true, lines: { morning: [], day: [], evening: [] } }));
  const line = (period, r = Math.random()) => pick(period === 'night' || period === 'evening' ? LINES.evening : r < .5 ? LINES[period] || LINES.day : LINES.day, r * 2 % 1);
  const emoji = (r = Math.random()) => pick(EMOJI, r);
  root.TownFolk = { PAIRS, VARIANTS, LOOKS, LINES, EMOJI, COUNT, sprite, look, roster, line, emoji };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TownFolk;
})(typeof window !== 'undefined' ? window : globalThis);
