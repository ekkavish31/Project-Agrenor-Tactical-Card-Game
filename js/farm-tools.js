/* FARM TOOLS (v98.1817 · farm overhaul part 1, Arze 1 Jan 2027: "ช่วง 1 เครื่องมือและเวลา").
   Work on a farm is done with a tool in the hand and takes time of the day. Five tools, four levels each: a level reaches 1 · 3 · 6 · 9 tiles.
   The tools belong to the player (village.tools), so every farm is worked with the same ones. Raised at the forge (js/farm-tools-ui.js) with coins, iron, coal and finds of the road.
   The rules of a single tile stay in js/garden.js. This file says which tiles a stroke reaches, what it does there and how long it takes. It draws nothing.
   Load after js/garden.js · test: node tools/test-farm-tools.cjs */
(function (root) {
  'use strict';
  const Gd = () => root.Garden, MAX = 4;
  const TOOLS = {
    hoe: { name: 'จอบ', does: 'ไถดิน', img: 'assets/icons/farm/tool-hoe.webp' },
    can: { name: 'บัวรดน้ำ', does: 'รดน้ำ', img: 'assets/icons/farm/tool-can.webp' },
    sickle: { name: 'เคียว', does: 'เก็บเกี่ยวและถอนวัชพืช', img: 'assets/icons/farm/tool-sickle.webp' },
    axe: { name: 'ขวาน', does: 'ตัดไม้และตอไม้', img: 'assets/icons/farm/tool-axe.webp' },
    hammer: { name: 'ค้อน', does: 'ทุบหิน', img: 'assets/icons/farm/tool-hammer.webp' }
  };
  /* what else can be held: both are spread as wide as the hoe reaches */
  const BAGS = { seed: { name: 'เมล็ด', does: 'หว่านเมล็ด', img: 'assets/icons/farm/tool-seed.webp' }, manure: { name: 'ปุ๋ย', does: 'ใส่ปุ๋ยให้ต้นที่กำลังโต', img: 'assets/icons/farm/tool-manure.webp' } };
  const HAND = ['hoe', 'seed', 'can', 'manure', 'sickle', 'axe', 'hammer'], thing = k => TOOLS[k] || BAGS[k];
  const REACH = [0, 1, 3, 6, 9], SHAPE = [null, [1, 1], [3, 1], [3, 2], [3, 3]];   /* tiles away from the worker × tiles side by side */
  const STROKE = 5, HEAVY = [0, 20, 15, 10, 5];   /* minutes of the day: one stroke · a stump, log, dead tree or boulder, by the level of the tool */
  /* to reach level 2 · 3 · 4 (the ores come from the mine and the snow fields, see ADVENTURE_DATA.AREAS) */
  const COST = { 2: { coins: 300, iron: 6, coal: 3 }, 3: { coins: 1000, iron: 12, coal: 6, goods: { crystalShard: 2 } }, 4: { coins: 3000, iron: 20, coal: 10, goods: { crystalShard: 4, iceCore: 2 } } };
  const game = () => (typeof s !== 'undefined' && s?.village ? s : root.WorldState?.game?.()) || null;
  const today = () => game()?.day || 1;
  const commit = () => { try { if (typeof save === 'function' && typeof s !== 'undefined') save(); else root.WorldState?.commit?.() } catch (e) { } };
  const level = k => Math.max(1, Math.min(MAX, game()?.village?.tools?.[k] || 1)), reachOf = k => level(TOOLS[k] ? k : 'hoe');

  /* the tiles of one stroke that starts at tile i · dir = [row step, column step] away from the worker.
     Near the rim the shape slides back onto the field, so a wide tool never loses tiles there; tile i is always in it and comes first */
  function cells(i, lv, dir = [0, 1]) {
    const { FW, FH } = Gd(), [len, wid] = SHAPE[lv] || SHAPE[1], r = Math.floor(i / FW), c = i % FW, down = Math.abs(dir[0]) >= Math.abs(dir[1]) && dir[0] !== 0, sg = (down ? dir[0] : dir[1]) < 0 ? -1 : 1;
    const span = (at, n, max, from) => Math.max(0, Math.min(max - n, from)), h = down ? len : wid, w = down ? wid : len, side = Math.floor(wid / 2 - .01);
    const r0 = span(r, h, FH, down ? (sg > 0 ? r : r - len + 1) : r - side), c0 = span(c, w, FW, down ? c - side : (sg > 0 ? c : c - len + 1));
    const out = []; for (let a = r0; a < r0 + h; a++) for (let b = c0; b < c0 + w; b++) out.push(a * FW + b); return out.sort((a, b) => (b === i) - (a === i));
  }
  /* what this tile needs next and the thing that does it · null = nothing today */
  function jobOf(G, i) {
    const k = G.ground?.[i], p = G.plots?.[i];
    if (k === 'weed') return 'sickle'; if (k === 'branch' || k === 'stump') return 'axe'; if (k === 'rock') return 'hammer'; if (k === 'grass') return 'hoe';
    if (!p) return k === 'soil' ? 'seed' : null; if (p.dead || p.ripe) return 'sickle'; return p.w === today() || Gd().wet(G, i, today()) ? null : 'can';
  }
  const canFeed = (G, i) => { const p = G.plots?.[i]; return !!p && !p.dead && !p.ripe && !p.fert };
  const fits = (G, i, k) => k === 'manure' ? canFeed(G, i) : jobOf(G, i) === k;
  /* the right thing for tile i: what is held when it has work there, else what the tile needs (the hand changes by itself) */
  const pickFor = (G, i, held) => held && fits(G, i, held) ? held : jobOf(G, i);
  const reach = (G, i, k, dir) => k ? cells(i, reachOf(k), dir).filter(j => fits(G, j, k)) : [];
  /* a loose piece outside the field (Garden.LOOSE) */
  const looseTool = D => D?.give ? (D.give[0] === 'stone' ? 'hammer' : D.verb === 'ถาง' ? 'sickle' : 'axe') : 'sickle';
  const minutes = (k, heavy) => heavy ? HEAVY[level(k)] : STROKE, looseMinutes = D => minutes(looseTool(D), (D?.give?.[1] || 0) >= 3);
  const given = o => Object.entries(o).filter(([, n]) => n).map(([k, n]) => (k === 'wood' ? 'ไม้ ' : 'หิน ') + n).join(' ');

  /* one stroke · { why } = nothing was done · else { tool, tiles, minutes, say, kind, what }. The caller saves, then lets the time pass: spend(r.minutes) */
  function use(G, i, o = {}) {
    const g = Gd(), k = o.only ? o.tool : pickFor(G, i, o.tool); if (!k) return { why: null };   /* o.only: this tool on this tile alone, needed or not (the tutorial's can on a rainy day) */
    const v = game().village, tiles = [], mats = v.materials ||= {}, had = { wood: mats.wood || 0, stone: mats.stone || 0 }; let why = '', n = 0, pulled = 0, heavy = false, crops = {}, ground = {};
    for (const j of o.only ? [i] : reach(G, i, k, o.dir)) {
      const was = G.ground[j], p = G.plots[j]; let no = '';
      if (k === 'hoe') no = g.till(G, j); else if (k === 'can') no = g.water(G, j) ? '' : 'รดไม่ได้'; else if (k === 'manure') no = g.fertilise(G, j);
      else if (k === 'seed') no = o.seed && g.CROPS[o.seed] ? g.plant(G, j, o.seed) : 'เลือกเมล็ดในถุงก่อน';
      else if (g.DEBRIS[was]) { heavy ||= was === 'stump'; no = g.clearTile(G, j) }
      else if (p?.ripe) { const q = g.harvest(G, j); crops[p.crop] = (crops[p.crop] || 0) + q; n += q } else if (p?.dead) { g.clear(G, j); pulled++ }
      if (no) { why ||= no; if (k === 'seed' || k === 'manure') break; continue } tiles.push(j); ground[was] = (ground[was] || 0) + 1;
    }
    if (!tiles.length) return { why: why || null, tool: k };
    const got = given({ wood: (mats.wood || 0) - had.wood, stone: (mats.stone || 0) - had.stone }), c = tiles.length, wide = c > 1 ? ' ' + c + ' ช่อง' : '', first = G.plots[i] && g.CROPS[G.plots[i].crop];
    const names = Object.entries(crops).map(([x, q]) => g.CROPS[x].name + ' ' + q + ' ผล').join(' · ');
    const say = k === 'hoe' ? 'ไถดิน' + wide + 'แล้ว พร้อมปลูก' : k === 'can' ? 'รดน้ำ' + (c > 1 ? wide : first?.name || '') + 'แล้ว' : k === 'manure' ? 'ใส่ปุ๋ย' + wide + 'แล้ว' : k === 'seed' ? 'ปลูก' + g.CROPS[o.seed].name + wide + 'แล้ว อย่าลืมรดน้ำ'
      : names ? 'เก็บ' + names : pulled === c ? 'ถอนต้นที่ตายแล้ว' : (c > 1 ? 'ถาง' + wide + 'แล้ว' + (got ? ' · ได้' + got : '') : g.giveText(g.DEBRIS[Object.keys(ground)[0]]));
    return { tool: k, tiles, minutes: minutes(k, heavy), say, n, crops, what: names ? 'harvest' : k === 'hoe' ? 'till' : k === 'seed' ? 'plant' : k === 'can' ? 'water' : k === 'manure' ? 'manure' : pulled === c ? 'weed' : Object.keys(ground)[0] };
  }
  const spend = m => { if (m > 0) try { root.WorldState?.advance?.(m) } catch (e) { } };

  /* ---- the forge */
  const GOOD = { crystalShard: 'เศษผลึกแร่', iceCore: 'แก่นน้ำแข็ง' };
  function needs(k) {
    const lv = level(k), C = COST[lv + 1]; if (!C || !TOOLS[k]) return null; const v = game().village, m = v.materials || {}, b = v.bag || {};
    const list = [['coins', 'เหรียญ', C.coins, v.coins || 0], ['iron', 'เหล็ก', C.iron, m.iron || 0], ['coal', 'ถ่าน', C.coal, m.coal || 0], ...Object.entries(C.goods || {}).map(([x, n]) => [x, root.ADVENTURE_DATA?.GOODS?.[x]?.name || GOOD[x] || x, n, b[x] || 0])].map(([id, name, n, have]) => ({ id, name, n, have, ok: have >= n }));
    return { to: lv + 1, list, ok: list.every(x => x.ok) };
  }
  function upgrade(k) {
    const N = needs(k); if (!TOOLS[k]) return 'ไม่มีเครื่องมือนี้'; if (!N) return TOOLS[k].name + 'ดีที่สุดแล้ว'; if (!N.ok) return 'ของยังไม่ครบ ขาด' + N.list.filter(x => !x.ok).map(x => x.name + ' ' + (x.n - x.have)).join(' · ');
    const v = game().village; for (const x of N.list) { const h = x.id === 'coins' ? v : x.id === 'iron' || x.id === 'coal' ? v.materials : v.bag; h[x.id] -= x.n; if (h === v.bag && !h[x.id]) delete h[x.id] }
    (v.tools ||= {})[k] = N.to; commit(); return '';
  }
  root.FarmTools = { TOOLS, BAGS, HAND, thing, REACH, SHAPE, STROKE, HEAVY, COST, MAX, level, reachOf, cells, jobOf, fits, pickFor, reach, looseTool, looseMinutes, use, spend, needs, upgrade };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.FarmTools;
})(typeof window !== 'undefined' ? window : globalThis);
