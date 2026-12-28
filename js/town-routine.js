/* v98.1711 · TOWN ROUTINE (user, 27 Dec 2026: "ชาวเมืองเดินกันมั่ว ควรมีกิจวัตร และเดินแบบมีเป้าหมายแต่ละช่วงเวลา").
   What an unnamed townsperson does at each hour, and where he walks to do it. Nobody walks to a random patch of ground: every walk ends at a thing or a door, and he faces it and stays a while.
     who     his trade comes from the picture he has (BODY: a broom sweeps, a lamp pole lights lamps) or, in the other realms, from his role (ROLE)
     when    day(p) → his blocks [from, to, act]; everybody has his own small shift, so the town does not move as one man
     where   SPOTS of the map: wells, stalls, garden beds, chopping blocks, benches, lamps, boards, quays, doors … (js/town3d/spots.js reads them from the 3D town's own plan) ·
             his home and his place of work stay the same all day long; for the rest (which stall, which well, whom to talk to) he takes one near, a little rather one near the hero, so the hero's street stays alive
     meet    people who meet stand together in twos and threes, face each other and talk
   A spot is kept for one person at a time. Presentation only: no rules, no saves. Pure (no DOM): tools/test-town-routine.cjs.
   API: TownRoutine.create({ spots, cell, hero(), blocked(u,v), heart, rain() }) → { add(n), next(n, hour), leave(n), square(n), due(n, hour), line(n), spots }  · used by js/town-npcs.js (folkStep, folkSay) */
(function (root) {
  'use strict';
  /* act of work → the kinds of spot where it is done, in the order he likes them */
  const J = (work, o = {}) => ({ work, ...o });
  const JOBS = {
    garden: J(['garden']), pick: J(['garden', 'sell'], { early: 1 }), animals: J(['animal', 'water', 'deliver'], { early: 1 }), wash: J(['wash', 'water']), sew: J(['shop', 'sell', 'seat']),
    sell: J(['sell', 'goods']), scholar: J(['hall', 'board', 'seat']), teach: J(['hall', 'deliver']), inn: J(['inn', 'water', 'stall'], { early: 1 }), house: J(['house', 'water', 'stall', 'garden']),
    play: J(['square', 'inn']), carry: J(['goods', 'deliver'], { fast: 1.08 }), courier: J(['deliver', 'deliver', 'board'], { fast: 1.15 }), sweep: J(['road']), wood: J(['wood', 'goods']), craft: J(['wood', 'deliver', 'shop']),
    forge: J(['forge', 'goods']), quay: J(['quay', 'goods', 'sell'], { early: 1 }), mill: J(['farm', 'goods', 'deliver'], { early: 1 }), lamps: J(['lamp'], { night: 1 }), guard: J(['gate', 'guard', 'road'], { watch: 1 }), shrine: J(['temple', 'garden', 'water']), cart: J(['cart', 'animal', 'goods'], { early: 1 })
  };
  const BODY = { librarian: 'scholar', dairymaid: 'animals', laundress: 'wash', gardener: 'garden', tailor: 'sew', picker: 'pick', marta: 'inn', mother: 'house', mira: 'teach', fiddler: 'play', potter: 'sell', lacemaker: 'sew', carrier: 'carry',
    cobbler: 'sew', sweeper: 'sweep', courier: 'courier', scribe: 'scholar', carpenter: 'craft', lamplighter: 'lamps', ken: 'wood', cook: 'inn', joe: 'quay', shep: 'animals', tom: 'craft', gus: 'forge', mason: 'carry', collier: 'forge', cooper: 'carry', bryn: 'mill' };
  const ROLE = { 'คนตากปลา': 'quay', 'คนทำเกลือ': 'carry', 'เภสัชกร': 'sell', 'นายหน้า': 'courier', 'พ่อค้าสภา': 'scholar', 'ลูกเรือ': 'quay', 'คนงานท่า': 'carry', 'พรานขนสัตว์': 'sell', 'คนลากเลื่อน': 'cart', 'คนตีระฆัง': 'shrine', 'ช่างหิน': 'craft', 'ทหารรักษาการณ์': 'guard',
    'ชาวประมงน้ำจืด': 'quay', 'เสมียนท่า': 'scholar', 'คนเรือ': 'quay', 'คนเก็บค่าผ่าน': 'guard', 'คนคุมโซ่': 'quay', 'ช่างเรือ': 'craft', 'พ่อค้าคาราวาน': 'sell', 'คนคุมสัญญา': 'scholar', 'คนเลี้ยงสัตว์ลาก': 'cart', 'ช่างล้อ': 'craft', 'ผู้คุ้มกันคาราวาน': 'guard',
    'ชาวนาข้าว': 'garden', 'คนทำไร่องุ่น': 'pick', 'คนทำไวน์': 'inn', 'ผู้ดูแลศาลเจ้า': 'shrine', 'คนดูแลยุ้ง': 'mill', 'คนเรือขนส่ง': 'quay' };
  /* doors he goes in at (the rest are things in the open) → kinds of building, best first */
  const DOORS = { inn: ['inn'], hall: ['hall', 'guild', 'temple', 'shop'], shop: ['shop', 'market', 'warehouse', 'bakery'], temple: ['temple', 'healer'], farm: ['farm', 'work', 'bakery', 'warehouse'], house: ['house'] };
  const ELSE = { wash: 'water', animal: 'garden', quay: 'goods', cart: 'goods', sell: 'goods', forge: 'goods', wood: 'goods', guard: 'road', gate: 'road', lamp: 'road', garden: 'water', board: 'square', seat: 'square', goods: 'stall', stall: 'square', water: 'square', road: 'square' };   /* a map without the thing: the next best */
  const STAY = { garden: [16, 34], sell: [30, 60], stall: [8, 16], water: [7, 13], wash: [20, 40], wood: [18, 36], forge: [18, 36], goods: [10, 22], animal: [14, 28], quay: [18, 38], road: [5, 10], lamp: [3, 6], board: [8, 14], seat: [20, 40], cart: [12, 24], gate: [20, 40], guard: [14, 28], square: [14, 28], deliver: [4, 7], in: [18, 45] };   /* seconds (1 second = 1 minute of the game) */
  const EMO = { garden: '🌱', sell: '💰', stall: '💰', water: '💧', wash: '💧', wood: '🔨', forge: '🔨', goods: '📦', animal: '🌾', quay: '🐟', road: '🍂', lamp: '🔥', board: '📜', deliver: '📦', cart: '📦', seat: '😌', square: '🎵' };
  /* small talk that fits what he is doing (drafts; Arze may change any of them) · never more than 30 letters */
  const LINES = {
    water: ['ตักน้ำให้เต็มถังก่อน', 'น้ำวันนี้ใสดีจัง'], wash: ['ซักอีกผืนก็เสร็จแล้ว'], garden: ['โตไว ๆ นะเจ้าผักน้อย', 'ต้องถอนหญ้าอีกแล้ว'], stall: ['ลดให้อีกหน่อยได้ไหม', 'อันนี้ของใหม่หรือเปล่า'], sell: ['แวะดูของก่อนได้นะ', 'เหลือไม่กี่ชิ้นแล้วนะ'],
    wood: ['ไม้ท่อนนี้แข็งจริง'], forge: ['ถ่านใกล้หมดแล้ว'], goods: ['นับอีกทีดีกว่า ครบไหม', 'ของหนักกว่าที่คิดแฮะ'], animal: ['กินเยอะ ๆ นะ'], quay: ['ตรวจเชือกอีกทีดีกว่า'], road: ['กวาดตรงนี้อีกหน่อยก็เสร็จ'], lamp: ['จุดโคมก่อนฟ้ามืด'], board: ['มีประกาศใหม่ไหมนะ'], deliver: ['มีของมาส่ง!', 'หลังนี้ใช่ไหมนะ']
  };
  const CHAT = [['เมื่อคืนหลับดีไหม', 'ดีกว่าคืนก่อนเยอะเลย'], ['เย็นนี้ว่างไหม', 'ว่างสิ แล้วเจอกันนะ'], ['ตลาดวันนี้มีอะไรน่าซื้อ', 'ไปดูเองสิ ของเยอะเลย'], ['งานเสร็จแล้วหรือ', 'เหลืออีกนิดเดียว'], ['เจ้าดูเหนื่อย ๆ นะ', 'พักเดี๋ยวก็หายแล้ว'], ['ที่บ้านสบายดีไหม', 'สบายดี ขอบใจนะ']];
  const hash = (s, k = 0) => { let h = 2166136261 ^ k; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296 };

  /* his day: [from, to, act] · acts: home · work · water · shop (stalls, then the goods go home) · eat · meet · tavern · pray · sleep */
  function day(p) {
    const r = k => hash(p.id, k), s = (r(1) - .5) * 1.2, j = JOBS[p.job], chore = r(2) < .45 ? 'water' : r(2) < .75 ? 'shop' : 'pray', late = r(3) < .35;
    let D;
    if (j.night) D = [[0, 1, 'work'], [1, 4.5, 'sleep'], [4.5, 6.5, 'work'], [6.5, 11 + s, 'sleep'], [11 + s, 13, 'eat'], [13, 15, 'shop'], [15, 17, 'meet'], [17, 24, 'work']];   /* the lamps are lit from 17:00 and put out before sunrise */
    else if (j.watch && r(4) < .4) D = [[0, 5.5, 'work'], [5.5, 13 + s, 'sleep'], [13 + s, 15, 'eat'], [15, 18, 'meet'], [18, 24, 'work']];   /* night watch */
    else { const w = (j.early ? 5.2 : 6.6) + s, c = w + .9; D = [[0, w - .4, 'sleep'], [w - .4, w, 'home'], [w, c, chore], [c, 11.8 + s / 2, 'work'], [11.8 + s / 2, 12.9 + s / 2, r(5) < .6 ? 'eat' : 'meet'], [12.9 + s / 2, 16.4 + s, 'work'], [16.4 + s, 17.4 + s, r(6) < .6 ? 'shop' : 'water'], [17.4 + s, 19 + s, 'meet'], [19 + s, (late ? 22.6 : 20) + s, late ? 'tavern' : 'home'], [(late ? 22.6 : 20) + s, 24, 'sleep']] }
    return D;
  }
  const actAt = (p, h) => (p.day.find(([a, b]) => h >= a && h < b) || p.day[p.day.length - 1]);

  function create(o) {
    const M = o.cell || 1, spots = o.spots, by = {}, taken = new Map(), P = new Map(), groups = new Map(), blocked = o.blocked || (() => false), heart = o.heart || { u: 0, v: 0 }, rnd = o.random || Math.random;
    spots.forEach((s, i) => { s.i = i; (by[s.kind] ||= []).push(s) });
    const dist = (a, b) => Math.hypot(a.u - b.u, a.v - b.v) * M, hero = () => o.hero?.() || heart, free = (s, id) => !taken.has(s) || taken.get(s) === id, span = ([a, b]) => a + rnd() * (b - a);
    const doors = kinds => { for (const k of kinds) { const L = (by.door || []).filter(s => s.of === k); if (L.length) return L } return [] };
    const things = k => { for (let i = 0; k && i < 5; i++, k = ELSE[k]) if (by[k]?.length) return by[k]; return by.square || by.door || [] };
    /* nearest-ish free spot of a list: near him, a little rather near the hero */
    function choose(L, n, { min = 0, near = 1, bias = .6, jitter = 22, not } = {}) { let best = null, bs = 1e9; const h = hero(); for (const s of L) { if (s === not || !free(s, n.id)) continue; const d = dist(s, n); if (d < min) continue; const v = d * near + dist(s, h) * bias + rnd() * jitter; if (v < bs) { bs = v; best = s } } return best }
    // Stable work sites across the whole map. Never discard the outer half of town.
    const far = (L, r, id) => L.length ? L[Math.floor(hash(id, r) * L.length)] : null;
    // A chat needs a second person, but a full group should not attract a crowd.
    const central = s => dist(s, heart) < 14;
    function gatheringPlaces(L, n) {
      const available = L.filter(s => free(s, n.id));
      let downtown = 0;
      for (const g of groups.values()) if (central(g.spot)) downtown++;
      const local = available.filter(s => downtown < 2 || !central(s));
      const options = local.length ? local : available;
      const apart = options.filter(s => {
        for (const g of groups.values()) if (dist(s, g.spot) < 8) return false;
        return true;
      });
      return apart.length ? apart : options;
    }

    function add(n) {
      const L = root.TownFolk?.LOOKS.find(l => l.id === n.look?.sprite), job = ROLE[n.role] || BODY[L?.recipe?.body] || BODY[n.look?.sprite] || ['house', 'sell', 'carry', 'garden'][Math.floor(hash(n.id, 9) * 4)];
      const p = { id: n.id, job, homeSpot: null, base: {}, k: 0, bag: 0 }; p.day = day(p);
      const H = [...(by.door || []).filter(s => s.of === 'house' && s.free)], near = [...doors(['inn']), ...doors(['shop']), ...doors(['market']), ...doors(['bakery']), ...doors(['guild'])], all = [...H, ...near, ...(H.length > 6 ? near.slice(0, 2) : [])];   /* some live where they work: at the inn, over the shop */
      p.homeSpot = all.length ? all[Math.floor(hash(n.id, 11) * all.length)] : null;
      P.set(n.id, p); return p;
    }
    const of = n => P.get(n.id) || add(n);
    function leave(n) { const p = P.get(n.id); if (!p) return; if (p.at) { if (taken.get(p.at) === n.id) taken.delete(p.at); p.at = null } const g = p.group; if (g) { g.ids = g.ids.filter(x => x !== n.id); if (!g.ids.length) { groups.delete(g.key); if (taken.get(g.spot) === g) taken.delete(g.spot) } p.group = null } p.here = false }
    const goTo = (n, p, s, kind, extra = {}) => { taken.set(s, n.id); p.at = s; p.kind = kind; return { u: s.u, v: s.v, fu: s.fu, fv: s.fv, kind, stay: span(STAY[kind] || STAY.square), ...extra } };
    const enter = (n, p, s, stay = span(STAY.in)) => { p.at = null; p.kind = 'in'; return { u: s.u, v: s.v, room: s.id, kind: 'in', stay } };

    /* two or three people who stand together · s.slots = where they stand (made once, only on free ground) */
    function slots(s) { if (s.slots) return s.slots; const r = Math.max(.62, .47 * 1.15) / M, out = [], c = { u: s.u, v: s.v }; for (let a0 = 0; a0 < 6 && out.length < 3; a0++) { out.length = 0; for (let k = 0; k < 3; k++) { const a = a0 * .35 + k * Math.PI * 2 / 3, q = { u: c.u + Math.cos(a) * r, v: c.v + Math.sin(a) * r, fu: c.u, fv: c.v }; if (!blocked(q.u, q.v)) out.push(q) } } return s.slots = out }
    function meet(n, p, { within = null, stay = [20, 45], max = 3 } = {}) {
      let g = null, bd = 1e9; for (const x of groups.values()) { if (x.ids.length >= Math.min(x.size, max) || within && !within(x.spot)) continue; const d = dist(x.spot, n) + (x.ids.length === 1 ? 0 : 14); if (d < 45 && d < bd) { bd = d; g = x } }
      if (!g) { const L = [...(by.seat || []), ...(by.square || []), ...(by.water || [])].filter(s => (!within || within(s)) && slots(s).length >= 2), s = choose(within ? L : gatheringPlaces(L, n), n, { bias: within ? 1 : .06, jitter: 26 }); if (!s) return null;
        g = { key: s.i, spot: s, size: slots(s).length < 3 || rnd() < .6 ? 2 : 3, ids: [], use: [] }; groups.set(g.key, g); taken.set(s, g) }
      const S = slots(g.spot), used = new Set(g.ids.map(i => P.get(i)?.slot)), i = S.findIndex((q, k) => !used.has(k)); p.slot = i; p.group = g; g.ids.push(n.id); p.kind = 'meet'; const q = S[i]; return { ...q, kind: 'meet', stay: span(stay) };
    }

    function work(n, p, night) {
      const j = JOBS[p.job], k = j.work; let kind = k[0];
      if (j.night && !night && p.job === 'lamps') kind = 'lamp';
      else if (k.length > 1 && p.k % 3 === 2) kind = k[1 + Math.floor(rnd() * (k.length - 1))];   /* most of the time his first work, now and then what goes with it */
      p.k++;
      if (kind === 'deliver') { const s = choose((by.door || []).filter(s => s.id !== p.homeSpot?.id && free(beside(s), n.id)), n, { min: 8, near: .7, bias: .8, jitter: 26 }); if (!s) return null; const q = beside(s); return goTo(n, p, q, 'deliver', rnd() < .25 ? { then: s } : {}) }
      if (DOORS[kind]) { if (kind === 'house' && p.homeSpot) return enter(n, p, p.homeSpot, span([14, 32])); const L = doors(DOORS[kind]), s = p.base[kind] ||= far(L, 21, p.id); return s ? enter(n, p, s) : null }
      const L = things(kind), real = L[0]?.kind || kind; if (kind === 'road' || kind === 'lamp') { const s = choose(L, n, { min: 3, bias: .15, jitter: 9 }); return s && goTo(n, p, s, real) }
      if (kind !== k[0]) { const s = choose(L, n, { min: 1, bias: .8 }); if (s) return goTo(n, p, s, real) }   /* what goes with his work: the nearest will do */
      const base = p.base[kind] ||= far(L, 22, p.id); if (!base) return null; const at = { id: n.id, u: base.u, v: base.v }, s = choose(L, at, { bias: 0, jitter: 12, not: p.last }) || choose(L, n); if (s) p.last = s; return s && goTo(n, p, s, real);   /* the beds, crates or stalls round his own place */
    }
    /* the caller stands beside a door, not on it: the way in stays clear */
    function beside(s) { if (s.side) return s.side; const r = 1.1 / M; let q = null; for (let k = 0; k < 8 && !q; k++) { const a = k * Math.PI / 4 + .4, u = s.u + Math.cos(a) * r, v = s.v + Math.sin(a) * r; if (!blocked(u, v)) q = { u, v } } q ||= { u: s.u, v: s.v }; return s.side = { ...q, fu: s.cu ?? s.u, fv: s.cv ?? s.v, kind: 'deliver' } }

    /* where he goes next, and how long he stays there · null = nothing to do just now (he waits where he is) */
    function next(n, hour) {
      const p = of(n), was = p.then; leave(n); p.then = null; const [, end, act0] = actAt(p, hour), night = hour >= 20.5 || hour < 5.5, wet = (o.rain?.() || 0) > .3; let act = act0;
      // On first placement the caller supplies (0, 0) for everyone. Route from
      // each person's own home instead. Later walks start from their actual feet.
      if (!p.act && p.homeSpot) n = { id: n.id, u: p.homeSpot.u, v: p.homeSpot.v };
      p.act = act; p.until = end;
      if (was) return enter(n, p, was, span([8, 18]));
      if (wet && (act === 'meet' || act === 'shop') && rnd() < .7) act = rnd() < .5 ? 'eat' : 'home';   /* rain: the talk goes on under a roof */
      const home = () => p.homeSpot ? enter(n, p, p.homeSpot, Math.max(20, (end - hour) * 60)) : null, inn = () => doors(DOORS.inn)[0];
      let g = null;
      if (act === 'sleep' || act === 'home') g = home();
      else if (act === 'work') g = work(n, p, night);
      else if (act === 'water') { if (p.bag) { p.bag = 0; g = p.homeSpot && enter(n, p, p.homeSpot, span([10, 20])) } else { const s = choose(things('water'), n, { bias: .3 }); p.bag = 1; g = s && goTo(n, p, s, s.kind) } }
      else if (act === 'shop') { if (p.bag >= 2) { p.bag = 0; g = p.homeSpot && enter(n, p, p.homeSpot, span([10, 20])) } else { const s = choose(things('stall'), n, { min: 1, bias: .8 }); p.bag++; g = s && goTo(n, p, s, s.kind) } }
      else if (act === 'pray') { const s = doors(['temple'])[0]; g = p.bag || !s ? work(n, p, night) : (p.bag = 1, enter(n, p, s)) }
      else if (act === 'eat') { const s = inn(), r = rnd(); g = s && r < .45 ? enter(n, p, s, span([25, 50])) : r < .75 ? meet(n, p) : p.homeSpot && dist(p.homeSpot, n) < 40 ? enter(n, p, p.homeSpot, span([20, 45])) : meet(n, p) }
      else if (act === 'tavern') { const s = inn(); g = s && rnd() < .8 ? enter(n, p, s, span([40, 110])) : meet(n, p) }
      else if (act === 'meet') { g = p.k++ % 3 === 2 ? (s => s && goTo(n, p, s, s.kind))(choose(things('board'), n)) : meet(n, p) }
      return g || work(n, p, night) || home();
    }
    /* the hour of his next thing has come: he does not wait for the end of a long stay */
    const due = (n, hour) => { const p = P.get(n.id); return !!p?.act && actAt(p, hour)[2] !== p.act };
    /* a person of the story whose hour says "the square": he takes a place there (a bench, the fountain, a stall) alone or with somebody, instead of pacing about */
    function square(n) { const p = P.get(n.id) || (P.set(n.id, { id: n.id, named: true, base: {}, k: 0 }), P.get(n.id)), near = s => dist(s, heart) < 15; leave(n);
      const L = [...(by.stall || []), ...(by.board || []), ...(by.water || [])].filter(near), s = rnd() < .35 && choose(L, n, { bias: 0, jitter: 30 }); if (s) return goTo(n, p, s, s.kind, { stay: span([18, 40]) });
      return meet(n, p, { within: near, stay: [30, 70] }) }
    const arrive = n => { const p = P.get(n.id); if (p) p.here = true };
    const mates = n => { const p = P.get(n.id); return p?.group && p.here ? p.group.ids.filter(i => i !== n.id && P.get(i)?.here) : [] };
    const talking = n => mates(n).length > 0;
    const mine = p => p.kind !== 'road' || p.job === 'sweep';   /* a guard on the road is not sweeping it */
    function line(n, r = rnd(), period = 'day') { const p = P.get(n.id); if (!p?.here || !mine(p) || p.kind === 'lamp' && period !== 'evening') return null; const L = LINES[p.kind]; return L ? L[Math.floor(r * L.length) % L.length] : null }
    return { add: of, next, due, leave, square, arrive, mates, talking, line, emo: n => { const p = P.get(n.id); return p?.here && mine(p) ? EMO[p.kind] || null : null }, fast: n => JOBS[P.get(n.id)?.job]?.fast || 1, person: id => P.get(id), sleeps: (n, h) => ['sleep', 'home'].includes(actAt(of(n), h)[2]), spots, by, groups };
  }
  /* a page without a 3D plan: the doors and the square are all there is */
  function fromPlaces(L, door, heart, blocked, kindOf = id => id) {
    const out = L.filter(o => o.id !== 'square').map(o => ({ kind: 'door', of: /^npc/.test(o.id) ? 'house' : kindOf(o.id, o.name), id: o.id, ...door(o) }));
    for (let r = 3; r <= 7; r += 2) for (let a = 0; a < 8; a++) { const q = { u: heart.u + Math.cos(a * Math.PI / 4 + r) * r, v: heart.v + Math.sin(a * Math.PI / 4 + r) * r }; if (!blocked(q.u, q.v)) out.push({ kind: 'square', ...q, fu: heart.u, fv: heart.v }) }
    return out;
  }
  root.TownRoutine = { create, fromPlaces, day, actAt, JOBS, BODY, ROLE, LINES, CHAT, EMO, STAY };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TownRoutine;
})(typeof window !== 'undefined' ? window : globalThis);
