/* v98.1643 · TOWN FOLK — the unnamed townspeople of Fernvale and Tal'Chor's towns. Nobody has a finished picture: the game puts each one together from parts (js/town-folk-kit.js).
   A person = a recipe: body · head · dress colour · hair colour · scarf colour. PAIRS = the body + head pairs that were looked at and fit; never put a body and a head together that are not in this list.
   WOMEN and MEN take turns in PAIRS. VARIANTS = the same people in other colours, one variant per town, so towns do not look alike. Variant 0 = the colours of Fernvale. Within a map nobody shares a body + head pair.
   To add a person: a new line in PAIRS (after looking at it), new parts with tools/characters/townsfolk/ (kit.py = women, men.py = men, atlas.py = green-screen sheets of headless bodies and heads). Rules from Arze: women pale, a little pastel, never grey-black · men dark but faded, never bright or pastel, and skin, hair and hats varied so they do not look like the main characters · every new main NPC also gives its body, not its head · NO FACES OF NAMED PEOPLE (26 Dec 2026): only the 18 heads of the green-screen sheets, each in two pairs, so a face shows at most twice in a town · bodies of named people are allowed; vera, may, hilda, ella and tess show a patch of the first owner's hair or face behind short hair, so they are not used now · short necks (seam = how far the head is moved, in pixels).
   Sets before this one, both taken out: folk01 … folk27 (v98.1600) and tf01 … tf10 (v98.1624), in the history of agrenor-assets (1379a53b, aab22f5e).
   How they walk and speak is in js/town-npcs.js (folkStep, folkSay). Other realms: REALMS below, all five; js/town-people.js still draws the named people in code.
   Pure (no DOM): tools/test-town-folk.cjs.  API: TownFolk.{ PAIRS, LOOKS, sprite, look, roster, line, emoji, COUNT } */
(function (root) {
  'use strict';
  const WOMEN = [
    { body: 'librarian', head: 'buns', dress: 'blue' },
    { body: 'dairymaid', head: 'plait', dress: 'rose', scarf: 'straw' },
    { body: 'potter', head: 'bow', dress: 'teal', hair: 'copper', scarf: 'cream' },
    { body: 'gardener', head: 'turban', dress: 'lilac', hair: 'umber', scarf: 'sky' },
    { body: 'tailor', head: 'fringe', dress: 'peach', hair: 'chestnut' },
    { body: 'picker', head: 'bonnet', dress: 'sage', scarf: 'cream' },
    { body: 'marta', head: 'braids', dress: 'butter', scarf: 'pink', seam: [0, 3] },
    { body: 'mother', head: 'silver', dress: 'sage', seam: [0, 6] },
    { body: 'mira', head: 'curls', dress: 'lavender', hair: 'umber' },
    { body: 'gardener', head: 'buns', dress: 'butter', hair: 'umber' },
    { body: 'marta', head: 'plait', dress: 'mint', scarf: 'peach', seam: [0, 3] },
    { body: 'librarian', head: 'bow', dress: 'salmon', hair: 'gold', scarf: 'mint' },
    { body: 'mother', head: 'turban', dress: 'peach', hair: 'brown', scarf: 'straw', seam: [0, 6] },
    { body: 'picker', head: 'fringe', dress: 'lilac' },
    { body: 'tailor', head: 'bonnet', dress: 'rose', hair: 'brown', scarf: 'straw' },
    { body: 'dairymaid', head: 'braids', dress: 'blue', scarf: 'cream' },
    { body: 'potter', head: 'silver', dress: 'butter' },
    { body: 'tailor', head: 'curls', dress: 'sky', hair: 'copper' }
  ];
  const MEN = [   /* tone = skin; scarf = hat; no hair colour = the grey, white or ginger it was painted in */
    { body: 'cobbler', head: 'bucket', dress: 'navy', tone: 'tan', scarf: 'olive' },
    { body: 'sweeper', head: 'beard', dress: 'forest', tone: 'deep', hair: 'm-black' },
    { body: 'courier', head: 'moustache', dress: 'rust', tone: 'ruddy' },
    { body: 'scribe', head: 'topknot', dress: 'petrol', tone: 'brown', hair: 'm-black' },
    { body: 'carpenter', head: 'flatcap', dress: 'wine', tone: 'deep', scarf: 'umberc' },
    { body: 'lamplighter', head: 'goatee', dress: 'slate', tone: 'olive' },
    { body: 'ken', head: 'blond', dress: 'stone', tone: 'fair', hair: 'm-blond' },
    { body: 'bryn', head: 'beanie', dress: 'ochre', tone: 'tan', hair: 'm-dark', scarf: 'rust' },
    { body: 'joe', head: 'fedora', dress: 'olive', tone: 'ruddy', hair: 'm-ash', scarf: 'stone' },
    { body: 'shep', head: 'bucket', dress: 'umberc', tone: 'ruddy', scarf: 'slate' },
    { body: 'tom', head: 'beard', dress: 'navy', tone: 'tan', hair: 'm-brown' },
    { body: 'gus', head: 'moustache', dress: 'petrol', tone: 'brown' },
    { body: 'sweeper', head: 'topknot', dress: 'stone', tone: 'olive', hair: 'm-dark' },
    { body: 'cobbler', head: 'flatcap', dress: 'forest', tone: 'brown', scarf: 'navy' },
    { body: 'carpenter', head: 'goatee', dress: 'rust', tone: 'tan' },
    { body: 'lamplighter', head: 'blond', dress: 'wine', tone: 'ruddy', hair: 'm-auburn' },
    { body: 'courier', head: 'beanie', dress: 'slate', tone: 'deep', hair: 'm-black', scarf: 'ochre' },
    { body: 'scribe', head: 'fedora', dress: 'umberc', tone: 'olive', hair: 'm-grey', scarf: 'olive' }
  ];
  const PAIRS = WOMEN.flatMap((w, i) => MEN[i] ? [w, MEN[i]] : [w]);
  const DRESS = ['blue', 'mint', 'rose', 'lavender', 'peach', 'sage', 'butter', 'teal', 'lilac', 'salmon'], HAIR = ['gold', 'chestnut', 'brown', 'copper', 'umber'], SCARF = ['cream', 'straw', 'sky', 'pink', 'mint'], VARIANTS = 4;
  const CLOTH_M = ['navy', 'olive', 'umberc', 'forest', 'wine', 'slate', 'ochre', 'rust', 'petrol', 'stone'], HAIR_M = ['m-dark', 'm-brown', 'm-auburn', 'm-black'], TONE = ['tan', 'olive', 'ruddy', 'brown', 'deep'], HAT_M = ['slate', 'umberc', 'stone', 'olive', 'navy'];
  const FAIR = ['tan', 'ruddy', 'fair', 'olive'];   /* skin that goes with ginger hair and brows */
  const man = (P, p, v) => ({ ...P, dress: CLOTH_M[(p + v * 3) % CLOTH_M.length], tone: P.head === 'bucket' ? FAIR[(p + v) % FAIR.length] : TONE[(p + v * 2) % TONE.length], ...(P.hair && !['m-grey', 'm-ash'].includes(P.hair) ? { hair: HAIR_M[(p + v) % HAIR_M.length] } : {}), ...(P.scarf ? { scarf: HAT_M[(p + v) % HAT_M.length] } : {}) });
  const recipe = (p, v) => { const P = PAIRS[p], i = (P.tone ? MEN : WOMEN).indexOf(P); return !v ? P : P.tone ? man(P, i, v) : { ...P, dress: DRESS[(i + v * 3) % DRESS.length], ...(P.hair && !['raven', 'black'].includes(P.hair) ? { hair: HAIR[(i + v * 2) % HAIR.length] } : {}), ...(P.scarf ? { scarf: SCARF[(i + v) % SCARF.length] } : {}) } };
  const LOOKS = Array.from({ length: VARIANTS * PAIRS.length }, (_, i) => ({ id: `kit${Math.floor(i / PAIRS.length)}-${i % PAIRS.length + 1}`, size: 'folkkit', recipe: recipe(i % PAIRS.length, Math.floor(i / PAIRS.length)) }));   /* size = key of the size factor in js/character-scale-adjust-data.js */
  /* PEOPLE OF OTHER REALMS (26 Dec 2026): the same body + head pairs in the clothes of their realm (docs/ART-DIRECTION-SETTLEMENTS-TH.md), pair i of WOMEN / MEN = line i here.
     stripe = a second cloth colour in bands across the shirt · role = the trade they are (one of TownPeople.CROWD) */
  const REALMS = { saltHaven: {
    women: [
      { dress: 'sky', role: 'คนตากปลา' }, { dress: 'salmon', scarf: 'coral', role: 'คนทำเกลือ' }, { dress: 'salmon', scarf: 'sky', hair: 'copper', role: 'คนตากปลา' }, { dress: 'blue', scarf: 'cream', hair: 'umber', role: 'คนทำเกลือ' },
      { dress: 'mint', role: 'เภสัชกร' }, { dress: 'blue', scarf: 'sky', hair: 'chestnut', role: 'คนตากปลา' }, { dress: 'peach', scarf: 'cream', role: 'นายหน้า' }, { dress: 'sky', role: 'คนทำเกลือ' },
      { dress: 'butter', hair: 'umber', role: 'พ่อค้าสภา' }, { dress: 'teal', hair: 'copper', role: 'เภสัชกร' }, { dress: 'cream', scarf: 'sky', role: 'คนตากปลา' }, { dress: 'mint', scarf: 'cream', hair: 'gold', role: 'นายหน้า' },
      { dress: 'sky', scarf: 'coral', hair: 'chestnut', role: 'คนทำเกลือ' }, { dress: 'lavender', hair: 'brown', role: 'พ่อค้าสภา' }, { dress: 'mint', scarf: 'cream', hair: 'copper', role: 'คนตากปลา' }, { dress: 'sky', scarf: 'cream', role: 'คนตากปลา' },
      { dress: 'teal', role: 'คนทำเกลือ' }, { dress: 'salmon', hair: 'chestnut', role: 'นายหน้า' }],
    men: [
      { dress: 'linen', stripe: 'navy', tone: 'tan', scarf: 'madder', role: 'ลูกเรือ' }, { dress: 'petrol', tone: 'olive', hair: 'm-brown', role: 'พ่อค้าสภา' }, { dress: 'linen', stripe: 'madder', tone: 'ruddy', role: 'ลูกเรือ' }, { dress: 'navy', tone: 'tan', hair: 'm-auburn', role: 'คนงานท่า' },
      { dress: 'linen', stripe: 'petrol', tone: 'deep', scarf: 'navy', role: 'ลูกเรือ' }, { dress: 'navy', tone: 'brown', role: 'คนทำเกลือ' }, { dress: 'slate', tone: 'tan', hair: 'm-blond', role: 'คนงานท่า' }, { dress: 'linen', stripe: 'navy', tone: 'tan', hair: 'm-auburn', scarf: 'stone', role: 'ลูกเรือ' },
      { dress: 'madder', tone: 'olive', hair: 'm-grey', scarf: 'slate', role: 'คนงานท่า' }, { dress: 'linen', stripe: 'slate', tone: 'ruddy', scarf: 'navy', role: 'ลูกเรือ' }, { dress: 'wine', tone: 'tan', hair: 'm-auburn', role: 'นายหน้า' }, { dress: 'petrol', tone: 'tan', role: 'คนงานท่า' },
      { dress: 'linen', stripe: 'navy', tone: 'brown', hair: 'm-black', role: 'ลูกเรือ' }, { dress: 'petrol', tone: 'ruddy', scarf: 'madder', role: 'พ่อค้าสภา' }, { dress: 'petrol', tone: 'ruddy', role: 'คนงานท่า' }, { dress: 'slate', tone: 'olive', hair: 'm-dark', role: 'คนทำเกลือ' },
      { dress: 'linen', stripe: 'madder', tone: 'tan', hair: 'm-brown', scarf: 'stone', role: 'ลูกเรือ' }, { dress: 'madder', tone: 'deep', hair: 'm-ash', scarf: 'slate', role: 'คนงานท่า' }],
    lines: { morning: ['เรือเช้าเข้าแล้ว!', 'วันนี้ปลาเยอะไหม', 'ลมทะเลแรงแต่เช้าเลย'], day: ['ระวังลังตกใส่หัวนะ!', 'ขอทางหน่อย ของหนัก', 'ราคาเกลือขึ้นอีกแล้ว', 'เชือกเส้นนี้ใครผูก?', 'วันนี้ท่าเรือคนแน่นจัง'], evening: ['เก็บอวนกันเถอะ', 'ลมเย็นดีจัง', 'เย็นนี้กินปลาอีกแล้วสินะ'] }
  }, frostmere: {
    women: [
      { dress: 'rose', role: 'พรานขนสัตว์' }, { dress: 'cream', scarf: 'pink', role: 'คนลากเลื่อน' }, { dress: 'sky', scarf: 'pink', hair: 'copper', role: 'คนตีระฆัง' }, { dress: 'sky', scarf: 'coral', hair: 'chestnut', role: 'ช่างหิน' },
      { dress: 'sky', role: 'พรานขนสัตว์' }, { dress: 'cream', scarf: 'pink', hair: 'umber', role: 'คนลากเลื่อน' }, { dress: 'cream', scarf: 'coral', role: 'คนตีระฆัง' }, { dress: 'peach', role: 'ช่างหิน' },
      { dress: 'rose', hair: 'chestnut', role: 'พรานขนสัตว์' }, { dress: 'cream', hair: 'copper', role: 'คนลากเลื่อน' }, { dress: 'lilac', scarf: 'pink', role: 'คนตีระฆัง' }, { dress: 'sky', scarf: 'coral', hair: 'raven', role: 'ช่างหิน' },
      { dress: 'lavender', scarf: 'cream', hair: 'umber', role: 'พรานขนสัตว์' }, { dress: 'cream', hair: 'brown', role: 'คนลากเลื่อน' }, { dress: 'cream', scarf: 'pink', hair: 'copper', role: 'คนตีระฆัง' }, { dress: 'rose', scarf: 'cream', role: 'คนตีระฆัง' },
      { dress: 'cream', role: 'คนลากเลื่อน' }, { dress: 'lilac', hair: 'umber', role: 'ช่างหิน' }],
    men: [
      { dress: 'umberc', stripe: 'madder', tone: 'tan', scarf: 'slate', role: 'ทหารรักษาการณ์' }, { dress: 'slate', tone: 'olive', hair: 'm-brown', role: 'คนตีระฆัง' }, { dress: 'umberc', tone: 'ruddy', role: 'ช่างหิน' }, { dress: 'madder', tone: 'tan', hair: 'm-auburn', role: 'คนลากเลื่อน' },
      { dress: 'stone', stripe: 'umberc', tone: 'deep', scarf: 'madder', role: 'พรานขนสัตว์' }, { dress: 'slate', stripe: 'madder', tone: 'brown', role: 'ทหารรักษาการณ์' }, { dress: 'wine', tone: 'tan', hair: 'm-blond', role: 'คนตีระฆัง' }, { dress: 'umberc', tone: 'tan', hair: 'm-auburn', scarf: 'slate', role: 'ช่างหิน' },
      { dress: 'umberc', stripe: 'stone', tone: 'olive', hair: 'm-grey', scarf: 'madder', role: 'คนลากเลื่อน' }, { dress: 'slate', tone: 'ruddy', scarf: 'umberc', role: 'พรานขนสัตว์' }, { dress: 'madder', tone: 'tan', hair: 'm-auburn', role: 'ทหารรักษาการณ์' }, { dress: 'stone', stripe: 'slate', tone: 'tan', role: 'คนตีระฆัง' },
      { dress: 'umberc', tone: 'tan', hair: 'm-brown', role: 'คนลากเลื่อน' }, { dress: 'slate', tone: 'ruddy', scarf: 'umberc', role: 'คนตีระฆัง' }, { dress: 'madder', tone: 'ruddy', role: 'ทหารรักษาการณ์' }, { dress: 'stone', tone: 'brown', hair: 'm-dark', role: 'ช่างหิน' },
      { dress: 'wine', tone: 'olive', hair: 'm-brown', scarf: 'umberc', role: 'พรานขนสัตว์' }, { dress: 'umberc', stripe: 'stone', tone: 'deep', hair: 'm-ash', scarf: 'slate', role: 'ช่างหิน' }],
    lines: { morning: ['หิมะลงอีกแล้ว', 'ระฆังเช้าดังแล้วนะ', 'ฟืนยังเหลือไหม'], day: ['เดินดี ๆ พื้นลื่น', 'ผิงไฟก่อนไหม', 'ขนหมีผืนนี้อุ่นดี', 'ขอทางให้เลื่อนหน่อย', 'ใครลืมปิดประตู หนาว!'], evening: ['รีบเข้าบ้านเถอะ หนาวแล้ว', 'ซุปร้อน ๆ สักชามไหม', 'คืนนี้ลมแรงแน่'] }
  }, lakeState: {
    women: [
      { dress: 'mint', role: 'ชาวประมงน้ำจืด' }, { dress: 'sky', scarf: 'straw', role: 'เสมียนท่า' }, { dress: 'butter', scarf: 'sky', hair: 'copper', role: 'คนเรือ' }, { dress: 'sage', scarf: 'cream', hair: 'brown', role: 'คนเก็บค่าผ่าน' },
      { dress: 'cream', role: 'ชาวประมงน้ำจืด' }, { dress: 'teal', scarf: 'sky', hair: 'chestnut', role: 'เสมียนท่า' }, { dress: 'teal', scarf: 'cream', role: 'คนเรือ' }, { dress: 'mint', role: 'คนเก็บค่าผ่าน' },
      { dress: 'cream', hair: 'brown', role: 'ชาวประมงน้ำจืด' }, { dress: 'mint', hair: 'copper', role: 'เสมียนท่า' }, { dress: 'teal', scarf: 'sky', role: 'คนเรือ' }, { dress: 'cream', scarf: 'straw', hair: 'gold', role: 'คนเก็บค่าผ่าน' },
      { dress: 'butter', scarf: 'straw', hair: 'chestnut', role: 'ชาวประมงน้ำจืด' }, { dress: 'sage', hair: 'umber', role: 'เสมียนท่า' }, { dress: 'sky', scarf: 'straw', hair: 'copper', role: 'คนเรือ' }, { dress: 'teal', scarf: 'straw', role: 'ชาวประมงน้ำจืด' },
      { dress: 'sky', role: 'คนเรือ' }, { dress: 'cream', hair: 'chestnut', role: 'เสมียนท่า' }],
    men: [
      { dress: 'petrol', tone: 'tan', scarf: 'ochre', role: 'คนเรือ' }, { dress: 'linen', stripe: 'petrol', tone: 'olive', hair: 'm-brown', role: 'คนเก็บค่าผ่าน' }, { dress: 'forest', tone: 'ruddy', role: 'คนคุมโซ่' }, { dress: 'petrol', stripe: 'linen', tone: 'tan', hair: 'm-auburn', role: 'ช่างเรือ' },
      { dress: 'linen', stripe: 'forest', tone: 'deep', scarf: 'ochre', role: 'ชาวประมงน้ำจืด' }, { dress: 'slate', tone: 'brown', role: 'คนเรือ' }, { dress: 'linen', tone: 'tan', hair: 'm-blond', role: 'คนเก็บค่าผ่าน' }, { dress: 'petrol', tone: 'tan', hair: 'm-auburn', scarf: 'linen', role: 'คนคุมโซ่' },
      { dress: 'forest', stripe: 'linen', tone: 'olive', hair: 'm-grey', scarf: 'ochre', role: 'ช่างเรือ' }, { dress: 'linen', stripe: 'petrol', tone: 'ruddy', scarf: 'forest', role: 'ชาวประมงน้ำจืด' }, { dress: 'petrol', tone: 'tan', hair: 'm-auburn', role: 'คนเรือ' }, { dress: 'stone', stripe: 'petrol', tone: 'tan', role: 'คนเก็บค่าผ่าน' },
      { dress: 'petrol', tone: 'tan', hair: 'm-brown', role: 'คนเรือ' }, { dress: 'forest', tone: 'ruddy', scarf: 'linen', role: 'คนเก็บค่าผ่าน' }, { dress: 'slate', tone: 'ruddy', role: 'คนคุมโซ่' }, { dress: 'petrol', tone: 'brown', hair: 'm-dark', role: 'ช่างเรือ' },
      { dress: 'linen', stripe: 'petrol', tone: 'olive', hair: 'm-brown', scarf: 'ochre', role: 'ชาวประมงน้ำจืด' }, { dress: 'linen', stripe: 'forest', tone: 'deep', hair: 'm-ash', scarf: 'ochre', role: 'ช่างเรือ' }],
    lines: { morning: ['หมอกลงทั้งทะเลสาบเลย', 'เรือลำแรกมาแล้ว', 'เช้านี้น้ำนิ่งดี'], day: ['จ่ายค่าผ่านหรือยัง?', 'ขัดโซ่จนมือเงาแล้ว', 'ระวังตกน้ำนะ', 'ใครเอาพายข้าไป?', 'เรือลำนั้นทาสีใหม่สวยดี'], evening: ['ผูกเรือให้แน่นนะ', 'น้ำขึ้นอีกแล้ว', 'จุดตะเกียงท่าได้แล้ว'] }
  }, westPlains: {
    women: [
      { dress: 'cream', role: 'พ่อค้าคาราวาน' }, { dress: 'butter', scarf: 'straw', role: 'คนคุมสัญญา' }, { dress: 'peach', scarf: 'teal', hair: 'copper', role: 'คนเลี้ยงสัตว์ลาก' }, { dress: 'cream', scarf: 'coral', hair: 'umber', role: 'ช่างล้อ' },
      { dress: 'butter', role: 'พ่อค้าคาราวาน' }, { dress: 'salmon', scarf: 'teal', hair: 'brown', role: 'คนคุมสัญญา' }, { dress: 'peach', scarf: 'coral', role: 'คนเลี้ยงสัตว์ลาก' }, { dress: 'salmon', role: 'ช่างล้อ' },
      { dress: 'salmon', hair: 'umber', role: 'พ่อค้าคาราวาน' }, { dress: 'peach', hair: 'copper', role: 'คนคุมสัญญา' }, { dress: 'peach', scarf: 'teal', role: 'คนเลี้ยงสัตว์ลาก' }, { dress: 'butter', scarf: 'coral', hair: 'raven', role: 'ช่างล้อ' },
      { dress: 'cream', scarf: 'straw', hair: 'brown', role: 'พ่อค้าคาราวาน' }, { dress: 'peach', hair: 'chestnut', role: 'คนคุมสัญญา' }, { dress: 'peach', scarf: 'coral', hair: 'copper', role: 'คนเลี้ยงสัตว์ลาก' }, { dress: 'butter', scarf: 'straw', role: 'คนคุมสัญญา' },
      { dress: 'peach', role: 'คนเลี้ยงสัตว์ลาก' }, { dress: 'peach', hair: 'brown', role: 'พ่อค้าคาราวาน' }],
    men: [
      { dress: 'linen', stripe: 'rust', tone: 'tan', scarf: 'ochre', role: 'พ่อค้าคาราวาน' }, { dress: 'stone', tone: 'olive', hair: 'm-brown', role: 'คนเลี้ยงสัตว์ลาก' }, { dress: 'stone', stripe: 'madder', tone: 'ruddy', role: 'ช่างล้อ' }, { dress: 'ochre', tone: 'tan', hair: 'm-auburn', role: 'คนคุมสัญญา' },
      { dress: 'linen', tone: 'deep', scarf: 'rust', role: 'ผู้คุ้มกันคาราวาน' }, { dress: 'rust', tone: 'brown', role: 'พ่อค้าคาราวาน' }, { dress: 'stone', stripe: 'ochre', tone: 'tan', hair: 'm-blond', role: 'คนเลี้ยงสัตว์ลาก' }, { dress: 'linen', stripe: 'petrol', tone: 'tan', hair: 'm-auburn', scarf: 'ochre', role: 'ช่างล้อ' },
      { dress: 'linen', tone: 'olive', hair: 'm-grey', scarf: 'rust', role: 'คนคุมสัญญา' }, { dress: 'ochre', stripe: 'stone', tone: 'ruddy', scarf: 'rust', role: 'ผู้คุ้มกันคาราวาน' }, { dress: 'stone', tone: 'tan', hair: 'm-auburn', role: 'พ่อค้าคาราวาน' }, { dress: 'linen', stripe: 'ochre', tone: 'tan', role: 'คนเลี้ยงสัตว์ลาก' },
      { dress: 'ochre', tone: 'brown', hair: 'm-black', role: 'ผู้คุ้มกันคาราวาน' }, { dress: 'linen', tone: 'ruddy', scarf: 'ochre', role: 'คนคุมสัญญา' }, { dress: 'stone', tone: 'ruddy', role: 'ผู้คุ้มกันคาราวาน' }, { dress: 'ochre', tone: 'brown', hair: 'm-dark', role: 'ช่างล้อ' },
      { dress: 'linen', stripe: 'rust', tone: 'olive', hair: 'm-brown', scarf: 'ochre', role: 'พ่อค้าคาราวาน' }, { dress: 'rust', tone: 'deep', hair: 'm-ash', scarf: 'ochre', role: 'คนเลี้ยงสัตว์ลาก' }],
    lines: { morning: ['ฝุ่นแต่เช้าเลย', 'กองเกวียนออกกี่โมง', 'ให้น้ำสัตว์หรือยัง'], day: ['สัญญาก็คือสัญญา', 'ล้อนี้ใช้ได้อีกสามเที่ยว', 'แดดแรงจัง', 'เครื่องเทศมาใหม่!', 'ขอทางให้เกวียนหน่อย'], evening: ['ลมเย็นมาแล้ว', 'พักเกวียนก่อนเถอะ', 'คืนนี้ดาวคงสวย'] }
  }, riverConf: {
    women: [
      { dress: 'peach', role: 'ชาวนาข้าว' }, { dress: 'sage', scarf: 'cream', role: 'คนทำไร่องุ่น' }, { dress: 'sage', scarf: 'peach', hair: 'copper', role: 'คนทำไวน์' }, { dress: 'peach', scarf: 'cream', hair: 'raven', role: 'ผู้ดูแลศาลเจ้า' },
      { dress: 'sage', role: 'คนดูแลยุ้ง' }, { dress: 'butter', scarf: 'peach', hair: 'umber', role: 'ชาวนาข้าว' }, { dress: 'lilac', scarf: 'straw', role: 'คนทำไร่องุ่น' }, { dress: 'lilac', role: 'คนทำไวน์' },
      { dress: 'sage', hair: 'raven', role: 'ผู้ดูแลศาลเจ้า' }, { dress: 'salmon', hair: 'copper', role: 'คนดูแลยุ้ง' }, { dress: 'sage', scarf: 'peach', role: 'ชาวนาข้าว' }, { dress: 'sage', scarf: 'straw', hair: 'brown', role: 'คนทำไร่องุ่น' },
      { dress: 'salmon', scarf: 'cream', hair: 'umber', role: 'คนทำไวน์' }, { dress: 'lilac', hair: 'chestnut', role: 'ผู้ดูแลศาลเจ้า' }, { dress: 'sage', scarf: 'straw', hair: 'copper', role: 'คนดูแลยุ้ง' }, { dress: 'sage', scarf: 'cream', role: 'คนดูแลยุ้ง' },
      { dress: 'lilac', role: 'คนทำไร่องุ่น' }, { dress: 'sage', hair: 'umber', role: 'ผู้ดูแลศาลเจ้า' }],
    men: [
      { dress: 'rust', tone: 'tan', scarf: 'ochre', role: 'ชาวนาข้าว' }, { dress: 'olive', stripe: 'linen', tone: 'olive', hair: 'm-brown', role: 'คนทำไร่องุ่น' }, { dress: 'wine', tone: 'ruddy', role: 'คนเรือขนส่ง' }, { dress: 'umberc', tone: 'tan', hair: 'm-auburn', role: 'คนทำไวน์' },
      { dress: 'rust', stripe: 'linen', tone: 'deep', scarf: 'ochre', role: 'คนดูแลยุ้ง' }, { dress: 'olive', tone: 'brown', role: 'ชาวนาข้าว' }, { dress: 'wine', stripe: 'umberc', tone: 'tan', hair: 'm-blond', role: 'คนทำไร่องุ่น' }, { dress: 'rust', tone: 'tan', hair: 'm-auburn', scarf: 'linen', role: 'คนเรือขนส่ง' },
      { dress: 'olive', stripe: 'linen', tone: 'olive', hair: 'm-grey', scarf: 'ochre', role: 'คนทำไวน์' }, { dress: 'umberc', tone: 'ruddy', scarf: 'linen', role: 'คนดูแลยุ้ง' }, { dress: 'rust', tone: 'tan', hair: 'm-auburn', role: 'ชาวนาข้าว' }, { dress: 'wine', tone: 'tan', role: 'คนทำไร่องุ่น' },
      { dress: 'rust', tone: 'tan', hair: 'm-brown', role: 'คนเรือขนส่ง' }, { dress: 'wine', tone: 'ruddy', scarf: 'linen', role: 'ผู้ดูแลศาลเจ้า' }, { dress: 'umberc', tone: 'ruddy', role: 'คนทำไวน์' }, { dress: 'olive', tone: 'brown', hair: 'm-dark', role: 'คนดูแลยุ้ง' },
      { dress: 'rust', stripe: 'linen', tone: 'olive', hair: 'm-brown', scarf: 'ochre', role: 'ชาวนาข้าว' }, { dress: 'wine', tone: 'deep', hair: 'm-ash', scarf: 'umberc', role: 'คนทำไร่องุ่น' }],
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
  const START = 3;   /* Fernvale has fewer people than there are pairs: from here on its 27 show all 18 heads and the most bodies */
  const roster = (n = COUNT.fernvale) => Array.from({ length: n }, (_, i) => ({ id: 'folk-' + i, name: 'ชาวเมือง', role: 'ชาวเมือง', home: 'square', stops: [], look: { sprite: sprite(START + i * 7).id }, speed: .85 + (i * 5 % 9) * .045, folk: true, crowd: true, mute: true, lines: { morning: [], day: [], evening: [] } }));
  const line = (period, r = Math.random(), realm = '') => { const T = REALMS[realm]?.lines || LINES; return pick(period === 'night' || period === 'evening' ? T.evening : r < .5 ? T[period] || T.day : T.day, r * 2 % 1) };
  const emoji = (r = Math.random()) => pick(EMOJI, r);
  root.TownFolk = { PAIRS, REALMS, SPAN, VARIANTS, LOOKS, LINES, EMOJI, COUNT, sprite, look, roster, line, emoji };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TownFolk;
})(typeof window !== 'undefined' ? window : globalThis);
