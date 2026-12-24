/* v98.1632 · random fights with a PROBLEM (design: docs/TODO.md §48.17 · approved by the user 24 Dec 2026). First land: the forest.
   A tactic field is 15×15 cells, put together from hand-drawn pieces (front · problem · back), then mirrored / turned and dressed by a seed: many fields, always the same kind of question.
     choke = a tree line with one short guarded gap and one longer way round (mud or a detour)
     ledge = a short road on a shelf two levels up, where a heavy foe can knock you off, and a longer low road with cover
   The rules of the fight stay those of a normal fight; only the ground, the starting cells and the posts of the monsters come from here.
     TacticFields.plan({ biome, foe, n, allowed, dang, rnd }) → { tf, kinds } (js/world-map.js: the team, the met foe first) or null (no pieces for this land)
     TacticFields.fromQuery(params) → the scene of ?tf=<problem>:<seed>:<edge> · same shape as a scene of js/set-pieces.js (R · map · hero · allies)
     TacticFields.place(scene, kinds) → a starting cell and a post for each monster, by its role
   Tests: tools/test-tactic-fields.cjs · bots: node tools/simulate-tactics.cjs tf:choke · the look: node tools/check-battle-scene.cjs wild:forest::<seed>:choke */
(function (root) {
  'use strict';
  const SP = () => root.SetPieces || (typeof require === 'function' ? require('./set-pieces.js') : null), R = 7;
  /* piece letters: T = big tree (2×2, its other three cells are x) · # = rock, bush or log · + cover · ~ mud · 1 2 = height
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
    }
  };
  const BASE = { P: '.', G: '.', K: '.', J: '+', O: '2' }, HIGH_G = { ledge: '2' };
  const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };

  function draw(problem, rnd) {
    const pick = l => l[Math.floor(rnd() * l.length)], P = PIECES[problem], rows = [...TREELINE, ...(P.whole ? pick(P.whole) : [...pick(P.back), ...pick(P.mid)]), ...pick(FRONT)];
    const flip = rnd() < .5, turn = rnd() < .5, at = (u, v) => { const a = flip ? -u : u; return turn ? [v, a] : [a, v] };   /* the party always starts on a side near the camera */
    const g = Array.from({ length: 15 }, () => Array(15).fill('.')), put = ([u, v], ch) => { g[v + R][u + R] = ch }, slots = { P: [], G: [], O: [], K: [], J: [] };
    for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) {
      let ch = rows[v + R][u + R]; if (ch === 'T' || ch === 'x') continue; const to = at(u, v);
      if (slots[ch]) { slots[ch].push({ u: to[0], v: to[1] }); ch = ch === 'G' && HIGH_G[problem] || BASE[ch] }
      else if (ch === '#') ch = pick(['#', 'a', 'a', 'e']); else if (ch === '+' && rnd() < .15) ch = '.'; else if (ch === '.' && rnd() < .05) ch = '+';
      put(to, ch);
    }
    for (let v = -R; v < R; v++) for (let u = -R; u < R; u++) if (rows[v + R][u + R] === 'T') {
      const four = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => at(u + a, v + b)), lead = [Math.min(...four.map(c => c[0])), Math.min(...four.map(c => c[1]))];
      for (const c of four) put(c, 'x'); put(lead, 'A');
    }
    return { map: g.map(r => r.join('')), slots };
  }
  const cache = {};
  function get(problem, seed, edge = 2) {
    if (!PIECES[problem]) return null; const id = problem + ':' + seed + ':' + edge; if (cache[id]) return cache[id];
    const P = PIECES[problem], d = draw(problem, rng((+seed || 1) >>> 0)), [hero, ...allies] = d.slots.P;
    return cache[id] = { id: 'tf-' + id, tactic: problem, seed: +seed, edge: +edge, name: P.name, hint: P.hint, biome: 'forest', R, map: d.map, slots: d.slots, hero, allies, enemies: [], obj: { type: 'rout' } };
  }
  function fromQuery(q) { const m = /^(\w+):(\d+)(?::([123]))?$/.exec(q.get('tf') || ''); return m ? get(m[1], +m[2], +(m[3] || 2)) : null }

  /* ---------- who stands where ---------- */
  const GATE = ['forestBear', 'sporeCap', 'bandit'], LOOKOUT = ['webSpinner', 'sporeCap'];   /* best first */
  const roleOf = k => k === 'forestBear' ? 'gate' : k === 'webSpinner' ? 'lookout' : k === 'sporeCap' ? 'gate' : 'striker';
  /* hold = stands still until a foe is that near (or it is hurt) · the gate guard and the strikers share one post: whoever attacks the gate meets them all.
     The look-out stands alone, so the long way round takes it on its own.
     edge 1 (calm places): no look-out on the high ground, the gap is not guarded · 2 · 3 (dangerous places): the strikers start in cover */
  function place(sc, kinds) {
    const out = kinds.map(() => null), S = sc.slots, first = list => { for (const k of list) { const i = kinds.findIndex((x, j) => x === k && !out[j]); if (i >= 0) return i } return -1 };
    if (sc.edge > 1 && kinds.length > 1) { const g = first(GATE); if (g >= 0) out[g] = { ...S.G[0], hold: 4, post: 'pack', role: 'gate' }; const l = first(LOOKOUT); if (l >= 0) out[l] = { ...S.O[0], hold: 5, post: 'look', role: 'lookout' } }
    const spots = sc.edge > 2 ? [...S.J, ...S.K] : [...S.K, ...S.J]; if (sc.edge < 2) spots.push(...S.G);
    return out.map(p => p || (spots.length ? { ...spots.shift(), hold: 3, post: 'pack', role: 'striker' } : null));
  }

  /* ---------- teams: each one is a small combination, in the order they join ---------- */
  const TEAMS = {
    choke: [
      ['webSpinner', 'wolf', 'wolf', 'sporeCap', 'bat'],      /* webs hold you, the wolves come round behind */
      ['bandit', 'webSpinner', 'bandit', 'bat', 'wolf'],      /* a road block under a web */
      ['sporeCap', 'wolf', 'wolf', 'webSpinner', 'bat']       /* poison in the gap: waiting costs blood */
    ],
    ledge: [
      ['forestBear', 'sporeCap', 'bandit', 'wolf', 'bat'],    /* the bear knocks you off, the others wait below */
      ['bandit', 'webSpinner', 'wolf', 'bandit', 'sporeCap']  /* the same with bandits, where the bears are calm */
    ]
  };
  /* the shelf is itself worth a monster to them (bots, 24 Dec 2026: nearest-foe play won 53 % there against 91 % at the gap), so a ledge team is one smaller */
  function plan({ biome, foe, n, allowed, dang = .5, rnd = Math.random }) {
    if (biome !== 'forest') return null; const pick = l => l[Math.floor(rnd() * l.length)], ok = k => k === foe || allowed.includes(k);
    let list = []; for (const [problem, teams] of Object.entries(TEAMS)) for (const t of teams) { const m = problem === 'ledge' && n > 2 ? n - 1 : n, k = t.filter(ok).slice(0, m); if (k.length === m) list.push({ problem, kinds: k }) }
    if (!list.length) return null; const own = list.filter(x => x.kinds.includes(foe)); if (own.length) list = own;
    const t = pick(list), kinds = t.kinds.slice(); let i = kinds.indexOf(foe);
    if (i < 0) { i = kinds.findIndex(k => roleOf(k) === roleOf(foe)); if (i < 0) i = kinds.length - 1 }
    kinds.splice(i, 1); return { tf: t.problem + ':' + (1 + Math.floor(rnd() * 1e9)) + ':' + (dang < .35 ? 1 : dang < .7 ? 2 : 3), kinds: [foe, ...kinds] };
  }
  /* what is wrong with a field ([] = good): the scene rules of js/set-pieces.js + two ways that share no cell + nobody is ganged up on in the first round */
  function check(sc) {
    const S = SP(), err = S.validate({ ...sc, enemies: [...sc.slots.G, ...sc.slots.O, ...sc.slots.K, ...sc.slots.J].map((p, i) => ({ id: 's' + i, ...p })) }); if (err.length) return err;
    const lev = (u, v) => S.cell(sc, u, v).level, key = (u, v) => u + ',' + v, goal = sc.slots.O[0], near = p => Math.abs(p.u - sc.hero.u) + Math.abs(p.v - sc.hero.v) <= 2 || Math.abs(p.u - goal.u) + Math.abs(p.v - goal.v) <= 2;
    const walk = shut => { const from = new Map([[key(sc.hero.u, sc.hero.v), null]]), q = [sc.hero]; for (const c of q) { if (c.u === goal.u && c.v === goal.v) { const path = []; for (let p = c; p; p = from.get(key(p.u, p.v))) path.push(p); return path }
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = c.u + a, v = c.v + b, d = lev(u, v) - lev(c.u, c.v); if (from.has(key(u, v)) || shut?.has(key(u, v)) || !S.walk(sc, u, v) || d > 1 || d < -2) continue; from.set(key(u, v), c); q.push({ u, v }) } } return null };
    const one = walk(), shut = new Set(); for (const p of one || []) if (!near(p)) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (!near({ u: p.u + a, v: p.v + b })) shut.add(key(p.u + a, p.v + b));
    const two = one && walk(shut); if (!two) err.push('only one way through'); else sc.ways = [one, two];
    for (const p of [sc.hero, ...sc.allies]) for (const e of [...sc.slots.K, ...sc.slots.J, ...sc.slots.G, ...sc.slots.O]) if (Math.abs(p.u - e.u) + Math.abs(p.v - e.v) <= 5) err.push('a monster starts ' + (Math.abs(p.u - e.u) + Math.abs(p.v - e.v)) + ' cells from the party');
    return err;
  }
  const api = { get, fromQuery, place, plan, check, roleOf, PIECES, TEAMS };
  root.TacticFields = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
