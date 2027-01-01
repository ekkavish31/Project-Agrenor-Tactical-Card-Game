/* v98.1673 · THE OFF HAND in the battle: a shield, a tome, an orb or a second blade in the lead's LEFT hand (rules: js/progression.js offhandGives → hero.offhand = { hold, wk, art }).
   Standing ready = the artist's own pose for each hold (assets/characters/hero-<look>/stance/<file>-<sw|ne>.webp). Attacking and walking = the pictures that exist already,
   with the thing put at the left hand, measured picture by picture on the 384 frame (0–1). SE / NW = the SW / NE picture mirrored, so every number is written once.
   Seen from behind the left hand is on the far side: the thing is drawn UNDER the body, and is not drawn at all where that hand is hidden (only the wide shield shows past the cloak).
   A picture without a measured hand → nothing is drawn in it. */
(function (root) {
  'use strict';
  const FILE = { dual: 'dual', shield: 'one-hand-shield', tome: 'one-hand-tome', orb: 'one-hand-orb' };
  /* m = the main weapon's grip · o = the off hand (dual: the grip · others: the middle of the thing) · a = degrees clockwise from up */
  const STANCE = {
    male: {
      'dual:SW': { m: [.338, .485, -114], o: [.672, .515, 127] }, 'dual:NE': { m: [.672, .52, 128], o: [.29, .505, -127] },
      'shield:SW': { m: [.29, .445, -35], o: [.644, .427, 0] }, 'shield:NE': { m: [.72, .45, 27], o: [.315, .38, 0] },
      'tome:SW': { m: [.29, .418, -20], o: [.642, .353, 0] }, 'tome:NE': { m: [.716, .406, 12], o: [.318, .30, 0] },
      'orb:SW': { m: [.285, .445, -36], o: [.607, .35, 0] }, 'orb:NE': { m: [.728, .45, 27], o: [.299, .305, 0] }
    },
    female: {
      'dual:SW': { m: [.32, .49, -114], o: [.64, .51, 127] }, 'dual:NE': { m: [.66, .505, 128], o: [.29, .495, -127] },
      'shield:SW': { m: [.28, .455, -35], o: [.635, .435, 0] }, 'shield:NE': { m: [.69, .465, 27], o: [.315, .405, 0] },
      'tome:SW': { m: [.29, .455, -20], o: [.645, .35, 0] }, 'tome:NE': { m: [.70, .35, 33], o: [.29, .295, 0] },
      'orb:SW': { m: [.285, .455, -36], o: [.575, .38, 0] }, 'orb:NE': { m: [.71, .465, 27], o: [.275, .34, 0] }
    }
  };
  /* the left hand in the attack pictures (js/hero-attacks.js anchor keys) */
  const HAND = {
    male: {
      'slash:1': [.716, .469], 'slash:2': [.836, .409], 'slash:3': [.755, .307], 'slash:4': [.750, .286], 'slash:5': [.760, .299], 'slash:6': [.755, .302], 'slash:7': [.750, .302], 'slash:8': [.753, .302],
      'thrust:1': [.703, .260], 'thrust:2': [.706, .273], 'thrust:3': [.703, .276], 'thrust:4': [.693, .266], 'thrust:5': [.708, .266], 'thrust:6': [.698, .268], 'thrust:7': [.706, .268], 'thrust:8': [.708, .268], 'thrust:9': [.698, .271], 'thrust:10': [.698, .271],
      'slash-ne:1': [.273, .378], 'slash-ne:2': [.312, .443], 'slash-ne:3': [.253, .378], 'slash-ne:4': [.260, .339], 'slash-ne:5': [.250, .359], 'slash-ne:6': [.229, .354], 'slash-ne:7': [.260, .365], 'slash-ne:8': [.234, .344], 'slash-ne:9': [.216, .349],
      'thrust-ne:1': [0.664, 0.451], 'thrust-ne:2': [0.734, 0.451], 'thrust-ne:3': [0.768, 0.443], 'thrust-ne:4': [0.651, 0.464], 'thrust-ne:5': [0.404, 0.417], 'thrust-ne:6': [0.411, 0.411], 'thrust-ne:7': [0.404, 0.404], 'thrust-ne:8': [0.411, 0.404], 'thrust-ne:9': [0.417, 0.404], 'thrust-ne:10': [0.638, 0.456], 'thrust-ne:11': [0.633, 0.451], 'thrust-ne:12': [0.638, 0.456]
    },
    female: {
      'slash:1': [.661, .567], 'slash:2': [.678, .557], 'slash:3': [.62, .54], 'slash:4': [.613, .54], 'slash:5': [.613, .54], 'slash:6': [.613, .54], 'slash:7': [.613, .54],
      'thrust:1': [.637, .591], 'thrust:2': [.579, .55], 'thrust:3': [.579, .56], 'thrust:4': [.561, .55],
      'slash-ne:1': [.603, .42], 'slash-ne:2': [.276, .286], 'slash-ne:3': [.259, .3], 'slash-ne:4': [.627, .32], 'slash-ne:5': [.627, .32], 'slash-ne:6': [.627, .32], 'slash-ne:7': [.627, .32],
      'thrust-ne:1': [.242, .265], 'thrust-ne:2': [.249, .279], 'thrust-ne:3': [.214, .361], 'thrust-ne:4': [.249, .258]
    }
  };
  /* walking towards the camera, frames 1–12 (from behind the hand is hidden: NE_WALK is where the shield hangs behind the cloak) */
  const WALK = {
    male: [[.613, .61], [.596, .61], [.584, .605], [.56, .598], [.507, .61], [.476, .598], [.452, .581], [.488, .586], [.507, .605], [.543, .61], [.56, .61], [.591, .598]],
    female: [[.613, .61], [.627, .605], [.642, .598], [.644, .586], [.656, .59], [.656, .59], [.613, .605], [.56, .61], [.512, .598], [.483, .59], [.483, .59], [.524, .605]]
  };
  const NE_WALK = [.36, .5];
  /* taking a blow */
  const HIT = { male: { SW: [.641, .543], NE: [.267, .528] }, female: { SW: [.598, .533], NE: [.228, .517] } };
  /* rear pictures where the left hand swings round in front of the chest: seen past the body, so what it holds is drawn over */
  const FRONT = { female: ['slash-ne:1', 'slash-ne:4', 'slash-ne:5', 'slash-ne:6', 'slash-ne:7'] };   /* the male lead's left hand stays behind him, beside the cape (v98.1785) */
  const MIR = { SE: 'SW', NW: 'NE' }, away = dir => dir === 'NE' || dir === 'NW';
  /* the thing itself: its height on the 384 frame · how far its middle sits from the hand · tools/build-offhand-art.py makes orb and shield-back */
  const THING = { shield: { h: .278, src: 'assets/tactics/shield.webp', back: 'assets/tactics/shield-back.webp', up: .01 }, tome: { h: .19, src: 'assets/tactics/tome.webp', up: .05 }, orb: { h: .09, src: 'assets/tactics/orb.webp', up: .055 } };
  const PICS = {}, ready = src => { const i = PICS[src] || (PICS[src] = Object.assign(new Image(), { src: src + '?v=v98.1680' })); return i.complete && i.naturalWidth ? i : null };
  const file = (look, hold, base) => `assets/characters/hero-${look}/stance/${FILE[hold]}-${base.toLowerCase()}.webp`;
  const files = () => ['male', 'female'].flatMap(l => Object.keys(FILE).flatMap(k => ['SW', 'NE'].map(d => file(l, k, d)))).concat('assets/tactics/shield.webp', 'assets/tactics/shield-back.webp', 'assets/tactics/orb.webp', 'assets/tactics/tome.webp');
  const mirror = (p, flip) => flip ? { ...p, x: 1 - p.x, a: -p.a } : p;
  const valid = off => !!(off && FILE[off.hold]);
  /* the ready pose with something in the left hand, in the shape of HeroStances.pick · null → the usual stance */
  function stance(look, off, dir) {
    if (!valid(off)) return null; const base = MIR[dir] || dir, S = STANCE[look]?.[off.hold + ':' + base]; if (!S) return null;
    const src = file(look, off.hold, base), body = ready(src); if (!body) return null; const flip = !!MIR[dir];
    const [x, y, a] = S.m, [ox, oy, oa] = S.o; return { group: 'one-hand', src: src + '?v=v98.1680', body, grip: null, flip, over: true, anchor: mirror({ x, y, a }, flip), off: { ...mirror({ x: ox, y: oy, a: oa }, flip), set: true, over: !away(dir) } };
  }
  /* where it is in the picture that is drawn now: o = { look, dir, stance, atk (HeroAttacks.pick), walk (address of the walk picture), hit } → { x, y, a, over } | null */
  function at(off, o) {
    if (!valid(off)) return null; if (o.stance) return o.stance.off || null;
    const back = away(o.dir), dual = off.hold === 'dual', T = THING[off.hold]; let h = null, a = back ? -118 : 118, over = !back;
    if (o.atk) { h = HAND[o.look]?.[o.atk.bodyKey || o.atk.anchorKey]; if (off.hold !== 'shield' && FRONT[o.look]?.includes(o.atk.bodyKey || o.atk.anchorKey)) { over = true; a = 118 } }
    else if (o.hit) h = HIT[o.look]?.[MIR[o.dir] || o.dir];
    else if (o.walk) { if (dual) return { stow: true, over: back }; const n = +(/frame-(\d+)/.exec(o.walk)?.[1] || 0); if (!back) { h = WALK[o.look]?.[n - 1] } else if (off.hold === 'shield') h = NE_WALK }
    if (!h) return null; const flip = !!MIR[o.dir], up = !T ? 0 : o.walk ? (off.hold === 'orb' ? -.03 : 0) : T.up;   /* an orb hangs under the fingers while walking */
    return { ...mirror({ x: h[0], y: h[1] - up, a: dual ? a : 0 }, flip), over, hand: mirror({ x: h[0], y: h[1], a: 0 }, flip) };
  }
  /* c = { size, left, top, img (the body picture), flip, blade: { img, def } (dual: js/town-battle.js weaponDef), own (the piece's own picture, when it has one), stow (dual, walking: the second sheath on the back), k (js/character-scale-adjust-data.js frame factor: the thing keeps its size) } */
  function draw(g, off, p, c) {
    const WA = root.WeaponAnchors, { size, left, top } = c;
    if (off.hold === 'dual') { if (!c.blade?.img || !WA) return; if (p.stow) p = c.stow; WA.draw(g, c.blade.img, c.blade.def, p, size, left, top); if (p.over && p !== c.stow) WA.fistDraw(g, c.img, c.flip, { ...p, layer: 'over' }, size, left, top); return }
    const T = THING[off.hold], i = (p.over || !T.back ? c.own : null) || ready(p.over || !T.back ? T.src : T.back); if (!i) return;
    const h = T.h * size / (c.k || 1), w = h * i.naturalWidth / i.naturalHeight; g.save(); g.translate(left + p.x * size, top + p.y * size); if (c.mirror) g.scale(-1, 1); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore();
    /* the fingers in front of the book and the orb; a shield covers the hand that holds it */
    if (p.over && off.hold !== 'shield' && p.hand && WA) WA.fistDraw(g, c.img, c.flip, { ...p.hand, layer: 'over' }, size, left, top);
  }
  root.OffHand = { FILE, STANCE, HAND, WALK, HIT, THING, files, valid, stance, at, draw, preload: () => files().forEach(ready) };
})(typeof globalThis !== 'undefined' ? globalThis : this);
