/* The hero's HOME FARM — the overgrown field behind the house, given after the prologue (js/story-quests.js steps farmGift … farmWater).
   It is an ordinary farm plot of the world save (js/estates.js S.estates, tended with js/garden.js) with `own: true`: no rent, never taken back.
   Rented farms stay as branch farms. The coop and the barn stand there as ruins; repairing them opens the chickens / the bigger animals.
   This file knows the plot, its counters, its goals and what the tutorial needs. It never draws anything: the farm is shown and worked on in the
   3D town (js/town3d/farm3d.js). */
(function (root) {
  'use strict';
  const ID = 'home', AT = 'town:fernvale', NAME = 'ไร่หลังบ้าน';
  const FIRST_SEEDS = 6;
  /* what the tutorial asks for · absolute counts, so work done before the step counts */
  const NEED = { clear: 6, till: 3, plant: 3, water: 3 };
  const W = () => root.WorldState, Gd = () => root.Garden;
  const find = S => (S?.estates || []).find(p => p.id === ID) || null;
  const read = () => { try { return find(W().world()) } catch (e) { return null } };
  const URL = 'village-3d.html?at=farm';   /* the farm is a part of the 3D town (js/town3d/farm3d.js); this opens it for a player on the flat town map */
  /* give the plot (once) · true = it is new */
  function grant() {
    const S = W()?.world() || {}; if (find(S)) return false;
    const d = W().game()?.day || 1;
    const p = { id: ID, at: AT, name: NAME, kind: 'farm', own: true, hp: 100, fence: 0, paidTo: d, last: d, gold: 0, food: 0, day0: d };
    S.estates = [p, ...(S.estates || [])]; Gd().of(p).seeds = { [Gd().canPlant('lettuce') ? 'lettuce' : 'herb']: FIRST_SEEDS };
    W().writeWorld(S); return true;
  }
  const count = (p, k) => p?.garden?.stats?.[k] || 0;
  const left = (p, k) => Math.max(0, NEED[k] - count(p, k));
  /* the tutorial can never run out of seeds: crows, a changed season or withered seedlings are made up for with herbs, which grow all year.
     step = 'plant' | 'water' · returns how many were added */
  function assist(G, step) {
    const g = Gd(), today = W().game()?.day || 1, need = NEED[step] - (G.stats?.[step] || 0); if (!(need > 0)) return 0;
    let have = Object.entries(G.seeds || {}).reduce((n, [k, c]) => n + (g.canPlant(k) ? c : 0), 0);
    if (step === 'water') have += G.plots.filter(p => p && !p.dead && !p.ripe && p.w !== today).length;
    if (have >= need) return 0; (G.seeds ||= {}).herb = (G.seeds.herb || 0) + need - have; return need - have;
  }
  /* one loose piece of the 3D farm (a clutter: true entry of the layout that is not on the field): its place is its id.
     The field itself is NOT taken from the layout: a view draws garden.ground / garden.plots, tile by tile. */
  const pieceId = o => o.x + ',' + o.z;
  const cleared = (p, o) => !!p?.garden?.cleared?.[pieceId(o)];
  /* do something on the farm and save it: fn(garden, plot) · the one door for every view */
  function act(fn) { const S = W()?.world(), p = find(S); if (!p) return null; const r = fn(Gd().of(p), p); W().writeWorld(S); return r }
  const clearPiece = o => act(G => { const why = Gd().clearLoose(G, pieceId(o), o.model); return { ok: !why, text: why || Gd().giveText(Gd().LOOSE[o.model]) } });
  /* goals shown on the farm: none has a deadline, none blocks the story */
  const GOALS = [
    { id: 'clear', text: 'ถางของรก ' + NEED.clear + ' ช่อง', at: p => count(p, 'clear') / NEED.clear },
    { id: 'till', text: 'ไถดิน ' + NEED.till + ' ช่อง', at: p => count(p, 'till') / NEED.till },
    { id: 'plant', text: 'ปลูกเมล็ด ' + NEED.plant + ' ช่อง', at: p => count(p, 'plant') / NEED.plant },
    { id: 'water', text: 'รดน้ำ ' + NEED.water + ' ช่อง', at: p => count(p, 'water') / NEED.water },
    { id: 'harvest', text: 'เก็บเกี่ยวครั้งแรก', at: p => p.garden?.harvests ? 1 : 0 },
    { id: 'coop', text: 'ซ่อมโรงไก่', at: p => p.garden?.have?.coop ? 1 : 0 },
    { id: 'barn', text: 'ซ่อมโรงนา', at: p => p.garden?.have?.barn ? 1 : 0 },
    { id: 'heart', text: 'สนิทกับสัตว์ตัวหนึ่งถึง 5 ดวง', at: p => p.garden?.animals?.some(a => (a.pts || 0) >= 50) ? 1 : 0 },
    { id: 'field', text: 'ถางทุ่งให้โล่งทั้งผืน', at: p => { const c = p.garden && Gd().fieldCount(p.garden); return c && !c.debris ? 1 : 0 } }
  ];
  const goals = p => GOALS.map(g => ({ id: g.id, text: g.text, done: g.at(p) >= 1 }));
  root.HomeFarm = { ID, NAME, NEED, URL, find, read, grant, count, left, assist, goals, cleared, clearPiece, act };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.HomeFarm;
})(typeof window !== 'undefined' ? window : globalThis);
