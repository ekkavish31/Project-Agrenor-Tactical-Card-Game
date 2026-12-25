/* v98.1643 · TOWN FOLK — the unnamed townspeople of Fernvale and Tal'Chor's towns. Nobody has a finished picture: the game puts each one together from parts (js/town-folk-kit.js).
   A person = a recipe: body · head · dress colour · hair colour · scarf colour. PAIRS = the body + head pairs that were looked at and fit; never put a body and a head together that are not in this list.
   WOMEN and MEN take turns in PAIRS. VARIANTS = the same people in other colours, one variant per town, so towns do not look alike. Variant 0 = the colours Arze approved (Fernvale). Within a map nobody shares a body + head pair.
   To add a person: a new line in PAIRS (after looking at it), new parts with tools/characters/townsfolk/ (kit.py = women, men.py = men). Rules from Arze: women pale, a little pastel, never grey-black · men dark but faded, never bright or pastel, and skin, hair and hats varied so they do not look like the main characters · every new main NPC also gives its body and head · never Vera's head · short necks (seam = how far the head is moved, in pixels).
   Sets before this one, both taken out: folk01 … folk27 (v98.1600) and tf01 … tf10 (v98.1624), in the history of agrenor-assets (1379a53b, aab22f5e).
   How they walk and speak is in js/town-npcs.js (folkStep, folkSay). Other realms are not touched: js/town-people.js draws theirs in code.
   Pure (no DOM): tools/test-town-folk.cjs.  API: TownFolk.{ PAIRS, LOOKS, sprite, look, roster, line, emoji, COUNT } */
(function (root) {
  'use strict';
  const WOMEN = [
    { body: 'mother', head: 'tess', dress: 'blue', hair: 'gold', scarf: 'straw', seam: [0, 7] },
    { body: 'vera', head: 'mira', dress: 'mint', hair: 'black', scarf: 'cream' },
    { body: 'mira', head: 'may', dress: 'rose', hair: 'ash', scarf: 'pink' },
    { body: 'may', head: 'marta', dress: 'lavender', scarf: 'sky' },
    { body: 'marta', head: 'mother', dress: 'peach', hair: 'chestnut' },
    { body: 'hilda', head: 'tess', dress: 'sage', hair: 'copper', scarf: 'peach', seam: [0, 3] },
    { body: 'tess', head: 'hilda', dress: 'butter', hair: 'brown' },
    { body: 'ella', head: 'may', dress: 'teal', hair: 'umber', scarf: 'cream', seam: [0, 4] },
    { body: 'mother', head: 'ella', dress: 'lilac', hair: 'raven', scarf: 'straw', seam: [-1, 6] },
    { body: 'mira', head: 'ash', dress: 'salmon', hair: 'ginger', scarf: 'mint' },
    { body: 'hilda', head: 'marta', dress: 'rose', scarf: 'cream', seam: [0, 3] },
    { body: 'ella', head: 'ash', dress: 'lilac', hair: 'brown', scarf: 'cream', seam: [0, 3] },
    { body: 'mother', head: 'mira', dress: 'sage', hair: 'black', scarf: 'straw', seam: [0, 6] },
    { body: 'mira', head: 'hilda', dress: 'blue', hair: 'chestnut' },
    { body: 'tess', head: 'ella', dress: 'peach', hair: 'umber', scarf: 'mint', seam: [0, 3] }
  ];
  const MEN = [   /* tone = skin; scarf = hat */
    { body: 'joe', head: 'berg-shaved', dress: 'stone', tone: 'tan', hair: 'm-dark' },
    { body: 'bryn', head: 'hugo', dress: 'olive', tone: 'olive', hair: 'm-grey' },
    { body: 'gus', head: 'bryn-shaved', dress: 'navy', tone: 'ruddy', hair: 'm-auburn', scarf: 'slate' },
    { body: 'ken', head: 'graven-shaved', dress: 'forest', tone: 'tan', hair: 'm-dark', scarf: 'umberc' },
    { body: 'tom', head: 'joe', dress: 'slate', tone: 'deep', scarf: 'stone' },
    { body: 'shep', head: 'berg', dress: 'umberc', tone: 'brown', hair: 'm-black' },
    { body: 'gus', head: 'oren', dress: 'wine', tone: 'tan', hair: 'm-brown' },
    { body: 'bryn', head: 'ken', dress: 'petrol', tone: 'brown', hair: 'm-black' },
    { body: 'joe', head: 'tom', dress: 'rust', tone: 'fair', scarf: 'navy' },
    { body: 'tom', head: 'pell', dress: 'ochre', tone: 'ruddy', hair: 'm-ash', scarf: 'olive' },
    { body: 'shep', head: 'gus', dress: 'slate', tone: 'tan', hair: 'm-ginger' },
    { body: 'ken', head: 'shep', dress: 'stone', tone: 'tan', hair: 'm-brown' }
  ];
  const PAIRS = WOMEN.flatMap((w, i) => MEN[i] ? [w, MEN[i]] : [w]);
  const DRESS = ['blue', 'mint', 'rose', 'lavender', 'peach', 'sage', 'butter', 'teal', 'lilac', 'salmon'], HAIR = ['gold', 'chestnut', 'brown', 'copper', 'umber'], SCARF = ['cream', 'straw', 'sky', 'pink', 'mint'], VARIANTS = 4;
  const CLOTH_M = ['navy', 'olive', 'umberc', 'forest', 'wine', 'slate', 'ochre', 'rust', 'petrol', 'stone'], HAIR_M = ['m-dark', 'm-brown', 'm-auburn', 'm-black'], TONE = ['tan', 'olive', 'ruddy', 'brown', 'deep'], HAT_M = ['slate', 'umberc', 'stone', 'olive', 'navy'];
  const man = (P, p, v) => ({ ...P, dress: CLOTH_M[(p + v * 3) % CLOTH_M.length], tone: TONE[(p + v * 2) % TONE.length], ...(P.hair && !['m-grey', 'm-ash'].includes(P.hair) ? { hair: HAIR_M[(p + v) % HAIR_M.length] } : {}), ...(P.scarf ? { scarf: HAT_M[(p + v) % HAT_M.length] } : {}) });
  const recipe = (p, v) => { const P = PAIRS[p], i = (P.tone ? MEN : WOMEN).indexOf(P); return !v ? P : P.tone ? man(P, i, v) : { ...P, dress: DRESS[(i + v * 3) % DRESS.length], ...(P.hair && !['raven', 'black'].includes(P.hair) ? { hair: HAIR[(i + v * 2) % HAIR.length] } : {}), ...(P.scarf ? { scarf: SCARF[(i + v) % SCARF.length] } : {}) } };
  const LOOKS = Array.from({ length: VARIANTS * PAIRS.length }, (_, i) => ({ id: `kit${Math.floor(i / PAIRS.length)}-${i % PAIRS.length + 1}`, size: 'folkkit', recipe: recipe(i % PAIRS.length, Math.floor(i / PAIRS.length)) }));   /* size = key of the size factor in js/character-scale-adjust-data.js */
  const COUNT = { fernvale: 27, village: 16, town: 18, city: 20 };   /* people per map · never more than PAIRS · js/town3d/actors3d.js draws at most 48 characters on the screen at once */
  const LINES = {
    morning: ['สวัสดีตอนเช้า', 'สายแล้ว ๆ', 'ขนมปังร้อน ๆ หอมจัง'],
    day: ['ขอทางหน่อยจ้า!', 'วันนี้อากาศดีจัง', 'ลืมซื้อเกลืออีกแล้ว', 'เดี๋ยวแวะน้ำพุก่อน', 'ใครเห็นแมวข้าบ้าง?', 'วันนี้คนเยอะจริง ๆ'],
    evening: ['กลับบ้านกันเถอะ', 'วันนี้เหนื่อยจัง', 'เย็นนี้กินอะไรดีนะ']
  };
  const EMOJI = ['😊', '🎵', '💭', '😄', '🤔', '🥰', '😩', '👋'];
  const pick = (a, r) => a[Math.floor(r * a.length) % a.length];
  const sprite = (i, v = 0) => LOOKS[(v % VARIANTS) * PAIRS.length + i % PAIRS.length];
  /* person i of a town: steps of 7 (woman, man, woman …; 7 and the number of pairs share no factor) · base = any whole number from the town's seed: it picks the colours and who comes first */
  const look = (i, base = 0) => ({ sprite: sprite(base + i * 7, 1 + base % (VARIANTS - 1)).id });
  const roster = (n = COUNT.fernvale) => Array.from({ length: n }, (_, i) => ({ id: 'folk-' + i, name: 'ชาวเมือง', role: 'ชาวเมือง', home: 'square', stops: [], look: { sprite: sprite(i * 7).id }, speed: .85 + (i * 5 % 9) * .045, folk: true, crowd: true, mute: true, lines: { morning: [], day: [], evening: [] } }));
  const line = (period, r = Math.random()) => pick(period === 'night' || period === 'evening' ? LINES.evening : r < .5 ? LINES[period] || LINES.day : LINES.day, r * 2 % 1);
  const emoji = (r = Math.random()) => pick(EMOJI, r);
  root.TownFolk = { PAIRS, VARIANTS, LOOKS, LINES, EMOJI, COUNT, sprite, look, roster, line, emoji };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TownFolk;
})(typeof window !== 'undefined' ? window : globalThis);
