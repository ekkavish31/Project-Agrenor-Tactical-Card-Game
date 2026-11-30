/* v98.1205 · HERO ATTACK SETS — the 4-picture attack animations (windup → strike) of the lead hero, one set per attack type (slash · thrust), no weapon in the pictures:
   the weapon is drawn in the hand by js/weapon-anchors.js (anchors per picture, keys 'slash:1' … 'thrust:4' under the character 'hero-male').
   The pictures face LEFT (SW); SE = the same picture mirrored.  Other directions / the female look / weapons without a set keep the old attack pictures.
   Pictures: assets/characters/hero-male/attack/<set>-<1..4>.webp (tools/build-hero-attack.py cuts them from the artist's sheets).
   Two-handed THRUST (spear): thrust2 set · two-handed SWINGS (hammer · axe) and the staff / bow: waiting for their own pictures.
   HeroAttacks.setFor(look, weapon) → { name, srcs:[4] } | null · HeroAttacks.pick(look, weapon, pose, e, P) → { src, n (1–4), name } | null */
(function (root) {
  'use strict';
  const BASE = 'assets/characters/hero-male/attack/', mk = n => [1, 2, 3, 4].map(i => `${BASE}${n}-${i}.webp`);
  /* which attack type uses which set: the profile kinds (js/attack-profiles.js): slash / smash → slash set · thrust / jab → thrust set */
  const SETS = { male: { slash: { srcs: mk('slash') }, thrust: { srcs: mk('thrust') }, thrust2: { srcs: mk('thrust2') } } };   /* thrust2 = two-handed thrust (spear) */
  const SET_OF_KIND = { slash: 'slash', smash: 'slash', thrust: 'thrust', jab: 'thrust' };
  const ONE_HAND = k => !['spear', 'staff', 'hammer', 'axe', 'bow'].includes(k), SET_OF_WEAPON = { spear: 'thrust2' };   /* two-handed weapons wait for their own pictures (the user sends them) — the spear has its thrust set */
  function setFor(look, weapon) {
    const AP = root.AttackProfiles; if (!weapon || !AP || !SETS[look] || !(ONE_HAND(weapon) || SET_OF_WEAPON[weapon])) return null;
    const name = SET_OF_WEAPON[weapon] || SET_OF_KIND[AP.kindOf(weapon)]; return name && SETS[look][name] ? { name, srcs: SETS[look][name].srcs } : null;
  }
  /* windup: picture 1 (ready) for the first 45 % of the wind-up, then picture 2 (coiled) and it holds · strike: picture 3 (full reach) through the drive and half the hold, then picture 4 (follow-through) */
  function pick(look, weapon, pose, e, P) {
    const S = setFor(look, weapon); if (!S || !P) return null;
    if (pose === 'windup') { const n = e < P.windMs * .45 ? 1 : 2; return { src: S.srcs[n - 1], n, name: S.name } }
    if (pose === 'strike') { const n = e < P.strikeMs + P.hold * .5 ? 3 : 4; return { src: S.srcs[n - 1], n, name: S.name } }
    return null;
  }
  root.HeroAttacks = { SETS, setFor, pick };
})(globalThis);
