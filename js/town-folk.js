/* v98.1643 · TOWN FOLK — the unnamed townspeople of Fernvale and Tal'Chor's towns. Nobody has a finished picture: the game puts each one together from parts (js/town-folk-kit.js).
   A person = a recipe: body · head · dress colour · hair colour · scarf colour. PAIRS = the body + head pairs that were looked at and fit; never put a body and a head together that are not in this list.
   WOMEN and MEN take turns in PAIRS. VARIANTS = the same people in other colours, one variant per town, so towns do not look alike. Variant 0 = the colours Arze approved (Fernvale). Within a map nobody shares a body + head pair.
   To add a person: a new line in PAIRS (after looking at it), new parts with tools/characters/townsfolk/ (kit.py = women, men.py = men, atlas.py = green-screen sheets of headless bodies and heads). Rules from Arze: women pale, a little pastel, never grey-black · men dark but faded, never bright or pastel, and skin, hair and hats varied so they do not look like the main characters · every new main NPC also gives its body, not its head · no faces of named people (26 Dec 2026: their heads leave PAIRS when the new head sheets arrive; add no new pair with them) · never Vera's head · short necks (seam = how far the head is moved, in pixels).
   Sets before this one, both taken out: folk01 … folk27 (v98.1600) and tf01 … tf10 (v98.1624), in the history of agrenor-assets (1379a53b, aab22f5e).
   How they walk and speak is in js/town-npcs.js (folkStep, folkSay). Other realms: REALMS below, all five; js/town-people.js still draws the named people in code.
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
    { body: 'tess', head: 'ella', dress: 'peach', hair: 'umber', scarf: 'mint', seam: [0, 3] },
    /* 26 Dec 2026: bodies and heads from Arze's atlases (tools/characters/townsfolk/atlas.py) */
    { body: 'potter', head: 'silver', dress: 'blue' },
    { body: 'gardener', head: 'braids', dress: 'mint', scarf: 'straw' },
    { body: 'tailor', head: 'curls', dress: 'lilac' },
    { body: 'picker', head: 'mother', dress: 'rose', hair: 'brown' },
    { body: 'hilda', head: 'curls', dress: 'sage', hair: 'umber', seam: [0, 3] },
    { body: 'marta', head: 'braids', dress: 'butter', scarf: 'pink', seam: [0, 3] }
  ];
  const MEN = [   /* tone = skin; scarf = hat */
    { body: 'joe', head: 'berg-shaved', dress: 'stone', tone: 'tan', hair: 'm-dark', seam: [0, 11] },
    { body: 'bryn', head: 'hugo', dress: 'olive', tone: 'olive', hair: 'm-grey' },
    { body: 'gus', head: 'bryn-shaved', dress: 'navy', tone: 'ruddy', hair: 'm-auburn', scarf: 'slate' },
    { body: 'ken', head: 'graven-shaved', dress: 'forest', tone: 'tan', hair: 'm-dark', scarf: 'umberc' },
    { body: 'tom', head: 'joe', dress: 'slate', tone: 'deep', scarf: 'stone' },
    { body: 'shep', head: 'berg', dress: 'umberc', tone: 'brown', hair: 'm-black' },
    { body: 'gus', head: 'oren', dress: 'wine', tone: 'tan', hair: 'm-brown', seam: [0, 11] },
    { body: 'bryn', head: 'ken', dress: 'petrol', tone: 'brown', hair: 'm-black' },
    { body: 'joe', head: 'tom', dress: 'rust', tone: 'fair', scarf: 'navy' },
    { body: 'tom', head: 'pell', dress: 'ochre', tone: 'ruddy', hair: 'm-ash', scarf: 'olive' },
    { body: 'shep', head: 'gus', dress: 'slate', tone: 'tan', hair: 'm-ginger' },
    { body: 'ken', head: 'shep', dress: 'stone', tone: 'tan', hair: 'm-brown' },
    { body: 'courier', head: 'beanie', dress: 'forest', tone: 'tan', hair: 'm-black', scarf: 'rust' },
    { body: 'scribe', head: 'fedora', dress: 'petrol', tone: 'ruddy', hair: 'm-grey', scarf: 'umberc' },
    { body: 'lamplighter', head: 'blond', dress: 'navy', tone: 'ruddy', hair: 'm-blond' },
    { body: 'carpenter', head: 'oren', dress: 'rust', tone: 'brown', hair: 'm-grey', seam: [0, 4] },
    { body: 'joe', head: 'fedora', dress: 'olive', tone: 'olive', hair: 'm-ash', scarf: 'stone' },
    { body: 'bryn', head: 'beanie', dress: 'wine', tone: 'deep', hair: 'm-black', scarf: 'slate' }
  ];
  const PAIRS = WOMEN.flatMap((w, i) => MEN[i] ? [w, MEN[i]] : [w]);
  const DRESS = ['blue', 'mint', 'rose', 'lavender', 'peach', 'sage', 'butter', 'teal', 'lilac', 'salmon'], HAIR = ['gold', 'chestnut', 'brown', 'copper', 'umber'], SCARF = ['cream', 'straw', 'sky', 'pink', 'mint'], VARIANTS = 4;
  const CLOTH_M = ['navy', 'olive', 'umberc', 'forest', 'wine', 'slate', 'ochre', 'rust', 'petrol', 'stone'], HAIR_M = ['m-dark', 'm-brown', 'm-auburn', 'm-black'], TONE = ['tan', 'olive', 'ruddy', 'brown', 'deep'], HAT_M = ['slate', 'umberc', 'stone', 'olive', 'navy'];
  const man = (P, p, v) => ({ ...P, dress: CLOTH_M[(p + v * 3) % CLOTH_M.length], tone: TONE[(p + v * 2) % TONE.length], ...(P.hair && !['m-grey', 'm-ash'].includes(P.hair) ? { hair: HAIR_M[(p + v) % HAIR_M.length] } : {}), ...(P.scarf ? { scarf: HAT_M[(p + v) % HAT_M.length] } : {}) });
  const recipe = (p, v) => { const P = PAIRS[p], i = (P.tone ? MEN : WOMEN).indexOf(P); return !v ? P : P.tone ? man(P, i, v) : { ...P, dress: DRESS[(i + v * 3) % DRESS.length], ...(P.hair && !['raven', 'black'].includes(P.hair) ? { hair: HAIR[(i + v * 2) % HAIR.length] } : {}), ...(P.scarf ? { scarf: SCARF[(i + v) % SCARF.length] } : {}) } };
  const LOOKS = Array.from({ length: VARIANTS * PAIRS.length }, (_, i) => ({ id: `kit${Math.floor(i / PAIRS.length)}-${i % PAIRS.length + 1}`, size: 'folkkit', recipe: recipe(i % PAIRS.length, Math.floor(i / PAIRS.length)) }));   /* size = key of the size factor in js/character-scale-adjust-data.js */
  /* PEOPLE OF OTHER REALMS (26 Dec 2026): the same body + head pairs in the clothes of their realm (docs/ART-DIRECTION-SETTLEMENTS-TH.md), pair i of WOMEN / MEN = line i here.
     stripe = a second cloth colour in bands across the shirt · role = the trade they are (one of TownPeople.CROWD) */
  const REALMS = { saltHaven: {
    women: [
      { dress: 'sky', scarf: 'cream', hair: 'chestnut', role: 'คนตากปลา' }, { dress: 'teal', scarf: 'coral', role: 'คนทำเกลือ' }, { dress: 'salmon', scarf: 'sky', hair: 'copper', role: 'คนตากปลา' }, { dress: 'blue', scarf: 'coral', role: 'คนทำเกลือ' }, { dress: 'mint', hair: 'umber', role: 'เภสัชกร' },
      { dress: 'blue', scarf: 'cream', hair: 'brown', role: 'คนตากปลา' }, { dress: 'peach', hair: 'gold', role: 'นายหน้า' }, { dress: 'sky', scarf: 'coral', hair: 'raven', role: 'คนทำเกลือ' }, { dress: 'butter', scarf: 'sky', hair: 'chestnut', role: 'พ่อค้าสภา' }, { dress: 'teal', scarf: 'cream', hair: 'umber', role: 'เภสัชกร' },
      { dress: 'cream', scarf: 'coral', role: 'คนตากปลา' }, { dress: 'salmon', scarf: 'cream', hair: 'gold', role: 'นายหน้า' }, { dress: 'sky', scarf: 'straw', role: 'คนทำเกลือ' }, { dress: 'lavender', hair: 'copper', role: 'พ่อค้าสภา' }, { dress: 'mint', scarf: 'coral', hair: 'brown', role: 'คนตากปลา' },
      { dress: 'sky', role: 'คนตากปลา' }, { dress: 'teal', scarf: 'coral', role: 'คนทำเกลือ' }, { dress: 'salmon', hair: 'umber', role: 'นายหน้า' }, { dress: 'blue', hair: 'chestnut', role: 'คนตากปลา' }, { dress: 'cream', hair: 'copper', role: 'คนทำเกลือ' }, { dress: 'mint', scarf: 'cream', role: 'เภสัชกร' }],
    men: [
      { dress: 'linen', stripe: 'navy', tone: 'brown', hair: 'm-dark', role: 'ลูกเรือ' }, { dress: 'petrol', tone: 'olive', hair: 'm-grey', role: 'พ่อค้าสภา' }, { dress: 'linen', stripe: 'madder', tone: 'ruddy', hair: 'm-black', scarf: 'navy', role: 'ลูกเรือ' }, { dress: 'navy', tone: 'tan', hair: 'm-brown', scarf: 'madder', role: 'คนงานท่า' },
      { dress: 'linen', stripe: 'petrol', tone: 'deep', scarf: 'madder', role: 'ลูกเรือ' }, { dress: 'navy', tone: 'brown', hair: 'm-dark', role: 'คนทำเกลือ' }, { dress: 'slate', tone: 'tan', hair: 'm-auburn', role: 'คนงานท่า' }, { dress: 'linen', stripe: 'navy', tone: 'tan', hair: 'm-brown', role: 'ลูกเรือ' },
      { dress: 'madder', tone: 'olive', scarf: 'stone', role: 'คนงานท่า' }, { dress: 'linen', stripe: 'slate', tone: 'ruddy', hair: 'm-ash', scarf: 'navy', role: 'ลูกเรือ' }, { dress: 'wine', tone: 'tan', hair: 'm-ginger', role: 'นายหน้า' }, { dress: 'petrol', tone: 'tan', hair: 'm-dark', role: 'คนงานท่า' },
      { dress: 'linen', stripe: 'navy', tone: 'brown', hair: 'm-black', scarf: 'navy', role: 'ลูกเรือ' }, { dress: 'petrol', tone: 'ruddy', hair: 'm-grey', scarf: 'slate', role: 'พ่อค้าสภา' }, { dress: 'petrol', tone: 'ruddy', hair: 'm-blond', role: 'คนงานท่า' }, { dress: 'slate', tone: 'olive', hair: 'm-grey', role: 'คนทำเกลือ' }, { dress: 'linen', stripe: 'madder', tone: 'tan', hair: 'm-ash', scarf: 'madder', role: 'ลูกเรือ' }, { dress: 'madder', tone: 'deep', hair: 'm-black', scarf: 'navy', role: 'คนงานท่า' }],
    lines: { morning: ['เรือเช้าเข้าแล้ว!', 'วันนี้ปลาเยอะไหม', 'ลมทะเลแรงแต่เช้าเลย'], day: ['ระวังลังตกใส่หัวนะ!', 'ขอทางหน่อย ของหนัก', 'ราคาเกลือขึ้นอีกแล้ว', 'เชือกเส้นนี้ใครผูก?', 'วันนี้ท่าเรือคนแน่นจัง'], evening: ['เก็บอวนกันเถอะ', 'ลมเย็นดีจัง', 'เย็นนี้กินปลาอีกแล้วสินะ'] }
  }, frostmere: {
    women: [
      { dress: 'rose', scarf: 'coral', hair: 'umber', role: 'พรานขนสัตว์' }, { dress: 'cream', scarf: 'cream', role: 'คนลากเลื่อน' }, { dress: 'lilac', scarf: 'pink', hair: 'chestnut', role: 'คนตีระฆัง' }, { dress: 'salmon', scarf: 'coral', role: 'ช่างหิน' }, { dress: 'sky', hair: 'raven', role: 'พรานขนสัตว์' },
      { dress: 'cream', scarf: 'coral', hair: 'brown', role: 'คนลากเลื่อน' }, { dress: 'rose', hair: 'copper', role: 'คนตีระฆัง' }, { dress: 'lavender', scarf: 'cream', hair: 'umber', role: 'ช่างหิน' }, { dress: 'peach', scarf: 'pink', hair: 'chestnut', role: 'พรานขนสัตว์' }, { dress: 'cream', scarf: 'coral', hair: 'raven', role: 'คนลากเลื่อน' },
      { dress: 'lilac', scarf: 'coral', role: 'คนตีระฆัง' }, { dress: 'salmon', scarf: 'cream', hair: 'brown', role: 'ช่างหิน' }, { dress: 'sky', scarf: 'pink', role: 'พรานขนสัตว์' }, { dress: 'rose', hair: 'copper', role: 'คนลากเลื่อน' }, { dress: 'cream', scarf: 'coral', hair: 'umber', role: 'คนตีระฆัง' },
      { dress: 'rose', role: 'คนตีระฆัง' }, { dress: 'cream', scarf: 'coral', role: 'คนลากเลื่อน' }, { dress: 'lilac', hair: 'copper', role: 'ช่างหิน' }, { dress: 'salmon', hair: 'umber', role: 'พรานขนสัตว์' }, { dress: 'sky', hair: 'chestnut', role: 'คนตีระฆัง' }, { dress: 'lavender', scarf: 'cream', role: 'พรานขนสัตว์' }],
    men: [
      { dress: 'umberc', stripe: 'madder', tone: 'brown', hair: 'm-dark', role: 'ทหารรักษาการณ์' }, { dress: 'slate', tone: 'olive', hair: 'm-grey', role: 'คนตีระฆัง' }, { dress: 'umberc', tone: 'ruddy', hair: 'm-black', scarf: 'madder', role: 'ช่างหิน' }, { dress: 'madder', tone: 'tan', hair: 'm-brown', scarf: 'umberc', role: 'คนลากเลื่อน' },
      { dress: 'stone', stripe: 'umberc', tone: 'deep', scarf: 'slate', role: 'พรานขนสัตว์' }, { dress: 'slate', stripe: 'madder', tone: 'brown', hair: 'm-dark', role: 'ทหารรักษาการณ์' }, { dress: 'wine', tone: 'tan', hair: 'm-auburn', role: 'คนตีระฆัง' }, { dress: 'umberc', tone: 'tan', hair: 'm-brown', role: 'ช่างหิน' },
      { dress: 'umberc', stripe: 'stone', tone: 'olive', scarf: 'madder', role: 'คนลากเลื่อน' }, { dress: 'slate', tone: 'ruddy', hair: 'm-ash', scarf: 'umberc', role: 'พรานขนสัตว์' }, { dress: 'madder', tone: 'tan', hair: 'm-ginger', role: 'ทหารรักษาการณ์' }, { dress: 'stone', stripe: 'slate', tone: 'tan', hair: 'm-dark', role: 'คนตีระฆัง' },
      { dress: 'umberc', tone: 'tan', hair: 'm-dark', scarf: 'madder', role: 'คนลากเลื่อน' }, { dress: 'slate', tone: 'ruddy', hair: 'm-grey', scarf: 'umberc', role: 'คนตีระฆัง' }, { dress: 'madder', tone: 'ruddy', hair: 'm-blond', role: 'ทหารรักษาการณ์' }, { dress: 'stone', tone: 'brown', hair: 'm-grey', role: 'ช่างหิน' }, { dress: 'wine', tone: 'olive', hair: 'm-ash', scarf: 'slate', role: 'พรานขนสัตว์' }, { dress: 'umberc', stripe: 'stone', tone: 'deep', hair: 'm-black', scarf: 'madder', role: 'ช่างหิน' }],
    lines: { morning: ['หิมะลงอีกแล้ว', 'ระฆังเช้าดังแล้วนะ', 'ฟืนยังเหลือไหม'], day: ['เดินดี ๆ พื้นลื่น', 'ผิงไฟก่อนไหม', 'ขนหมีผืนนี้อุ่นดี', 'ขอทางให้เลื่อนหน่อย', 'ใครลืมปิดประตู หนาว!'], evening: ['รีบเข้าบ้านเถอะ หนาวแล้ว', 'ซุปร้อน ๆ สักชามไหม', 'คืนนี้ลมแรงแน่'] }
  }, lakeState: {
    women: [
      { dress: 'mint', scarf: 'cream', hair: 'chestnut', role: 'ชาวประมงน้ำจืด' }, { dress: 'cream', scarf: 'straw', role: 'เสมียนท่า' }, { dress: 'teal', scarf: 'sky', hair: 'brown', role: 'คนเรือ' }, { dress: 'sky', scarf: 'straw', role: 'คนเก็บค่าผ่าน' }, { dress: 'mint', hair: 'gold', role: 'ชาวประมงน้ำจืด' },
      { dress: 'teal', scarf: 'cream', hair: 'umber', role: 'เสมียนท่า' }, { dress: 'cream', hair: 'copper', role: 'คนเรือ' }, { dress: 'sky', scarf: 'straw', hair: 'chestnut', role: 'คนเก็บค่าผ่าน' }, { dress: 'mint', scarf: 'sky', hair: 'brown', role: 'ชาวประมงน้ำจืด' }, { dress: 'butter', scarf: 'straw', hair: 'gold', role: 'เสมียนท่า' },
      { dress: 'teal', scarf: 'cream', role: 'คนเรือ' }, { dress: 'cream', scarf: 'straw', hair: 'umber', role: 'คนเก็บค่าผ่าน' }, { dress: 'sky', scarf: 'sky', role: 'ชาวประมงน้ำจืด' }, { dress: 'sage', hair: 'copper', role: 'เสมียนท่า' }, { dress: 'mint', scarf: 'straw', hair: 'chestnut', role: 'คนเรือ' },
      { dress: 'teal', role: 'ชาวประมงน้ำจืด' }, { dress: 'teal', scarf: 'straw', role: 'คนเรือ' }, { dress: 'cream', hair: 'chestnut', role: 'เสมียนท่า' }, { dress: 'sky', hair: 'umber', role: 'คนเก็บค่าผ่าน' }, { dress: 'mint', hair: 'copper', role: 'เสมียนท่า' }, { dress: 'butter', scarf: 'straw', role: 'คนเก็บค่าผ่าน' }],
    men: [
      { dress: 'petrol', tone: 'brown', hair: 'm-dark', role: 'คนเรือ' }, { dress: 'linen', stripe: 'petrol', tone: 'olive', hair: 'm-grey', role: 'คนเก็บค่าผ่าน' }, { dress: 'forest', tone: 'ruddy', hair: 'm-black', scarf: 'ochre', role: 'คนคุมโซ่' }, { dress: 'petrol', stripe: 'linen', tone: 'tan', hair: 'm-brown', scarf: 'linen', role: 'ช่างเรือ' },
      { dress: 'linen', stripe: 'forest', tone: 'deep', scarf: 'forest', role: 'ชาวประมงน้ำจืด' }, { dress: 'slate', tone: 'brown', hair: 'm-dark', role: 'คนเรือ' }, { dress: 'linen', tone: 'tan', hair: 'm-auburn', role: 'คนเก็บค่าผ่าน' }, { dress: 'petrol', tone: 'tan', hair: 'm-brown', role: 'คนคุมโซ่' },
      { dress: 'forest', stripe: 'linen', tone: 'olive', scarf: 'ochre', role: 'ช่างเรือ' }, { dress: 'linen', stripe: 'petrol', tone: 'ruddy', hair: 'm-ash', scarf: 'linen', role: 'ชาวประมงน้ำจืด' }, { dress: 'petrol', tone: 'tan', hair: 'm-ginger', role: 'คนเรือ' }, { dress: 'stone', stripe: 'petrol', tone: 'tan', hair: 'm-dark', role: 'คนเก็บค่าผ่าน' },
      { dress: 'petrol', tone: 'tan', hair: 'm-black', scarf: 'linen', role: 'คนเรือ' }, { dress: 'forest', tone: 'ruddy', hair: 'm-grey', scarf: 'ochre', role: 'คนเก็บค่าผ่าน' }, { dress: 'slate', tone: 'ruddy', hair: 'm-blond', role: 'คนคุมโซ่' }, { dress: 'petrol', tone: 'brown', hair: 'm-grey', role: 'ช่างเรือ' }, { dress: 'linen', stripe: 'petrol', tone: 'olive', hair: 'm-ash', scarf: 'forest', role: 'ชาวประมงน้ำจืด' }, { dress: 'linen', stripe: 'forest', tone: 'deep', hair: 'm-black', scarf: 'ochre', role: 'ช่างเรือ' }],
    lines: { morning: ['หมอกลงทั้งทะเลสาบเลย', 'เรือลำแรกมาแล้ว', 'เช้านี้น้ำนิ่งดี'], day: ['จ่ายค่าผ่านหรือยัง?', 'ขัดโซ่จนมือเงาแล้ว', 'ระวังตกน้ำนะ', 'ใครเอาพายข้าไป?', 'เรือลำนั้นทาสีใหม่สวยดี'], evening: ['ผูกเรือให้แน่นนะ', 'น้ำขึ้นอีกแล้ว', 'จุดตะเกียงท่าได้แล้ว'] }
  }, westPlains: {
    women: [
      { dress: 'butter', scarf: 'coral', hair: 'brown', role: 'พ่อค้าคาราวาน' }, { dress: 'cream', scarf: 'teal', role: 'คนคุมสัญญา' }, { dress: 'peach', scarf: 'straw', hair: 'umber', role: 'คนเลี้ยงสัตว์ลาก' }, { dress: 'salmon', scarf: 'straw', role: 'ช่างล้อ' }, { dress: 'butter', hair: 'chestnut', role: 'พ่อค้าคาราวาน' },
      { dress: 'cream', scarf: 'coral', hair: 'raven', role: 'คนคุมสัญญา' }, { dress: 'peach', hair: 'copper', role: 'คนเลี้ยงสัตว์ลาก' }, { dress: 'peach', scarf: 'teal', hair: 'brown', role: 'ช่างล้อ' }, { dress: 'butter', scarf: 'straw', hair: 'umber', role: 'พ่อค้าคาราวาน' }, { dress: 'cream', scarf: 'coral', hair: 'chestnut', role: 'คนคุมสัญญา' },
      { dress: 'salmon', scarf: 'coral', role: 'คนเลี้ยงสัตว์ลาก' }, { dress: 'peach', scarf: 'teal', hair: 'raven', role: 'ช่างล้อ' }, { dress: 'cream', scarf: 'straw', role: 'พ่อค้าคาราวาน' }, { dress: 'butter', hair: 'copper', role: 'คนคุมสัญญา' }, { dress: 'peach', scarf: 'coral', hair: 'brown', role: 'คนเลี้ยงสัตว์ลาก' },
      { dress: 'butter', role: 'คนคุมสัญญา' }, { dress: 'peach', scarf: 'teal', role: 'คนเลี้ยงสัตว์ลาก' }, { dress: 'cream', hair: 'umber', role: 'พ่อค้าคาราวาน' }, { dress: 'salmon', hair: 'raven', role: 'ช่างล้อ' }, { dress: 'peach', hair: 'chestnut', role: 'พ่อค้าคาราวาน' }, { dress: 'butter', scarf: 'coral', role: 'คนคุมสัญญา' }],
    men: [
      { dress: 'linen', stripe: 'rust', tone: 'brown', hair: 'm-dark', role: 'พ่อค้าคาราวาน' }, { dress: 'stone', tone: 'olive', hair: 'm-grey', role: 'คนเลี้ยงสัตว์ลาก' }, { dress: 'linen', stripe: 'madder', tone: 'ruddy', hair: 'm-black', scarf: 'linen', role: 'ช่างล้อ' }, { dress: 'ochre', tone: 'tan', hair: 'm-brown', scarf: 'rust', role: 'คนคุมสัญญา' },
      { dress: 'linen', tone: 'deep', scarf: 'ochre', role: 'ผู้คุ้มกันคาราวาน' }, { dress: 'rust', tone: 'brown', hair: 'm-dark', role: 'พ่อค้าคาราวาน' }, { dress: 'stone', stripe: 'ochre', tone: 'tan', hair: 'm-auburn', role: 'คนเลี้ยงสัตว์ลาก' }, { dress: 'linen', stripe: 'petrol', tone: 'tan', hair: 'm-brown', role: 'ช่างล้อ' },
      { dress: 'linen', tone: 'olive', scarf: 'linen', role: 'คนคุมสัญญา' }, { dress: 'ochre', stripe: 'stone', tone: 'ruddy', hair: 'm-ash', scarf: 'linen', role: 'ผู้คุ้มกันคาราวาน' }, { dress: 'stone', tone: 'tan', hair: 'm-ginger', role: 'พ่อค้าคาราวาน' }, { dress: 'linen', stripe: 'ochre', tone: 'tan', hair: 'm-dark', role: 'คนเลี้ยงสัตว์ลาก' },
      { dress: 'ochre', tone: 'brown', hair: 'm-dark', scarf: 'linen', role: 'ผู้คุ้มกันคาราวาน' }, { dress: 'linen', tone: 'ruddy', hair: 'm-grey', scarf: 'rust', role: 'คนคุมสัญญา' }, { dress: 'stone', tone: 'ruddy', hair: 'm-blond', role: 'ผู้คุ้มกันคาราวาน' }, { dress: 'ochre', tone: 'brown', hair: 'm-grey', role: 'ช่างล้อ' }, { dress: 'linen', stripe: 'rust', tone: 'olive', hair: 'm-ash', scarf: 'ochre', role: 'พ่อค้าคาราวาน' }, { dress: 'rust', tone: 'deep', hair: 'm-black', scarf: 'linen', role: 'คนเลี้ยงสัตว์ลาก' }],
    lines: { morning: ['ฝุ่นแต่เช้าเลย', 'กองเกวียนออกกี่โมง', 'ให้น้ำสัตว์หรือยัง'], day: ['สัญญาก็คือสัญญา', 'ล้อนี้ใช้ได้อีกสามเที่ยว', 'แดดแรงจัง', 'เครื่องเทศมาใหม่!', 'ขอทางให้เกวียนหน่อย'], evening: ['ลมเย็นมาแล้ว', 'พักเกวียนก่อนเถอะ', 'คืนนี้ดาวคงสวย'] }
  }, riverConf: {
    women: [
      { dress: 'salmon', scarf: 'straw', hair: 'umber', role: 'ชาวนาข้าว' }, { dress: 'peach', scarf: 'cream', role: 'คนทำไร่องุ่น' }, { dress: 'sage', scarf: 'straw', hair: 'raven', role: 'คนทำไวน์' }, { dress: 'lilac', scarf: 'peach', role: 'ผู้ดูแลศาลเจ้า' }, { dress: 'sage', hair: 'chestnut', role: 'คนดูแลยุ้ง' },
      { dress: 'salmon', scarf: 'straw', hair: 'brown', role: 'ชาวนาข้าว' }, { dress: 'butter', hair: 'copper', role: 'คนทำไร่องุ่น' }, { dress: 'sage', scarf: 'cream', hair: 'umber', role: 'คนทำไวน์' }, { dress: 'butter', scarf: 'cream', hair: 'raven', role: 'ผู้ดูแลศาลเจ้า' }, { dress: 'peach', scarf: 'peach', hair: 'chestnut', role: 'คนดูแลยุ้ง' },
      { dress: 'salmon', scarf: 'straw', role: 'ชาวนาข้าว' }, { dress: 'sage', scarf: 'cream', hair: 'brown', role: 'คนทำไร่องุ่น' }, { dress: 'butter', scarf: 'straw', role: 'คนทำไวน์' }, { dress: 'lilac', hair: 'copper', role: 'ผู้ดูแลศาลเจ้า' }, { dress: 'peach', scarf: 'peach', hair: 'umber', role: 'คนดูแลยุ้ง' },
      { dress: 'sage', role: 'คนดูแลยุ้ง' }, { dress: 'butter', scarf: 'straw', role: 'คนทำไร่องุ่น' }, { dress: 'lilac', hair: 'chestnut', role: 'ผู้ดูแลศาลเจ้า' }, { dress: 'peach', hair: 'raven', role: 'คนทำไร่องุ่น' }, { dress: 'salmon', hair: 'umber', role: 'คนทำไวน์' }, { dress: 'sage', scarf: 'peach', role: 'ชาวนาข้าว' }],
    men: [
      { dress: 'rust', tone: 'brown', hair: 'm-dark', role: 'ชาวนาข้าว' }, { dress: 'olive', stripe: 'linen', tone: 'olive', hair: 'm-grey', role: 'คนทำไร่องุ่น' }, { dress: 'wine', tone: 'ruddy', hair: 'm-black', scarf: 'ochre', role: 'คนเรือขนส่ง' }, { dress: 'umberc', tone: 'tan', hair: 'm-brown', scarf: 'linen', role: 'คนทำไวน์' },
      { dress: 'rust', stripe: 'linen', tone: 'deep', scarf: 'ochre', role: 'คนดูแลยุ้ง' }, { dress: 'olive', tone: 'brown', hair: 'm-dark', role: 'ชาวนาข้าว' }, { dress: 'wine', stripe: 'umberc', tone: 'tan', hair: 'm-auburn', role: 'คนทำไร่องุ่น' }, { dress: 'rust', tone: 'tan', hair: 'm-brown', role: 'คนเรือขนส่ง' },
      { dress: 'olive', stripe: 'linen', tone: 'olive', scarf: 'ochre', role: 'คนทำไวน์' }, { dress: 'umberc', tone: 'ruddy', hair: 'm-ash', scarf: 'linen', role: 'คนดูแลยุ้ง' }, { dress: 'rust', tone: 'tan', hair: 'm-ginger', role: 'ชาวนาข้าว' }, { dress: 'wine', tone: 'tan', hair: 'm-dark', role: 'คนทำไร่องุ่น' },
      { dress: 'rust', tone: 'tan', hair: 'm-black', scarf: 'ochre', role: 'คนเรือขนส่ง' }, { dress: 'wine', tone: 'ruddy', hair: 'm-grey', scarf: 'umberc', role: 'ผู้ดูแลศาลเจ้า' }, { dress: 'umberc', tone: 'ruddy', hair: 'm-blond', role: 'คนทำไวน์' }, { dress: 'olive', tone: 'brown', hair: 'm-grey', role: 'คนดูแลยุ้ง' }, { dress: 'rust', stripe: 'linen', tone: 'olive', hair: 'm-ash', scarf: 'linen', role: 'ชาวนาข้าว' }, { dress: 'wine', tone: 'deep', hair: 'm-black', scarf: 'ochre', role: 'คนทำไร่องุ่น' }],
    lines: { morning: ['น้ำในนาพอดีเลย', 'ไปดูเสาวัดน้ำกัน', 'ข้าวใหม่หุงแล้วหอมจัง'], day: ['องุ่นปีนี้หวานดี', 'ช่วยยกกระสอบหน่อย', 'แพเที่ยวหน้าออกเมื่อไหร่', 'ถอดรองเท้าก่อนขึ้นเรือนนะ', 'ร่มไม้นี่เย็นดี'], evening: ['ชิมไวน์ใหม่ไหม', 'หิ่งห้อยออกแล้ว', 'กลับไปกินข้าวกัน'] }
  } };
  const REALM_AT = {};   /* realm → its first look: added after Tal'Chor's, whose numbers stay as they are */
  for (const [id, r] of Object.entries(REALMS)) { REALM_AT[id] = LOOKS.length; PAIRS.forEach((P, i) => { const { role, ...dress } = (P.tone ? r.men : r.women)[(P.tone ? MEN : WOMEN).indexOf(P)]; LOOKS.push({ id: `kit-${id}-${i + 1}`, size: 'folkkit', recipe: { ...P, ...dress }, role }) }) }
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
  const look = (i, base = 0, realm = '') => { if (!(realm in REALM_AT)) return { sprite: sprite(base + i * 7, 1 + base % (VARIANTS - 1)).id }; const L = LOOKS[REALM_AT[realm] + (base + i * 7) % PAIRS.length]; return { sprite: L.id, role: L.role } };
  const SPAN = VARIANTS * PAIRS.length;   /* `base` of a town is drawn from this many numbers */
  const START = 13;   /* Fernvale has fewer people than there are pairs: from here on its 27 show the most of the 26 Dec bodies and heads */
  const roster = (n = COUNT.fernvale) => Array.from({ length: n }, (_, i) => ({ id: 'folk-' + i, name: 'ชาวเมือง', role: 'ชาวเมือง', home: 'square', stops: [], look: { sprite: sprite(START + i * 7).id }, speed: .85 + (i * 5 % 9) * .045, folk: true, crowd: true, mute: true, lines: { morning: [], day: [], evening: [] } }));
  const line = (period, r = Math.random(), realm = '') => { const T = REALMS[realm]?.lines || LINES; return pick(period === 'night' || period === 'evening' ? T.evening : r < .5 ? T[period] || T.day : T.day, r * 2 % 1) };
  const emoji = (r = Math.random()) => pick(EMOJI, r);
  root.TownFolk = { PAIRS, REALMS, SPAN, VARIANTS, LOOKS, LINES, EMOJI, COUNT, sprite, look, roster, line, emoji };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TownFolk;
})(typeof window !== 'undefined' ? window : globalThis);
