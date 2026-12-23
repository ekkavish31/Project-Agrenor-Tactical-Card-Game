/* v98.1558 · the ten fixed battle scenes (js/set-pieces.js) in the R19 look (user, 22 Dec 2026). On for ?scene=<id> wherever the machine has a real graphics chip · ?look=2d keeps the old pictures · ?look=r19 forces it. This file says how each place is dressed; js/field-r19.js builds and photographs it,
   js/field-r19-kit.js holds the sculpted pieces. The map itself (cells, heights, cover) always comes from SetPieces.get(id), so a scene redrawn in the Editor is redrawn here too. Rules, people and HUD do not change.
   ground = textures [main, patches] · tint · path = trodden or paved ground (cells) · slow = what '~' is · rock = stone colours · moss = what settles on stone · grass = growth per square metre
   pillar = shrine | hut | mine · step = colour of the stair stones · cliff = rough | ashlar (laid city wall) · plank = levels that are wooden boards · light = day | dusk | night | mine | ember
   far = things beyond the field, shown only while they are behind it · decor = [what, u, v, turn, size] on the field's blocked cells or its rim · beyond = the colour the picture fades into */
(function (root) {
  'use strict';
  const LANDS = {
    hills: { ground: ['grass-dry', 'grass-worn', 'dirt'], tint: [1.02, .93, .72], rock: ['#a08a6c', '#b39a78', '#8d7a62', '#a99474', '#96836c'], moss: ['#7d8440', .5], grass: 1, beyond: '#4a4a30', cover: 'grass', slow: 'mud' },
    forest: { ground: ['forest-floor', 'moss', 'dirt'], tint: [.98, 1, .80], rock: ['#8f8a7c', '#a09a8a', '#7e7a6e', '#99917e'], moss: ['#64803a', .85], grass: 1.5, beyond: '#26331f', cover: 'fern', slow: 'mud' },
    grass: { ground: ['grass-lush', 'grass-worn', 'dirt'], tint: [.96, .95, .72], rock: ['#9c927e', '#aca18a', '#887f6e'], moss: ['#73863e', .6], grass: 1.3, beyond: '#37452a', cover: 'grass', slow: 'mud' },
    town: { ground: ['grass-lush', 'grass-worn', 'dirt'], tint: [.96, .93, .72], rock: ['#b5a88f', '#c3b69b', '#a3977f', '#b8a98a'], moss: ['#7b8a46', .4], grass: .9, beyond: '#4b4a36', cover: 'grass', slow: 'mud' },
    mine: { ground: ['mine-floor', 'scree', 'cave-floor'], tint: [1.0, .90, .80], rock: ['#7b6b60', '#8a786a', '#6a5c55', '#75655c'], moss: ['#8a5a86', .22], grass: 0, beyond: '#120d10', cover: 'mushrooms', slow: 'mud' },
    crater: { ground: ['basalt', 'ash', 'scree'], tint: [1.02, .93, .90], rock: ['#5d5257', '#6b5d60', '#4c4449', '#746263'], moss: ['#8d8480', .45], grass: 0, beyond: '#140c0f', cover: 'shards', slow: 'ember' }
  };
  const S = {
    convoyPass: { land: 'hills', light: 'day', leaf: 0xf0d890, path: (u, v) => v >= -3 && v <= 1 || u >= 5 && v < 3 || v >= 1 && v < 6 && u <= -2 && u > -6, far: 'pines', decor: [['war-banner', 3, -5, .6, .9], ['street-cart', 4, 4, 1.2, .8]] },
    hungerPit: { land: 'mine', light: 'mine', pillar: 'mine', path: (u, v) => Math.abs(u) < 2, far: 'cave', crystals: '#8d5bd0', lights: [[-3, -2, 1.4, 'violet'], [3, -2, 1.4, 'violet'], [0, 6, 1.6, 'warm'], [-6, -5, 1.4, 'violet'], [6, -5, 1.4, 'violet']] },
    dragonLair: { land: 'crater', light: 'ember', path: () => false, far: 'cave', bones: 1, crystals: '#d0532c', lights: [[-7, -3, 1.1, 'ember'], [6, -3, 1.1, 'ember'], [0, 6, 1.5, 'ember'], [0, -7, 1.6, 'ember'], [-4, 3, 1.2, 'ember'], [4, 3, 1.2, 'ember']] },
    campDefense: { land: 'grass', light: 'night', beyond: '#141d1f', path: (u, v) => Math.abs(u) < 4 && Math.abs(v) < 5 || Math.abs(u) < 1.5 || Math.abs(v) < 1.5, far: 'pines', fires: [[-3, 2], [3, -2]], tent: 'sand', lights: [] },
    moonGuard: { land: 'hills', light: 'night', beyond: '#1a1f2a', pillar: 'shrine', paved: (u, v, l) => l > 0 || Math.abs(u) < 1.5 && v > 1 || Math.abs(v) < 1 && Math.abs(u) > 3, far: 'pines', tint: [.82, .88, .84], fires: [[-5, 6], [5, 6]], lights: [[0, 0, 2.6, 'moon']] },
    festivalRaid: { land: 'town', light: 'night', beyond: '#191b2a', paved: () => true, plank: 1, far: 'houses', garlands: 1, lights: [] },
    trainingYard: { land: 'town', light: 'day', path: () => true, plank: 2, far: 'houses', yard: 1 },
    ruinHut: { land: 'forest', light: 'day', leaf: 0xc2c284, pillar: 'hut', path: (u, v) => Math.abs(u + 2) < 1.6 && v > 2, far: 'forest' },
    wallFront: { land: 'hills', light: 'day', cliff: 'ashlar', leaf: 0xf0d890, paved: (u, v, l) => l > 1, path: (u, v) => v > -5 && v < 3 && Math.abs(u) < 5, far: 'pines', rock: ['#b7a88c', '#c5b698', '#a5967c', '#b0a084'] },
    goatStreet: { land: 'town', light: 'day', paved: () => true, far: 'houses' }
  };
  root.FieldR19Scenes = S;
  const q = new URLSearchParams(location.search), id = q.get('scene'), T = S[id], map = T && root.SetPieces?.get(id);
  if (!map || q.get('look') === '2d' || q.get('edit') === '1') return;
  if (q.get('look') !== 'r19') {   /* a machine that draws 3D on its processor would need a quarter of a minute per view: it keeps the 2D field */
    try { const gl = document.createElement('canvas').getContext('webgl2'), x = gl && gl.getExtension('WEBGL_debug_renderer_info'), n = gl ? String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : ''; gl?.getExtension('WEBGL_lose_context')?.loseContext(); if (!gl || /swiftshader|llvmpipe|software|basic render/i.test(n)) return } catch (e) { return }
  }
  root.FieldR19 = { ...LANDS[T.land], ...T, id, map };
  let settle; const A = root.FieldR18 = { ready: false, r19: true, progress: 0, done: new Promise(r => { settle = r }), settle: ok => settle(ok) };   /* same questions and answers as the R18 field (js/field-r18.js), so js/field-host.js has one way in */
  const add = (src, mod) => new Promise((ok, no) => { const s = document.createElement('script'); if (mod) s.type = 'module'; s.src = src; s.onload = ok; s.onerror = no; document.head.append(s) }), v = '?v=v98.1564';
  addEventListener('DOMContentLoaded', () => add('js/vendor/three-glb.js' + v).then(() => add('js/field-r19.js' + v, true)).catch(e => { console.warn('field-r19', e); A.settle(false) }));
  setTimeout(() => A.settle(false), q.get('look') === 'r19' ? 25000 : 12000);   /* never hold the fight back for a slow line: the 2D field shows, and turns into the 3D one when it is there */
})(window);
