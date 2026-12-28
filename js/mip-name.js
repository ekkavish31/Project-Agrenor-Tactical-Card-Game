/* v98.1685 · THE NAME MIP HAD BEFORE (creator, 27 Dec 2026: "ตั้งชื่อมาเลย") — Mier'Illyr'Paelas · เมียร์-อิลลีร์-เพลัส
     Three roots of the Vaelari Lexicon v10a: Mier (to protect) + Illyr (home, family) + Paelas (forest) = "the forest that is a sheltering home". Its three first sounds are what everybody calls it now: M · I · P.
     Found piece by piece: three carvings (js/crossroads.js n9Mine · n9Shrine · n9Swamp) each hold ONE word, Serrien hears the ORDER of the first sounds in its sleep (js/endings.js collarListen / releasePages).
     parts(g) → which words were found · dream(g) → the order was heard · knows(g) → all of it
     call(g, ctx) → at the end the player says the three words one after another (flag mipNamed) · which ending Mip gets does not depend on it (js/endings.js mipFate, canon K5)
     mood(g) → 'near' | 'dark' | '' : how it behaves on the road (js/mip-follower.js, js/world-map.js areaExplore)
   Pure, no DOM (tools/test-mip-name.cjs). Texts are PROPOSALS until the creator approves them. */
(function (root) {
  'use strict';
  const MS = () => root.MainStory, fl = (g, k) => MS()?.flag(g, k), set = (g, k, v) => MS()?.set(g, k, v), num = v => +v || 0;
  const tell = text => ({ who: null, text }), say = (who, text, face, pose) => ({ who, text, ...(face ? { face } : {}), ...(pose ? { pose } : {}) });
  const LATIN = "Mier'Illyr'Paelas", THAI = 'เมียร์-อิลลีร์-เพลัส';
  const WORDS = [{ id: 'mier', from: 'n9Mine', th: 'เมียร์', mean: 'ปกป้อง' }, { id: 'illyr', from: 'n9Shrine', th: 'อิลลีร์', mean: 'บ้าน' }, { id: 'paelas', from: 'n9Swamp', th: 'เพลัส', mean: 'ป่า' }];
  /* what a rubbing shows besides the circuit (js/crossroads.js adds it to every way of taking it) */
  const FOUND = {
    n9Mine: 'มุมล่างของลายมีสัตว์หางพวงตัวเล็กสลักไว้ ข้างมันมีคำเดียว โอเดตต์เคยสอนคำนี้ "ปกป้อง" อ่านว่า เมียร์ คำเดียวกับที่ซ่อนอยู่ในชื่อด่านเมียร์นูล',
    n9Shrine: 'ใต้ลายมีสัตว์หางพวงตัวเล็กอีกตัว นอนขดอยู่ในกรอบที่เหมือนประตู คำข้างมันแปลว่า "บ้าน" อ่านว่า อิลลีร์',
    n9Swamp: 'สัตว์หางพวงตัวเดิมอยู่ตรงนี้ด้วย คราวนี้วิ่งนำหน้าคนกลุ่มหนึ่งเข้าไปใต้ต้นไม้ คำข้างมันแปลว่า "ป่า" ตะไคร่กินไปเกือบหมด เหลือแค่ต้นคำ เป็นเสียง พ'
  };
  const taken = v => typeof v === 'number' && v > 0;
  const parts = g => WORDS.filter(w => taken(fl(g, 'cr_' + w.from))), dream = g => !!fl(g, 'mipDream'), knows = g => parts(g).length === WORDS.length && dream(g);
  /* Serrien: the voice in the collar (his own name is not said here, he may still be nobody) */
  const DREAM = 'เสียงในปลอกคอเบาลงเหมือนกลัวใครตื่น "เจ้าตัวเล็กนี่พูดในฝัน พูดคำเดิมทุกคืน มันมีชื่ออยู่ก่อนข้าจะมาอยู่ตรงนี้ สามคำ ข้าจับได้แค่ต้นเสียง… ม แล้วก็ อิ แล้วก็ พ"';
  const LAST = 'แสงสีฟ้าสั่นเหมือนรีบ "อีกเรื่อง ก่อนข้าจะลืม มันมีชื่ออยู่ก่อนแล้ว มันพูดในฝัน สามคำ ขึ้นต้นด้วย ม แล้ว อิ แล้ว พ ถ้าวันหนึ่งมันจำตัวเองไม่ได้ เรียกมันด้วยชื่อนั้น"';
  const hear = g => { if (dream(g)) return null; set(g, 'mipDream', true); return DREAM };
  const last = g => { if (dream(g)) return []; set(g, 'mipDream', true); return [say('mage', LAST, 'worry')] };

  /* the end: three words, in the order it dreams them. Two mistakes and somebody else has to read for you */
  async function call(g, ctx) {
    if (!knows(g) || fl(g, 'mipNamed')) return !!fl(g, 'mipNamed');
    await ctx.scene('ชื่อก่อนชื่อ', [tell('เงาดำยังเกาะอยู่บนขนของ Mip เหมือนน้ำมัน คุณคลี่กระดาษทาบลายสามแผ่นออกเรียงกันบนพื้น สัตว์หางพวงสามตัว สามคำ'), say('hero', 'มันมีชื่ออยู่แล้ว… เราแค่ยังไม่เคยเรียก')]);
    const SHOW = [WORDS[1], WORDS[2], WORDS[0]];
    for (let miss = 0; miss < 2; miss++) {
      const said = []; while (said.length < WORDS.length) {
        const v = await ctx.ask('ชื่อก่อนชื่อ', { who: 'mip', pose: said.length ? 'waver' : 'dark', text: said.length ? '"' + said.map(i => WORDS[i].th).join('… ') + '…"' : 'Mip มองคุณโดยไม่รู้จักคุณ', options: SHOW.filter(w => !said.includes(WORDS.indexOf(w))).map(w => ({ label: w.th, desc: 'คำที่แปลว่า "' + w.mean + '"', value: WORDS.indexOf(w) })) });
        said.push(v == null ? SHOW.map(w => WORDS.indexOf(w)).find(i => !said.includes(i)) : v) }
      if (said.every((v, i) => v === i)) { set(g, 'mipNamed', true); return true }
      await ctx.scene('ชื่อก่อนชื่อ', [say('mip', miss ? 'Mip ถอยไปหนึ่งก้าว เสียงของคุณสั่นเกินกว่าจะเรียกอีก' : 'หูของ Mip กระดิก แล้วตกลง เกือบใช่ แต่ไม่ใช่', '', miss ? 'dark' : 'waver'), ...(miss ? [] : [say('sib', 'ในฝันมันพูดว่าอะไรก่อนนะ… ม แล้วก็ อิ…', 'worry')])]);
    }
    return false;
  }
  const NAMED = [
    { who: 'mip', text: '"เมียร์… อิลลีร์… เพลัส" ชื่อที่ไม่มีใครเรียกมาหลายร้อยปี Mip หยุดนิ่ง เงามืดลอกออกจากขนเป็นแผ่นบางๆ แล้วมันก็ตัวเล็กลง ตากลับเป็นสีอำพัน' },
    { who: 'sib', face: 'surprised', text: '"ม… อิ… พ" มือที่นับนิ้วค้างอยู่กลางอากาศ "เราเรียกมันถูกมาตั้งแต่แรกเลยเหรอ"' },
    { who: 'mip', face: 'sad', pose: 'sad', text: 'วันรุ่งขึ้น มันเดินออกจากค่ายตอนรุ่งสาง เหลือผลึกใสชิ้นเล็กวางอยู่บนกองฟาง ที่ชายป่าคุณเรียกมันอีกครั้ง ครบทั้งสามคำ มันจำคุณไม่ได้ แต่มันหันกลับมา' },
    { who: 'sib', face: 'sad', text: '"ป่าที่เป็นบ้าน… งั้นมันก็แค่กลับบ้านสินะ" มือที่โบกส่งยังไม่ยอมลด' }
  ];

  /* how it is with you: darkness wins over closeness */
  const closeness = g => (fl(g, 'cr_moonRite') === 2) + [1, 3].includes(fl(g, 'cr_corvinInvite')) + (fl(g, 'cr_mayaBroker') === 2) + (num(fl(g, 'serrienHeard')) >= 1) + (parts(g).length > 0);
  function mood(g) { if (!g || !fl(g, 'mipJoined') || fl(g, 'finaleRelease')) return ''; const m = MS().mip(g); if (num(m.dark) >= 60) return 'dark'; return closeness(g) >= 2 ? 'near' : '' }
  /* a place with fog: near = it runs to what is worth finding, dark = it growls at what it has become like. spots = the area's own list → { show: [spots], text } | null */
  function scout(g, spots, from) {
    const M = mood(g), want = M === 'near' ? ['chest', 'spring', 'lore', 'prize'] : M === 'dark' ? ['foe'] : []; const L = spots.filter(s => want.includes(s.kind)).sort((a, b) => Math.hypot(a.c - from.c, a.r - from.r) - Math.hypot(b.c - from.c, b.r - from.r)); if (!L.length) return null;
    return M === 'near' ? { show: L.slice(0, 1), text: '🦊 Mip วิ่งนำไปสองก้าว แล้วหันมามองว่าคุณตามมาไหม มันได้กลิ่นอะไรบางอย่าง' } : { show: L.slice(0, 2), text: '🦊 Mip ขู่ต่ำๆ ไปทางความมืด ขนที่ดำลงของมันตั้งชัน มันรู้ว่ามีอะไรอยู่ตรงนั้น' };
  }
  const api = { LATIN, THAI, WORDS, FOUND, DREAM, LAST, NAMED, parts, dream, knows, hear, last, call, closeness, mood, scout };
  root.MipName = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
