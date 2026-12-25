/* v98.1632 · random fights with a PROBLEM (design: docs/TODO.md §48.17 · approved by the user 24 Dec 2026). Every land of the world map has its own look, problems and teams.
   A tactic field is 15×15 cells, put together from hand-drawn pieces (front · problem · back), then mirrored / turned and dressed by a seed: many fields, always the same kind of question.
     choke = a tree line with one short guarded gap and one longer way round (mud or a detour)
     ledge = a short road on a shelf two levels up, where a heavy foe can knock you off, and a longer low road with cover
     road  = a road under a cliff with a look-out on it, and a way round the back that climbs the cliff
     mud   = a short way through deep mud (or snow, or loose sand) and a dry way round
     bridge = a guarded bridge and a slow ford
     ring  = an ambush: the party stands in the middle and the monsters come from all sides
   The rules of the fight stay those of a normal fight; only the ground, the starting cells and the posts of the monsters come from here.
     TacticFields.plan({ biome, foe, n, allowed, dang, rnd, river, road, ambush }) → { tf, kinds } (js/world-map.js: the team, the met foe first) or null (no pieces for this land)
     TacticFields.fromQuery(params) → the scene of ?tf=<problem>:<seed>:<edge>&biome=<land> · same shape as a scene of js/set-pieces.js (R · map · hero · allies)
     TacticFields.place(scene, kinds) → a starting cell and a post for each monster, by its role
   Tests: tools/test-tactic-fields.cjs · bots: node tools/simulate-tactics.cjs tf:choke · the look: node tools/check-battle-scene.cjs wild:forest::<seed>:choke */
(function (root) {
  'use strict';
  const SP = () => root.SetPieces || (typeof require === 'function' ? require('./set-pieces.js') : null), R = 7;
  /* piece letters: T = big tree (2×2, its other three cells are x) · # = rock, bush or log · + cover · ~ mud · 1 2 = height · W water · I bridge
     starting cells: P party · G gate guard (stands in the short way) · O look-out on level 2 · K striker in the open · J striker in cover */
  const TREELINE = ['TxTxTxTxTxTxTx#', 'xxxxxxxxxxxxxx#'];
  const FRONT = [   /* 6 rows: the party's side · no big trees here, they would stand between the camera and the party */
    ['..+...#...+....', '......+........', '.#...........+.', '.....P.P......#', '##...P.P..##...', '##.......###...'],
    ['....+...#..+...', '.+..........#..', '....#......+...', '..+...P.P..+...', '#.....P.P....##', '##..........###'],
    ['..#....+....#..', '+......+......+', '.+..........+..', '......P.P......', '##....P.P...#..', '###........##..']
  ];
  const PIECES = {
    choke: {
      name: 'ช่องแคบกลางป่า', hint: 'ช่องกลางสั้นแต่มีตัวเฝ้า · ทางอ้อมไกลกว่า แต่เข้าหลังตัวยิงได้',
      back: [
        ['#..J.......J..#', '#....1111....K#', '#.K..12O1..+..#', '....+1111+.....'],
        ['#.K...+..1221J#', '#.......112O1.#', '#..J..+..1221.#', '.....K...111...'],
        ['#K.11..J..11.K#', '#.1221...1221.#', '#.12O1.K.1221.#', '..11.+...K.11..']
      ],
      mid: [
        ['+~~TxTx.G.TxTx#', '.~~xxxx...xxxx#', '..~#++#...#++##'],
        ['..#TxTxTx.G.#Tx', '.+#xxxxxx...#xx', '..+..#..#..+.##'],
        ['.#TxTx#.G.#TxTx', '~#xxxx#...#xxxx', '~.~..#+...+#..#']
      ]
    },
    ledge: {
      name: 'ขอบผาในป่า', hint: 'ทางบนผาสั้นแต่ถูกผลักตกได้ · ทางล่างไกลกว่า มีที่กำบัง',
      whole: [   /* back and problem belong together: the shelf runs through both */
        ['#.J.K.K.12O1.J#', '#..+111..111..#', 'Tx##222..+...##', 'xx##2G2.#...+Tx', 'Tx##222.#~~..xx', 'xx##222..~~+..#', '..+.111....#...'],
        ['#.J..K12O1K..J#', '#..+..111..+..#', '#~..#.222..#..#', '#~..#.2G2.+..Tx', '#~+.#.222.#..xx', '##..+.222..+..#', '......111......'],
        ['#J.K12O1..K.J.#', '#...1221.111+.#', '##.+..#..222###', 'Tx....+..2G2#Tx', 'xx.~~.#..222#xx', '#..~~....222###', '..+...#..111...']
      ]
    },
    road: {
      name: 'ถนนใต้ผา', hint: 'ถนนตรงกลางโดนยิงจากบนผา · อ้อมหลังผาแล้วขึ้นไปเก็บตัวบนที่สูงได้',
      whole: [
        ['#.J...K..1.K..#', '#+.J..K..22..+#', '##.......2O.#.#', 'Tx.+..G..22.+.#', 'xx.......22#..#', '#...+...+##...#', '..............+'],
        ['#..K...1...J..#', '#.J....22..K..#', '#..#...2O#....#', '#+.....22#+..Tx', '#...G..22#...xx', '#..+...##...+.#', '...+......+....']
      ]
    },
    mud: {
      name: 'ที่ลุ่มเดินช้า', hint: 'ลุยตรงกลางสั้นแต่เดินช้าและเป็นเป้า · ขอบสองข้างแห้งแต่ไกลกว่า',
      whole: [
        ['#J....12O1..J.#', '#..K..1111..K.#', '#.+...~~~~..+.#', '#..#~~~~~~~#..#', 'Tx.#~~~G~~~#..#', 'xx..#~~~~~#...#', '..+..~~~~..+...'],
        ['#..J.K.....J..#', '#.+..#~~~#.K+.#', '#12O1~~~~~..#.#', '#1111~~G~~~...#', '#..##~~~~~#..Tx', '#...#~~~~~#..xx', '....+.~~~.+....']
      ]
    },
    bridge: {
      name: 'สะพานข้ามน้ำ', hint: 'สะพานสั้นแต่มีตัวเฝ้า · ที่ตื้นริมน้ำข้ามได้ แต่เดินช้า',
      whole: [
        ['#J...12O1..K.J#', '#..K.1111.....#', '..+...G..+....#', 'WWWWWWIIWWWWW~~', 'WWWWWWIIWWWWW~~', '..+........+...', '#.....#....#..#'],
        ['#K..J..12O1..J#', '#......1111...#', '~~WW...G....+K#', '~~WWWIIWWW....#', '~~WWWIIWWWWWWWW', '.+.........+...', '#....+....#...#']
      ]
    },
    ring: {
      name: 'ถูกดักล้อม', hint: 'พวกมันมาจากทุกด้าน · เลือกตีฝ่าด้านเดียวก่อน หรือพิงก้อนหินไม่ให้โดนตีหลัง',
      full: [
        ['TxTxTx...TxTxTx', 'xxxxxx.G.xxxxxx', '#K....1O1....K#', '#..+..111..+..#', '##...........##', '#..+.......+..#', '#....#...#....#', '......P.P......', '......P.P......', '#....#...#....#', '#..+.......+..#', '##...........##', '#J.....+.....J#', '#....#####...##', '###############'],
        ['TxTx##...##TxTx', 'xxxx##.G.##xxxx', '#.J...1O1...J.#', '##....111....##', '#..+.......+..#', '#.....#.#.....#', '#+...........+#', '....#.P.P.#....', '......P.P......', '#+....#.#....+#', '#..+.......+..#', '#K...........K#', '##....+.+....##', '#....##.##....#', '###############']
      ]
    }
  };
  /* what each land puts for a big tree (T) and for a rock (#) · letters of js/set-pieces.js TILE · no big = a heap of the small ones */
  const LAND = {
    forest: { big: 'A', small: ['#', 'a', 'a', 'e'] }, grass: { big: 'A', small: ['#', 'a', 'e', 'e'] }, hills: { big: 'A', small: ['#', '#', 'a'] }, swamp: { big: 'D', small: ['a', '#', 'b', 'e'] }, snow: { big: 'Q', small: ['i', 'a', '#'] },
    sand: { small: ['#', 'a', 'j'] }, ash: { small: ['#', '#', 'a', 'b'] }, stone: { small: ['#', '#', 'a'] }, highland: { big: 'Q', small: ['#', '#', 'a'] }
  };
  const BASE = { P: '.', G: '.', K: '.', J: '+', O: '2' }, HIGH_G = { ledge: '2' };
  const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };

  function draw(problem, rnd, land) {
    const pick = l => l[Math.floor(rnd() * l.length)], P = PIECES[problem], rows = P.full ? pick(P.full) : [...TREELINE, ...(P.whole ? pick(P.whole) : [...pick(P.back), ...pick(P.mid)]), ...pick(FRONT)];
    const flip = rnd() < .5, turn = rnd() < .5, at = (u, v) => { const a = flip ? -u : u; return turn ? [v, a] : [a, v] };   /* the party always starts on a side near the camera */
    const g = Array.from({ length: 15 }, () => Array(15).fill('.')), put = ([u, v], ch) => { g[v + R][u + R] = ch }, slots = { P: [], G: [], O: [], K: [], J: [] };
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) {
      let ch = rows[v + R][u + R]; if (land.big && (ch === 'T' || ch === 'x')) continue; if (ch === 'T' || ch === 'x') ch = '#'; const to = at(u, v);
      if (slots[ch]) { slots[ch].push({ u: to[0], v: to[1] }); ch = ch === 'G' && HIGH_G[problem] || BASE[ch] }
      else if (ch === '#') ch = pick(land.small); else if (ch === '+' && rnd() < .15) ch = '.'; else if (ch === '.' && rnd() < .05) ch = '+';
      put(to, ch);
    }
    if (land.big) for (let v = -R; v < R; v++) for (let u = -R; u < R; u++) if (rows[v + R][u + R] === 'T') {
      const four = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => at(u + a, v + b)), lead = [Math.min(...four.map(c => c[0])), Math.min(...four.map(c => c[1]))];
      for (const c of four) put(c, 'x'); put(lead, land.big);
    }
    return { map: g.map(r => r.join('')), slots };
  }
  /* the trodden short way, drawn on the ground: from the party to the guard, then to the high ground's foot · none in an ambush */
  function trail(map, from, stops) {
    const n = 2 * R + 1, out = Array(n * n).fill(0), id = (u, v) => (v + R) * n + u + R, open = (u, v) => Math.abs(u) <= R && Math.abs(v) <= R && '.+~I'.includes(map[v + R][u + R]);
    let at = from;
    for (const to of stops) {
      const prev = { [id(at.u, at.v)]: null }, q = [at]; let end = null;
      while (q.length && !end) { const c = q.shift(); if (Math.max(Math.abs(c.u - to.u), Math.abs(c.v - to.v)) <= 1) { end = c; break } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = c.u + a, v = c.v + b; if (open(u, v) && !(id(u, v) in prev)) { prev[id(u, v)] = c; q.push({ u, v }) } } }
      if (!end) continue; for (let c = end; c; c = prev[id(c.u, c.v)]) for (const [a, b] of [[0, 0], [1, 0], [0, 1]]) if (open(c.u + a, c.v + b)) out[id(c.u + a, c.v + b)] = 1; at = end;
    }
    return out;
  }
  const cache = {};
  function get(problem, seed, edge = 2, biome = 'forest') {
    if (!PIECES[problem]) return null; if (!LAND[biome]) biome = 'forest'; const id = problem + ':' + seed + ':' + edge + ':' + biome; if (cache[id]) return cache[id];
    const P = PIECES[problem], d = draw(problem, rng((+seed || 1) >>> 0), LAND[biome]), [hero, ...allies] = d.slots.P, flat = d.map.join('');
    return cache[id] = { id: 'tf-' + id, tactic: problem, seed: +seed, edge: +edge, name: P.name, hint: P.hint, biome, R, map: d.map, slots: d.slots, water: [...flat].map(c => c === 'W' ? 1 : 0), mat: [...flat].map(c => c === 'I' ? 2 : 0), trail: trail(d.map, hero, problem === 'ring' ? [] : [d.slots.G[0], d.slots.O[0]]), hero, allies, enemies: [], obj: { type: 'rout' } };
  }
  function fromQuery(q) { const m = /^(\w+):(\d+)(?::([123]))?$/.exec(q.get('tf') || ''); return m ? get(m[1], +m[2], +(m[3] || 2), q.get('biome') || 'forest') : null }

  /* ---------- who stands where ---------- */
  const GATE = ['forestBear', 'swampCroc', 'sandCrab', 'iceStag', 'thornHog', 'charger', 'sporeCap', 'slime', 'snowKobold', 'kobold', 'bandit'], LOOKOUT = ['rockApe', 'webSpinner', 'snowOwl', 'wisp', 'sporeCap'];   /* best first */
  const roleOf = k => LOOKOUT.indexOf(k) >= 0 && k !== 'sporeCap' ? 'lookout' : GATE.indexOf(k) >= 0 && GATE.indexOf(k) < 7 ? 'gate' : 'striker';
  /* hold = stands still until a foe is that near (or it is hurt) · the gate guard and the strikers share one post: whoever attacks the gate meets them all.
     The look-out stands alone, so the long way round takes it on its own.
     edge 1 (calm places): no look-out on the high ground, the gap is not guarded · 2 · 3 (dangerous places): the strikers start in cover */
  function place(sc, kinds) {
    const out = kinds.map(() => null), S = sc.slots, first = list => { for (const k of list) { const i = kinds.findIndex((x, j) => x === k && !out[j]); if (i >= 0) return i } return -1 };
    if (sc.edge > 1 && kinds.length > 1) { const g = first(GATE); if (g >= 0) out[g] = { ...S.G[0], hold: 4, post: 'pack', role: 'gate' }; const l = first(LOOKOUT); if (l >= 0) out[l] = { ...S.O[0], hold: 5, post: 'look', role: 'lookout' } }
    const spots = sc.edge > 2 ? [...S.J, ...S.K] : [...S.K, ...S.J]; if (sc.edge < 2) spots.push(...S.G);
    return out.map(p => p || (spots.length ? { ...spots.shift(), hold: sc.tactic === 'ring' ? 0 : 3, post: 'pack', role: 'striker' } : null));
  }

  /* ---------- teams: each one is a small combination, in the order they join ---------- */
  const FOREST_GAP = [
      ['webSpinner', 'wolf', 'wolf', 'sporeCap', 'bat'],      /* webs hold you, the wolves come round behind */
      ['bandit', 'webSpinner', 'bandit', 'bat', 'wolf'],      /* a road block under a web */
      ['sporeCap', 'wolf', 'wolf', 'webSpinner', 'bat']       /* poison in the gap: waiting costs blood */
    ], FOREST_LEDGE = [
      ['forestBear', 'sporeCap', 'bandit', 'wolf', 'bat'],    /* the bear knocks you off, the others wait below */
      ['bandit', 'webSpinner', 'wolf', 'bandit', 'sporeCap']  /* the same with bandits, where the bears are calm */
    ];
  const TEAMS = {
    forest: { choke: FOREST_GAP, ledge: FOREST_LEDGE, road: FOREST_GAP, mud: FOREST_GAP, bridge: FOREST_LEDGE, ring: FOREST_GAP },
    grass: [['charger', 'wolf', 'bandit', 'wolf', 'pest'], ['thornHog', 'bandit', 'charger', 'wolf', 'pest'], ['bandit', 'wolf', 'wolf', 'charger', 'thornHog']],                       /* the boar breaks the line, the wolves take the backs · thorns in the way, the others beside it */
    hills: [['rockApe', 'kobold', 'stoneScorpion', 'bandit', 'bat'], ['rockApe', 'bandit', 'bat', 'kobold', 'bat'], ['stoneScorpion', 'rockApe', 'kobold', 'kobold', 'bat']],             /* stones from above while the diggers hold the road */
    swamp: [['swampCroc', 'wisp', 'leech', 'slime', 'bat'], ['slime', 'wisp', 'bat', 'leech', 'swampCroc'], ['wisp', 'leech', 'leech', 'bat', 'swampCroc']],                             /* the crocodile drags you in, the leeches feed */
    snow: [['iceStag', 'snowOwl', 'frostWolf', 'frostWolf', 'snowKobold'], ['snowKobold', 'snowOwl', 'frostWolf', 'snowKobold', 'frostWolf'], ['snowOwl', 'frostWolf', 'frostWolf', 'iceStag', 'snowKobold']],   /* the owl puts one to sleep, the wolves go for the sleeper */
    sand: [['sandCrab', 'gull', 'sandCentipede', 'bandit', 'slime'], ['sandCrab', 'sandCentipede', 'gull', 'bandit', 'gull'], ['slime', 'bandit', 'sandCentipede', 'sandCrab', 'gull']], /* the crab's claw holds, the centipede poisons */
    ash: [['kobold', 'bat', 'bandit', 'kobold', 'bat'], ['bandit', 'kobold', 'bat', 'bandit', 'kobold']],
    stone: [['kobold', 'wolf', 'bandit', 'wolf', 'kobold'], ['bandit', 'wolf', 'wolf', 'kobold', 'bandit']],
    highland: [['snowKobold', 'bat', 'wolf', 'snowKobold', 'bat'], ['snowKobold', 'wolf', 'wolf', 'bat', 'snowKobold']]
  };
  /* which problems suit a land · a river hex asks for the bridge, a road hex for the road, an ambush now and then for the ring */
  const PROBLEMS = { forest: ['choke', 'ledge'], grass: ['choke', 'road'], hills: ['road', 'ledge', 'choke'], swamp: ['mud', 'choke'], snow: ['mud', 'ledge', 'choke'], sand: ['mud', 'road'], ash: ['choke', 'ledge'], stone: ['road', 'ledge'], highland: ['ledge', 'road'] };
/* how many fewer (−: more) monsters come where the ground or the kinds are already worth one (measured: tools/simulate-tactics.cjs, 25 Dec 2026) */
  const LESS = { forest: { ledge: 1 }, hills: { road: 1, choke: 1 }, sand: { mud: 1, road: 1, bridge: 1, ring: 1 }, swamp: { ring: 1, choke: 1, bridge: 1 }, snow: { choke: 1, mud: 1, ledge: 1 }, highland: { ledge: -1, road: -1 }, ash: { ledge: -1 } };
  function plan({ biome, foe, n, allowed, dang = .5, rnd = Math.random, river, road, ambush }) {
    if (!TEAMS[biome]) return null; const pick = l => l[Math.floor(rnd() * l.length)], ok = k => k === foe || allowed.includes(k), x = rnd();
    const wish = river && x < .7 ? 'bridge' : ambush && dang >= .35 && x > .75 ? 'ring' : road && x < .6 ? 'road' : null, tries = wish ? [[wish], PROBLEMS[biome]] : [PROBLEMS[biome]];
    let list = [], own = []; for (const problems of tries) { list = []; for (const problem of problems) for (const t of TEAMS[biome][problem] || (Array.isArray(TEAMS[biome]) ? TEAMS[biome] : [])) { const m = Math.max(2, Math.min(5, n - (LESS[biome]?.[problem] || 0))), k = t.filter(ok).slice(0, m); if (k.length === m) list.push({ problem, kinds: k }) } own = list.filter(y => y.kinds.includes(foe)); if (list.length) break }
    if (!list.length) return null; if (own.length) list = own;
    const t = pick(list), kinds = t.kinds.slice(); let i = kinds.indexOf(foe);
    if (i < 0) { i = kinds.findIndex(k => roleOf(k) === roleOf(foe)); if (i < 0) i = kinds.length - 1 }
    kinds.splice(i, 1); return { tf: t.problem + ':' + (1 + Math.floor(rnd() * 1e9)) + ':' + (dang < .35 ? 1 : dang < .7 ? 2 : 3), kinds: [foe, ...kinds] };
  }
  /* what is wrong with a field ([] = good): the scene rules of js/set-pieces.js + two ways that part in the middle + nobody is ganged up on in the first round */
  function check(sc) {
    const S = SP(), err = S.validate({ ...sc, enemies: [...sc.slots.G, ...sc.slots.O, ...sc.slots.K, ...sc.slots.J].map((p, i) => ({ id: 's' + i, ...p })) }); if (err.length) return err;
    const lev = (u, v) => S.cell(sc, u, v).level, key = (u, v) => u + ',' + v, goal = sc.slots.O[0], side = sc.tactic === 'ring' ? sc.slots.J[0] || sc.slots.K[0] : null, near = p => Math.abs(p.u - sc.hero.u) + Math.abs(p.v - sc.hero.v) <= 2 || Math.abs(p.u - goal.u) + Math.abs(p.v - goal.v) <= 3;
    const walk = (shut, goal = sc.slots.O[0]) => { const from = new Map([[key(sc.hero.u, sc.hero.v), null]]), q = [sc.hero]; for (const c of q) { if (c.u === goal.u && c.v === goal.v) { const path = []; for (let p = c; p; p = from.get(key(p.u, p.v))) path.push(p); return path }
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = c.u + a, v = c.v + b, d = lev(u, v) - lev(c.u, c.v); if (from.has(key(u, v)) || shut?.has(key(u, v)) || !S.walk(sc, u, v) || d > 1 || d < -2) continue; from.set(key(u, v), c); q.push({ u, v }) } } return null };
    /* close the short way (its middle or all of it, 3 or 5 cells wide): somebody must still get through, at least 3 cells away from it at some point */
    const one = walk(), away = path => Math.max(...path.map(p => Math.min(...one.map(q => Math.abs(p.u - q.u) + Math.abs(p.v - q.v))))); let two = null;
    for (const [from, to, w] of one ? [[0, 1, 1], [.4, .65, 1], [.4, .65, 2]] : []) { const shut = new Set(); for (const p of one.slice(Math.floor(one.length * from), Math.ceil(one.length * to))) for (let a = -w; a <= w; a++) for (let b = -w; b <= w; b++) { const c = { u: p.u + a, v: p.v + b }; if (!near(p) && Math.abs(a) + Math.abs(b) < 4 && !near(c)) shut.add(key(c.u, c.v)) } const t = walk(shut); if (t && away(t) >= 3) { two = t; break } }
    if (side && one) two = walk(null, side);   /* an ambush has no way round: the choice is which side to break through */
    if (!two) err.push('only one way through'); else sc.ways = [one, two];
    for (const p of [sc.hero, ...sc.allies]) for (const e of [...sc.slots.K, ...sc.slots.J, ...sc.slots.G, ...sc.slots.O]) if (Math.abs(p.u - e.u) + Math.abs(p.v - e.v) <= 5) err.push('a monster starts ' + (Math.abs(p.u - e.u) + Math.abs(p.v - e.v)) + ' cells from the party');
    return err;
  }
  const api = { get, fromQuery, place, plan, check, roleOf, PIECES, TEAMS, LAND, PROBLEMS };
  root.TacticFields = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
