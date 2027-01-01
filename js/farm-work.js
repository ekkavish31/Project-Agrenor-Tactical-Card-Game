/* FARM WORK (v98.1817) · the lead's body while he works on a farm: one stroke of the hoe, axe, hammer, sickle or the watering can.
   Until the farm's own poses are drawn (docs/TODO.md "ฟาร์มช่วงที่ 1") it borrows the finished attack pictures (js/hero-attacks.js) with the farm tool in the fists
   (js/weapon-anchors.js knows where they are). play(kind) starts a stroke, js/town-art.js hero() asks frame() and draws it. Rules: js/farm-tools.js. */
(function (root) {
  'use strict';
  const M = 'assets/characters/hero-male/attack/', F = 'assets/characters/hero-female/attack/', T = 'assets/tactics/';
  const LONG = { top: .35, butt: .92, cut: [.5, .78], ext: .1 };
  /* mir: the picture's working side faces left, the rear pictures face right */
  const HELD = {
    hoe: { src: T + 'farm-hoe.webp', pivot: [.83, .8], size: [224, 514], scale: .47, two: LONG, mir: 1 }, axe: { src: T + 'axe.webp', pivot: [.412, .8], size: [256, 768], scale: .47, mir: 1, west: 1 }, hammer: { src: T + 'hammer.webp', pivot: [.5, .82], size: [253, 509], scale: .43 },
    sickle: { src: T + 'farm-sickle.webp', pivot: [.79, .82], size: [266, 441], scale: .3, mir: 1 }, can: { src: T + 'farm-can.webp', pivot: [.56, .04], size: [560, 410], scale: .2, mir: 1, hang: 1 }
  };
  /* [picture number, ms] … per look and side · the last one is held a little: the blow lands at HIT */
  const SWING = {
    male: { name: 'slash2', front: ['slash2-r', [[1, 110], [2, 90], [3, 45], [4, 45], [5, 70], [7, 90], [9, 190]]], back: ['slash2-ne-r', [[3, 100], [5, 90], [6, 45], [7, 45], [8, 80], [9, 100], [10, 180]]] },
    female: { name: 'slash2', front: ['slash2-', [[1, 200], [2, 90], [3, 130], [4, 220]]], back: ['slash2-ne-', [[1, 200], [2, 90], [3, 130], [4, 220]]] }
  };
  const CUT = {
    male: { name: 'slash', front: ['slash-r', [[1, 130], [2, 60], [3, 60], [4, 80], [6, 220]]], back: ['slash-ne-r', [[1, 90], [2, 90], [3, 60], [4, 70], [5, 90], [7, 180]]] },
    female: { name: 'slash', front: ['slash-', [[1, 150], [2, 80], [3, 130], [4, 200]]], back: ['slash-ne-', [[1, 150], [2, 80], [3, 130], [4, 200]]] }
  };
  const POUR = {
    male: { name: 'thrust2', front: ['thrust2-r', [[2, 620]]], back: ['thrust2-ne-r', [[3, 620]]] },
    female: { name: 'slash', front: ['slash-', [[3, 620]]], back: ['slash-ne-', [[4, 620]]] }
  };
  /* v98.1818 · beside an animal: down on his heels (the village crouch, both leads have it) */
  const VM = { male: 'assets/characters/hero-male/village/', female: 'assets/characters/hero-female/village/' }, PET = { male: { name: 'crouch', front: ['crouch-sw', [['', 950]]], back: ['crouch-ne', [['', 950]]] } }; PET.female = PET.male;
  const KIND = { pet: PET, hoe: SWING, axe: SWING, hammer: SWING, sickle: CUT, can: POUR, seed: CUT, manure: CUT }, HIT = { pet: 300, hoe: 290, axe: 290, hammer: 290, sickle: 210, can: 120, seed: 190, manure: 190 };
  const pics = new Map(), pic = src => { let i = pics.get(src); if (!i && typeof Image !== 'undefined') { i = new Image(); i.src = src; pics.set(src, i) } return i };
  const look = () => root.HeroVariant?.get?.() === 'female' ? 'female' : 'male', srcOf = (who, [name], n) => (n === '' ? VM[who] : who === 'male' ? M : F) + name + n + '.webp';
  let cur = null, warmed = '';
  function preload() { const who = look(); if (warmed === who) return; warmed = who; for (const d of Object.values(HELD)) pic(d.src); for (const S of [SWING, CUT, POUR, PET]) for (const side of ['front', 'back']) for (const [n] of S[who][side][1]) (root.TownArt?.image || pic)(srcOf(who, S[who][side], n)) }
  function play(kind, now = performance.now()) { if (!KIND[kind]) return 0; preload(); cur = { kind, t0: now }; return HIT[kind] }
  const busy = (now = performance.now()) => !!cur && now - cur.t0 < 420;
  /* the picture of this moment for a lead who faces d (8 ways) · null = no stroke going on */
  function frame(d, walking) {
    if (!cur) return null; if (walking) { cur = null; return null }
    const who = look(), S = KIND[cur.kind][who], rear = d === 'N' || d === 'NE' || d === 'NW', list = S[rear ? 'back' : 'front']; let e = performance.now() - cur.t0, i = 0;
    while (i < list[1].length && e >= list[1][i][1]) e -= list[1][i++][1]; if (i >= list[1].length) { cur = null; return null }
    const n = list[1][i][0], side = rear ? 'NE' : 'SW', flip = rear ? d === 'NW' : d === 'SE' || d === 'E' || d === 'S' && cur.right;
    return { src: srcOf(who, list, n), flipImage: flip, work: cur.kind, at: root.WeaponAnchors?.get('hero-' + who, S.name + (rear ? '-ne' : '') + ':' + n, side), rear };
  }
  /* the tool in his hands, in the picture's own space (already mirrored by the caller) · over = false: the part behind the body */
  function tool(g, f, size, x0, y0, over) {
    const D = HELD[f.work], a = f.at, im = D && pic(D.src); if (!a || !im?.complete || !im.naturalWidth || (a.layer === 'under') === over) return;
    const turn = D.hang ? (f.rear ? 8 : -8) : a.a, h = size * D.scale, w = h * D.size[0] / D.size[1]; g.save(); g.translate(x0 + a.x * size, y0 + a.y * size); g.rotate(turn * Math.PI / 180);
    if (D.mir && (!!f.rear !== !!D.west)) g.scale(-1, 1); g.drawImage(im, -w * D.pivot[0], -h * D.pivot[1], w, h); g.restore();
  }
  root.FarmWork = { play, frame, tool, busy, preload, HIT, HELD };
})(typeof window !== 'undefined' ? window : globalThis);
