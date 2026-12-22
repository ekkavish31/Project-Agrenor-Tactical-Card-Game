/* v98.1191 · WEAPON ANCHORS — where the hand holds the weapon in an attack picture (windup / strike / guard) of a character, per direction.
   The weapon is drawn UNDER the body (layer 'under': the fingers close over the grip) or over it, at that point and angle — instead of floating in front of the fighter.
   Edited in Editor › A.Studio › Animation › ⚔ โจมตี (weapon-anchor-tab.html, embedded) · stored in localStorage 'project-a-weapon-anchors-v1' (pushed like other editor values; see EditorStore.SYNC).
   An anchor = { x, y }  the grip centre, 0–1 of the picture's width / height (the picture as it is on disk, NOT mirrored)
              · a   angle in degrees, clockwise from "blade up" (0 = up · 90 = right · 123 = down-right)
              · h   weapon height as a fraction of the picture size (default = the weapon's own scale)
              · layer 'under' | 'over'  ·  off:true = no anchor (use the floating weapon).
   A direction with no anchor of its own uses the MIRROR of its counterpart (SE ↔ SW · NE ↔ NW): x → 1 − x, angle → −angle.
   WeaponAnchors.get(char, pose, dir) → anchor | null  ·  set(char, pose, dir, anchor | null)  ·  draw(g, img, def, anchor, size, x0, y0)  ·  defFor(weaponKey, spriteTable) */
(function (root) {
  'use strict';
  /* v98.1283 · CATEGORIES: an item with no pose set of its own uses the set of its category — the fir LOG is a hammer, the OLD KNIFE is a knife (their anchors, stowed place and attack profile are the category's; only the picture is the item's) */
  const CAT = { log: 'hammer', oldKnife: 'knife' }, cat = wk => CAT[wk] || wk;
  const KEY = 'project-a-weapon-anchors-v1', MIR = { SE: 'SW', SW: 'SE', NE: 'NW', NW: 'NE' };
  /* measured by eye on the 384 px frames (assets/tactics/<char>_<se|ne>_<windup|strike>.webp): the grip sits in the lead fist (kier's sword · mil's knife) · bram's hammer: over the shoulder (windup) / between the hands (strike) · luna's staff: the REAR hand, so its tip comes out just past the front fist; the angle follows the arm / the line between the hands. Fine-tune in Editor › 🗡 จุดจับอาวุธ — these are starting values, not final art. Bram / Luna / Mil frames are punching stances, so hammer / staff / knife fit only roughly until they get their own grip poses */
  const DEFAULTS = {'kier':{'windup':{'SE':{x:0.617,y:0.219,a:-24,h:0.53,layer:'over'},'NE':{x:0.638,y:0.185,a:-20,h:0.53,layer:'under'}},'strike':{'SE':{x:0.641,y:0.646,a:123,h:0.53,layer:'over'},'NE':{x:0.701,y:0.583,a:115,h:0.53,layer:'under'}}},'bram':{'windup':{'SE':{x:0.695,y:0.398,a:-30,h:0.62,layer:'over'},'NE':{x:0.711,y:0.378,a:-30,h:0.62,layer:'under'}},'strike':{'SE':{x:0.578,y:0.404,a:135,h:0.62,layer:'over'},'NE':{x:0.555,y:0.349,a:125,h:0.62,layer:'under'}}},'luna':{'windup':{'SE':{x:0.443,y:0.424,a:35,h:0.72,layer:'over'},'NE':{x:0.32,y:0.404,a:40,h:0.72,layer:'under'}},'strike':{'SE':{x:0.37,y:0.456,a:78,h:0.72,layer:'over'},'NE':{x:0.273,y:0.43,a:75,h:0.72,layer:'under'}}},'mil':{'windup':{'SE':{x:0.721,y:0.417,a:60,h:0.34,layer:'over'},'NE':{x:0.669,y:0.388,a:60,h:0.34,layer:'under'}},'strike':{'SE':{x:0.794,y:0.417,a:95,h:0.34,layer:'over'},'NE':{x:0.794,y:0.336,a:85,h:0.34,layer:'under'}}},'hero-male':{'thrust2:1':{'SW':{x:0.547,y:0.51,a:-118,layer:'over'}},'thrust2:2':{'SW':{x:0.43,y:0.51,a:-110,layer:'over'}},'thrust2:3':{'SW':{x:0.365,y:0.534,a:-113,layer:'over'}},'thrust2:4':{'SW':{x:0.346,y:0.536,a:-113,layer:'over'}},'slash:1':{'SW':{x:0.344,y:0.333,a:-60,layer:'over'}},'slash:2':{'SW':{x:0.326,y:0.198,a:-20,layer:'over'}},'slash:3':{'SW':{x:0.271,y:0.492,a:-105,layer:'over'}},'slash:4':{'SW':{x:0.607,y:0.544,a:-150,layer:'over'}},'thrust:1':{'SW':{x:0.312,y:0.448,a:-85,layer:'over'}},'thrust:2':{'SW':{x:0.414,y:0.484,a:-85,layer:'over'}},'thrust:3':{'SW':{x:0.104,y:0.461,a:-92,layer:'over'}},'thrust:4':{'SW':{x:0.18,y:0.492,a:-90,layer:'over'}},'windup':{'SE':{x:0.667,y:0.385,a:30,layer:'over'},'NE':{x:0.646,y:0.357,a:30,layer:'under'}},'strike':{'SE':{x:0.815,y:0.385,a:100,layer:'over'},'NE':{x:0.794,y:0.294,a:100,layer:'under'}}},'hero-female':{'windup':{'SE':{x:0.672,y:0.365,a:30,layer:'over'},'NE':{x:0.646,y:0.378,a:30,layer:'under'}},'strike':{'SE':{x:0.805,y:0.354,a:100,layer:'over'},'NE':{x:0.836,y:0.315,a:100,layer:'under'}}}};
  /* weapons the sprite table has no entry for use the loose pictures in assets/tactics (same numbers as js/town-battle.js WEXTRA) */
  const WEXTRA = { axe: { pivot: [.5, .9], size: [256, 768], scale: .62 }, knife: { pivot: [.5, .8], size: [256, 512], scale: .34 }, rapier: { pivot: [.5, .88], size: [256, 768], scale: .78 }, spear: { pivot: [.5, .72], size: [256, 1024], scale: 1.1 }, bow: { pivot: [.5, .5], size: [128, 320], scale: .6 }, tome: { pivot: [.5, .5], size: [160, 200], scale: .26 }, log: { pivot: [.5, .86], size: [160, 512], scale: .5 } };
  [[.40,.27,-25],[.35,.57,-65],[.36,.65,-120],[.38,.70,-145]].forEach(([x,y,a],i) => {
    DEFAULTS['hero-male']['slash2:'+(i+1)] = { SW: {x,y,a,h:.62,layer:'over'} };
  });
  /* v98.1448 · the BOW is not the same on both sides (the string is on the left of the picture): it is drawn with the string toward the archer and the curve toward the target,
     so facing left (SW / NW) it is turned 180° and a mirrored direction is NOT the plain mirror (each direction has its own entry). Before, SW drew it back to front. */
  DEFAULTS['hero-male'].bowdraw = { SW: {x:.24,y:.33,a:180,h:.57,layer:'over'}, NW: {x:.24,y:.33,a:180,h:.57,layer:'over'}, SE: {x:.76,y:.33,a:0,h:.57,layer:'over'}, NE: {x:.76,y:.33,a:0,h:.57,layer:'over'} };
  /* v98.1448 · grips of the male lead's REAR-VIEW attack pictures (js/hero-attacks.js backKey · read from each picture's purple guide · NW = mirror of NE).
     Layer 'under': the weapon goes behind the body and the part the purple guide shows in front is drawn over it again (HeroStances.drawOver). Weapon size = the SW size. */
  Object.entries({'slash-ne:1':[0.7411,0.2668,53,0.63],'slash-ne:2':[0.6848,0.1568,12,0.63],'slash-ne:3':[0.7863,0.4099,96,0.63],'slash-ne:4':[0.7683,0.5305,141,0.63],'thrust-ne:1':[0.7137,0.2711,74,0.78],'thrust-ne:2':[0.68,0.3576,78,0.78],'thrust-ne:3':[0.8314,0.3348,80,0.78],'thrust-ne:4':[0.8066,0.2706,84,0.78],'slash2-ne:1':[0.6,0.24,43,0.62],'slash2-ne:2':[0.67,0.495,58,0.62],'slash2-ne:3':[0.73,0.6,141,0.62],'slash2-ne:4':[0.66,0.62,152,0.62],'thrust2-ne:1':[0.6,0.49,62,1.1],'thrust2-ne:2':[0.79,0.365,58,1.1],'thrust2-ne:3':[0.815,0.345,57,1.1],'thrust2-ne:4':[0.835,0.335,59,1.1],'read-ne':[0.6471,0.3285,0,0.26]}).forEach(([k, [x, y, a, h]]) => { DEFAULTS['hero-male'][k] = { NE: {x, y, a, h, layer:'under'} } });
  DEFAULTS['hero-male']['bowdraw-ne'] = { NE: {x:0.724,y:0.314,a:0,h:.57,layer:'under'}, NW: {x:0.276,y:0.314,a:180,h:.57,layer:'under'} };
  DEFAULTS['hero-male'].read = { SW: {x:.49,y:.48,a:0,h:.26,layer:'over'} };
  // Image-specific grips for the four-frame weapon sets.
  const authoredGrips = {"kier":{"slash:1":{"SW":{"x":0.3672,"y":0.2578,"a":-10,"layer":"under"}},"slash:2":{"SW":{"x":0.3021,"y":0.6172,"a":-70,"layer":"under"}},"slash:3":{"SW":{"x":0.237,"y":0.6849,"a":-115,"layer":"under"}},"slash:4":{"SW":{"x":0.4115,"y":0.763,"a":-145,"layer":"under"}},"thrust:1":{"SW":{"x":0.3906,"y":0.5781,"a":-90,"layer":"under"}},"thrust:2":{"SW":{"x":0.2604,"y":0.4974,"a":-90,"layer":"under"}},"thrust:3":{"SW":{"x":0.1589,"y":0.4922,"a":-90,"layer":"under"}},"thrust:4":{"SW":{"x":0.362,"y":0.5365,"a":-90,"layer":"under"}},"slash2:1":{"SW":{"x":0.4141,"y":0.1562,"a":-15,"layer":"under"}},"slash2:2":{"SW":{"x":0.2943,"y":0.4401,"a":-50,"layer":"under"}},"slash2:3":{"SW":{"x":0.2891,"y":0.6797,"a":-120,"layer":"under"}},"slash2:4":{"SW":{"x":0.3594,"y":0.7057,"a":-140,"layer":"under"}},"thrust2:1":{"SW":{"x":0.2552,"y":0.4609,"a":-90,"layer":"under"}},"thrust2:2":{"SW":{"x":0.1953,"y":0.4661,"a":-90,"layer":"under"}},"thrust2:3":{"SW":{"x":0.099,"y":0.4792,"a":-90,"layer":"under"}},"thrust2:4":{"SW":{"x":0.2839,"y":0.4974,"a":-90,"layer":"under"}}},"bram":{"slash:1":{"SW":{"x":0.55,"y":0.4167,"a":-24,"layer":"under"},"NE":{"x":0.675,"y":0.3667,"a":24,"layer":"under"},"NW":{"x":0.325,"y":0.3667,"a":-24,"layer":"under"},"SE":{"x":0.45,"y":0.4167,"a":24,"layer":"under"}},"slash:2":{"SW":{"x":0.5833,"y":0.1583,"a":-8,"layer":"under"},"NE":{"x":0.7333,"y":0.125,"a":26,"layer":"under"},"NW":{"x":0.2667,"y":0.125,"a":-26,"layer":"under"},"SE":{"x":0.4167,"y":0.1583,"a":8,"layer":"under"}},"slash:3":{"SW":{"x":0.5833,"y":0.55,"a":-125,"layer":"under"},"NE":{"x":0.8,"y":0.5,"a":115,"layer":"under"},"NW":{"x":0.2,"y":0.5,"a":-115,"layer":"under"},"SE":{"x":0.4167,"y":0.55,"a":125,"layer":"under"}},"slash:4":{"SW":{"x":0.5,"y":0.5167,"a":-90,"layer":"under"},"NE":{"x":0.7917,"y":0.55,"a":120,"layer":"under"},"NW":{"x":0.2083,"y":0.55,"a":-120,"layer":"under"},"SE":{"x":0.5,"y":0.5167,"a":90,"layer":"under"}},"slash2:1":{"SW":{"x":0.625,"y":0.1,"a":28,"layer":"under"},"NE":{"x":0.4833,"y":0.0917,"a":25,"layer":"under"},"NW":{"x":0.5167,"y":0.0917,"a":-25,"layer":"under"},"SE":{"x":0.375,"y":0.1,"a":-28,"layer":"under"}},"slash2:2":{"SW":{"x":0.65,"y":0.2083,"a":42,"layer":"under"},"NE":{"x":0.3667,"y":0.1833,"a":-25,"layer":"under"},"NW":{"x":0.6333,"y":0.1833,"a":25,"layer":"under"},"SE":{"x":0.35,"y":0.2083,"a":-42,"layer":"under"}},"slash2:3":{"SW":{"x":0.65,"y":0.5417,"a":-127,"layer":"under"},"NE":{"x":0.8,"y":0.525,"a":128,"layer":"under"},"NW":{"x":0.2,"y":0.525,"a":-128,"layer":"under"},"SE":{"x":0.35,"y":0.5417,"a":127,"layer":"under"}},"slash2:4":{"SW":{"x":0.4917,"y":0.5167,"a":-100,"layer":"under"},"NE":{"x":0.7083,"y":0.4417,"a":100,"layer":"under"},"NW":{"x":0.2917,"y":0.4417,"a":-100,"layer":"under"},"SE":{"x":0.5083,"y":0.5167,"a":100,"layer":"under"}},"read:1":{"SW":{"x":0.3333,"y":0.4917,"a":0,"layer":"under"},"NE":{"x":0.6417,"y":0.425,"a":0,"layer":"under"},"NW":{"x":0.3583,"y":0.425,"a":0,"layer":"under"},"SE":{"x":0.6667,"y":0.4917,"a":0,"layer":"under"}},"read:2":{"SW":{"x":0.3333,"y":0.4917,"a":0,"layer":"under"},"NE":{"x":0.6417,"y":0.425,"a":0,"layer":"under"},"NW":{"x":0.3583,"y":0.425,"a":0,"layer":"under"},"SE":{"x":0.6667,"y":0.4917,"a":0,"layer":"under"}},"read:3":{"SW":{"x":0.2417,"y":0.3333,"a":0,"layer":"under"},"NE":{"x":0.7583,"y":0.25,"a":0,"layer":"under"},"NW":{"x":0.2417,"y":0.25,"a":0,"layer":"under"},"SE":{"x":0.7583,"y":0.3333,"a":0,"layer":"under"}},"read:4":{"SW":{"x":0.2417,"y":0.3333,"a":0,"layer":"under"},"NE":{"x":0.7583,"y":0.25,"a":0,"layer":"under"},"NW":{"x":0.2417,"y":0.25,"a":0,"layer":"under"},"SE":{"x":0.7583,"y":0.3333,"a":0,"layer":"under"}}},"luna":{"thrust:1":{"SW":{"x":0.371,"y":0.4896,"a":-90,"layer":"under"}},"thrust:2":{"SW":{"x":0.2868,"y":0.4472,"a":-90,"layer":"under"}},"thrust:3":{"SW":{"x":0.1686,"y":0.3932,"a":-90,"layer":"under"}},"thrust:4":{"SW":{"x":0.3477,"y":0.4742,"a":-90,"layer":"under"}},"thrust2:1":{"SW":{"x":0.3579,"y":0.4823,"a":-90,"layer":"under"}},"thrust2:2":{"SW":{"x":0.2161,"y":0.4374,"a":-90,"layer":"under"}},"thrust2:3":{"SW":{"x":0.1544,"y":0.4015,"a":-90,"layer":"under"}},"thrust2:4":{"SW":{"x":0.2833,"y":0.4644,"a":-90,"layer":"under"}}},"mil":{"slash:1":{"SW":{"x":0.3326,"y":0.3132,"a":0,"layer":"under"}},"slash:2":{"SW":{"x":0.2684,"y":0.3132,"a":-45,"layer":"under"}},"slash:3":{"SW":{"x":0.1816,"y":0.595,"a":-120,"layer":"under"}},"slash:4":{"SW":{"x":0.3092,"y":0.6587,"a":-140,"layer":"under"}},"thrust:1":{"SW":{"x":0.4105,"y":0.5122,"a":-90,"layer":"under"}},"thrust:2":{"SW":{"x":0.2528,"y":0.4669,"a":-90,"layer":"under"}},"thrust:3":{"SW":{"x":0.1478,"y":0.4125,"a":-90,"layer":"under"}},"thrust:4":{"SW":{"x":0.3494,"y":0.485,"a":-90,"layer":"under"}}},"hero-female":{"slash:1":{"SW":{"x":0.4286,"y":0.1993,"a":0,"layer":"under"}},"slash:2":{"SW":{"x":0.3321,"y":0.3433,"a":-45,"layer":"under"}},"slash:3":{"SW":{"x":0.2476,"y":0.5909,"a":-120,"layer":"under"}},"slash:4":{"SW":{"x":0.3303,"y":0.6855,"a":-140,"layer":"under"}},"thrust:1":{"SW":{"x":0.4051,"y":0.4514,"a":-90,"layer":"under"}},"thrust:2":{"SW":{"x":0.2718,"y":0.4162,"a":-90,"layer":"under"}},"thrust:3":{"SW":{"x":0.1712,"y":0.3986,"a":-90,"layer":"under"}},"thrust:4":{"SW":{"x":0.3625,"y":0.4691,"a":-90,"layer":"under"}},"slash2:2":{"SW":{"x":0.3916,"y":0.4753,"a":-40,"layer":"under"}},"slash2:1":{"SW":{"x":0.3325,"y":0.2576,"a":-10,"layer":"under"}},"slash2:3":{"SW":{"x":0.318,"y":0.5924,"a":-110,"layer":"under"}},"slash2:4":{"SW":{"x":0.3157,"y":0.6541,"a":-140,"layer":"under"}},"thrust2:1":{"SW":{"x":0.3864,"y":0.4588,"a":-90,"layer":"under"}},"thrust2:2":{"SW":{"x":0.2822,"y":0.4208,"a":-90,"layer":"under"}},"thrust2:3":{"SW":{"x":0.165,"y":0.4032,"a":-90,"layer":"under"}},"thrust2:4":{"SW":{"x":0.3199,"y":0.465,"a":-90,"layer":"under"}}}};
  for (const [char, poses] of Object.entries(authoredGrips)) Object.assign(DEFAULTS[char] ||= {}, poses);
  /* v98.1546 · grips measured on the pictures (owner 22 Dec 2026: "รวมทั้งจุดถืออาวุธ"): the handle runs through the FIST, a two-handed shaft through BOTH fists.
     x, y = the leading fist · s = how far the grip sits behind that fist (share of the weapon's own length — a spear and a staff are held near the middle, not by the end) ·
     f = the other fist(s), redrawn over the handle so the fingers close round it (fistDraw). */
  const G = (char, key, dir, x, y, a, more) => { const m = { SE: 'SW', SW: 'SE', NE: 'NW', NW: 'NE' }, d = (DEFAULTS[char] ||= {})[key] ||= {}, v = { x, y, a, layer: 'over', ...more };
    d[dir] = v; d[m[dir]] = { ...v, x: 1 - x, a: -a, ...(v.f ? { f: v.f.map(([p, q]) => [1 - p, q]) } : {}) } };
  const rows = (char, key, dir, list, more) => list.forEach((r, i) => G(char, key + ':' + (i + 1), dir, r[0], r[1], r[2], { ...more, ...(r[3] ? { f: r[3] } : {}) }));
  rows('hero-male', 'slash2', 'SW', [[.40,.262,-25,[[.375,.30]]], [.335,.552,-65,[[.31,.545],[.36,.567]]], [.335,.638,-120,[[.325,.636],[.365,.632]]], [.365,.618,-145,[[.345,.618],[.388,.614]]]]);
  rows('hero-male', 'thrust2', 'SW', [[.466,.557,-120,[[.614,.473]]], [.26,.59,-111.5,[[.59,.46]]], [.186,.60,-110,[[.50,.484]]], [.182,.609,-112.5,[[.489,.482]]]], { s: .36 });
  rows('hero-male', 'slash2-ne', 'NE', [[.633,.217,43], [.67,.535,58], [.73,.6,141], [.66,.62,152]], { layer: 'under' });
  rows('hero-male', 'thrust2-ne', 'NE', [[.643,.51,62], [.79,.367,58], [.79,.405,57], [.833,.393,59]], { layer: 'under', s: .30 });
  rows('hero-female', 'slash', 'SW', [[.42,.222,0], [.32,.345,-45], [.25,.595,-120], [.30,.692,-140]]);
  rows('hero-female', 'thrust', 'SW', [[.413,.448,-90], [.30,.41,-90], [.193,.405,-90], [.373,.455,-90]]);
  rows('hero-female', 'slash2', 'SW', [[.345,.239,-10,[[.334,.295]]], [.405,.447,-40], [.323,.58,-110,[[.35,.572]]], [.318,.67,-140,[[.345,.66]]]]);
  rows('hero-female', 'thrust2', 'SW', [[.375,.443,-73,[[.643,.523]]], [.255,.436,-76,[[.66,.539]]], [.175,.427,-76,[[.66,.545]]], [.323,.47,-77,[[.63,.539]]]], { s: .36 });
  rows('bram', 'slash', 'SW', [[.60,.435,68], [.60,.14,-8], [.618,.572,-125], [.507,.543,-90]]);
  rows('bram', 'slash', 'NE', [[.597,.43,-60], [.74,.09,26], [.823,.515,115], [.818,.557,132]], { layer: 'under' });
  rows('bram', 'slash2', 'SW', [[.61,.06,28], [.638,.16,42], [.677,.556,-127], [.489,.511,-100]]);
  rows('bram', 'slash2', 'NE', [[.47,.064,10], [.37,.15,-25], [.818,.545,128], [.75,.46,100]], { layer: 'under' });
  rows('kier', 'thrust2', 'SW', [[.25,.457,-79,[[.693,.54]]], [.183,.46,-83,[[.717,.527]]], [.09,.46,-83.5,[[.71,.53]]], [.267,.487,-83,[[.70,.537]]]], { s: .36 });
  for (const n of [1, 2, 3, 4]) DEFAULTS.luna['thrust2:' + n].SW.s = .36;
  for (const poses of Object.values(DEFAULTS)) for (const [pose, dirs] of Object.entries(poses)) {
    if (!/^(slash2?|thrust2?):[1-4]$|^(bowdraw|read)$/.test(pose)) continue;
    const sw = dirs.SW || (dirs.SE && {...dirs.SE, x:1-dirs.SE.x, a:-dirs.SE.a});
    if (sw) { const flipF = v => v.f ? { f: v.f.map(([p, q]) => [1 - p, q]) } : {}; dirs.NW ||= {...sw}; dirs.NE ||= {...sw, x:1-sw.x, a:-sw.a, ...flipF(sw)}; }
  }
  let cache = null, raw = null;
  const user = () => { let r = null; try { r = localStorage.getItem(KEY) } catch (e) { } if (r !== raw || !cache) { raw = r; try { cache = JSON.parse(r || '{}') || {} } catch (e) { cache = {} } } return cache };
  const find = (src, c, p, d) => src?.[c]?.[p]?.[d];
  /* v98.1546 · a two-hand thrust place saved before both fists were measured (game-settings hero-male thrust2:1–4: the shaft ran across the belly, past the fists) gives way to the measured one; a new one from the editor carries v2 (set()) */
  const oldPlace = (p, a) => a && !a.v2 && /^thrust2:/.test(p);
  function lookup(c, p, d) { let a = find(user(), c, p, d); if (oldPlace(p, a)) a = undefined; return a !== undefined ? a : find(DEFAULTS, c, p, d) }
  function get(char, pose, dir) {
    const a = lookup(char, pose, dir); if (a) return a.off ? null : a;
    const m = lookup(char, pose, MIR[dir]); if (m && !m.off) return { ...m, x: m.rel ? -m.x : 1 - m.x, a: -m.a, ...(m.f ? { f: m.f.map(([p, q]) => [1 - p, q]) } : {}), mirrored: true };
    return null;
  }
  /* what the editor shows: where the value comes from → 'user' | 'default' | 'mirror' | 'none' */
  function source(char, pose, dir) {
    if (find(user(), char, pose, dir) !== undefined) return find(user(), char, pose, dir).off ? 'off' : 'user';
    if (find(DEFAULTS, char, pose, dir)) return 'default';
    const m = lookup(char, pose, MIR[dir]); return m && !m.off ? 'mirror' : 'none';
  }
  function set(char, pose, dir, anchor) {
    if (anchor && /^(stow:(knife|oldKnife)$|thrust2:)/.test(pose)) anchor = { ...anchor, v2: 1 };   /* see oldKnifePlace */
    const U = JSON.parse(JSON.stringify(user())); U[char] ||= {}; U[char][pose] ||= {};
    if (anchor === null) { delete U[char][pose][dir]; if (!Object.keys(U[char][pose]).length) delete U[char][pose]; if (!Object.keys(U[char]).length) delete U[char] } else U[char][pose][dir] = anchor;
    try { if (Object.keys(U).length) localStorage.setItem(KEY, JSON.stringify(U)); else localStorage.removeItem(KEY) } catch (e) { }
    raw = null; return true;
  }
  /* v98.1539 · WEAPON SIZE (owner 21 Dec 2026: "ใหญ่เกินคนไปมาก"): one length per weapon, the share of the 384 frame the whole picture is drawn at.
     Measured against the hero's figure (≈ 0.85 of the frame, semi-SD): knife ≈ ¼ of his height · sword ≈ ½ · rapier / axe / hammer ≈ ½ · bow ≈ 0.6 · staff ≈ 0.75 · spear ≈ 0.95.
     Before: sword 0.63 (¾ of him) · rapier 0.78 (0.9) · spear 1.1 (1¼ — taller than him). The same length in every picture, direction, stance, swing and on the back:
     a size stored with a hand anchor (the editor's h, the old per-pose values) no longer changes it. */
  const SCALE = { knife: .24, oldKnife: .22, 'oldKnife-sheathed': .22, sword: .43, rapier: .48, axe: .47, hammer: .45, log: .45, spear: .84, staff: .63, bow: .52, tome: .26 };
  const sized = (key, def) => def && SCALE[key] != null ? { ...def, scale: SCALE[key], fixed: true } : def;
  const defFor = (wk, A) => sized(wk, (A?.equipment?.[wk]) || (WEXTRA[wk] ? { src: `assets/tactics/${wk}.webp`, ...WEXTRA[wk] } : null));
  /* draw the weapon picture `img` (def = {pivot,size,scale}) held at `a` in a frame of `size` px whose top-left is (x0, y0) in the current canvas transform */
  function draw(g, img, def, a, size, x0, y0) {
    const h = size * (def.fixed ? def.scale * (a.k || 1) : (a.h || def.scale || .63)), w = h * def.size[0] / def.size[1];
    g.save(); g.translate(x0 + a.x * size, y0 + a.y * size); g.rotate(a.a * Math.PI / 180); g.drawImage(img, -def.pivot[0] * w, -def.pivot[1] * h, w, h); g.restore();
  }
  /* v98.1546 · the anchor with its grip moved back along the shaft by s (needs the weapon's own length) → what draw() and the tip maths use; hx, hy = the fist it was measured at */
  const gripped = (a, def) => { if (!a?.s) return a; const r = a.a * Math.PI / 180, L = (def.fixed ? def.scale : a.h || def.scale || .63) * a.s; return { ...a, hx: a.x, hy: a.y, x: a.x - Math.sin(r) * L, y: a.y + Math.cos(r) * L, s: 0 } };
  /* the fingers in front of the handle: the body picture again, only inside a small disc at each fist (after a weapon drawn OVER the body) */
  function fistDraw(g, img, flipped, a, size, x0, y0) {
    if (!img || a.layer !== 'over') return; const own = [a.hx ?? a.x, a.hy ?? a.y], r = size * .038;
    g.save(); g.beginPath(); for (const [x, y] of [own, ...(a.f || [])]) { const X = x0 + x * size, Y = y0 + y * size; g.moveTo(X + r, Y); g.arc(X, Y, r, 0, 7) } g.clip();
    if (flipped) { g.translate(2 * x0 + size, 0); g.scale(-1, 1) } g.drawImage(img, x0, y0, size, size); g.restore();
  }
  /* ---------- STOWED weapon (standing / walking): carried on the BACK, following the body frame by frame ----------
     The anchor is BODY-RELATIVE: it is stored as an offset from the figure's landmarks measured on the picture that is being drawn — the torso's centre line (cx), the top of the head (top) and the figure's height (H):
       x = cx + rx·H · y = top + ry·H   (so the weapon bobs and sways with every walk frame without one click per frame)
     Layer by direction: facing the camera (SE / SW) the weapon goes UNDER the body (it looks like it is on the back, only what sticks out shows) · facing away (NE / NW) it goes OVER the body.
     Pose key in the store: 'stow:<weapon>' (per character + direction; SW / NW use the mirror of SE / NE).  */
  const LM = new WeakMap();
  function landmarks(img) {
    if (!img) return { cx: .5, top: .15, H: .75 }; let r = LM.get(img); if (r) return r;
    r = { cx: .5, top: .15, H: .75 };
    try {
      const N = 96, c = document.createElement('canvas'); c.width = c.height = N; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(img, 0, 0, N, N); const d = q.getImageData(0, 0, N, N).data;
      let y0 = N, y1 = -1; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 40) { if (y < y0) y0 = y; if (y > y1) y1 = y }
      if (y1 > y0 + 8) { const H = y1 - y0 + 1; let sx = 0, n = 0; for (let y = Math.round(y0 + H * .30); y < Math.round(y0 + H * .62); y++) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 40) { sx += x; n++ } r = { cx: n ? (sx / n + .5) / N : .5, top: y0 / N, H: H / N } }
    } catch (e) { }
    if (img.complete !== false) LM.set(img, r); return r;
  }
  function stowDefault(wk, dir, def) {
    wk = cat(wk); const away = dir === 'NE' || dir === 'NW', side = (dir === 'SE' || dir === 'NE') ? -1 : 1, tipUp = ['spear', 'staff', 'bow'].includes(wk), flat = wk === 'tome', knife = wk === 'knife', h = (def?.scale || .63) * .9;
    if (!away) {   /* facing the camera: the weapon is slung on the BACK — its grip sits behind the torso (hidden by the body, which is drawn on top) and only the part that sticks out past the shoulder shows */
      if (flat) return { rel: 1, x: side * .13, y: .5, a: side * 8, h };
      /* v98.1539 · a knife is worn AT THE BELT (owner 21 Dec 2026: "มีดเหน็บเอวผิดจุด" — it stuck out behind the shoulder like a back weapon): on the hip behind the body's centre line, handle up, tip hanging down and back, drawn over the body */
      if (knife) return { rel: 1, x: side * .14, y: .5, a: 180 - 28 * side, h: h * .8, layer: 'over' };
      if (tipUp) return { rel: 1, x: side * .08, y: .5, a: side * 12, h };
      return { rel: 1, x: side * .05, y: .46, a: side * 30, h };
    }
    if (knife) return { rel: 1, x: side * .13, y: .51, a: 180 - 28 * side, h: h * .8, layer: 'over' };   /* v98.1539 · facing away: the same belt place, on the back hip (before: lying flat across the waist, far out to the side) */
    return { rel: 1, x: side * (['knife', 'oldKnife', 'tome', 'bow'].includes(wk) ? .27 : .1), y: flat ? .56 : knife ? .43 : tipUp ? .48 : .24, a: flat ? 0 : side * 38 + (tipUp ? 0 : 180) + 0, h };   /* facing away: over the back, as before */
  }
  /* the body-relative anchor (user value → else the default for the weapon class) */
  /* v98.1539 · a KNIFE place saved before the belt place (game-settings hero-male stow:knife / stow:oldKnife: behind the shoulder, owner: "ลบไปไกล ๆ") is ignored for good;
     a place set in the editor from now on carries v2 (set() adds it) and is used as before */
  const oldKnifePlace = (wk, u) => u && cat(wk) === 'knife' && !u.v2;
  function stowRel(char, wk, dir, def) { let u = get(char, 'stow:' + cat(wk), dir) || (cat(wk) !== wk ? get(char, 'stow:' + wk, dir) : null); if (oldKnifePlace(wk, u)) u = null; return u ? { ...u, rel: 1 } : stowDefault(wk, dir, def) }
  /* the anchor in picture coordinates for THIS picture `img` · flipped = the picture is drawn mirrored (its landmarks mirror too) */
  function stow(char, wk, dir, def, img, flipped) {
    const a = stowRel(char, wk, dir, def), lm = landmarks(img), cx = flipped ? 1 - lm.cx : lm.cx, away = dir === 'NE' || dir === 'NW';
    return { x: cx + a.x * lm.H, y: lm.top + a.y * lm.H, a: a.a, h: a.h, k: cat(wk) === 'knife' ? .8 : .9, layer: a.layer || (away ? 'over' : 'under') };   /* k: carried a little smaller than in the hand (drawn at the weapon's own length × k) */
  }
  /* ---------- the HERO (and the sibling that follows) in the village · sub-maps · rooms: the same stowed weapon, drawn from the frame the page draws ----------
     heroStow({ im, f, d, size, a, follower, look }) → { layer, draw(g) } | null · call: if (st && st.layer !== 'over') st.draw(g); …draw the body…; if (st && st.layer === 'over') st.draw(g)
     (inside the page's own transform: translate(p) [+ scale(-1,1) when f.flipImage]; the body is drawn at (−size·a[0], −size·a[1], size, size)) */
  const WIMG = {}, wimg = src => WIMG[src] || (WIMG[src] = Object.assign(new Image(), { src }));
  function heroWeapon(follower) {
    try { const w = (root.parent && root.parent.WorldState) || root.WorldState, g = w?.game?.(); if (!g) return null;
      if (follower) { const k = g.village?.sibGear?.kind || 'log'; return { wk: k, art: null } }
      const it = (g.inventory || []).find(x => x.id === g.equipped); return it && it.kind ? { wk: it.kind, art: it.recipe === 'oldKnife' ? 'oldKnife' : null } : null } catch (e) { return null }
  }
  function heroStow(o) {
    try {
      const dd = o.f?.flipImage ? MIR[o.d] : o.d; if (!['SE', 'SW', 'NE', 'NW'].includes(dd) || !o.im) return null;
      const k = heroWeapon(!!o.follower); if (!k) return null; const A = typeof TACTICS_SPRITES !== 'undefined' ? TACTICS_SPRITES : null;
      const key = k.wk === 'knife' && k.art === 'oldKnife' ? 'oldKnife-sheathed' : k.wk, def = defFor(key, A) || defFor(k.wk, A); if (!def) return null;
      const wi = wimg(def.src); if (!wi.complete || !wi.naturalWidth) return null;
      const look = o.look || (root.HeroVariant?.get?.() || 'male'), an = stow('hero-' + look, k.wk, dd, def, o.im, false);
      return { layer: an.layer, draw: g => draw(g, wi, def, an, o.size, -o.size * o.a[0], -o.size * o.a[1]) };
    } catch (e) { return null }
  }
  /* ---------- COVER MASKS (Editor › 🗡 › ระบายจุดที่ตัวละครบังอาวุธ) ----------
     The artist paints, on a picture, the parts of the body that must stay IN FRONT of the weapon (fingers closing over the grip, an arm, a sleeve). Stored per character · picture key · displayed direction as brush strokes
     { e: 1 = eraser, r: radius (fraction of the picture), p: [x, y, x, y …] (fractions of the picture) } in localStorage 'project-a-weapon-cover-v1'.
     coverDraw(g, bodyImg, flipped, char, key, dir, size, x0, y0): AFTER the weapon has been drawn, draws the body again, only inside the painted strokes. */
  const CKEY = 'project-a-weapon-cover-v1';
  let cRaw = null, cCache = {};
  const cUser = () => { let r = null; try { r = localStorage.getItem(CKEY) } catch (e) { } if (r !== cRaw) { cRaw = r; try { cCache = JSON.parse(r || '{}') || {} } catch (e) { cCache = {} } } return cCache };
  const cFlip = st => st.map(q => ({ ...q, p: q.p.map((v, i) => i % 2 ? v : 1 - v) }));
  function coverGet(char, key, dir) {
    const own = cUser()?.[char]?.[key]?.[dir]; if (own) return own.length ? own : null;
    const m = cUser()?.[char]?.[key]?.[MIR[dir]]; return m?.length ? cFlip(m) : null;
  }
  function coverOwn(char, key, dir) { return cUser()?.[char]?.[key]?.[dir] || [] }
  function coverSet(char, key, dir, strokes) {
    const u = cUser(); const c = ((u[char] ||= {})[key] ||= {}); if (strokes) c[dir] = strokes; else delete c[dir];
    try { const r = JSON.stringify(u); localStorage.setItem(CKEY, r); cRaw = r } catch (e) { }
    try { root.dispatchEvent(new Event('weaponcover')) } catch (e) { }
  }
  const CN = 256, CC = new Map();
  function paintStrokes(q, st) {
    q.lineCap = q.lineJoin = 'round';
    for (const k of st) { q.globalCompositeOperation = k.e ? 'destination-out' : 'source-over'; q.strokeStyle = q.fillStyle = '#fff'; q.lineWidth = Math.max(1, k.r * 2 * CN); q.beginPath();
      if (k.p.length < 4) { q.arc(k.p[0] * CN, k.p[1] * CN, k.r * CN, 0, 7); q.fill() } else { q.moveTo(k.p[0] * CN, k.p[1] * CN); for (let i = 2; i < k.p.length; i += 2) q.lineTo(k.p[i] * CN, k.p[i + 1] * CN); q.stroke() } }
    q.globalCompositeOperation = 'source-over';
  }
  /* the mask (strokes) as a plain highlight canvas, for the editor */
  function coverMask(strokes) { const c = document.createElement('canvas'); c.width = c.height = CN; paintStrokes(c.getContext('2d'), strokes); return c }
  function coverDraw(g, body, flipped, char, key, dir, size, x0, y0) {
    try {
      const st = coverGet(char, key, dir); if (!st || !body) return;
      const id = (body.src || '') + '|' + (flipped ? 1 : 0) + '|' + char + '|' + key + '|' + dir; let e = CC.get(id);
      if (!e || e.st !== st) {
        const c = coverMask(st), q = c.getContext('2d'); q.globalCompositeOperation = 'source-in'; q.save(); if (flipped) { q.translate(CN, 0); q.scale(-1, 1) } q.drawImage(body, 0, 0, CN, CN); q.restore();
        e = { st, c }; CC.set(id, e); if (CC.size > 300) CC.delete(CC.keys().next().value);
      }
      g.drawImage(e.c, x0, y0, size, size);
    } catch (er) { }
  }
  root.WeaponAnchors = { gripped, fistDraw, SCALE, sized, cat, CAT, coverGet, coverOwn, coverSet, coverMask, coverDraw, CKEY, heroStow, heroWeapon, landmarks, stowRel, stowDefault, stow, KEY, MIR, DEFAULTS, WEXTRA, get, set, source, lookup, defFor, draw, user };
})(globalThis);
