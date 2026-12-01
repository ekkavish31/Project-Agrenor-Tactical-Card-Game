/* v98.1205 · HERO ATTACK SETS — the 4-picture attack animations (windup → strike) of the lead hero, one set per attack type (slash · thrust), no weapon in the pictures:
   the weapon is drawn in the hand by js/weapon-anchors.js (anchors per picture, keys 'slash:1' … 'thrust:4' under the character 'hero-male').
   The pictures face LEFT (SW); SE = the same picture mirrored.  Other directions / the female look / weapons without a set keep the old attack pictures.
   Pictures: assets/characters/hero-male/attack/<set>-<1..4>.webp (tools/build-hero-attack.py cuts them from the artist's sheets).
   Two-handed THRUST (spear): thrust2 set · two-handed SWINGS (hammer · axe) and the staff / bow: waiting for their own pictures.
   HeroAttacks.setFor(look, weapon) → { name, srcs:[4] } | null · HeroAttacks.pick(look, weapon, pose, e, P, dir, dirTable) → { src, flip, n (1–4), name } | null */
(function (root) {
  'use strict';
  const BASE = 'assets/characters/hero-male/attack/', mk = n => [1, 2, 3, 4].map(i => `${BASE}${n}-${i}.webp`);
  /* which attack type uses which set: the profile kinds (js/attack-profiles.js): slash / smash → slash set · thrust / jab → thrust set */
  const SETS = { male: { slash: { srcs: mk('slash') }, thrust: { srcs: mk('thrust') }, thrust2: { srcs: mk('thrust2') }, slash2: { srcs: [1, 2, 3, 4].map(i => `${BASE}slash2-${i}.png`) } } };   /* thrust2 = two-handed thrust (spear) */
  const SET_OF_KIND = { slash: 'slash', smash: 'slash', thrust: 'thrust', jab: 'thrust' };
  const ONE_HAND = k => !['spear', 'staff', 'hammer', 'axe', 'bow'].includes(k), SET_OF_WEAPON = { spear: 'thrust2', hammer: 'slash2', axe: 'slash2' };   /* two-handed weapons wait for their own pictures (the user sends them) — the spear has its thrust set */
  function setFor(look, weapon) {
    const AP = root.AttackProfiles; if (!weapon || !AP || !SETS[look] || !(ONE_HAND(weapon) || SET_OF_WEAPON[weapon])) return null;
    const name = SET_OF_WEAPON[weapon] || SET_OF_KIND[AP.kindOf(weapon)]; return name && SETS[look][name] ? { name, srcs: SETS[look][name].srcs } : null;
  }
  /* windup: picture 1 (ready) for the first 45 % of the wind-up, then picture 2 (coiled) and it holds · strike: picture 3 (full reach) through the drive and half the hold, then picture 4 (follow-through) */
  /* the 4 pictures of a set: FIRST the slot filled in the Animation Editor (Asset Studio › hero › ฟัน / แทง / แทงสองมือ — the sprite table's D.<set>Frames of the displayed direction, mirror flag included),
     else the built-in files above (SE = mirror of the SW picture). Returns [{ src, flip }] × 4 */
  function framesOf(S, look, dirTable, dir) {
    const fr = dirTable && dirTable[S.name + 'Frames'];
    if (fr && fr.length >= 4) return fr.slice(0, 4).map(f => ({ src: f.src, flip: !!f.flipImage }));
    if (look === 'male' && (dir === 'SW' || dir === 'SE')) return S.srcs.map(src => ({ src, flip: dir === 'SE' }));
    return null;
  }
  function pick(look, weapon, pose, e, P, dir, dirTable) {
    const S = setFor(look, weapon); if (!S || !P) return null; const F = framesOf(S, look, dirTable, dir); if (!F) return null;
    let n = 0; if (pose === 'windup') n = e < P.windMs * .45 ? 1 : 2; else if (pose === 'strike') n = e < P.strikeMs + P.hold * .5 ? 3 : 4; else return null;
    return { src: F[n - 1].src, flip: F[n - 1].flip, n, name: S.name };
  }
  root.HeroAttacks = { SETS, setFor, pick };
})(globalThis);
