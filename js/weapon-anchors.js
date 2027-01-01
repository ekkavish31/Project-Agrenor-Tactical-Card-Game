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
  const DEFAULTS = {'kier':{'windup':{'SE':{x:0.6009,y:0.2793,a:-24,h:0.53,layer:'over'},'NE':{x:0.6174,y:0.2447,a:-20,h:0.53,layer:'under'}},'strike':{'SE':{x:0.6297,y:0.646,a:123,h:0.53,layer:'over'},'NE':{x:0.6912,y:0.5709,a:115,h:0.53,layer:'under'}}},'bram':{'windup':{'SE':{x:0.6755,y:0.4522,a:-30,h:0.62,layer:'over'},'NE':{x:0.711,y:0.378,a:-30,h:0.62,layer:'under'}},'strike':{'SE':{x:0.5702,y:0.4576,a:135,h:0.62,layer:'over'},'NE':{x:0.555,y:0.349,a:125,h:0.62,layer:'under'}}},'luna':{'windup':{'SE':{x:0.4543,y:0.4756,a:35,h:0.72,layer:'over'},'NE':{x:0.351,y:0.4415,a:40,h:0.72,layer:'under'}},'strike':{'SE':{x:0.3959,y:0.5044,a:78,h:0.72,layer:'over'},'NE':{x:0.3121,y:0.4657,a:75,h:0.72,layer:'under'}}},'mil':{'windup':{'SE':{x:0.6879,y:0.4693,a:60,h:0.34,layer:'over'},'NE':{x:0.6497,y:0.421,a:60,h:0.34,layer:'under'}},'strike':{'SE':{x:0.7487,y:0.4693,a:95,h:0.34,layer:'over'},'NE':{x:0.7598,y:0.3722,a:85,h:0.34,layer:'under'}}},'hero-male':{'thrust2:1':{'SW':{x:0.5508,y:0.4758,a:-118,layer:'over'}},'thrust2:2':{'SW':{x:0.4244,y:0.4758,a:-110,layer:'over'}},'thrust2:3':{'SW':{x:0.3542,y:0.5017,a:-113,layer:'over'}},'thrust2:4':{'SW':{x:0.3337,y:0.5039,a:-113,layer:'over'}},'windup':{'SE':{x:0.667,y:0.385,a:30,layer:'over'},'NE':{x:0.646,y:0.357,a:30,layer:'under'}},'strike':{'SE':{x:0.815,y:0.385,a:100,layer:'over'},'NE':{x:0.794,y:0.294,a:100,layer:'under'}}},'hero-female':{'windup':{'SE':{x:0.672,y:0.365,a:30,layer:'over'},'NE':{x:0.6475,y:0.3724,a:30,layer:'under'}},'strike':{'SE':{x:0.805,y:0.354,a:100,layer:'over'},'NE':{x:0.8427,y:0.3025,a:100,layer:'under'}}}};
  /* weapons the sprite table has no entry for use the loose pictures in assets/tactics (same numbers as js/town-battle.js WEXTRA) */
  const WEXTRA = { axe: { pivot: [.412, .8], size: [256, 768], scale: .62 }, knife: { pivot: [.5, .8], size: [256, 512], scale: .34 }, rapier: { pivot: [.5, .81], size: [256, 768], scale: .78 }, spear: { pivot: [.5, .72], size: [256, 1024], scale: 1.1 }, bow: { pivot: [.59, .5], size: [128, 320], scale: .6 }, 'bow-drawn': { pivot: [.8365, .5], size: [318, 320], scale: .6 }, tome: { pivot: [.5, .5], size: [160, 200], scale: .26 }, log: { pivot: [.5, .86], size: [160, 512], scale: .5 } };
  /* v98.1721 · TWO-HANDED weapons, rows = shares of the picture's height: top / butt = the highest and lowest place for a fist · cut = the plain part of the shaft that may be drawn longer · ext = how much longer it always is
     (user, 28 Dec 2026: the hafts were so short that only one hand was on them). The head, the wrapping and the pommel keep their size. */
  const TWO = { hammer: { top: .35, butt: .9, cut: [.46, .8], ext: .16 }, axe: { top: .44, butt: .87, cut: [.43, .75], ext: .13 }, log: { top: .15, butt: .88, cut: [.35, .7], ext: 0 },
    staff: { top: .35, butt: .96, cut: [.5, .74], ext: 0 }, spear: { top: .36, butt: .93, cut: [.38, .62], ext: 0 } };
  /* v98.1448 · the BOW is not the same on both sides (the string is on the left of the picture): it is drawn with the string toward the archer and the curve toward the target,
     so facing left (SW / NW) it is turned 180° and a mirrored direction is NOT the plain mirror (each direction has its own entry). Before, SW drew it back to front. */
  DEFAULTS['hero-male'].bowdraw = { SW: {x:0.1667,y:0.2734,a:176,h:.57,layer:'over'}, NW: {x:0.1667,y:0.2734,a:176,h:.57,layer:'over'}, SE: {x:0.8333,y:0.2734,a:4,h:.57,layer:'over'}, NE: {x:0.8333,y:0.2734,a:4,h:.57,layer:'over'} };
  /* v98.1448 · grips of the male lead's REAR-VIEW attack pictures (js/hero-attacks.js backKey · read from each picture's purple guide · NW = mirror of NE).
     Layer 'under': the weapon goes behind the body and the part the purple guide shows in front is drawn over it again (HeroStances.drawOver). Weapon size = the SW size. */
  Object.entries({'thrust-ne:1':[0.7372,0.1978,74,0.78],'thrust-ne:2':[0.6667,0.4948,71,0.78],'thrust-ne:3':[0.8679,0.2685,80,0.78],'thrust-ne:4':[0.8403,0.1972,84,0.78],'slash2-ne:1':[0.608,0.1842,43,0.62],'slash2-ne:2':[0.6853,0.4552,58,0.62],'slash2-ne:3':[0.7392,0.5865,141,0.62],'slash2-ne:4':[0.6664,0.6073,152,0.62],'thrust2-ne:1':[0.6,0.49,62,1.1],'thrust2-ne:2':[0.79,0.365,58,1.1],'thrust2-ne:3':[0.815,0.345,57,1.1],'thrust2-ne:4':[0.835,0.335,59,1.1],'read-ne':[0.775,0.285,8,0.26]}).forEach(([k, [x, y, a, h]]) => { DEFAULTS['hero-male'][k] = { NE: {x, y, a, h, layer:'under'} } });
  DEFAULTS['hero-male']['bowdraw-ne'] = { NE: {x:0.807,y:0.297,a:3.6,h:.57,layer:'under'}, NW: {x:0.193,y:0.297,a:176.4,h:.57,layer:'under'} };
  DEFAULTS['hero-male'].read = { SW: {x:0.4891,y:0.4388,a:0,h:.26,layer:'over'} };
  // Image-specific grips for the four-frame weapon sets.
  const authoredGrips = {"kier":{"slash:1":{"SW":{"x":0.3872,"y":0.3103,"a":-10,"layer":"under"}},"slash:2":{"SW":{"x":0.327,"y":0.6332,"a":-70,"layer":"under"}},"slash:3":{"SW":{"x":0.2701,"y":0.6975,"a":-115,"layer":"under"}},"slash:4":{"SW":{"x":0.4226,"y":0.7717,"a":-104,"layer":"over"}},"thrust:1":{"SW":{"x":0.4044,"y":0.5961,"a":-90,"layer":"under"}},"thrust:2":{"SW":{"x":0.2906,"y":0.5194,"a":-90,"layer":"under"}},"thrust:3":{"SW":{"x":0.2019,"y":0.5145,"a":-90,"layer":"under"}},"thrust:4":{"SW":{"x":0.3794,"y":0.5565,"a":-90,"layer":"under"}},"slash2:1":{"SW":{"x":0.4261,"y":0.2204,"a":-15,"layer":"under"}},"slash2:2":{"SW":{"x":0.3202,"y":0.465,"a":-50,"layer":"under"}},"slash2:3":{"SW":{"x":0.3156,"y":0.6926,"a":-120,"layer":"under"}},"slash2:4":{"SW":{"x":0.3771,"y":0.7173,"a":-140,"layer":"under"}},"thrust2:1":{"SW":{"x":0.286,"y":0.4847,"a":-90,"layer":"under"}},"thrust2:2":{"SW":{"x":0.2337,"y":0.4897,"a":-90,"layer":"under"}},"thrust2:3":{"SW":{"x":0.1495,"y":0.5021,"a":-90,"layer":"under"}},"thrust2:4":{"SW":{"x":0.3111,"y":0.5194,"a":-90,"layer":"under"}}},"bram":{"slash:1":{"SW":{"x":0.5465,"y":0.4532,"a":-24,"layer":"under"},"NE":{"x":0.6698,"y":0.3838,"a":24,"layer":"under"},"NW":{"x":0.3303,"y":0.3838,"a":-24,"layer":"under"},"SE":{"x":0.4535,"y":0.4532,"a":24,"layer":"under"}},"slash:2":{"SW":{"x":0.5808,"y":0.1817,"a":-8,"layer":"under"},"NE":{"x":0.7426,"y":0.0925,"a":26,"layer":"under"},"NW":{"x":0.2574,"y":0.0925,"a":-26,"layer":"under"},"SE":{"x":0.4192,"y":0.1817,"a":8,"layer":"under"}},"slash:3":{"SW":{"x":0.5791,"y":0.5694,"a":-125,"layer":"under"},"NE":{"x":0.8,"y":0.5,"a":115,"layer":"under"},"NW":{"x":0.2,"y":0.5,"a":-115,"layer":"under"},"SE":{"x":0.4209,"y":0.5694,"a":125,"layer":"under"}},"slash:4":{"SW":{"x":0.5,"y":0.5377,"a":-90,"layer":"under"},"NE":{"x":0.7829,"y":0.5616,"a":120,"layer":"under"},"NW":{"x":0.2171,"y":0.5616,"a":-120,"layer":"under"},"SE":{"x":0.5,"y":0.5377,"a":90,"layer":"under"}},"slash2:1":{"SW":{"x":0.625,"y":0.1,"a":28,"layer":"under"},"NE":{"x":0.4833,"y":0.0917,"a":25,"layer":"under"},"NW":{"x":0.5167,"y":0.0917,"a":-25,"layer":"under"},"SE":{"x":0.375,"y":0.1,"a":-28,"layer":"under"}},"slash2:2":{"SW":{"x":0.6425,"y":0.2448,"a":42,"layer":"under"},"NE":{"x":0.376,"y":0.2361,"a":-25,"layer":"under"},"NW":{"x":0.624,"y":0.2361,"a":25,"layer":"under"},"SE":{"x":0.3575,"y":0.2448,"a":-42,"layer":"under"}},"slash2:3":{"SW":{"x":0.635,"y":0.5813,"a":-127,"layer":"under"},"NE":{"x":0.788,"y":0.5415,"a":128,"layer":"under"},"NW":{"x":0.212,"y":0.5415,"a":-128,"layer":"under"},"SE":{"x":0.365,"y":0.5813,"a":127,"layer":"under"}},"slash2:4":{"SW":{"x":0.4917,"y":0.5167,"a":-100,"layer":"under"},"NE":{"x":0.7083,"y":0.4417,"a":100,"layer":"under"},"NW":{"x":0.2917,"y":0.4417,"a":-100,"layer":"under"},"SE":{"x":0.5083,"y":0.5167,"a":100,"layer":"under"}},"read:1":{"SW":{"x":0.3466,"y":0.5274,"a":0,"layer":"under"},"NE":{"x":0.6417,"y":0.425,"a":0,"layer":"under"},"NW":{"x":0.3583,"y":0.425,"a":0,"layer":"under"},"SE":{"x":0.6534,"y":0.5274,"a":0,"layer":"under"}},"read:2":{"SW":{"x":0.3466,"y":0.5274,"a":0,"layer":"under"},"NE":{"x":0.6417,"y":0.425,"a":0,"layer":"under"},"NW":{"x":0.3583,"y":0.425,"a":0,"layer":"under"},"SE":{"x":0.6534,"y":0.5274,"a":0,"layer":"under"}},"read:3":{"SW":{"x":0.2624,"y":0.3816,"a":0,"layer":"under"},"NE":{"x":0.7583,"y":0.25,"a":0,"layer":"under"},"NW":{"x":0.2417,"y":0.25,"a":0,"layer":"under"},"SE":{"x":0.7376,"y":0.3816,"a":0,"layer":"under"}},"read:4":{"SW":{"x":0.2624,"y":0.3816,"a":0,"layer":"under"},"NE":{"x":0.7583,"y":0.25,"a":0,"layer":"under"},"NW":{"x":0.2417,"y":0.25,"a":0,"layer":"under"},"SE":{"x":0.7376,"y":0.3816,"a":0,"layer":"under"}}},"luna":{"thrust:1":{"SW":{"x":0.3852,"y":0.4896,"a":-90,"layer":"under"}},"thrust:2":{"SW":{"x":0.3103,"y":0.4472,"a":-90,"layer":"under"}},"thrust:3":{"SW":{"x":0.2051,"y":0.3932,"a":-90,"layer":"under"}},"thrust:4":{"SW":{"x":0.3645,"y":0.4742,"a":-90,"layer":"under"}},"thrust2:1":{"SW":{"x":0.3735,"y":0.4823,"a":-90,"layer":"under"}},"thrust2:2":{"SW":{"x":0.2473,"y":0.4374,"a":-90,"layer":"under"}},"thrust2:3":{"SW":{"x":0.1924,"y":0.4015,"a":-90,"layer":"under"}},"thrust2:4":{"SW":{"x":0.3071,"y":0.4644,"a":-90,"layer":"under"}}},"mil":{"slash:1":{"SW":{"x":0.3413,"y":0.3138,"a":0,"layer":"under"}},"slash:2":{"SW":{"x":0.2819,"y":0.3135,"a":-45,"layer":"under"}},"slash:3":{"SW":{"x":0.2007,"y":0.595,"a":-120,"layer":"under"}},"slash:4":{"SW":{"x":0.3206,"y":0.6587,"a":-140,"layer":"under"}},"thrust:1":{"SW":{"x":0.42,"y":0.487,"a":-90,"layer":"under"}},"thrust:2":{"SW":{"x":0.289,"y":0.425,"a":-90,"layer":"under"}},"thrust:3":{"SW":{"x":0.1689,"y":0.4125,"a":-90,"layer":"under"}},"thrust:4":{"SW":{"x":0.366,"y":0.452,"a":-90,"layer":"under"}}},"hero-female":{"slash:1":{"SW":{"x":0.4286,"y":0.1993,"a":0,"layer":"under"}},"slash:2":{"SW":{"x":0.3321,"y":0.3433,"a":-45,"layer":"under"}},"slash:3":{"SW":{"x":0.2476,"y":0.5909,"a":-120,"layer":"under"}},"slash:4":{"SW":{"x":0.3303,"y":0.6855,"a":-140,"layer":"under"}},"thrust:1":{"SW":{"x":0.4051,"y":0.4514,"a":-90,"layer":"under"}},"thrust:2":{"SW":{"x":0.2718,"y":0.4162,"a":-90,"layer":"under"}},"thrust:3":{"SW":{"x":0.1712,"y":0.3986,"a":-90,"layer":"under"}},"thrust:4":{"SW":{"x":0.3625,"y":0.4691,"a":-90,"layer":"under"}},"slash2:2":{"SW":{"x":0.3916,"y":0.4753,"a":-40,"layer":"under"}},"slash2:1":{"SW":{"x":0.3325,"y":0.2576,"a":-10,"layer":"under"}},"slash2:3":{"SW":{"x":0.318,"y":0.5924,"a":-110,"layer":"under"}},"slash2:4":{"SW":{"x":0.3157,"y":0.6541,"a":-140,"layer":"under"}},"thrust2:1":{"SW":{"x":0.3864,"y":0.4588,"a":-90,"layer":"under"}},"thrust2:2":{"SW":{"x":0.2822,"y":0.4208,"a":-90,"layer":"under"}},"thrust2:3":{"SW":{"x":0.165,"y":0.4032,"a":-90,"layer":"under"}},"thrust2:4":{"SW":{"x":0.3199,"y":0.465,"a":-90,"layer":"under"}}}};
  for (const [char, poses] of Object.entries(authoredGrips)) Object.assign(DEFAULTS[char] ||= {}, poses);
  /* v98.1546 · grips measured on the pictures (owner 22 Dec 2026: "รวมทั้งจุดถืออาวุธ"): the handle runs through the FIST, a two-handed shaft through BOTH fists.
     x, y = the leading fist · s = how far the grip sits behind that fist (share of the weapon's own length — a spear and a staff are held near the middle, not by the end) ·
     f = the other fist(s), redrawn over the handle so the fingers close round it (fistDraw). */
  const G = (char, key, dir, x, y, a, more) => { const m = { SE: 'SW', SW: 'SE', NE: 'NW', NW: 'NE' }, d = (DEFAULTS[char] ||= {})[key] ||= {}, v = { x, y, a, layer: 'over', ...more };
    d[dir] = v; d[m[dir]] = { ...v, x: 1 - x, a: -a, ...(v.f ? { f: v.f.map(([p, q]) => [1 - p, q]) } : {}) } };
  const rows = (char, key, dir, list, more) => list.forEach((r, i) => G(char, key + ':' + (i + 1), dir, r[0], r[1], r[2], { ...more, ...(r[3] ? { f: r[3] } : {}) }));
  /* v98.1785 · the reels (js/hero-attacks.js REELS): the fist of every picture, read off the picture. The blade goes on along the sword arm after the blow (picture 5 / 6 = the lowest point), then its tip comes back up a little.
     slash-ne: from picture 5 on the sword hand is in front of the chest, hidden by the back: the blade comes out on the far side */
  rows('hero-male', 'slash', 'SW', [[.307, .214, 32], [.318, .438, -75], [.701, .630, -212], [.708, .625, -240], [.688, .633, -250], [.693, .635, -246], [.693, .635, -242], [.698, .633, -239]]);
  rows('hero-male', 'slash-ne', 'NE', [[.628, .125, -30], [.424, .112, -52], [.820, .477, 90], [.763, .625, 140], [.396, .604, 222], [.333, .594, 250], [.333, .594, 246], [.333, .594, 242], [.333, .594, 239]], { layer: 'under' });
  rows('hero-male', 'thrust', 'SW', [[.396, .464, -104], [.581, .391, -97], [.188, .435, -96], [.073, .417, -96], [.062, .422, -96], [.073, .419, -96], [.073, .419, -96], [.076, .419, -97], [.078, .422, -98], [.078, .422, -98]]);
  rows('hero-male', 'slash2', 'SW', [[.396, .148, 24, [[.411, .177]]], [.409, .036, 38, [[.458, .021]]], [.255, .214, -30, [[.253, .260]]], [.255, .417, -78, [[.307, .424]]], [.331, .549, -116, [[.378, .560]]], [.339, .568, -128, [[.383, .573]]], [.339, .568, -124, [[.383, .570]]], [.346, .568, -118, [[.388, .570]]], [.344, .570, -113, [[.388, .570]]], [.344, .570, -111, [[.391, .573]]]]);
  rows('hero-male', 'thrust2', 'SW', [[0.192, 0.480, -96, [[0.594, 0.441]]], [0.238, 0.564, -113, [[0.621, 0.404]]], [0.198, 0.568, -112, [[0.586, 0.413]]], [0.158, 0.573, -111, [[0.550, 0.420]]], [0.158, 0.573, -111, [[0.550, 0.420]]], [0.158, 0.573, -111, [[0.550, 0.420]]], [0.225, 0.560, -111, [[0.612, 0.412]]], [0.227, 0.560, -111, [[0.613, 0.411]]], [0.230, 0.560, -111, [[0.614, 0.411]]], [0.192, 0.480, -96, [[0.594, 0.441]]]], { layer: 'under' });
  /* v98.1809 · from the coloured rod the three clips were made with: fist and angle of every picture; the -grip.webp files = where the rod was seen in front of him */
  rows('hero-male', 'thrust-ne', 'NE', [[0.675, 0.338, 32], [0.666, 0.396, 53], [0.649, 0.418, 66], [0.803, 0.359, 64], [0.871, 0.310, 72], [0.873, 0.316, 74], [0.876, 0.317, 74], [0.872, 0.314, 74], [0.870, 0.315, 67], [0.851, 0.317, 56], [0.809, 0.317, 43], [0.730, 0.321, 29]], { layer: 'under' });
  rows('hero-male', 'slash2-ne', 'NE', [[0.737, 0.451, 56], [0.703, 0.346, -4], [0.605, 0.209, -66], [0.508, 0.171, -106], [0.495, 0.146, -127], [0.657, 0.217, -71], [0.812, 0.365, 6], [0.775, 0.601, 112], [0.761, 0.630, 127], [0.759, 0.630, 127], [0.773, 0.611, 120], [0.776, 0.555, 104], [0.776, 0.505, 88], [0.732, 0.500, 75], [0.716, 0.542, 95]], { layer: 'under' });
  rows('hero-male', 'thrust2-ne', 'NE', [[0.716, 0.531, 93], [0.729, 0.474, 86], [0.742, 0.390, 81], [0.787, 0.396, 75], [0.898, 0.381, 76], [0.912, 0.402, 77], [0.912, 0.408, 78], [0.912, 0.404, 78], [0.912, 0.428, 79], [0.880, 0.478, 82], [0.813, 0.509, 87], [0.755, 0.528, 92], [0.716, 0.543, 96]], { layer: 'under', s: .08 });
  rows('hero-female', 'slash', 'SW', [[.42,.222,0], [.32,.345,-45], [.25,.595,-120], [.3,.692,-140]]);
  rows('hero-female', 'thrust', 'SW', [[.413,.448,-90], [.3,.41,-90], [.193,.405,-90], [.373,.455,-90]]);
  rows('hero-female', 'slash2', 'SW', [[.345,.239,-10,[[.334,.295]]], [.405,.447,-40,[[.436,.478]]], [.323,.58,-110,[[.35,.572]]], [.318,.67,-140,[[.345,.66]]]]);
  rows('hero-female', 'thrust2', 'SW', [[.375,.443,-73,[[.643,.523]]], [.255,.436,-76,[[.66,.539]]], [.175,.427,-76,[[.66,.545]]], [.323,.47,-77,[[.63,.539]]]], { s: .36 });
  // Rear-view heroine frames have their own grip positions. G mirrors the NW grip.
  rows('hero-female', 'slash-ne', 'NE', [[.72,.26,53],[.68,.16,12],[.752,.374,96],[.72,.47,141]]);
  rows('hero-female', 'slash2-ne', 'NE', [[.65,.174,43],[.742,.424,52,[[.717,.452]]],[.714,.57,141],[.69,.554,152]]);
  rows('hero-female', 'thrust-ne', 'NE', [[.676,.277,74],[.616,.34,78],[.774,.33,80],[.765,.29,84]]);
  rows('hero-female', 'thrust2-ne', 'NE', [[.60,.49,62],[.735,.388,54.5,[[.526,.537]]],[.764,.417,57],[.79,.405,59]], {layer:'under',s:.30});
  for (const n of [5, 6, 7]) { G('hero-female', 'slash:' + n, 'SW', .3, .692, -140); G('hero-female', 'slash-ne:' + n, 'NE', .72, .47, 141) }   /* v98.1760 · in-between pictures: the sword arm already lies as in picture 4 */
  G('hero-female','bowdraw','SW',.245,.32,180);
  G('hero-female','bowdraw-ne','NE',.72,.32,0,{layer:'under'});
  DEFAULTS['hero-female'].bowdraw.SE.a = 0;
  DEFAULTS['hero-female']['bowdraw-ne'].NW.a = 180;
  /* v98.1689 · Ren and Berg at full draw: f = the string hand, over the drawn string when seen from the front */
  for (const [who, sw, ne] of [['ren', [.19,.31,[[.555,.297]]], [.823,.307]], ['berg', [.234,.359,[[.581,.339]]], [.786,.359]]]) {
    G(who,'bowdraw','SW',sw[0],sw[1],180,{f:sw[2]}); G(who,'bowdraw-ne','NE',ne[0],ne[1],0,{layer:'under'});
    DEFAULTS[who].bowdraw.SE.a = 0; DEFAULTS[who]['bowdraw-ne'].NW.a = 180;
  }
  G('hero-female','read','SW',.421,.428,0);
  G('hero-female','read-ne','NE',.69,.33,0,{layer:'under'});
  rows('bram', 'slash', 'SW', [[0.5977,0.4468,68], [0.6054,0.1243,-8], [0.613,0.5875,-125], [0.507,0.544,-90]]);
  rows('bram', 'slash', 'NE', [[0.5894,0.4698,-60], [0.7371,0.1002,26], [0.8068,0.5361,115], [0.7931,0.5869,132]], { layer: 'under' });
  /* v98.1720 · Bram's new pictures (ready, wind-up, hit, follow-through) on a 480 px canvas, factor 1.25: both fists on the shaft, the hammer's head behind him at the wind-up */
  rows('bram', 'slash2', 'SW', [[.405, .5375, -60, [[.645, .675]]], [.4125, .255, 98, [[.6125, .3325]]], [.1625, .6675, -80, [[.295, .7025]]], [.22, .725, -90, [[.3625, .7425]]]]);
  rows('bram', 'slash2', 'NE', [[.68, .48, 63, [[.347, .647]]], [.625, .25, -98, [[.46, .295]]], [.875, .625, 78, [[.757, .653]]], [.825, .7375, 92, [[.71, .742]]]], { layer: 'under' });
  rows('kier', 'thrust-r', 'SW', [[0.409307,0.5388,-104],[0.519452,0.482797,-97],[0.228603,0.521037,-96],[0.129222,0.503216,-96],[0.133213,0.504854,-96],[0.135279,0.503746,-96],[0.13929,0.503577,-96],[0.141543,0.503746,-97],[0.138902,0.503577,-98],[0.138939,0.503746,-98]]);
  rows('kier', 'slash2-r', 'SW', [[0.396824,0.281703,24,[[0.428874,0.272545]]],[0.390152,0.192393,38,[[0.431345,0.174085]]],[0.289541,0.329778,-30,[[0.291831,0.366407]]],[0.27541,0.480745,-78,[[0.309738,0.512784]]],[0.353327,0.615941,-116,[[0.389956,0.627388]]],[0.361133,0.62645,-128,[[0.396922,0.63316]]],[0.356902,0.626236,-124,[[0.392677,0.632944]]],[0.354422,0.62645,-118,[[0.390212,0.63316]]],[0.356166,0.626236,-113,[[0.39194,0.632944]]],[0.358529,0.62645,-111,[[0.394318,0.63316]]]]);
  rows('mil', 'thrust-r', 'SW', [[0.39092,0.471958,-104],[0.515283,0.435455,-97],[0.203355,0.472286,-96],[0.101181,0.457577,-96],[0.095823,0.457317,-96],[0.093219,0.455532,-96],[0.094986,0.447818,-96],[0.095823,0.452928,-97],[0.088653,0.455302,-98],[0.093219,0.457973,-98]]);
  rows('mil', 'slash2-r', 'SW', [[0.367725,0.221977,24,[[0.406558,0.200134]]],[0.341146,0.144295,38,[[0.387251,0.124882]]],[0.265789,0.287508,-30,[[0.265789,0.331195]]],[0.250829,0.440163,-78,[[0.289654,0.469283]]],[0.318476,0.585682,-116,[[0.357309,0.602671]]],[0.348132,0.599004,-128,[[0.386965,0.608712]]],[0.353101,0.598899,-124,[[0.391927,0.608606]]],[0.342746,0.599004,-118,[[0.381579,0.608712]]],[0.339903,0.598899,-113,[[0.378729,0.608606]]],[0.339965,0.599004,-111,[[0.378798,0.608712]]]]);
  rows('kier', 'thrust2', 'SW', [[0.2815,0.481,-79,[[0.6686,0.5599]]],[0.223,0.4839,-83,[[0.6896,0.5475]]],[0.1417,0.4839,-83.5,[[0.6835,0.5504]]],[0.2964,0.5095,-83,[[0.6748,0.557]]]], { s: .36 });
  /* v98.1720 · the companions' new four-picture sets: fists read off the pictures. Sigrid's stand on a 480 px canvas (factor 1.25, js/character-scale-adjust-data.js) · heal = Orla's prayer and release */
  rows('kier', 'slash-ne', 'NE', [[0.683, 0.202, -6], [0.742, 0.26, 42], [0.817, 0.396, 92], [0.723, 0.619, 140]], { layer: 'under' });
  rows('luna', 'thrust2-ne', 'NE', [[0.735, 0.295, 38, [[.625, .435]]], [0.833, 0.27, 51, [[.625, .44]]], [0.868, 0.262, 52, [[.685, .405]]], [0.868, 0.268, 53, [[.675, .415]]]], { layer: 'under', s: .30 });
  rows('mil', 'thrust-ne', 'NE', [[0.677, 0.535, 72], [0.823, 0.375, 74], [0.892, 0.323, 72], [0.844, 0.344, 76]], { layer: 'under' });
  rows('sigrid', 'slash2', 'SW', [[0.4765, 0.2617, 20, [[0.456, 0.3171]]], [0.3234, 0.5585, -45, [[0.3613, 0.6104]]], [0.2665, 0.6658, -78, [[0.306, 0.7052]]], [0.3295, 0.6771, -95, [[0.3734, 0.7082]]]]);
  rows('sigrid', 'slash2-ne', 'NE', [[0.588, 0.242, -8, [[.593, .297]]], [0.695, 0.472, 35, [[.69, .53]]], [0.7638, 0.608, 70, [[.737, .66]]], [0.714, 0.6453, 88, [[.7, .69]]]], { layer: 'under' });
  rows('nadia', 'thrust', 'SW', [[0.417, 0.61, -82], [0.24, 0.569, -88], [0.079, 0.552, -90], [0.156, 0.5625, -90]]);
  rows('nadia', 'thrust-ne', 'NE', [[0.652, 0.546, 72], [0.765, 0.423, 74], [0.931, 0.371, 72], [0.817, 0.417, 74]], { layer: 'under' });
  rows('olwen', 'thrust2', 'SW', [[0.4125, 0.6, -84, [[0.54, 0.604]]], [0.256, 0.604, -89, [[0.5, 0.6]]], [0.15, 0.577, -91, [[0.51, 0.569]]], [0.173, 0.604, -91, [[0.506, 0.598]]]], { s: .36 });
  rows('olwen', 'thrust2-ne', 'NE', [[0.74, 0.433, 27, [[.67, .575]]], [0.802, 0.427, 50, [[.63, .57]]], [0.875, 0.406, 50, [[.71, .545]]], [0.86, 0.42, 50.5, [[.69, .56]]]], { layer: 'under', s: .30 });
  rows('orla', 'thrust2-r', 'SW', [[0.2196,0.4908,-92.0454,[[0.6018,0.4771]]],[0.2569,0.5945,-112.0273,[[0.6146,0.4498]]],[0.2103,0.6172,-108.0112,[[0.5391,0.5103]]],[0.1314,0.654,-110.9778,[[0.4782,0.5211]]],[0.1314,0.654,-110.9778,[[0.4782,0.5211]]],[0.1314,0.654,-110.9778,[[0.4782,0.5211]]],[0.2517,0.5945,-112.0273,[[0.6094,0.4498]]],[0.2517,0.5945,-112.0273,[[0.6094,0.4498]]],[0.2543,0.5945,-112.0273,[[0.612,0.4498]]],[0.2196,0.4908,-92.0454,[[0.6018,0.4771]]]], { layer: 'under' });
  rows('orla', 'thrust2', 'SW', [[0.4904, 0.4964, -95, [[0.5924, 0.4762]]], [0.3153, 0.4907, -91, [[0.5, 0.4868]]], [0.1893, 0.4608, -92.5, [[0.5241, 0.4464]]], [0.1994, 0.483, -93, [[0.526, 0.4666]]]], { s: .36 });
  rows('orla', 'thrust2-ne', 'NE', [[0.7405, 0.3464, 38, [[.645, .47]]], [0.8146, 0.2819, 49.6, [[.62, .45]]], [0.8511, 0.2617, 57, [[.58, .44]]], [0.8752, 0.2665, 59, [[.58, .45]]]], { layer: 'under', s: .30 });
  G('orla', 'heal:1', 'SW', 0.2855, 0.3521, -4, { s: .3 });
  G('orla', 'heal:2', 'SW', 0.2956, 0.2925, -4, { s: .3 });
  G('orla', 'heal:1', 'NE', 0.7044, 0.2963, 4, { layer: 'under', s: .3 });
  G('orla', 'heal:2', 'NE', 0.7347, 0.2963, 4, { layer: 'under', s: .3 });
  [[.605, .473], [.566, .466], [.615, .46], [.594, .46]].forEach((f, i) => Object.assign(DEFAULTS.luna['thrust2:' + (i + 1)].SW, { s: .36, f: [f] }));   /* v98.1721 · her rear fist */
  /* v98.1763 · one-hand slashes from the user's own sheets (30 Dec 2026): Sigrid, front and rear · Luna, front only */
  rows('luna', 'slash', 'SW', [[.349, .253, -15], [.349, .253, -48], [.375, .635, -117], [.354, .64, -110]]);
  rows('sigrid', 'slash', 'SW', [[.35, .379, -15], [.348, .335, 23], [.327, .754, -119], [.319, .744, -112]]);
  rows('sigrid', 'slash-ne', 'NE', [[.652, .333, 20], [.652, .333, 6], [.727, .658, 114], [.7146, .623, 102]], { layer: 'under' });
  /* v98.1760 · Kier's and Bram's in-between pictures: the fists lie where picture 4 has them */
  for (const n of [5, 6, 7]) for (const [who, set] of [['kier', 'slash'], ['kier', 'slash-ne'], ['bram', 'slash'], ['bram', 'slash2'], ['sigrid', 'slash'], ['sigrid', 'slash-ne'], ['luna', 'slash'], ['sigrid', 'slash2'], ['sigrid', 'slash2-ne']]) DEFAULTS[who][set + ':' + n] = Object.fromEntries(Object.entries(DEFAULTS[who][set + ':4']).map(([d, v]) => [d, { ...v }]));
  /* v98.1761 · THE BLADE SWINGS ON past the end of the blow, then tips back up into picture 4 (user, 30 Dec 2026, of the male lead's front slash: "ฟันเสร็จ ดาบกระดกขึ้นนิดนึง ดูเป็นธรรมชาติ"; every other set held one angle and looked stiff).
     FROM BEHIND (user, same day: "ท่า NE อาวุธควรฟันลง สุดที่แนวตรงกันกับแนวแขน แล้วกระดก"): the lowest point is in line with the forearm (picture 5), then the tip comes up; the 4th entry is picture 4, where it rests.
     [x, y, a, second fist] of pictures 5, 6, 7 (, 4) · in the rear pictures the arm itself swings on, so the fist moves too · Bram's two fists lie on one shaft: only a small bounce */
  for (const [who, set, dir, list] of [
    ['hero-female', 'slash-ne', 'NE', [[.707, .492, 145], [.712, .485, 131], [.717, .476, 120], [.72, .47, 116]]],
    ['kier', 'slash-ne', 'NE', [[.706, .633, 143], [.712, .629, 130], [.719, .623, 119], [.723, .619, 115]]], ['hero-female', 'slash', 'SW', [[.3, .692, -188], [.3, .692, -170], [.3, .692, -151]]],
    ['kier', 'slash', 'SW', [[.4226, .7717, -166], [.4226, .7717, -146], [.4226, .7717, -122]]], ['bram', 'slash2', 'SW', [[.22, .725, -95], [.22, .725, -83], [.22, .725, -88]]], ['bram', 'slash2', 'NE', [[.825, .7375, 106], [.825, .7375, 95], [.825, .7375, 88], [.825, .7375, 86]]],
    ['bram', 'slash', 'SW', [[.613, .5875, -142], [.613, .5875, -124], [.613, .5875, -112]]], ['bram', 'slash', 'NE', [[.7796, .571, 138], [.7903, .5593, 124], [.7999, .5467, 113], [.7931, .5869, 110]]],
    ['luna', 'slash', 'SW', [[.3725, .646, -137], [.362, .64, -119], [.354, .64, -105]]],
    ['sigrid', 'slash', 'SW', [[.319, .744, -138], [.319, .744, -120], [.319, .744, -107]]], ['sigrid', 'slash-ne', 'NE', [[.725, .644, 122], [.717, .625, 113], [.7146, .623, 105], [.7146, .623, 102]]],
    ['sigrid', 'slash2', 'SW', [[.3295, .6771, -106], [.3295, .6771, -86], [.3295, .6771, -92]]], ['sigrid', 'slash2-ne', 'NE', [[.6989, .6612, 118, [[.6745, .7012]]], [.7058, .6548, 100, [[.6857, .6972]]], [.7111, .649, 87, [[.6948, .6929]]], [.714, .6453, 84]]]])
    list.forEach(([x, y, a, f], i) => { const D = DEFAULTS[who][set + ':' + (i < 3 ? 5 + i : 4)], m = dir === 'NE' ? 'NW' : 'SE'; Object.assign(D[dir], { x, y, a }, f && { f }); if (D[m]) Object.assign(D[m], { x: 1 - x, y, a: -a }, f && { f: f.map(([p, q]) => [1 - p, q]) }) });   // the mirrored side too, where it was already written
  for (const poses of Object.values(DEFAULTS)) for (const [pose, dirs] of Object.entries(poses)) {
    if (!/^(slash2?|thrust2?):\d+$|^(bowdraw|read)$/.test(pose)) continue;
    const sw = dirs.SW || (dirs.SE && {...dirs.SE, x:1-dirs.SE.x, a:-dirs.SE.a});
    if (sw) { const flipF = v => v.f ? { f: v.f.map(([p, q]) => [1 - p, q]) } : {}; dirs.NW ||= {...sw}; dirs.NE ||= {...sw, x:1-sw.x, a:-sw.a, ...flipF(sw)}; }
  }
  /* v98.1643 · THE COMPANIONS' OWN PICTURES (assets/tactics/<key>_<dir>_<windup|strike|guard|hit>.webp): the leading fist of every one, read off the picture, so whatever they carry stays IN the hand
     (user 25 Dec 2026: "จุดจับอาวุธของสหาย … ปลายอาวุธไม่ชี้ถูกทาง"). Before, Orla's staff and Berg's bow lay across the top of the head pointing backwards, Luna's staff went into her own head seen from behind,
     and a block or a hit left the weapon hanging in the air beside every one of them.
     HOLD[key] = [SE, NE] × [windup, strike, guard, hit, victory (the raised fist, <key>_<sw|ne>_victory.webp, tools/cut-victory-poses.py)] · SW / NW = the mirror, unless that side has a different picture (FIST_OWN).
     TURN = how a kind of weapon lies in that fist, degrees clockwise from "tip up", facing right: a long shaft and a bow are aimed at the target, a blade is swung. */
  const HOLD = {
    bram: [[[.59, .565], [.79, .365], [.62, .275], [.695, .37], [.63, .243]], [[.6875, .375], [.823, .204], [.65, .233], [.75, .38], [.627, .244]]],
    kier: [[[.604, .277], [.665, .655], [.635, .406], [.656, .458], [.63, .335]], [[.641, .331], [.815, .357], [.604, .427], [.708, .469], [.592, .335]]],
    mil: [[[.70, .517], [.745, .49], [.64, .44], [.677, .45], [.638, .266]], [[.656, .44], [.767, .383], [.63, .40], [.698, .448], [.669, .265]]],
    luna: [[[.63, .417], [.73, .412], [.583, .375], [.645, .375], [.637, .274]], [[.70, .427], [.76, .323], [.646, .298], [.72, .417], [.625, .268]]],
    sigrid: [[[.625, .075], [.677, .573], [.677, .30], [.72, .395], [.65, .233]], [[.64, .15], [.78, .365], [.66, .3375], [.708, .452], [.638, .233]]],
    ren: [[[.683, .442], [.754, .525], [.62, .417], [.73, .47], [.644, .231]], [[.683, .54], [.775, .329], [.73, .4125], [.73, .479], [.638, .231]]],
    nadia: [[[.69, .517], [.76, .454], [.63, .358], [.69, .417], [.639, .276]], [[.6875, .406], [.77, .29], [.673, .25], [.74, .379], [.597, .269]]],
    orla: [[[.552, .565], [.72, .42], [.64, .365], [.594, .535], [.653, .267]], [[.7125, .358], [.76, .233], [.677, .254], [.74, .3646], [.657, .265]]],
    berg: [[[.608, .4625], [.75, .40], [.635, .3375], [.635, .469], [.607, .342]], [[.6875, .483], [.844, .329], [.646, .308], [.708, .427], [.615, .337]]],
    olwen: [[[.721, .372], [.654, .594], [.578, .594], [.8125, .495], [.697, .289]], [[.727, .333], [.672, .409], [.682, .539], [.753, .424], [.622, .282]]],   /* v98.1690 · the staff painted into his pictures is gone: he holds the one he has equipped */
    /* v98.1643 · the two leads: their blows have their own places (above), only the block and the hit had none (found by battle-check.html: the weapon hung in the air beside them) */
    'hero-male': [[null, null, [.65, .33], [.67, .41]], [null, null, [.63, .27], [.735, .43]]],
    'hero-female': [[null, null, [.65, .334], [.65, .43]], [null, null, [.65, .335], [.72, .43]]]
  };
  const FIST_OWN = { mil: { SW: { windup: [.35, .525] } }, berg: { NW: { windup: [.29, .49], strike: [.20, .33], guard: [.28, .305], hit: [.29, .43] } } };
  /* v98.1721 · a block with a TWO-HANDED weapon: the shaft lies across, through both raised fists (user, 28 Dec 2026: "ถือด้ามครบสองมือจริง ๆ"): [the hand nearer the head of the weapon, the other], facing SW, ':back' = facing NW */
  const GUARD2 = { 'hero-male': [[.365, .30], [.415, .345]], 'hero-female': [[.384, .312], [.422, .347]], 'hero-male:back': [[.395, .255], [.425, .295]], 'hero-female:back': [[.375, .31], [.41, .35]], bram: [[.39, .262], [.522, .29]], sigrid: [[.32, .30], [.4, .325]], luna: [[.405, .365], [.51, .365]], orla: [[.365, .355], [.455, .378]], olwen: [[.424, .594], [.54, .505]] };
  const HAND_POSES = ['windup', 'strike', 'guard', 'hit', 'victory'];
  const TURN = {   /* [SE, NE] × HAND_POSES */
    blade: [[-20, 118, 18, 40, 16], [-10, 100, 18, 40, 16]], heavy: [[-35, 128, 10, 45, 14], [-25, 112, 10, 45, 14]], shaft: [[60, 97, 10, 24, 14], [45, 62, 10, 24, 14]],
    point: [[80, 98, 25, 50, 18], [62, 68, 25, 50, 18]], bow: [[0, 0, 0, 8, 8], [6, 6, 4, 8, 8]], tome: [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]
  };
  const TURN_OF = { sword: 'blade', axe: 'heavy', hammer: 'heavy', log: 'heavy', staff: 'shaft', spear: 'shaft', knife: 'point', oldKnife: 'point', rapier: 'point', bow: 'bow', tome: 'tome' };
  const CLASS_WEAPON = { bram: 'hammer', kier: 'sword', mil: 'knife', luna: 'staff', sigrid: 'axe', ren: 'bow', nadia: 'knife', orla: 'staff', berg: 'bow', olwen: 'staff' };
  /* the hold of weapon wk in the companion's own picture · null = not one of those pictures */
  function hold(char, pose, dir, wk) {
    const n = HAND_POSES.indexOf(pose), H = HOLD[char]; if (n < 0 || !H || !MIR[dir]) return null;
    const back = dir === 'NE' || dir === 'NW', left = dir === 'SW' || dir === 'NW', kind = TURN_OF[wk || CLASS_WEAPON[char]] || 'blade', own = FIST_OWN[char]?.[dir]?.[pose], fist = own || H[back ? 1 : 0][n]; if (!fist) return null; const [fx, fy] = fist, t = TURN[kind][back ? 1 : 0][n];
    const two = TWO[wk || CLASS_WEAPON[char]] && pose === 'guard' && GUARD2[char + (back ? ':back' : '')]; if (two) { const m = x => left ? x : 1 - x, [[x, y], [p, q]] = two; return { x: m(x), y, a: Math.atan2(m(x) - m(p), q - y) * 180 / Math.PI, layer: back ? 'under' : 'over', f: [[m(p), q]] } }
    return { x: left && !own ? 1 - fx : fx, y: fy, a: left ? (kind === 'bow' ? 180 - t : -t) : t, layer: back ? 'under' : 'over', ...(kind === 'shaft' ? { s: .16 } : {}) };   /* a bow facing left is turned round (the string toward the archer), never mirrored */
  }
  for (const char of Object.keys(HOLD)) for (const pose of HAND_POSES) if (HOLD[char][0][HAND_POSES.indexOf(pose)]) (DEFAULTS[char] ||= {})[pose] = Object.fromEntries(Object.keys(MIR).map(d => [d, hold(char, pose, d)]));
  /* v98.1603 · 'strike-point' = the strike picture with a weapon that is AIMED (staff, spear, rapier, knife), not swung: it runs on along the forearm.
     The female lead's rear strike arm reaches up toward the enemy, and the slash angle (100) bent a staff down at the fist (user 24 Dec 2026: "ไม้เท้าเพี้ยน หักลงเฉย"). */
  DEFAULTS['hero-female']['strike-point'] = { NE: { ...DEFAULTS['hero-female'].strike.NE, a: 70 } };
  let cache = null, raw = null;
  const user = () => { let r = null; try { r = localStorage.getItem(KEY) } catch (e) { } if (r !== raw || !cache) { raw = r; try { cache = JSON.parse(r || '{}') || {} } catch (e) { cache = {} } } return cache };
  const find = (src, c, p, d) => src?.[c]?.[p]?.[d];
  /* v98.1546 · a two-hand thrust place saved before both fists were measured (game-settings hero-male thrust2:1–4: the shaft ran across the belly, past the fists) gives way to the measured one; a new one from the editor carries v2 (set()) */
  /* the male lead's slash / thrust pictures were then resized in the files themselves: a place saved on the old picture no longer meets the fist, so it gives way too */
  const PLACED = (c, p) => /^thrust2:/.test(p) || (c === 'hero-male' && /^(slash2?|thrust):|^(bowdraw|read)(-ne)?$|^(slash|slash2|thrust)-ne:/.test(p));
  const oldPlace = (c, p, a) => a && !a.v2 && PLACED(c, p);
  function lookup(c, p, d) { let a = find(user(), c, p, d); if (oldPlace(c, p, a)) a = undefined; return a !== undefined ? a : find(DEFAULTS, c, p, d) }
  /* v98.1730 · a front attack picture whose fists have a closing hand (js/grip-hands.js): the weapon goes over the body and the hand over the weapon */
  function get(char, pose, dir, wk) {
    const a = place(char, pose, dir, wk), e = a && root.GripHands?.elbows(char, pose, dir);
    const at = e ? { ...a, e, who: char, layer: 'over' } : a;
    // Facing stays fixed through the backswing, even when the axe passes overhead.
    return at && char === 'sigrid' && (!wk || wk === 'axe') && !pose.startsWith('stow:')
      ? { ...at, axeWest: dir === 'SW' || dir === 'NW' } : at;
  }
  function place(char, pose, dir, wk) {   /* wk (optional): the weapon in the hand — the companions' own pictures turn each kind its own way */
    const own = wk && HOLD[char] && HAND_POSES.includes(pose) && !find(user(), char, pose, dir) && !find(user(), char, pose, MIR[dir]) && hold(char, pose, dir, wk); if (own) return own;
    const a = lookup(char, pose, dir); if (a) return a.off ? null : a;
    const m = lookup(char, pose, MIR[dir]); if (m && !m.off) return { ...m, x: m.rel ? -m.x : 1 - m.x, a: -m.a, ...(m.f ? { f: m.f.map(([p, q]) => [1 - p, q]) } : {}), mirrored: true };
    return null;
  }
  /* what the editor shows: where the value comes from → 'user' | 'default' | 'mirror' | 'none' */
  function source(char, pose, dir) {
    const own = find(user(), char, pose, dir); if (own !== undefined && !oldPlace(char, pose, own)) return own?.off ? 'off' : 'user';
    if (find(DEFAULTS, char, pose, dir)) return 'default';
    const m = lookup(char, pose, MIR[dir]); return m && !m.off ? 'mirror' : 'none';
  }
  function set(char, pose, dir, anchor) {
    if (anchor && (/^stow:(knife|oldKnife)$/.test(pose) || PLACED(char, pose))) anchor = { ...anchor, v2: 1 };   /* see oldKnifePlace */
    const U = JSON.parse(JSON.stringify(user())); U[char] ||= {}; U[char][pose] ||= {};
    if (anchor === null) { delete U[char][pose][dir]; if (!Object.keys(U[char][pose]).length) delete U[char][pose]; if (!Object.keys(U[char]).length) delete U[char] } else U[char][pose][dir] = anchor;
    try { if (Object.keys(U).length) localStorage.setItem(KEY, JSON.stringify(U)); else localStorage.removeItem(KEY) } catch (e) { }
    raw = null; return true;
  }
  /* v98.1539 · WEAPON SIZE (owner 21 Dec 2026: "ใหญ่เกินคนไปมาก"): one length per weapon, the share of the 384 frame the whole picture is drawn at.
     Measured against the hero's figure (≈ 0.85 of the frame, semi-SD): knife ≈ ¼ of his height · sword ≈ ½ · rapier / axe / hammer ≈ ½ · bow ≈ 0.6 · staff ≈ 0.75 · spear ≈ 0.95.
     Before: sword 0.63 (¾ of him) · rapier 0.78 (0.9) · spear 1.1 (1¼ — taller than him). The same length in every picture, direction, stance, swing and on the back:
     a size stored with a hand anchor (the editor's h, the old per-pose values) no longer changes it. */
  const SCALE = { knife: .24, oldKnife: .22, 'oldKnife-sheathed': .22, sword: .43, rapier: .48, axe: .47, hammer: .45, log: .45, spear: .84, staff: .63, bow: .52, 'bow-drawn': .52, tome: .26 };
  const sized = (key, def) => def && SCALE[key] != null ? { ...def, wk: key, scale: SCALE[key], fixed: true, ...(TWO[key] ? { two: TWO[key], ext: TWO[key].ext } : {}) } : def;
  const defFor = (wk, A) => sized(wk, (A?.equipment?.[wk]) || (WEXTRA[wk] ? { src: `assets/tactics/${wk}.webp`, ...WEXTRA[wk] } : null));
  /* v98.1677 · a recipe's own picture (assets/tactics/<recipe>.webp) is drawn on its kind's frame, but the frame may be WIDER (the same extra on both sides: broad axe heads)
     or TALLER at the bottom (TALL × the kind's height: a long pommel, the knife's hanging charm) → the kind's numbers for that picture: same grip, same length */
  const TALL = { boneKnife: 1.25, stingRapier: 1.05, fangRapier: 1.05, shrineRapier: 1.05 };
  const MID = new Set(['banditAxe', 'hornAxe', 'tuskAxe']);   /* the shaft stands in the middle of these pictures (in axe.webp it is left of it) */
  function ownDef(def, id, img) {
    const nw = img?.naturalWidth || img?.width, nh = img?.naturalHeight || img?.height, src = `assets/tactics/${id}.webp`; if (!nw || !nh) return { ...def, src };
    const k = TALL[id] || 1, [W, H] = def.size, h = H * k, w = h * nw / nh;
    return { ...def, src, size: [w, h], pivot: [MID.has(id) ? .5 : (def.pivot[0] * W + (w - W) / 2) / w, def.pivot[1] / k], scale: (def.scale || .63) * k };
  }
  /* v98.1721 · the picture with its pivot at 0,0 in the current transform, h px long + the longer shaft of a two-handed weapon (e = share of h) */
  function shaft(g, img, def, w, h, e = def.two ? def.ext : 0) {
    if (!e) g.drawImage(img, -def.pivot[0] * w, -def.pivot[1] * h, w, h);
    else {   /* the shaft longer by e: the head moves out, everything below the cut stays in the hands */
      const W = img.naturalWidth || img.width, H = img.naturalHeight || img.height, [c0, c1] = def.two.cut, x = -def.pivot[0] * w, y = -def.pivot[1] * h, o = 1 / H;
      g.drawImage(img, 0, (c0 - o) * H, W, (c1 - c0 + 2 * o) * H, x, y + (c0 - o - e) * h, w, (c1 - c0 + e + 2 * o) * h);
      g.drawImage(img, 0, 0, W, c0 * H, x, y - e * h, w, c0 * h); g.drawImage(img, 0, c1 * H, W, (1 - c1) * H, x, y + c1 * h, w, (1 - c1) * h);
    }
  }
  /* pivot → tip, in the frame's own size */
  const tipLen = (a, def) => (def.fixed ? def.scale : a.h || def.scale || .63) * (a.k || 1) * (def.pivot[1] + (def.two ? a.ext ?? def.ext : 0));
  /* draw the weapon picture `img` (def = {pivot,size,scale}) held at `a` in a frame of `size` px whose top-left is (x0, y0) in the current canvas transform */
  let last = null;   /* the weapon just drawn: fistDraw lays it once more over the old fingers */
  function draw(g, img, def, a, size, x0, y0) {
    if (a.hands) last = { img, def, at: a, x: a.x, a: a.a };
    const h = size * (def.fixed ? def.scale * (a.k || 1) : (a.h || def.scale || .63)), w = h * def.size[0] / def.size[1], e = def.two ? a.ext ?? def.ext : 0;
    g.save(); g.translate(x0 + a.x * size, y0 + a.y * size); g.rotate(a.a * Math.PI / 180);
    // Reflect across the handle, after rotation. The fang axe is painted facing left.
    if (def.wk === 'axe' && a.axeWest != null && a.axeWest !== (def.src === 'assets/tactics/beastFangAxe.webp')) g.scale(-1, 1);
    shaft(g, img, def, w, h, e);
    g.restore();
  }
  /* v98.1546 · the anchor with its grip moved back along the shaft by s (needs the weapon's own length) → what draw() and the tip maths use; hx, hy = the fist it was measured at */
  const turn180 = d => ((d + 180) % 360 + 360) % 360 - 180;
  /* v98.1721 · both fists ON the shaft: the line runs between them, the angle may leave that line only as far as the fingers reach, the lower fist stays above the butt,
     and the shaft is drawn a little longer when the hands are farther apart than it reaches. a.a = the angle now (a swing), a.a0 = the picture's own. a.loose (the smear behind a blow) keeps its angle. */
  function twoHands(a, def) {
    const L = def.fixed ? def.scale : a.h || def.scale || .63, T = def.two, r0 = (a.a0 ?? a.a) * Math.PI / 180, tx = Math.sin(r0), ty = -Math.cos(r0), pts = [[a.x, a.y], ...a.f].map(q => [q, q[0] * tx + q[1] * ty]).sort((p, q) => q[1] - p[1]);
    const F = pts[0][0], R = pts[pts.length - 1][0], d = Math.hypot(F[0] - R[0], F[1] - R[1]); if (d < .012) return null;
    const line = Math.atan2(F[0] - R[0], R[1] - F[1]) * 180 / Math.PI, reach = Math.asin(Math.min(1, (a.who ? .012 : .034) / d)) * 180 / Math.PI, off = turn180(a.a - line), ang = a.loose ? a.a : line + Math.max(-reach, Math.min(reach, off)), r = ang * Math.PI / 180, ux = Math.sin(r), uy = -Math.cos(r);
    const span = Math.abs((F[0] - R[0]) * ux + (F[1] - R[1]) * uy), low = Math.min(T.butt - (a.tail || 0), def.pivot[1] - (a.s || 0) + span / L), ext = Math.min(def.ext + .4, Math.max(def.ext, span / L - (low - T.top)));
    const back = (low - def.pivot[1]) * L - span / 2;   /* from the middle of the two fists to the pivot, toward the tip */
    return { ...a, a: ang, x: (F[0] + R[0]) / 2 + ux * back, y: (F[1] + R[1]) / 2 + uy * back, hx: a.x, hy: a.y, s: 0, ext };
  }
  function gripped(a, def) {
    const G = root.GripHands?.hands(a, def);
    let grip = G ? G.a : a;
    if (grip?.axeWest != null && def?.wk === 'axe') {
      // Keep the lower fist at most 72% down the axe. Slide the haft, never the hands.
      const low = .72;
      grip = grip.f?.length && def.two
        ? { ...grip, tail: Math.max(grip.tail || 0, def.two.butt - low) }
        : { ...grip, s: Math.max(grip.s || 0, def.pivot[1] - low) };
    }
    const r = shaftIn(grip, def);
    return G ? { ...r, hands: G.hands, who: a.who } : r;
  }
  const shaftIn = (a, def) => { const both = def?.two && a?.f?.length && twoHands(a, def); if (both) return both; if (!a?.s) return a; const r = a.a * Math.PI / 180, L = (def.fixed ? def.scale : a.h || def.scale || .63) * a.s; return { ...a, hx: a.x, hy: a.y, x: a.x - Math.sin(r) * L, y: a.y + Math.cos(r) * L, s: 0 } };
  /* the fingers in front of the handle: the body picture again, only inside a small disc at each fist (after a weapon drawn OVER the body) */
  function fistDraw(g, img, flipped, a, size, x0, y0) {
    if (!img || a.layer !== 'over') return; const w = last; if (a.hands && w && w.x === a.x && w.a === a.a && root.GripHands?.draw(g, img, flipped, a, size, x0, y0, () => draw(g, w.img, w.def, w.at, size, x0, y0))) return; const own = [a.hx ?? a.x, a.hy ?? a.y], r = size * .038;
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
      if (wk === 'bow') return { rel: 1, x: side * .15, y: .42, a: side * 24, h };   /* slung across the back: a limb shows past the shoulder and the hip (it was hidden behind the body altogether) */
      if (tipUp) return { rel: 1, x: side * .08, y: .5, a: side * 12, h };
      return { rel: 1, x: side * .05, y: .46, a: side * 30, h };
    }
    if (knife) return { rel: 1, x: side * .13, y: .51, a: 180 - 28 * side, h: h * .8, layer: 'over' };   /* v98.1539 · facing away: the same belt place, on the back hip (before: lying flat across the waist, far out to the side) */
    if (wk === 'bow') return { rel: 1, x: side * .03, y: .42, a: side * 32, h };   /* pose review 26 Dec 2026 · on the back / at the back of the belt: both hung in the air beside the cloak */
    if (flat) return { rel: 1, x: side * .05, y: .56, a: side * 10, h };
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
     heroStow({ im, f, d, size, a, follower, look }) → { layer, draw(g, over) } | null · call: st?.draw(g, false); …draw the body…; st?.draw(g, true)
     (inside the page's own transform: translate(p) [+ scale(-1,1) when f.flipImage]; the body is drawn at (−size·a[0], −size·a[1], size, size)) */
  const WIMG = {}, wimg = src => WIMG[src] || (WIMG[src] = Object.assign(new Image(), { src }));
  function heroWeapon(follower) {
    try { const w = (root.parent && root.parent.WorldState) || root.WorldState, g = w?.game?.(); if (!g) return null;
      if (follower) { const k = g.village?.sibGear?.kind || 'log'; return { wk: k, art: null } }
      const P = root.Progression, it = (g.inventory || []).find(x => x.id === g.equipped); return it && it.kind ? { wk: it.kind, art: P?.artOf ? P.artOf(it) : it.recipe === 'oldKnife' ? 'oldKnife' : null, off: P?.offhandLook?.(g) || null } : null } catch (e) { return null }
  }
  /* v98.1680 · the off hand outside a battle, both hands free: a shield is slung on the back over the weapon (its edge shows past the shoulder from the front), a second blade crosses the first one,
     a tome or an orb hangs at the belt on the side away from the weapon. x from the body's centre line (× the side the weapon is on), y from the top of the head, h: all in body heights. */
  const OFF = { shield: { h: .36, src: 'shield', front: [-.14, .43, 0], away: [.02, .45, 1] }, tome: { h: .15, src: 'tome', front: [-.13, .55, 1], away: [-.14, .56, 1] }, orb: { h: .085, src: 'orb', front: [-.13, .55, 1], away: [-.145, .56, 1] } };
  const ready = src => { const i = wimg(src); return i.complete && i.naturalWidth ? i : null };
  /* the stowed picture of a weapon kind: its own one when the piece has it */
  function stowDef(wk, art, A) {
    const key = wk === 'knife' && art === 'oldKnife' ? 'oldKnife-sheathed' : wk, def = defFor(key, A) || defFor(wk, A); if (!def) return null;
    const own = art && art !== 'oldKnife' ? ready(`assets/tactics/${art}.webp`) : null; if (own) return { def: ownDef(def, art, own), wi: own }; const wi = ready(def.src); return wi && { def, wi };
  }
  /* → { layer (of the main weapon), draw(g, over) }: over = false before the body, true after it, left out = everything */
  function heroStow(o) {
    try {
      const dd = o.f?.flipImage ? MIR[o.d] : o.d; if (!['SE', 'SW', 'NE', 'NW'].includes(dd) || !o.im) return null;
      const k = heroWeapon(!!o.follower); if (!k) return null; const A = typeof TACTICS_SPRITES !== 'undefined' ? TACTICS_SPRITES : null;
      const M = stowDef(k.wk, k.art, A); if (!M) return null;
      const look = o.look || (root.HeroVariant?.get?.() || 'male'), an = stow('hero-' + look, k.wk, dd, M.def, o.im, false), x0 = -o.size * o.a[0], y0 = -o.size * o.a[1], items = [{ over: an.layer === 'over', go: g => draw(g, M.wi, M.def, an, o.size, x0, y0) }];
      const away = dd === 'NE' || dd === 'NW', side = dd === 'SE' || dd === 'NE' ? -1 : 1, lm = landmarks(o.im);
      if (k.off?.hold === 'dual') {
        const B = stowDef(k.off.wk, k.off.art, A), b = B && stow('hero-' + look, k.off.wk, dd, B.def, o.im, false);
        if (b) { const c = { ...b, x: 2 * lm.cx - b.x, a: -b.a }; items.unshift({ over: b.layer === 'over', go: g => draw(g, B.wi, B.def, c, o.size, x0, y0) }) }
      } else if (k.off && OFF[k.off.hold]) {
        const T = OFF[k.off.hold], i = (k.off.art && ready(`assets/tactics/${k.off.art}.webp`)) || ready(`assets/tactics/${T.src}.webp`), [x, y, over] = away ? T.away : T.front;
        if (i) items.push({ over: !!over, go: g => { const h = T.h * lm.H * o.size, w = h * i.naturalWidth / i.naturalHeight; g.save(); g.translate(x0 + (lm.cx + side * x) * o.size, y0 + (lm.top + y * lm.H) * o.size); if (o.f?.flipImage) g.scale(-1, 1); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore() } });
      }
      return { layer: an.layer, draw: (g, over) => items.forEach(q => { if (over == null || q.over === over) q.go(g) }) };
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
  // Per-timing-slot grips. Tuples contain x, y, angle, behind body, and optional second fist x and y.
  const slashGrips = (who, key, dir, frames) => frames.forEach(([x,y,a,under,u,v], i) =>
    G(who, key + ':' + (i + 1), dir, x, y, a, { layer: under ? 'under' : 'over', ...(u == null ? {} : { f: [[u,v]] }) }));
  slashGrips('hero-female', 'slash-r', 'SW', [[0.42,0.222,0,0],[0.32,0.345,-45,0],[0.25,0.595,-120,0],[0.3,0.692,-188,0],[0.3,0.692,-170,0],[0.3,0.692,-151,0],[0.3,0.692,-149.56,0],[0.3,0.692,-140,0]]);
  slashGrips('hero-female', 'slash-ne-r', 'NE', [[0.72,0.26,53,0],[0.68,0.16,12,0],[0.752,0.374,96,0],[0.707,0.492,145,0],[0.707,0.492,174.52,0],[0.712,0.485,131,0],[0.717,0.476,120,0],[0.717,0.476,118.56,0],[0.72,0.47,116,0]]);
  slashGrips('hero-female', 'slash2-r', 'SW', [[0.345,0.239,-10,0,0.334,0.295],[0.345,0.239,-4.96,0,0.334,0.295],[0.405,0.447,-40,0,0.436,0.478],[0.405,0.447,-57.28,0,0.436,0.478],[0.323,0.58,-110,0,0.35,0.572],[0.323,0.58,-114.32,0,0.35,0.572],[0.318,0.67,-140,0,0.345,0.66],[0.318,0.67,-137.84,0,0.345,0.66],[0.318,0.67,-136.04,0,0.345,0.66],[0.318,0.67,-135.32,0,0.345,0.66]]);
  slashGrips('hero-female', 'slash2-ne-r', 'NE', [[0.65,0.174,43,0],[0.65,0.174,21.4,0],[0.65,0.174,-0.92,0],[0.65,0.174,-15.32,0],[0.65,0.174,-22.88,0],[0.65,0.174,-2.72,0],[0.742,0.424,52,0,0.717,0.452],[0.714,0.57,141,0],[0.714,0.57,146.4,0],[0.69,0.554,152,0],[0.69,0.554,149.48,0],[0.69,0.554,143.72,0],[0.69,0.554,137.96,0],[0.69,0.554,133.28,0],[0.742,0.424,52,0,0.717,0.452]]);
  slashGrips('kier', 'slash-r', 'SW', [[0.3872,0.3103,-10,1],[0.327,0.6332,-70,1],[0.2701,0.6975,-115,1],[0.4226,0.7717,-166,0],[0.4226,0.7717,-146,0],[0.4226,0.7717,-122,0],[0.4226,0.7717,-120.56,0],[0.4226,0.7717,-104,0]]);
  slashGrips('kier', 'slash-ne-r', 'NE', [[0.683,0.202,-6,1],[0.742,0.26,42,1],[0.817,0.396,92,1],[0.706,0.633,143,1],[0.706,0.633,172.52,1],[0.712,0.629,130,1],[0.719,0.623,119,1],[0.719,0.623,117.56,1],[0.723,0.619,115,1]]);
  slashGrips('kier', 'slash2-ne-r', 'NE', [[0.6666667,0.5666667,56,1,0.6388802,0.5888802],[0.6666667,0.5666667,-4,1,0.6388802,0.5888802],[0.5222135,0.25,-66,0,0.4888802,0.2666667],[0.5222135,0.25,-106,0,0.4888802,0.2666667],[0.5222135,0.25,-127,0,0.4888802,0.2666667],[0.5222135,0.25,-71,0,0.4888802,0.2666667],[0.7166667,0.5,6,1,0.7166667,0.5388802],[0.7333333,0.6388802,112,1,0.7,0.6555469],[0.7333333,0.6388802,127,1,0.7,0.6555469],[0.7333333,0.6388802,127,1,0.7,0.6555469],[0.7333333,0.6388802,120,1,0.7,0.6555469],[0.7333333,0.6388802,104,1,0.7,0.6555469],[0.6666667,0.5666667,88,1,0.6388802,0.5888802],[0.6666667,0.5666667,75,1,0.6388802,0.5888802],[0.6666667,0.5666667,95,1,0.6388802,0.5888802]]);
  slashGrips('bram', 'slash-r', 'SW', [[0.5977,0.4468,68,0],[0.6054,0.1243,-8,0],[0.613,0.5875,-125,0],[0.613,0.5875,-142,0],[0.613,0.5875,-124,0],[0.613,0.5875,-112,0],[0.613,0.5875,-110.56,0],[0.507,0.544,-90,0]]);
  slashGrips('bram', 'slash-ne-r', 'NE', [[0.5894,0.4698,-60,1],[0.7371,0.1002,26,1],[0.8068,0.5361,115,1],[0.7796,0.571,138,1],[0.7796,0.571,167.52,1],[0.7903,0.5593,124,1],[0.7999,0.5467,113,1],[0.7999,0.5467,111.56,1],[0.7931,0.5869,110,1]]);
  slashGrips('bram', 'slash2-r', 'SW', [[0.405,0.5375,-60,0,0.645,0.675],[0.4125,0.255,98,0,0.6125,0.3325],[0.4125,0.255,73.52,0,0.6125,0.3325],[0.1625,0.6675,-80,0,0.295,0.7025],[0.1625,0.6675,-93.68,0,0.295,0.7025],[0.22,0.725,-95,0,0.3625,0.7425],[0.22,0.725,-83,0,0.3625,0.7425],[0.22,0.725,-88,0,0.3625,0.7425],[0.22,0.725,-86.2,0,0.3625,0.7425],[0.22,0.725,-90,0,0.3625,0.7425]]);
  slashGrips('bram', 'slash2-ne-r', 'NE', [[0.68,0.48,63,1,0.347,0.647],[0.68,0.48,41.4,1,0.347,0.647],[0.625,0.25,-98,1,0.46,0.295],[0.625,0.25,-112.4,1,0.46,0.295],[0.625,0.25,-119.96,1,0.46,0.295],[0.625,0.25,-99.8,1,0.46,0.295],[0.875,0.625,78,1,0.757,0.653],[0.875,0.625,116.16,1,0.757,0.653],[0.825,0.7375,106,1,0.71,0.742],[0.825,0.7375,95,1,0.71,0.742],[0.825,0.7375,88,1,0.71,0.742],[0.825,0.7375,86,1,0.71,0.742],[0.825,0.7375,80.24,1,0.71,0.742],[0.825,0.7375,75.56,1,0.71,0.742],[0.68,0.48,63,1,0.347,0.647]]);
  slashGrips('mil', 'slash-r', 'SW', [[0.3413,0.3138,0,1],[0.2819,0.3135,-45,1],[0.2007,0.595,-120,1],[0.2007,0.595,-130.08,1],[0.3206,0.6587,-140,1],[0.3206,0.6587,-138.56,1],[0.3206,0.6587,-137.12,1],[0.3206,0.6587,-136.04,1]]);
  slashGrips('mil', 'slash-ne-r', 'NE', [[0.4722135,0.15,-30,1],[0.4722135,0.15,-52,1],[0.8111198,0.4888802,90,1],[0.8333333,0.6333333,140,1],[0.4333333,0.5555469,222,1],[0.4333333,0.5555469,250,1],[0.4333333,0.5555469,246,1],[0.4333333,0.5555469,242,1],[0.4333333,0.5555469,239,1]]);
  slashGrips('mil', 'slash2-ne-r', 'NE', [[0.7,0.5,56,1,0.6666667,0.5277865],[0.7,0.5,-4,1,0.6666667,0.5277865],[0.5277865,0.1444531,-66,0,0.4944531,0.1666667],[0.5277865,0.1444531,-106,0,0.4944531,0.1666667],[0.5277865,0.1444531,-127,0,0.4944531,0.1666667],[0.5277865,0.1444531,-71,0,0.4944531,0.1666667],[0.7888802,0.4222135,6,1,0.7777865,0.4777865],[0.7833333,0.5944531,112,1,0.75,0.6111198],[0.7833333,0.5944531,127,1,0.75,0.6111198],[0.7833333,0.5944531,127,1,0.75,0.6111198],[0.7833333,0.5944531,120,1,0.75,0.6111198],[0.7833333,0.5944531,104,1,0.75,0.6111198],[0.7,0.5,88,1,0.6666667,0.5277865],[0.7,0.5,75,1,0.6666667,0.5277865],[0.7,0.5,95,1,0.6666667,0.5277865]]);
  slashGrips('luna', 'slash-r', 'SW', [[0.349,0.253,-15,0],[0.349,0.253,-48,0],[0.375,0.635,-117,0],[0.3725,0.646,-137,0],[0.362,0.64,-119,0],[0.354,0.64,-105,0],[0.354,0.64,-103.56,0],[0.354,0.64,-110,0]]);
  slashGrips('luna', 'slash-ne-r', 'NE', [[0.5111198,0.1277865,-30,1],[0.5111198,0.1277865,-52,1],[0.8388802,0.4666667,90,1],[0.8333333,0.6111198,140,1],[0.4333333,0.5555469,222,1],[0.4333333,0.5555469,250,1],[0.4333333,0.5555469,246,1],[0.4333333,0.5555469,242,1],[0.4333333,0.5555469,239,1]]);
  slashGrips('luna', 'slash2-r', 'SW', [[0.4222135,0.0833333,24,0,0.3666667,0.1111198],[0.4222135,0.0833333,38,0,0.3666667,0.1111198],[0.25,0.2444531,-30,0,0.25,0.3055469],[0.2333333,0.4055469,-78,0,0.2611198,0.4444531],[0.2777865,0.5611198,-116,0,0.3111198,0.5722135],[0.2777865,0.5611198,-128,0,0.3111198,0.5722135],[0.2777865,0.5611198,-124,0,0.3111198,0.5722135],[0.2777865,0.5611198,-118,0,0.3111198,0.5722135],[0.2777865,0.5611198,-113,0,0.3111198,0.5722135],[0.2777865,0.5611198,-111,0,0.3111198,0.5722135]]);
  slashGrips('luna', 'slash2-ne-r', 'NE', [[0.7055469,0.4777865,56,1,0.6944531,0.5055469],[0.7055469,0.4777865,-4,1,0.6944531,0.5055469],[0.5444531,0.1055469,-66,0,0.5111198,0.1166667],[0.5444531,0.1055469,-106,0,0.5111198,0.1166667],[0.5444531,0.1055469,-127,0,0.5111198,0.1166667],[0.5444531,0.1055469,-71,0,0.5111198,0.1166667],[0.8,0.3888802,6,1,0.7944531,0.4277865],[0.8,0.5722135,112,1,0.7666667,0.5888802],[0.8,0.5722135,127,1,0.7666667,0.5888802],[0.8,0.5722135,127,1,0.7666667,0.5888802],[0.8,0.5722135,120,1,0.7666667,0.5888802],[0.8,0.5722135,104,1,0.7666667,0.5888802],[0.7055469,0.4777865,88,1,0.6944531,0.5055469],[0.7055469,0.4777865,75,1,0.6944531,0.5055469],[0.7055469,0.4777865,95,1,0.6944531,0.5055469]]);
  slashGrips('sigrid', 'slash-r', 'SW', [[0.35,0.379,-15,0],[0.348,0.335,23,0],[0.327,0.754,-119,0],[0.319,0.744,-138,0],[0.319,0.744,-120,0],[0.319,0.744,-107,0],[0.319,0.744,-105.56,0],[0.319,0.744,-112,0]]);
  slashGrips('sigrid', 'slash-ne-r', 'NE', [[0.652,0.333,20,1],[0.652,0.333,6,1],[0.727,0.658,114,1],[0.725,0.644,122,1],[0.725,0.644,151.52,1],[0.717,0.625,113,1],[0.7146,0.623,105,1],[0.7146,0.623,103.56,1],[0.7146,0.623,102,1]]);
  slashGrips('sigrid', 'slash2-r', 'SW', [[0.4765,0.2617,20,0,0.456,0.3171],[0.3234,0.5585,-45,0,0.3613,0.6104],[0.3234,0.5585,-69.48,0,0.3613,0.6104],[0.2665,0.6658,-78,0,0.306,0.7052],[0.2665,0.6658,-91.68,0,0.306,0.7052],[0.3295,0.6771,-106,0,0.3734,0.7082],[0.3295,0.6771,-86,0,0.3734,0.7082],[0.3295,0.6771,-92,0,0.3734,0.7082],[0.3295,0.6771,-90.2,0,0.3734,0.7082],[0.3295,0.6771,-95,0,0.3734,0.7082]]);
  slashGrips('sigrid', 'slash2-ne-r', 'NE', [[0.588,0.242,-8,1,0.593,0.297],[0.588,0.242,-29.6,1,0.593,0.297],[0.695,0.472,35,1,0.69,0.53],[0.695,0.472,20.6,1,0.69,0.53],[0.695,0.472,13.04,1,0.69,0.53],[0.695,0.472,33.2,1,0.69,0.53],[0.7638,0.608,70,1,0.737,0.66],[0.7638,0.608,108.16,1,0.737,0.66],[0.6989,0.6612,118,1,0.6745,0.7012],[0.7058,0.6548,100,1,0.6857,0.6972],[0.7111,0.649,87,1,0.6948,0.6929],[0.714,0.6453,84,1,0.7,0.69],[0.714,0.6453,78.24,1,0.7,0.69],[0.714,0.6453,73.56,1,0.7,0.69],[0.588,0.242,-8,1,0.593,0.297]]);
  slashGrips('nadia', 'slash-r', 'SW', [[0.2611198,0.2722135,32,0],[0.2833333,0.4611198,-75,0],[0.5777865,0.6611198,-212,0],[0.5777865,0.6611198,-240,0],[0.5944531,0.6555469,-250,0],[0.5944531,0.6555469,-246,0],[0.5944531,0.6555469,-242,0],[0.5944531,0.6555469,-239,0]]);
  slashGrips('nadia', 'slash-ne-r', 'NE', [[0.5388802,0.1444531,-30,1],[0.5388802,0.1444531,-52,1],[0.8333333,0.4944531,90,1],[0.8666667,0.6388802,140,1],[0.4333333,0.5722135,222,1],[0.4333333,0.5722135,250,1],[0.4333333,0.5722135,246,1],[0.4333333,0.5722135,242,1],[0.4333333,0.5722135,239,1]]);
  slashGrips('nadia', 'slash2-r', 'SW', [[0.4055469,0.0944531,24,0,0.3555469,0.1111198],[0.4055469,0.0944531,38,0,0.3555469,0.1111198],[0.25,0.2833333,-30,0,0.25,0.3444531],[0.2222135,0.45,-78,0,0.2444531,0.4888802],[0.3111198,0.5833333,-116,0,0.35,0.5944531],[0.3111198,0.5833333,-128,0,0.35,0.5944531],[0.3111198,0.5833333,-124,0,0.35,0.5944531],[0.3111198,0.5833333,-118,0,0.35,0.5944531],[0.3111198,0.5833333,-113,0,0.35,0.5944531],[0.3111198,0.5833333,-111,0,0.35,0.5944531]]);
  slashGrips('nadia', 'slash2-ne-r', 'NE', [[0.6944531,0.4944531,56,1,0.6722135,0.5222135],[0.6944531,0.4944531,-4,1,0.6722135,0.5222135],[0.5611198,0.1333333,-66,0,0.5222135,0.1555469],[0.5611198,0.1333333,-106,0,0.5222135,0.1555469],[0.5611198,0.1333333,-127,0,0.5222135,0.1555469],[0.5611198,0.1333333,-71,0,0.5222135,0.1555469],[0.8111198,0.3944531,6,1,0.8,0.4388802],[0.8444531,0.6055469,112,1,0.8166667,0.6333333],[0.8444531,0.6055469,127,1,0.8166667,0.6333333],[0.8444531,0.6055469,127,1,0.8166667,0.6333333],[0.8444531,0.6055469,120,1,0.8166667,0.6333333],[0.8444531,0.6055469,104,1,0.8166667,0.6333333],[0.6944531,0.4944531,88,1,0.6722135,0.5222135],[0.6944531,0.4944531,75,1,0.6722135,0.5222135],[0.6944531,0.4944531,95,1,0.6722135,0.5222135]]);
  slashGrips('orla', 'slash-r', 'SW', [[0.2944531,0.2777865,32,0],[0.2555469,0.4666667,-75,0],[0.5833333,0.6777865,-212,0],[0.5833333,0.6777865,-240,0],[0.5722135,0.6888802,-250,0],[0.5722135,0.6888802,-246,0],[0.5722135,0.6888802,-242,0],[0.5722135,0.6888802,-239,0]]);
  slashGrips('orla', 'slash-ne-r', 'NE', [[0.4888802,0.2222135,-30,1],[0.4888802,0.2222135,-52,1],[0.8111198,0.5055469,90,1],[0.8,0.6444531,140,1],[0.4333333,0.5722135,222,1],[0.4333333,0.5722135,250,1],[0.4333333,0.5722135,246,1],[0.4333333,0.5722135,242,1],[0.4333333,0.5722135,239,1]]);
  slashGrips('orla', 'slash2-r', 'SW', [[0.4333333,0.1666667,24,0,0.3833333,0.1944531],[0.4333333,0.1666667,38,0,0.3833333,0.1944531],[0.3,0.3,-30,0,0.3055469,0.35],[0.2777865,0.4611198,-78,0,0.2944531,0.5055469],[0.35,0.6055469,-116,0,0.3944531,0.6277865],[0.35,0.6055469,-128,0,0.3944531,0.6277865],[0.35,0.6055469,-124,0,0.3944531,0.6277865],[0.35,0.6055469,-118,0,0.3944531,0.6277865],[0.35,0.6055469,-113,0,0.3944531,0.6277865],[0.35,0.6055469,-111,0,0.3944531,0.6277865]]);
  slashGrips('orla', 'slash2-ne-r', 'NE', [[0.6944531,0.5055469,56,1,0.6777865,0.5388802],[0.6944531,0.5055469,-4,1,0.6777865,0.5388802],[0.5055469,0.2333333,-66,0,0.4666667,0.2555469],[0.5055469,0.2333333,-106,0,0.4666667,0.2555469],[0.5055469,0.2333333,-127,0,0.4666667,0.2555469],[0.5055469,0.2333333,-71,0,0.4666667,0.2555469],[0.7722135,0.4277865,6,1,0.75,0.4722135],[0.7555469,0.6388802,112,1,0.7222135,0.6555469],[0.7555469,0.6388802,127,1,0.7222135,0.6555469],[0.7555469,0.6388802,127,1,0.7222135,0.6555469],[0.7555469,0.6388802,120,1,0.7222135,0.6555469],[0.7555469,0.6388802,104,1,0.7222135,0.6555469],[0.6944531,0.5055469,88,1,0.6777865,0.5388802],[0.6944531,0.5055469,75,1,0.6777865,0.5388802],[0.6944531,0.5055469,95,1,0.6777865,0.5388802]]);
  slashGrips('olwen', 'slash-r', 'SW', [[0.3055469,0.3666667,32,0],[0.2722135,0.5444531,-75,0],[0.6,0.7388802,-212,0],[0.6,0.7388802,-240,0],[0.5777865,0.7,-250,0],[0.5777865,0.7,-246,0],[0.5777865,0.7,-242,0],[0.5777865,0.7,-239,0]]);
  slashGrips('olwen', 'slash-ne-r', 'NE', [[0.4944531,0.3111198,-30,1],[0.4944531,0.3111198,-52,1],[0.7722135,0.5444531,90,1],[0.7611198,0.6888802,140,1],[0.4333333,0.5722135,222,1],[0.4333333,0.5722135,250,1],[0.4333333,0.5722135,246,1],[0.4333333,0.5722135,242,1],[0.4333333,0.5722135,239,1]]);
  slashGrips('olwen', 'slash2-r', 'SW', [[0.4444531,0.2833333,24,0,0.4055469,0.3],[0.4444531,0.2833333,38,0,0.4055469,0.3],[0.3,0.3833333,-30,0,0.3,0.4444531],[0.2833333,0.5388802,-78,0,0.3111198,0.5833333],[0.3444531,0.6611198,-116,0,0.3833333,0.6777865],[0.3444531,0.6611198,-128,0,0.3833333,0.6777865],[0.3444531,0.6611198,-124,0,0.3833333,0.6777865],[0.3444531,0.6611198,-118,0,0.3833333,0.6777865],[0.3444531,0.6611198,-113,0,0.3833333,0.6777865],[0.3444531,0.6611198,-111,0,0.3833333,0.6777865]]);
  slashGrips('olwen', 'slash2-ne-r', 'NE', [[0.6722135,0.5722135,56,1,0.65,0.6],[0.6722135,0.5722135,-4,1,0.65,0.6],[0.5277865,0.3,-66,0,0.5,0.2833333],[0.5277865,0.3,-106,0,0.5,0.2833333],[0.5277865,0.3,-127,0,0.5,0.2833333],[0.5277865,0.3,-71,0,0.5,0.2833333],[0.7333333,0.4944531,6,1,0.7222135,0.5388802],[0.7444531,0.6666667,112,1,0.7166667,0.6777865],[0.7444531,0.6666667,127,1,0.7166667,0.6777865],[0.7444531,0.6666667,127,1,0.7166667,0.6777865],[0.7444531,0.6666667,120,1,0.7166667,0.6777865],[0.7444531,0.6666667,104,1,0.7166667,0.6777865],[0.6722135,0.5722135,88,1,0.65,0.6],[0.6722135,0.5722135,75,1,0.65,0.6],[0.6722135,0.5722135,95,1,0.65,0.6]]);
  slashGrips('ren', 'slash-r', 'SW', [[0.2666667,0.2222135,32,0],[0.2611198,0.4166667,-75,0],[0.6333333,0.6611198,-212,0],[0.6333333,0.6611198,-240,0],[0.6277865,0.6277865,-250,0],[0.6277865,0.6277865,-246,0],[0.6277865,0.6277865,-242,0],[0.6277865,0.6277865,-239,0]]);
  slashGrips('ren', 'slash-ne-r', 'NE', [[0.5,0.1277865,-30,1],[0.5,0.1277865,-52,1],[0.8277865,0.5,90,1],[0.8444531,0.6222135,140,1],[0.4388802,0.5555469,222,1],[0.4388802,0.5555469,250,1],[0.4388802,0.5555469,246,1],[0.4388802,0.5555469,242,1],[0.4388802,0.5555469,239,1]]);
  slashGrips('ren', 'slash2-r', 'SW', [[0.4055469,0.0833333,24,0,0.3611198,0.1111198],[0.4055469,0.0833333,38,0,0.3611198,0.1111198],[0.2777865,0.2555469,-30,0,0.2722135,0.3111198],[0.2388802,0.4277865,-78,0,0.2666667,0.4666667],[0.3,0.5777865,-116,0,0.3333333,0.5888802],[0.3,0.5777865,-128,0,0.3333333,0.5888802],[0.3,0.5777865,-124,0,0.3333333,0.5888802],[0.3,0.5777865,-118,0,0.3333333,0.5888802],[0.3,0.5777865,-113,0,0.3333333,0.5888802],[0.3,0.5777865,-111,0,0.3333333,0.5888802]]);
  slashGrips('ren', 'slash2-ne-r', 'NE', [[0.7,0.5111198,56,1,0.6666667,0.5277865],[0.7,0.5111198,-4,1,0.6666667,0.5277865],[0.55,0.1222135,-66,0,0.5111198,0.1277865],[0.55,0.1222135,-106,0,0.5111198,0.1277865],[0.55,0.1222135,-127,0,0.5111198,0.1277865],[0.55,0.1222135,-71,0,0.5111198,0.1277865],[0.7944531,0.4111198,6,1,0.7777865,0.4611198],[0.8055469,0.6055469,112,1,0.7722135,0.6277865],[0.8055469,0.6055469,127,1,0.7722135,0.6277865],[0.8055469,0.6055469,127,1,0.7722135,0.6277865],[0.8055469,0.6055469,120,1,0.7722135,0.6277865],[0.8055469,0.6055469,104,1,0.7722135,0.6277865],[0.7,0.5111198,88,1,0.6666667,0.5277865],[0.7,0.5111198,75,1,0.6666667,0.5277865],[0.7,0.5111198,95,1,0.6666667,0.5277865]]);
  slashGrips('berg', 'slash-r', 'SW', [[0.2777865,0.3166667,32,0],[0.2666667,0.4944531,-75,0],[0.5888802,0.7055469,-212,0],[0.5888802,0.7055469,-240,0],[0.5777865,0.6944531,-250,0],[0.5777865,0.6944531,-246,0],[0.5777865,0.6944531,-242,0],[0.5777865,0.6944531,-239,0]]);
  slashGrips('berg', 'slash-ne-r', 'NE', [[0.4833333,0.2222135,-30,1],[0.4833333,0.2222135,-52,1],[0.8,0.5277865,90,1],[0.7888802,0.6611198,140,1],[0.4333333,0.5722135,222,1],[0.4333333,0.5722135,250,1],[0.4333333,0.5722135,246,1],[0.4333333,0.5722135,242,1],[0.4333333,0.5722135,239,1]]);
  slashGrips('berg', 'slash2-r', 'SW', [[0.4277865,0.1833333,24,0,0.3833333,0.2055469],[0.4277865,0.1833333,38,0,0.3833333,0.2055469],[0.2888802,0.3444531,-30,0,0.2833333,0.4],[0.2611198,0.4944531,-78,0,0.2833333,0.5388802],[0.3333333,0.6166667,-116,0,0.3777865,0.6333333],[0.3333333,0.6166667,-128,0,0.3777865,0.6333333],[0.3333333,0.6166667,-124,0,0.3777865,0.6333333],[0.3333333,0.6166667,-118,0,0.3777865,0.6333333],[0.3333333,0.6166667,-113,0,0.3777865,0.6333333],[0.3333333,0.6166667,-111,0,0.3777865,0.6333333]]);
  slashGrips('berg', 'slash2-ne-r', 'NE', [[0.6888802,0.5333333,56,1,0.6722135,0.5722135],[0.6888802,0.5333333,-4,1,0.6722135,0.5722135],[0.5277865,0.1944531,-66,0,0.4944531,0.2111198],[0.5277865,0.1944531,-106,0,0.4944531,0.2111198],[0.5277865,0.1944531,-127,0,0.4944531,0.2111198],[0.5277865,0.1944531,-71,0,0.4944531,0.2111198],[0.7611198,0.4611198,6,1,0.75,0.5055469],[0.7555469,0.6222135,112,1,0.7222135,0.6333333],[0.7555469,0.6222135,127,1,0.7222135,0.6333333],[0.7555469,0.6222135,127,1,0.7222135,0.6333333],[0.7555469,0.6222135,120,1,0.7222135,0.6333333],[0.7555469,0.6222135,104,1,0.7222135,0.6333333],[0.6888802,0.5333333,88,1,0.6722135,0.5722135],[0.6888802,0.5333333,75,1,0.6722135,0.5722135],[0.6888802,0.5333333,95,1,0.6722135,0.5722135]]);
  root.WeaponAnchors = { TWO, shaft, tipLen, hold, gripped, fistDraw, SCALE, sized, ownDef, cat, CAT, coverGet, coverOwn, coverSet, coverMask, coverDraw, CKEY, heroStow, heroWeapon, landmarks, stowRel, stowDefault, stow, KEY, MIR, DEFAULTS, WEXTRA, get, set, source, lookup, defFor, draw, user };
})(globalThis);
