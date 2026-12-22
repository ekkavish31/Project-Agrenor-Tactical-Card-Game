/* v98.1546 · battle fields in the R18 look (TRIAL): hand-laid, smaller fields whose ground and props are real 3D models (js/field-r18.js bakes them; people, HUD and effects stay the 2D pictures they are).
   On only with ?look=r18 (or "look":"r18" in data/battlefields/<id>.json, not set yet) AND a layout below for ?bg=<id>. Without a layout nothing here runs.
   A layout: R = cells from the middle to the edge (the field is 2R+1 square) · S = how far from the middle each side gathers · map = one string per v row (−R … R), one letter per u:
     . open · P ripe pumpkin plant · G unripe pumpkin plant · H round hay bale · S scarecrow · W wheelbarrow · B barrel  (everything but . blocks the cell)
   beds = the u columns that are tilled soil (the rest is grass walkway). The two 5 × 5 gathering areas round (−S, S) and (S, −S) should stay mostly open. */
(function (root) {
  'use strict';
  const LAYOUTS = {
    'pumpkin-patch': {
      scene: 'pumpkin', R: 5, S: 3, beds: [-5, -4, -2, -1, 1, 2, 4, 5],
      map: [
        '...P..G...H',
        'P....W.....',
        '....P....P.',
        '.G.....P...',
        '..........P',
        '...P.S.....',
        '.......P...',
        '..........G',
        '......P....',
        '........H..',
        'B.....G...P'
      ]
    }
  };
  const KIND = { P: 'pumpkinPlant', G: 'pumpkinGreen', H: 'hay', S: 'scarecrow', W: 'cart', B: 'barrel' };   /* the names the 2D field knows too, so a browser without WebGL still shows a picture on every blocked cell */
  const q = new URLSearchParams(location.search), L = LAYOUTS[q.get('bg')];
  root.FieldR18Layouts = LAYOUTS;
  if (!L || q.get('look') !== 'r18' || q.get('edit') === '1') return;
  root.FieldR18Layout = { ...L, id: q.get('bg'), cell(u, v) { const kind = KIND[L.map[v + L.R]?.[u + L.R]] || null; return { k: kind ? 'blocked' : 'normal', prop: kind } } };
})(window);
/* the 3D side loads only for a field that has a layout · done resolves true when the pictures are taken, false when the 2D field stays */
(function (root) {
  'use strict';
  if (!root.FieldR18Layout) return;
  let settle; const A = root.FieldR18 = { ready: false, progress: 0, done: new Promise(r => { settle = r }), settle: ok => settle(ok) };
  const add = (src, mod) => new Promise((ok, no) => { const s = document.createElement('script'); if (mod) s.type = 'module'; s.src = src; s.onload = ok; s.onerror = no; document.head.append(s) }), v = '?v=v98.1546';
  addEventListener('DOMContentLoaded', () => add('js/vendor/three-glb.js' + v).then(() => add('js/field-r18.js' + v, true)).catch(e => { console.warn('field-r18', e); A.settle(false) }));
  setTimeout(() => A.settle(false), 25000);   /* never hold the fight back for a slow line: the 2D field shows, and turns into the 3D one when it is there */
})(window);
