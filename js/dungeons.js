/* v98.1725 · ดันเจียนข้างทาง: ข้อมูลของแต่ละแห่ง กับกติกาการเดินสำรวจ (ไม่มีภาพ ใช้กับ node ได้)
   ห้อง = ฉากใน js/set-pieces.js · เดินและสลับเป็นสู้ใน js/dungeon-walk.js · หน้าทดลอง dungeon-trial.html (js/dungeon-trial.js)
   ค่าทั้งหมดใน RULES และทองในหีบเป็น "ข้อเสนอ" รอผู้สร้างยืนยัน ยังไม่ใช้ในเกมจริง
     room.exits   ช่องที่พาไปห้องอื่น (to = ลำดับห้อง · -1 = ออกจากถ้ำ)
     room.chests  หีบบนช่องที่เดินไม่ได้ เปิดจากช่องข้าง ๆ
     room.camp    กองไฟ พักได้ครั้งเดียว
     room.dens    ที่ซ่อนของฝูง: ตาวาวขึ้นตรงนี้ก่อน แล้วศัตรูออกมาจากตรงนั้น
     room.lair    ศัตรูยืนรออยู่แล้ว: เตือนเมื่อเข้าใกล้ warn ช่อง เริ่มสู้เมื่อเข้าใกล้ wake ช่อง
   เทสต์: tools/test-dungeons.cjs */
(function (root) {
  'use strict';
  const RULES = {
    maxFights: 2,        // ศึกระหว่างทางมากสุดต่อรอบ (ไม่นับบอส)
    chance: .7,          // โอกาสที่ห้องหนึ่งมีฝูงซุ่มอยู่
    from: 9, to: 17,     // เดินกี่ช่องในห้องกว่าฝูงจะออกมา
    signFar: 6,          // สัญญาณแรก (เสียง) ก่อนฝูงออกมากี่ช่อง
    signNear: 3,         // สัญญาณที่สอง (ตาวาว) ก่อนฝูงออกมากี่ช่อง
    rest: .3,            // กองไฟฟื้นเลือดกี่ส่วนของเลือดเต็ม
    fallen: .25          // เพื่อนที่ล้มลุกขึ้นมาหลังศึกด้วยเลือดกี่ส่วน (เท่ากับกติกาบนแผนที่โลก)
  };
  const PLACES = {
    /* v98.1815 · a place only walked in: nobody lies in wait. people = who stands there (closed cells), looks = js/town-folk-kit.js. Who is there today and what they say comes in run.people { id: คำที่พูด } (js/quests-class.js) */
    guild: {
      id: 'guild', name: 'ลานหลังสมาคม', calm: true, reward: 0,
      rooms: [{ scene: 'sealYard', name: 'เดินไปหาครูของสายที่อยากลอง', biome: 'grass', poi: 'town', chests: [], dens: [], signs: [],
        exits: [{ to: -1, name: 'กลับไปที่เคาน์เตอร์', cells: [{ u: 3, v: 4 }, { u: 4, v: 4 }, { u: 5, v: 4 }] }],
        people: [
          { id: 'warrior', u: -4, v: 2, name: 'ครูสาย Warrior', flip: true, folk: { body: 'courier', head: 'undercut', dress: 'madder', hair: 'chestnut' } },
          { id: 'mage', u: -4, v: -1, name: 'ครูสาย Mage', flip: true, folk: { body: 'scribe', head: 'updo', dress: 'wine', hair: 'm-brown' } },
          { id: 'guardian', u: -3, v: -3, name: 'ครูสาย Guardian', folk: { body: 'ken', head: 'bandana', dress: 'navy', tone: 'brown' } },
          { id: 'rogue', u: -1, v: -4, name: 'ครูสาย Rogue', folk: { body: 'lamplighter', head: 'puffs', dress: 'slate', tone: 'fair', hair: 'm-black' } },
          { id: 'ranger', u: 2, v: -4, name: 'ครูสาย Ranger', folk: { body: 'shep', head: 'redbeard', dress: 'forest', tone: 'tan' } }
        ] }]
    },
    den: {
      id: 'den', name: 'ถ้ำจ่าฝูง', reward: 120,
      rooms: [
        { scene: 'denMouth', name: 'ปากถ้ำ', biome: 'forest',
          exits: [{ to: -1, name: 'ออกจากถ้ำ', cells: [{ u: -1, v: 7 }, { u: 0, v: 7 }, { u: 1, v: 7 }] }, { to: 1, name: 'เข้าถ้ำ', cells: [{ u: -1, v: -6 }, { u: 0, v: -6 }, { u: 1, v: -6 }] }],
          chests: [{ id: 'c', u: 5, v: -3, gold: 24 }], dens: [{ u: -5, v: -1 }, { u: 5, v: 1 }, { u: -2, v: -5 }, { u: 3, v: 6 }],
          signs: ['รอยเท้าหมาป่าย่ำซ้อนกันบนดินชื้น ยังใหม่อยู่', 'พุ่มไม้ไหว มีตาวาวมองอยู่'] },
        { scene: 'denHall', name: 'โพรงรอยเล็บ', biome: 'hills', poi: 'mine',
          exits: [{ to: 0, name: 'กลับปากถ้ำ', cells: [{ u: -1, v: 7 }, { u: 0, v: 7 }, { u: 1, v: 7 }] }, { to: 2, name: 'ลึกเข้าไป', cells: [{ u: 2, v: -6 }, { u: 3, v: -6 }, { u: 4, v: -6 }] }],
          chests: [], camp: { u: -4, v: 6 }, dens: [{ u: -5, v: 0 }, { u: 6, v: 1 }, { u: -2, v: -5 }, { u: 4, v: 4 }],
          signs: ['เสียงหอนก้องมาตามโพรง จับทางไม่ได้ว่ามาจากไหน', 'เสียงเล็บครูดหิน มีตาวาวในเงามืด'] },
        { scene: 'denLair', name: 'รังจ่าฝูง', biome: 'hills', poi: 'mine',
          exits: [{ to: 1, name: 'ถอยกลับ', cells: [{ u: -1, v: 7 }, { u: 0, v: 7 }, { u: 1, v: 7 }] }],
          chests: [{ id: 'c', u: -4, v: -5, gold: 60, after: true }], dens: [], lair: { boss: 'wolf', warn: 10, wake: 6 },
          signs: ['จ่าฝูงนอนอยู่บนชะง่อนหินข้างหน้า เข้าใกล้กว่านี้มันจะตื่น'] }
      ]
    }
  };
  const get = id => PLACES[id] || null;
  /* ฝูงของห้องนี้จะออกมาที่ช่องที่เท่าไร (null = ห้องนี้ไม่มี) · fights = สู้ระหว่างทางไปแล้วกี่ครั้ง */
  function plan(room, fights, rnd = Math.random) {
    if (room.lair || !room.dens.length || fights >= RULES.maxFights || rnd() >= RULES.chance) return null;
    return RULES.from + Math.floor(rnd() * (RULES.to - RULES.from + 1));
  }
  /* 0 เงียบ · 1 ได้ยินเสียง · 2 เห็นตาวาว · 3 ฝูงออกมา */
  const stage = (at, steps) => at == null ? 0 : steps >= at ? 3 : steps >= at - RULES.signNear ? 2 : steps >= at - RULES.signFar ? 1 : 0;
  /* ที่ซ่อนที่ฝูงใช้: ไม่ประชิด ไม่ไกลจนมองไม่เห็น */
  const hideouts = (room, p, n) => room.dens.map(d => ({ ...d, q: Math.hypot(d.u - p.u, d.v - p.v) })).filter(d => d.q >= 3.5).sort((a, b) => a.q - b.q).slice(0, n);
  /* ช่องเดินถึงกัน: 8 ทิศ เฉียงได้เมื่อสองช่องข้างว่าง · ต่างระดับไม่เกิน 1 · A* บนช่อง (grid: open(u,v), level(u,v)) */
  const pass = (g, a, b, u, v) => g.open(u, v) && Math.abs(g.level(u, v) - g.level(a, b)) <= 1;
  function route(g, from, to) {
    const K = (u, v) => u + ',' + v, H = (u, v) => Math.hypot(u - to.u, v - to.v), start = { ...from, c: 0, f: H(from.u, from.v), p: null }, open = [start], best = new Map([[K(from.u, from.v), start]]); let near = start;
    while (open.length) {
      let i = 0; for (let k = 1; k < open.length; k++) if (open[k].f < open[i].f) i = k; const n = open.splice(i, 1)[0]; if (n.dead) continue; n.dead = true;
      if (H(n.u, n.v) < H(near.u, near.v)) near = n; if (n.u === to.u && n.v === to.v) break;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const u = n.u + a, v = n.v + b; if (!pass(g, n.u, n.v, u, v)) continue;
        if (a && b && !(pass(g, n.u, n.v, u, n.v) && pass(g, n.u, n.v, n.u, v) && pass(g, u, n.v, u, v) && pass(g, n.u, v, u, v))) continue;
        const c = n.c + (a && b ? Math.SQRT2 : 1), o = best.get(K(u, v)); if (o && o.c <= c) continue; if (o) o.dead = true; const e = { u, v, c, f: c + H(u, v), p: n }; best.set(K(u, v), e); open.push(e);
      }
    }
    const out = []; for (let n = near; n; n = n.p) out.unshift({ u: n.u, v: n.v }); return out;   // เดินไม่ถึง = ไปช่องที่ใกล้ที่สุดเท่าที่ไปได้
  }
  /* ยืนตรงจุดนี้ได้ไหม (รัศมี r) และก้าวจาก a ไป b ได้ไหม · พิกัดทศนิยม */
  const RAD = .27, at = (g, x, y) => [Math.floor(x), Math.floor(y)];
  function stand(g, x, y, r = RAD) { const [u, v] = at(g, x, y); if (!g.open(u, v)) return false; for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const [p, q] = at(g, x + a, y + b); if (!pass(g, u, v, p, q)) return false } return true }
  /* เส้นตรงโล่งไหม: ใช้ตัดมุมของเส้นทางให้เดินตรง ไม่เป็นขั้นบันได */
  function clear(g, a, b) { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / .12); for (let i = 1; i <= n; i++) if (!stand(g, a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false; return true }
  function walkway(g, from, to) {
    const cells = route(g, { u: Math.floor(from.x), v: Math.floor(from.y) }, { u: Math.floor(to.x), v: Math.floor(to.y) }), pts = cells.map(c => ({ x: c.u + .5, y: c.v + .5 }));
    const end = cells[cells.length - 1]; if (end.u === Math.floor(to.x) && end.v === Math.floor(to.y) && stand(g, to.x, to.y)) pts.push({ x: to.x, y: to.y });
    const out = []; let p = from; for (let i = 0; i < pts.length;) { let k = pts.length - 1; while (k > i && !clear(g, p, pts[k])) k--; out.push(pts[k]); p = pts[k]; i = k + 1 } return out;
  }
  const api = { RULES, PLACES, get, plan, stage, hideouts, route, stand, clear, walkway, RAD };
  root.Dungeons = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
