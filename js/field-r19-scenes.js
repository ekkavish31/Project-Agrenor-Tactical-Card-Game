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
    swamp: { ground: ['swamp', 'moss', 'mud-wet'], tint: [.98, .98, .84], rock: ['#7c7a6a', '#8b8875', '#6c6b5e', '#85806c'], moss: ['#5f7638', .95], grass: 1.5, beyond: '#262f24', haze: '#7f8a72', cover: 'fern', slow: 'mud', water: 'swamp', waterTint: '#5f7352', leaf: 0xb8c08a, leafIn: 0xc4c8a4 },
    snow: { ground: ['snow-thin', 'snow-deep', 'snow-trampled'], tint: [1.0, 1.02, 1.05], rock: ['#8b93a0', '#9aa2ae', '#7c8492', '#969daa'], moss: ['#dfe9f4', 1.15], grass: .22, beyond: '#5a6878', haze: '#c3d0dc', cover: 'grass', slow: 'snow', snow: 1, dirt: 'snow-trampled', waterTint: '#7fa6bc', leaf: 0xe2dcc8 },
    sand: { ground: ['sand-coarse', 'clay-cracked', 'sand-ripple'], tint: [1.06, .98, .82], rock: ['#c09a6c', '#cda97c', '#ad885c', '#c6a072'], moss: ['#dcc08c', .55], grass: .16, beyond: '#6b5638', haze: '#d9c49a', cover: 'grass', slow: 'sand', dirt: 'dirt-orange', leaf: 0xd8c07c, leafIn: 0xcfc08a },
    crater: { ground: ['basalt', 'ash', 'scree'], tint: [1.02, .93, .90], rock: ['#5d5257', '#6b5d60', '#4c4449', '#746263'], moss: ['#8d8480', .45], grass: 0, beyond: '#140c0f', cover: 'shards', slow: 'ember' }
  };
  const S = {
    convoyPass: { land: 'hills', light: 'day', leaf: 0xf0d890, path: (u, v) => v >= -3 && v <= 1 || u >= 5 && v < 3 || v >= 1 && v < 6 && u <= -2 && u > -6, far: 'pines', decor: [['war-banner', 3, -5, .6, .9], ['street-cart', 4, 4, 1.2, .8]] },
    hungerPit: { land: 'mine', light: 'mine', pillar: 'mine', path: (u, v) => Math.abs(u) < 2, far: 'cave', crystals: '#8d5bd0', lights: [[-3, -2, 1.4, 'violet'], [3, -2, 1.4, 'violet'], [0, 6, 1.6, 'warm'], [-6, -5, 1.4, 'violet'], [6, -5, 1.4, 'violet']] },
    rootHall: { land: 'mine', light: 'mine', pillar: 'mine', path: (u, v) => Math.abs(v) < 1.6 && u < 4, far: 'cave', moss: ['#6f8038', .9], decor: [], lights: [[-5, 0, 1.8, 'warm'], [-1, -4, 1.5, 'warm'], [-1, 4, 1.5, 'warm'], [2, 0, 1.4, 'warm'], [5, 0, 2.6, 'moon'], [4, -4, 1.4, 'moon'], [4, 4, 1.4, 'moon']] },
    rootHallSoft: { land: 'mine', light: 'mine', pillar: 'mine', path: (u, v) => Math.abs(v) < 1.6 && u < 4, far: 'cave', moss: ['#6f8038', .9], decor: [], lights: [[-5, 0, 1.8, 'warm'], [-1, -4, 1.5, 'warm'], [-1, 4, 1.5, 'warm'], [2, 0, 1.4, 'warm'], [5, 0, 2.6, 'moon'], [4, -4, 1.4, 'moon'], [4, 4, 1.4, 'moon']] },
    railHall: { land: 'mine', light: 'mine', pillar: 'mine', path: (u, v) => Math.abs(v) < 1.2, far: 'cave', decor: [], lights: [[-5, 0, 1.8, 'warm'], [1, 0, 1.6, 'warm'], [2, -3, 1.4, 'warm'], [3, 3, 1.4, 'warm']] },
    railHallLeak: { land: 'mine', light: 'mine', pillar: 'mine', path: (u, v) => Math.abs(v) < 1.2, far: 'cave', decor: [], lights: [[-5, 0, 1.8, 'warm'], [1, 0, 1.6, 'warm'], [2, -3, 1.4, 'warm'], [3, 3, 1.4, 'warm']] },
    millYard: { land: 'hills', light: 'day', leaf: 0xf0d890, cliff: 'ashlar', path: (u, v) => Math.abs(u) < 1.6 || v > -4 && v < -1 && Math.abs(u) < 4, far: 'pines', doors: [[0, -4, 0, -1]] },
    millYardAlert: { land: 'hills', light: 'day', leaf: 0xf0d890, cliff: 'ashlar', path: (u, v) => Math.abs(u) < 1.6 || v > -4 && v < -1 && Math.abs(u) < 4, far: 'pines', doors: [[0, -4, 0, -1]] },
    millWheel: { land: 'mine', light: 'mine', pillar: 'mine', cliff: 'ashlar', plank: 1, paved: (u, v, l) => l < 1 && Math.abs(u) < 5 && Math.abs(v) < 5, path: () => false, far: 'cave', doors: [[4, -3, 1, 0]], decor: [], lights: [[-4, 0, 1.8, 'warm'], [0, -3, 1.6, 'warm'], [0, 3, 1.6, 'warm'], [4, -2, 1.7, 'warm'], [3, 2, 1.7, 'warm']] },
    millSacks: { land: 'mine', light: 'mine', pillar: 'mine', cliff: 'ashlar', plank: 1, paved: (u, v, l) => l < 1 && Math.abs(u) < 5 && Math.abs(v) < 5, path: () => false, far: 'cave', doors: [[1, -4, 0, -1], [1, 4, 0, 1]], decor: [], lights: [[-4, 0, 1.8, 'warm'], [0, 0, 1.7, 'warm'], [1, -3, 1.6, 'warm'], [1, 3, 1.6, 'warm'], [4, 0, 1.8, 'warm']] },
    millStore: { land: 'mine', light: 'mine', pillar: 'mine', cliff: 'ashlar', plank: 1, paved: (u, v, l) => l < 1 && u < 6 && u > -6, path: () => false, far: 'cave', doors: [[3, -5, 0, -1], [3, 5, 0, 1]], decor: [], lights: [[-4, 0, 1.8, 'warm'], [-1, -3, 1.5, 'warm'], [3, -4, 1.7, 'warm'], [3, 4, 1.7, 'warm'], [0, 3, 1.4, 'warm'], [4, 0, 1.8, 'warm']] },
    sluiceHall: { land: 'mine', light: 'mine', pillar: 'shrine', cliff: 'ashlar', paved: () => true, path: () => false, far: 'cave', crystals: '#4fb8e8', moss: ['#5f8a78', .6], decor: [], lights: [[0, 0, 2.6, 'moon'], [-4, 0, 1.7, 'warm'], [0, -5, 1.4, 'moon'], [0, 5, 1.4, 'moon'], [4, 0, 1.9, 'moon'], [4, -4, 1.4, 'moon'], [4, 4, 1.4, 'moon']] },
    snowFort: { land: 'snow', light: 'day', cliff: 'ashlar', path: () => false, paved: (u, v) => Math.sin(u * .9 + 1) + Math.cos(v * 1.1 - u * .3) > .25, far: 'snow', decor: [], hearths: [[1, -4], [1, 4], [5, 0]], lights: [] },
    fortWall: { land: 'snow', light: 'day', cliff: 'ashlar', path: () => false, paved: (u, v) => u > 0 && Math.sin(u * 1.3) + Math.cos(v * .9) > .1, far: 'snow', decor: [], hearths: [[4, 4]], lights: [] },
    fortYard: { land: 'snow', light: 'day', cliff: 'ashlar', path: () => false, paved: (u, v) => Math.cos(u * .8) + Math.sin(v * 1.2 + 1) > .5, far: 'snow', decor: [], hearths: [[0, -4], [0, 4]], lights: [] },
    fortTower: { land: 'snow', light: 'day', cliff: 'ashlar', path: () => false, paved: (u, v) => Math.sin(u * 1.7 + v * 2.3) > -.75, far: 'snow', decor: [], hearths: [[3, 0]], lights: [] },
    sunkStair: { land: 'mine', light: 'mine', pillar: 'shrine', cliff: 'ashlar', paved: () => true, path: () => false, far: 'cave', crystals: '#4fb8e8', moss: ['#5f8a78', .6], decor: [], lights: [[-4, 0, 1.9, 'warm'], [0, 0, 1.8, 'moon'], [4, 0, 1.7, 'moon'], [0, -4, 1.3, 'moon'], [0, 4, 1.3, 'moon']] },
    sunkStairFew: { land: 'mine', light: 'mine', pillar: 'shrine', cliff: 'ashlar', paved: () => true, path: () => false, far: 'cave', crystals: '#4fb8e8', moss: ['#5f8a78', .6], decor: [], lights: [[-4, 0, 1.9, 'warm'], [0, 0, 1.8, 'moon'], [4, 0, 1.7, 'moon'], [0, -4, 1.3, 'moon'], [0, 4, 1.3, 'moon']] },
    pillarRoom: { land: 'mine', light: 'mine', pillar: 'shrine', cliff: 'ashlar', paved: () => true, path: () => false, far: 'cave', crystals: '#4fb8e8', moss: ['#5f8a78', .6], decor: [], lights: [[-4, 0, 1.8, 'warm'], [0, 0, 2.2, 'moon'], [4, 0, 1.7, 'moon'], [0, -4, 1.3, 'moon'], [0, 4, 1.3, 'moon']] },
    pillarRoomFew: { land: 'mine', light: 'mine', pillar: 'shrine', cliff: 'ashlar', paved: () => true, path: () => false, far: 'cave', crystals: '#4fb8e8', moss: ['#5f8a78', .6], decor: [], lights: [[-4, 0, 1.8, 'warm'], [0, 0, 2.2, 'moon'], [4, 0, 1.7, 'moon'], [0, -4, 1.3, 'moon'], [0, 4, 1.3, 'moon']] },
    leverRoom: { land: 'mine', light: 'mine', pillar: 'shrine', cliff: 'ashlar', paved: () => true, path: () => false, far: 'cave', crystals: '#4fb8e8', moss: ['#5f8a78', .6], decor: [], lights: [[-4, 0, 1.8, 'warm'], [0, 0, 1.9, 'moon'], [4, -4, 1.5, 'moon'], [4, 4, 1.5, 'moon'], [-4, 4, 1.4, 'moon']] },
    leverRoomFew: { land: 'mine', light: 'mine', pillar: 'shrine', cliff: 'ashlar', paved: () => true, path: () => false, far: 'cave', crystals: '#4fb8e8', moss: ['#5f8a78', .6], decor: [], lights: [[-4, 0, 1.8, 'warm'], [0, 0, 1.9, 'moon'], [4, -4, 1.5, 'moon'], [4, 4, 1.5, 'moon'], [-4, 4, 1.4, 'moon']] },
    leverRoomKnown: { land: 'mine', light: 'mine', pillar: 'shrine', cliff: 'ashlar', paved: () => true, path: () => false, far: 'cave', crystals: '#4fb8e8', moss: ['#5f8a78', .6], decor: [], lights: [[-4, 0, 1.8, 'warm'], [0, 0, 1.9, 'moon'], [4, -4, 1.5, 'moon'], [4, 4, 1.5, 'moon'], [-4, 4, 1.4, 'moon']] },
    leverRoomKnownFew: { land: 'mine', light: 'mine', pillar: 'shrine', cliff: 'ashlar', paved: () => true, path: () => false, far: 'cave', crystals: '#4fb8e8', moss: ['#5f8a78', .6], decor: [], lights: [[-4, 0, 1.8, 'warm'], [0, 0, 1.9, 'moon'], [4, -4, 1.5, 'moon'], [4, 4, 1.5, 'moon'], [-4, 4, 1.4, 'moon']] },
    mouthProp: { land: 'hills', light: 'day', leaf: 0xf0d890, path: (u, v) => Math.abs(v) < 1.6, far: 'pines' },
    mouthPropHard: { land: 'hills', light: 'day', leaf: 0xf0d890, path: (u, v) => Math.abs(v) < 1.6, far: 'pines' },
    shedSiege: { land: 'forest', light: 'day', leaf: 0xc2c284, pillar: 'hut', path: (u, v) => Math.abs(u) < 1.6 && v > 0, far: 'forest' },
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
  /* random fields: how each land of js/field-host.js is dressed · the place of a boss (?poi=) changes it */
  const WILD = { grass: { land: 'grass', far: 'meadow' }, forest: { land: 'forest', far: 'forest', leaf: 0xc2c284 }, hills: { land: 'hills', far: 'pines', leaf: 0xf0d890 }, swamp: { land: 'swamp', far: 'swamp' }, snow: { land: 'snow', far: 'snow' }, sand: { land: 'sand', far: 'desert' } };
  function wild(q, map) {
    const biome = WILD[q.get('biome')] ? q.get('biome') : 'grass', poi = q.get('poi') || map?.poi, T = { ...WILD[biome], light: q.get('night') === '1' || map?.night ? 'night' : 'day', auto: 1 };
    const road = (u, v) => { const F = root.FieldHeight, i = (v + F.R) * F.n + u + F.R; return u >= -F.R && u <= F.R && v >= -F.R && v <= F.R && !!F.map.flat[i] && !F.map.water?.[i] };
    T.paved = (u, v) => poi === 'town'; if (biome !== 'snow' || poi) T.path = road;
    if (poi === 'mine') Object.assign(T, { land: 'mine', light: 'mine', far: 'cave', pillar: 'mine', crystals: '#8d5bd0', path: road, lights: [[0, 0, 2.2, 'warm'], [-5, 5, 1.6, 'warm'], [5, -5, 1.6, 'violet'], [-6, -6, 1.6, 'violet'], [6, 6, 1.6, 'warm']] });
    if (poi === 'ruin') T.pillar = 'shrine'; if (poi === 'town') T.far = 'houses';
    if (poi === 'patch') T.path = (u, v) => { const R = root.FieldR; return (u + R) % 3 !== 2 && Math.abs(u) < R && Math.abs(v) < R };
    return { ...T, id: 'wild-' + biome + (poi ? '-' + poi : ''), poi };
  }
  /* a scene told apart only by its rules (SetPieces look) wears the clothes of the one it comes from */
  for (const [k, sc] of Object.entries(root.SetPieces?.SCENES || {})) if (sc.look && S[sc.look]) S[k] ||= S[sc.look];
  const q = new URLSearchParams(location.search), id = q.get('scene'), known = S[id] && root.SetPieces?.get(id), own = !known && id && root.SetPieces?.get(id), T = known ? S[id] : wild(q, own), map = known || { R: own ? own.R : Math.max(6, Math.min(13, Math.round((+q.get('r') || 7) * 1.7))) };   /* the same size rule as js/field-host.js */
  const O3 = root.Only3D; if (q.get('look') === 'r18' || q.get('edit') === '1' || O3.test2d(q.get('look') === 'r19')) return;   /* the editor, and test browsers that did not ask for 3D, keep the plain field */
  root.FieldR19 = { ...LANDS[T.land], ...T, id: T.id || id, map };
  let settle; const A = root.FieldR18 = { ready: false, r19: true, progress: 0, done: new Promise(r => { settle = r }), settle: ok => settle(ok) };   /* same questions and answers as the R18 field (js/field-r18.js), so js/field-host.js has one way in */
  const add = (src, mod) => new Promise((ok, no) => { const s = document.createElement('script'); if (mod) s.type = 'module'; s.src = src; s.onload = ok; s.onerror = no; document.head.append(s) }), v = '?v=v98.1620';
  addEventListener('DOMContentLoaded', () => { if (!O3.webgl()) { A.failed = 'webgl'; O3.fail(Error('WebGL 2')); return } add('js/vendor/three-glb.js' + v).then(() => add('js/field-r19.js' + v, true)).catch(e => { A.failed = 'script'; O3.fail(Object.assign(Error('js/field-r19.js'), { name: 'Load3DError', status: 0 })) }) });
  O3.watch({ done: () => A.ready || !!A.failed });   /* 24 Dec 2026 (user): the fight waits for its 3D place however slow the line is, and never opens on the 2D field */
})(window);
