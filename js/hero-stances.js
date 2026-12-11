/* v98.1444 · HERO STANCES — the male lead's battle-ready pose by the weapon in his hand (owner 11 Dec 2026).
   The artist drew each stance with the held item painted flat purple; the purple was removed (the body behind it restored from the other frames of the
   same direction) and kept as a separate GRIP layer: assets/characters/hero-male/stance/<group>-<sw|ne>.webp + <group>-<sw|ne>-grip.webp.
   Groups by how the weapon is held: unarmed · one-hand (sword knife rapier) · heavy (hammer log axe) · long (spear staff) · bow · tome.
   SE / NW = the SW / NE picture mirrored. The female lead and the companions keep their old ready pose (no stance pictures yet).
   Drawing (js/town-battle.js drawHero): weapon UNDER the body → body → the same weapon again OVER the body, but only inside the grip layer
   (where the purple was), so fingers stay in front of the grip and a gap in the weapon shows the body or the ground behind it.
   Grip anchors (x, y = the hand, 0–1 of the 384 frame · a = blade direction, degrees clockwise from up) were measured from the purple layer;
   heavy / bow (NE) / long (SW) were set by hand. Weapon length = the weapon's own scale (a knife stays short, a spear long). */
(function (root) {
  'use strict';
  const BASE = 'assets/characters/hero-male/stance/';
  const GROUP = { sword: 'one-hand', knife: 'one-hand', rapier: 'one-hand', oldKnife: 'one-hand', hammer: 'heavy', log: 'heavy', axe: 'heavy', spear: 'long', staff: 'long', bow: 'bow', tome: 'tome' };
  const ANCHOR = {
    'one-hand:SW': { x: .2776, y: .4829, a: -41 }, 'one-hand:NE': { x: .7338, y: .4816, a: 37 },
    'heavy:SW': { x: .7099, y: .5906, a: -97 }, 'heavy:NE': { x: .7527, y: .5321, a: 90 },
    'long:SW': { x: .3579, y: .5714, a: -103 }, 'long:NE': { x: .715, y: .5204, a: 65 },
    'bow:SW': { x: .2748, y: .4321, a: -5 }, 'bow:NE': { x: .78, y: .33, a: -8 },
    'tome:SW': { x: .4376, y: .4345, a: 0 }, 'tome:NE': { x: .7109, y: .3866, a: 0 }
  };
  const MIR = { SE: 'SW', NW: 'NE' };
  const PICS = {}, pic = src => PICS[src] || (PICS[src] = Object.assign(new Image(), { src }));
  const ok = i => !!(i && i.complete && i.naturalWidth);
  const groupOf = weapon => weapon ? GROUP[weapon] || null : 'unarmed';
  function files() { const out = []; for (const g of ['unarmed', ...new Set(Object.values(GROUP))]) for (const d of ['sw', 'ne']) { out.push(BASE + g + '-' + d + '.webp'); if (g !== 'unarmed') out.push(BASE + g + '-' + d + '-grip.webp') } return out }
  function preload() { files().forEach(pic) }
  /* the stance for this look / weapon / screen direction → { group, src, body, grip, flip, anchor } or null (keep the old pose) */
  function pick(look, weapon, dir) {
    if (look !== 'male') return null;
    const g = groupOf(weapon), base = MIR[dir] || dir; if (!g || !['SW', 'NE'].includes(base)) return null;
    const src = BASE + g + '-' + base.toLowerCase() + '.webp', body = pic(src); if (!ok(body)) return null;
    const grip = g === 'unarmed' ? null : pic(BASE + g + '-' + base.toLowerCase() + '-grip.webp'), flip = !!MIR[dir];
    let anchor = ANCHOR[g + ':' + base] || null; if (anchor && flip) anchor = { ...anchor, x: 1 - anchor.x, a: -anchor.a };
    return { group: g, src, body, grip: ok(grip) ? grip : null, flip, anchor };
  }
  /* the weapon OVER the body, clipped to the grip layer (drawn into a scratch canvas, then 'destination-in' the grip picture) */
  let cv = null;
  function drawOver(g, st, wimg, def, size, left, top) {
    if (!st.grip || !st.anchor || !root.WeaponAnchors) return;
    const n = Math.max(1, Math.ceil(size)); cv ||= document.createElement('canvas'); if (cv.width !== n || cv.height !== n) { cv.width = n; cv.height = n }
    const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, n, n);
    root.WeaponAnchors.draw(c, wimg, def, st.anchor, size, 0, 0);
    c.globalCompositeOperation = 'destination-in';
    if (st.flip) { c.save(); c.translate(n, 0); c.scale(-1, 1); c.drawImage(st.grip, 0, 0, n, n); c.restore() } else c.drawImage(st.grip, 0, 0, n, n);
    c.globalCompositeOperation = 'source-over';
    g.drawImage(cv, 0, 0, n, n, left, top, size, size);
  }
  function drawUnder(g, st, wimg, def, size, left, top) { if (st.anchor && root.WeaponAnchors) root.WeaponAnchors.draw(g, wimg, def, st.anchor, size, left, top) }
  /* a slow breath around the feet (the transform origin is the ground point, so the feet never move) · every fighter gets its own phase */
  function breath(u, t) {
    let ph = 0; for (const ch of String(u?.id || '')) ph = (ph * 31 + ch.charCodeAt(0)) % 997; ph = ph / 997 * 6.283;
    const k = Math.sin(t * .0021 + ph), k2 = Math.sin(t * .0009 + ph * 1.7);
    return { dx: 0, dy: 0, rot: k2 * .006, sx: 1 - k * .006, sy: 1 + k * .014, wpn: 0 };
  }
  root.HeroStances = { BASE, GROUP, ANCHOR, groupOf, files, preload, pick, drawUnder, drawOver, breath };
})(typeof globalThis !== 'undefined' ? globalThis : this);
