/* v98.1822 · หน้าเดินในเควสเป็นฉาก 3D (user, 1 ม.ค. 2027: "ถ้าสำคัญมากๆ ควรทำให้สวยงามนะ")
   กติกาของแต่ละเควสไม่เปลี่ยน: แผนที่ 13×9 จุดที่เดินเข้าไป ของที่ขยับทุกก้าว ยังเป็นของ areaExplore (js/world-map.js) ไฟล์นี้บอกแค่ว่าแต่ละที่หน้าตาเป็นอย่างไร
     WalkStage.scene(o, cells, spots, pos) → ฉากของ SetPieces id __walk (ส่งผ่าน sessionStorage ให้ battle-field.html?scene=__walk&walk=@stage)
     WalkStage.look(spot)                  → { m: [[โมเดล, ขนาด]] } ของ 3D ที่ตั้งอยู่ | { ally } สหายตัวจริง | { folk } ชาวบ้าน | { pic } สัตว์และยาม | { mark } รอยบนพื้น | {}
   ช่อง (c, r) ของแผนที่เดิม = ช่อง (c − 6, r − 4) ของสนาม · ตัวเดินอยู่ใน js/stage-walk.js · พื้นและแสงอยู่ใน STAGE ของ js/field-r19-scenes.js */
(function (root) {
  'use strict';
  const KEY = 'agrenor-walk-stage', U = c => c - 6, V = r => r - 4;
  /* ที่ไหนแต่งแบบไหน: ชื่อหน้าเดิม → ธีม · ไม่มีในนี้ = ตามภูมิประเทศของมัน */
  const PLACE = [
    [/ห้องของลูน่า|ห้องพักในวิหาร|ห้องขัง|ห้องเก็บของยาม|โรงเก็บของ|โรงตีเหล็ก/, 'room'],
    [/ห้องเอกสาร|โถงพิพิธภัณฑ์|ปีกตะวันออก|ในวิหาร/, 'hall'],
    [/อวนผืน|สามเกาะ|ท่าแพ/, 'coast'],
    [/ท่าเรือ/, 'harbour', 1],
    [/ซอยหลังบ้าน|กลางคืน|ยามดึก|ประตูเหนือ/, 'town', 1],
    [/ตลาดเฟิร์นเวล|ลานจัตุรัส|หลังโรงเรียน|หมู่บ้านชายทุ่ง|ลานหมู่บ้าน|ลานเกวียน|ด่านตรวจ|ลานตีเหล็กหลวง/, 'town'],
    [/ค่ายอัศวิน|ค่ายคนงาน|ค่ายดีปแคร์น|ค่ายธอร์นวอตช์/, 'camp', 1],
    [/คืนไม่มีจันทร์|ก่อนรุ่งสาง|ทางป่าหลังวิหาร/, null, 1]
  ];
  const LAND = { forest: 'wood', grass: 'wood', hills: 'hills', snow: 'snow', swamp: 'swamp', mine: 'mine', lake: 'swamp' };
  const themeOf = o => { const p = PLACE.find(p => p[0].test(o.title || '')); return { theme: p?.[1] || LAND[o.biome] || 'wood', night: !!p?.[2] } };

  /* ---------- ใครและอะไรยืนอยู่ตรงนั้น ---------- */
  const ALLY = { 'เคียร์': 'kier', 'ซิกริด': 'sigrid', 'เรน': 'ren', 'เบิร์ก': 'berg', 'ลูน่า': 'luna', 'นาเดีย': 'nadia', 'โอลเวน': 'olwen', 'ออร์ลา': 'orla', 'มิล': 'mil', 'บรัม': 'bram' };
  const THING = {
    '🔥': [['scape-bonfire', .5]], '🛶': [['decor-rowboat', .8]], '⛵': [['decor-rowboat', .8]], '🚣': [['decor-rowboat', .8]], '🏮': [['kit-street-lamp', .9]], '🔆': [['kit-street-lamp', .9]], '🌑': [['kit-street-lamp', .9]], '🕯️': [['kit-street-lamp', .9]], '🪨': [['farm-boulder', .55]], '🪣': [['street-rain-barrel', .9]], '⛺': [['decor-trail-tent', .62]], '🪵': [['farm-log', .5]], '📜': [['street-notice-board', .8]], '📄': [['hero-crate', .8], ['mira-book-stack', .5, .62]], '📖': [['mira-book-stack', 1]], '📚': [['mira-book-stack', 1.3]], '📕': [['mira-book-stack', 1.2]], '📒': [['shop-display-table', .8]], '🧾': [['shop-display-table', .8]], '📋': [['gov-proclamation-board', .7]], '🖋️': [['shop-display-table', .8]], '✉': [['shop-display-table', .8]], '🛒': [['street-cart', .8]], '🍺': [['market-palasa-wine-barrels', .8]], '🌾': [['street-hay-bales', .9]], '🌲': [['tree-fir', .6]], '🌳': [['tree-oak', .55]], '🪑': [['street-bench', .85]], '🧥': [['decor-laundry-line', .6]], '🛢️': [['hero-barrel', 1.1]], '💧': [['decor-canal-hand-pump', .8]], '🌿': [['garden-crop-herb-4', 1.1]], '⛏': [['kit-ore-cart', .8]], '🔔': [['scape-nul-hand-bell', .9]], '🪦': [['temple-prayer-cairn', .9]], '🪢': [['market-haven-rope-coil', 1]], '🧪': [['healer-nirasa-water-jars', .8]], '🛷': [['scape-nul-loaded-sledge', .7]], '🛏️': [['decor-trail-bedroll-pack', 1]], '📦': [['trade-crates-barrel', .8]], '💎': [['scape-crystals', .6]], '🔨': [['decor-trail-milestone', 1]], '⛪': [['temple-prayer-cairn', .9]], '⛲': [['street-well', .62]], '⚒': [['forge-anvil', .9]], '⚫': [['forge-coal', .8]], '🥣': [['kit-display-table', .8]], '🫖': [['kit-display-table', .8]], '🧱': [['farm-rocks', .7]], '🪜': [['hero-crate-stack', .9]], '🏚': [['hero-lean-to', .7]], '🛞': [['forge-wheels', .8]], '⚔': [['war-weapon-rack', .8]], '🗝': [['trade-trade-chest', .9]], '🎁': [['trade-trade-chest', .9]], '🛡️': [['hero-shield', 1]], '🧂': [['hero-sack', 1]], '⛰': [['decor-trail-cairn', 1]], '🥾': [['street-signpost', .8]], '↩️': [['street-signpost', .8]], '⛩': [['gov-sentry-box', .7]], '🪓': [['hero-chopping-stumps', .8]] };
  const MARK = new Set(['🐾', '👣', '⭕', '👂', '✋', '▦', '✦', '🌊', '💨', '👁️', '👁']), GUARD = new Set(['💂', '🛡']), BEAST = { '🐺': 'wolf', '🐐': 'goat' };
  const MAN = [['joe', 'goatee', 'umberc'], ['carpenter', 'moustache', 'slate'], ['courier', 'flatcap', 'forest'], ['sweeper', 'beard', 'ochre'], ['collier', 'wrap', 'navy'], ['cobbler', 'topknot', 'petrol'], ['lamplighter', 'beanie', 'stone']], WOMAN = [['picker', 'plait', 'sage'], ['laundress', 'kerchief', 'rust'], ['hilda', 'bun', 'teal'], ['dairymaid', 'bonnet', 'lilac'], ['librarian', 'twists', 'wine'], ['marta', 'ribbon', 'straw']], TONE = ['fair', 'tan', 'ruddy', 'olive', 'brown'], HAIR = ['m-black', 'm-dark', 'm-brown'];
  const hash = s => { let h = 7; for (const x of String(s)) h = h * 31 + x.codePointAt(0) >>> 0; return h };
  const folk = (name, icon) => { const h = hash(name + icon), lady = /หญิง|แม่|ยาย|เธอ|เฮลกา|ครูมิรา|ช่างเย็บ|ไข่|ดูแลห้อง|ปู่ย่า/.test(name) || icon === '👵', L = lady ? WOMAN : MAN, [body, head, dress] = L[h % L.length], heads = root.TOWN_FOLK_KIT?.heads; return { body, head: !heads || heads[head] ? head : lady ? 'plait' : 'beard', dress, tone: TONE[(h >>> 4) % TONE.length], hair: HAIR[(h >>> 7) % HAIR.length] } };
  const PERSON = /^(คน(?!ละ)|หญิง|ชาย(?!ป่า)|เสมียน|ช่าง|เด็ก|ครู|แม่|ผู้|นักบวช|นักล่า|ลุง|ป้า|เฮลกา|โบดิล|เรนัลด์|พ่อค้า|ชาวบ้าน|เพื่อน|ครอบครัว|เอ็ดวิน)/, FACE = new Set(['👤', '🧔', '🧒', '👵', '👪', '🕵️', '🚶', '🎩', '👀', '🙏']);
  function look(s) {
    const name = s.name || '', ic = s.icon || '', k = Object.keys(ALLY).find(n => name.startsWith(n)); if (k) return { ally: ALLY[k] };
    if ((s.kind === 'foe' || s.kind === 'lair') && s.foe) return { pic: 'assets/enemies/' + s.foe + '.webp' };
    if (ic === '⚔' && s.foe || /^(เมือก|คราบ|หยด)/.test(name)) return {};
    if (/^เด็ก|^หลาน/.test(name)) return { pic: 'assets/village-town/npc/pip/se-stand.webp' };
    if (BEAST[ic]) return { pic: 'assets/enemies/' + BEAST[ic] + '.webp' };
    if (GUARD.has(ic) || /^(ยาม|อัศวิน|ทหาร)/.test(name)) return { pic: 'assets/enemies/soldier.webp' };
    if (FACE.has(ic) || PERSON.test(name)) return { folk: folk(name, ic) };
    if (MARK.has(ic)) return { mark: 1 };
    return THING[ic] ? { m: THING[ic] } : {};
  }

  /* ---------- แผนที่เดิม → ฉาก ---------- */
  /* v98.1822 · what fills the closed cells of a room (inside-r18) */
  const FILL = [[/ห้องเอกสาร|ปีกตะวันออก/, [['inside-guild-bookcase', .74], ['inside-guild-bookcase', .74], ['inside-guild-scrolls', .8]]], [/โถงพิพิธภัณฑ์/, [['inside-guild-statue', .8], ['inside-guild-armor', .9], ['inside-temple-urn', .9], ['inside-guild-trophy', .8]]], [/ในวิหาร|ห้องพักในวิหาร/, [['inside-temple-pew', .7], ['inside-temple-candelabra', .9]]], [/ห้องของลูน่า/, [['inside-guild-bookcase', .7], ['inside-inn-bags', .8], ['inside-home-mira-table', .7]]], [/./, [['inside-crate-stack', .7], ['inside-shop-shelf-a', .7], ['inside-sack-pile', .7]]]];
  const INDOOR = { '📚': [['inside-guild-bookcase', .74]], '📒': [['inside-healer-desk', .74]], '🧾': [['inside-healer-desk', .74]], '🖋️': [['inside-healer-desk', .74]], '✉': [['inside-healer-desk', .74]], '📜': [['inside-guild-scrolls', .8]], '🛏️': [['inside-home-bed', .72]], '🧥': [['inside-inn-coats', .8]], '🪑': [['inside-guild-bench', .8]], '🕯️': [['inside-temple-candelabra', .9]], '🏮': [['inside-temple-candelabra', .9]], '🔆': [['inside-temple-candelabra', .9]], '🧪': [['inside-healer-brew', .7]], '🔥': [['inside-temple-brazier', .9]], '📦': [['inside-crate-stack', .7]] };
  const CLUTTER = { town: 'krzyF', harbour: 'krk', camp: 'kzr' };
  function scene(o, cells, spots, pos) {
    const { theme, night } = themeOf(o), at = (u, v) => cells[(u + 6) + ',' + (v + 4)], h = (u, v) => hash((o.seed || 1) + ':' + u + ':' + v), decor = [], lights = [], road = [], doors = [], inner = theme === 'room' || theme === 'hall', dug = theme === 'mine';
    const open = (u, v) => { const x = at(u, v); return !!x && !x.block }, edge = (u, v) => Math.abs(u) > 5 || v <= -4 || v >= 4, floor = theme === 'room' ? '1' : '.';
    const shut = (u, v) => {
      const near = u + v > 2, k = h(u, v), beside = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => open(u + a, v + b));
      if (inner) { if (edge(u, v)) return u > 5 || v >= 4 ? 'x' : 'M'; const F = FILL.find(f => f[0].test(o.title || ''))[1], [m, size] = F[k % F.length]; decor.push([m, u, v, 0, size, 0]); return 'O' }
      if (dug) return edge(u, v) && !near ? 'M' : k % 3 ? '#' : 'm';
      if (theme === 'town' || theme === 'harbour') { if (edge(u, v)) return beside ? 'f' : theme === 'harbour' && v > 4 ? 'W' : 'x'; const C = CLUTTER[theme]; return C[k % C.length] }
      if (theme === 'camp' && !edge(u, v)) return CLUTTER.camp[k % 3];
      if (u + v < -3 && !beside && k % (theme === 'hills' ? 4 : 2) === 0) return 'A';   /* trees stand only behind the walk: the camera looks from the other side */
      return beside ? 'aeea'[k % 4] : near ? 'eea.'[k % 3] : 'ae#e'[k % 4] };
    const map = []; for (let v = -6; v <= 6; v++) { let row = ''; for (let u = -6; u <= 6; u++) { if (open(u, v)) { row += floor; if (o.road ? o.road(u + 6, v + 4) : ['wood', 'hills', 'snow', 'swamp', 'camp'].includes(theme)) road.push(u + ',' + v) } else row += shut(u, v) } map.push(row) }
    for (const s of Object.values(spots)) { const u = U(s.c), v = V(s.r), L = look(s), own = inner && L.m && INDOOR[s.icon]; if (own) for (const [m, size] of own) decor.push([m, u, v, 0, size, 0]); else if (L.m) for (const [m, size, up] of L.m) decor.push([m, u, v, .78, size, up || 0]); if (/🔥|🏮|🕯|🔆/.test(s.icon || '')) lights.push([u, v, 1.9, 'warm']);
      if (s.icon === '🚪') for (const [a, b] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) if (!open(u + a, v + b)) { doors.push([u, v, a, b]); break } }
    if (inner || dug || night) for (const [u, v] of [[-4, -3], [0, -3], [4, -3], [-4, 2], [0, 1], [4, 2]]) lights.push([u, v, 2.2, 'warm']);
    const far = Object.keys(cells).filter(k => !cells[k].block).map(k => k.split(',').map(Number)).map(([c, r]) => ({ u: U(c), v: V(r) })).filter(p => p.u !== U(pos.c) || p.v !== V(pos.r)).pop() || { u: U(pos.c), v: V(pos.r) };   /* the engine wants one foe to begin with; js/stage-walk.js takes it away at once */
    return { id: '__walk', name: o.title, R: 6, biome: ['forest', 'hills', 'snow', 'swamp'].includes(o.biome) ? o.biome : 'grass', noFlee: true, night, obj: { type: 'rout', text: '' }, map, hero: { u: U(pos.c), v: V(pos.r) }, allies: [], enemies: [{ id: 'none', kind: 'soldier', ...far, passive: true }], dress: { theme, night, road, decor, lights, doors } };
  }
  root.WalkStage = { KEY, scene, look, themeOf, ALLY, U, V };
})(typeof window === 'undefined' ? globalThis : window);
if (typeof module !== 'undefined') module.exports = globalThis.WalkStage;
