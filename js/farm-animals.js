/* FARM ANIMALS (v98.1818 · farm overhaul part 2, plan approved part by part by Arze, 1 Jan 2027: "PMM และปรับปรุงต่อ").
   Every animal has a name and ten hearts, is cared for one by one, and gives small, medium, large or golden produce by how close it is to you.
   Nothing here ever kills an animal: a neglected one falls ill, gives nothing, and gets well with medicine or after a week of regular food.
   Per animal: { kind, name, pts 0–100 (10 = one heart), pat / brush = the day it was last done, cycle, ready, hungry (days), wet (days), sick (days, 0 = well), grow (days left, young ones), due (birthday of its young) }.
   Per garden: G.trough = bundles in the trough · G.out = the barn animals are out in the meadow · G.eggs = [{ left, pts }] under the hen.
   js/garden.js calls fix() and night(); the 3D farm, the rented farm and the farm's book call the rest. Load after js/garden.js · test: node tools/test-farm-animals.cjs */
(function (root) {
  'use strict';
  const Gd = () => root.Garden, game = () => (typeof s !== 'undefined' && s?.village ? s : root.WorldState?.game?.()) || null, today = () => game()?.day || 1;
  const commit = () => { try { if (typeof save === 'function' && typeof s !== 'undefined') save(); else root.WorldState?.commit?.() } catch (e) { } };
  const LINES = {
    chicken: { take: 'เก็บไข่', grow: 5, names: ['ข้าวเปลือก', 'ไข่ดาว', 'ปุยเมฆ', 'งาขาว', 'มะลิ', 'ถั่วต้ม', 'แป้งนวล', 'กุ๊กไก่'] },
    goat: { take: 'รีดนม', grow: 7, carry: 7, names: ['เขาสั้น', 'ใบชา', 'หนวดขาว', 'กรวด', 'ตะไคร้', 'ซุกซน'] },
    sheep: { take: 'ตัดขน', grow: 7, carry: 7, names: ['นุ่น', 'หมอนข้าง', 'ก้อนเมฆ', 'สำลี', 'หิมะ', 'อุ่นใจ'] },
    cow: { take: 'รีดนม', grow: 10, carry: 10, names: ['ลายเมฆ', 'นมข้น', 'ทองก้อน', 'ใบบัว', 'ดอกหญ้า', 'หมึกหยด'] }
  };
  const MINUTES = { pat: 2, brush: 5, collect: 5, cure: 5, feed: 5, gate: 5 }, START = 20, FULL = 100, BREED = 5, HATCH = 3, FEED_DAYS = 3, CURE = { herb: 2, coins: 25 }, WELL = 7;
  /* sizes: suffix of the basket key · from this many hearts */
  const SIZE = [['', 0, 'เล็ก'], ['_m', 4, 'กลาง'], ['_l', 7, 'ใหญ่'], ['_g', 99, 'ทอง']], GOLD = h => h >= 10 ? .3 : h >= 8 ? .1 : 0;
  const hearts = a => Math.floor((a.pts || 0) / 10), add = (a, n) => { a.pts = Math.max(0, Math.min(FULL, (a.pts || 0) + n)) };
  const young = a => a.grow > 0, inBarn = a => a.kind !== 'chicken';
  const cap = G => Gd().PEN[G.have?.barn ? 1 : 0], room = G => cap(G) - G.animals.length - (G.eggs || []).length - G.animals.filter(a => a.due).length;
  const nameFor = (G, kind) => LINES[kind].names.find(n => !G.animals.some(a => a.name === n)) || Gd().ANIMALS[kind].name + 'ตัวที่ ' + (G.animals.filter(a => a.kind === kind).length + 1);
  const make = (G, kind, pts = START, name) => ({ kind, name: name || nameFor(G, kind), pts, pat: 0, brush: 0, cycle: 0, ready: 0, hungry: 0, wet: 0, sick: 0 });
  /* an animal of before v98.1818: its mood becomes hearts, and the hay it would have eaten lies in the trough */
  function fix(G) {
    G.animals ||= []; G.eggs ||= [];
    for (const a of G.animals) if (a.pts == null) { a.pts = Math.round((a.mood ?? 5) * 10); delete a.mood; a.brush ||= 0; a.cycle = 0; a.ready = 0; a.hungry = 0; a.wet = 0; a.sick = 0 }
    if (G.trough == null) { G.trough = Math.min(G.hay || 0, G.animals.length * FEED_DAYS); G.hay = (G.hay || 0) - G.trough }
  }
  const room3 = G => Math.max(0, G.animals.length * FEED_DAYS - G.trough);
  /* hay first, then wheat from the basket · returns how many bundles went in */
  function fill(G) {
    let n = 0; const want = room3(G), h = Math.min(want, G.hay || 0); G.hay -= h; n += h; const w = Math.min(want - n, G.basket.wheat || 0); if (w) { G.basket.wheat -= w; if (!G.basket.wheat) delete G.basket.wheat; n += w }
    G.trough += n; return n;
  }
  const grass = (G, d) => !!G.out && !Gd().rain(d) && Gd().season(d)[0] !== 'winter';

  /* what the animal gives today, by its hearts · the gold is rolled from the day and the name, so reloading changes nothing */
  function sizeOf(a, d) { const h = hearts(a); if (Gd().hash('gold:' + d + ':' + a.name) < GOLD(h)) return 3; return h >= 7 ? 2 : h >= 4 ? 1 : 0 }
  function take(G, a, d = today()) { const A = Gd().ANIMALS[a.kind], z = sizeOf(a, d), key = A.product + SIZE[z][0]; G.basket[key] = (G.basket[key] || 0) + A.n; a.ready = 0; G.stats ||= {}; G.stats.produce = (G.stats.produce || 0) + 1; return { key, n: A.n, size: z } }

  /* the night after day d · cf = the share of the work the farm's helpers manage (null = nobody helps) · out = log lines */
  function night(G, d, cf, out) {
    const g = Gd(), help = cf != null && cf > .2, rain = g.rain(d), eats = grass(G, d), born = [];
    if (help) fill(G);
    for (const a of G.animals) {
      const A = g.ANIMALS[a.kind], meadow = inBarn(a) && G.out; let fed = false;
      if (meadow && eats) { fed = true; add(a, 1) } else if (G.trough > 0) { G.trough--; fed = true }
      add(a, (a.pat === d ? 1 : 0) + (a.brush === d ? 1 : 0));
      if (fed) a.hungry = 0; else { a.hungry = (a.hungry || 0) + 1; add(a, -4); if (a.hungry === 1) out.push(a.name + 'หิว รางอาหารว่าง') }
      if (meadow && rain && !help) { a.wet = (a.wet || 0) + 1; add(a, -3); if (a.wet === 1) out.push(a.name + 'ตากฝนทั้งวัน') } else a.wet = 0;
      if (a.sick) { if (fed && ++a.sick > WELL) { a.sick = 0; out.push(a.name + 'หายป่วยแล้ว') } } else if (a.hungry >= 2 || a.wet >= 2) { a.sick = 1; out.push(a.name + 'ป่วย ต้องให้ยา') }
      if (young(a)) { if (fed && !a.sick && --a.grow <= 0) { delete a.grow; a.cycle = 0; out.push(a.name + 'โตเต็มวัยแล้ว') } continue }
      if (fed && !a.sick && !a.ready && ++a.cycle >= A.every) { a.ready = 1; a.cycle = 0 }
      if (a.ready && cf != null && g.hash('crewa:' + d + ':' + a.name) < cf) take(G, a, d);
      if (a.due && d + 1 >= a.due) { delete a.due; born.push(a) }
    }
    for (const a of born) { const b = make(G, a.kind, Math.max(START, Math.floor(a.pts / 2))); b.grow = LINES[a.kind].grow; G.animals.push(b); out.push(`${a.name}ออกลูกแล้ว ตั้งชื่อไว้ว่า${b.name}`) }
    for (const e of G.eggs) e.left--;
    for (const e of G.eggs.filter(e => e.left <= 0)) { const b = make(G, 'chicken', e.pts); b.grow = LINES.chicken.grow; G.animals.push(b); out.push(`ไข่ฟักแล้ว ลูกไก่ชื่อ${b.name}`) }
    G.eggs = G.eggs.filter(e => e.left > 0);
  }

  /* ---- care, one animal at a time · what it wants next: '' = nothing more today */
  const next = a => a.sick ? 'cure' : a.ready && !young(a) ? 'collect' : a.pat !== today() ? 'pat' : inBarn(a) && a.brush !== today() ? 'brush' : '';
  const verb = (a, k = next(a)) => k === 'cure' ? 'ให้ยา' : k === 'collect' ? LINES[a.kind].take : k === 'pat' ? 'ลูบหัว' : k === 'brush' ? 'แปรงขน' : '';
  const state = a => [young(a) ? `ยังเล็ก อีก ${a.grow} วันโต` : '', a.sick ? 'ป่วยอยู่' : a.hungry ? 'หิว' : '', a.due ? `ท้องอยู่ อีก ${Math.max(1, a.due - today())} วันคลอด` : '', a.ready && !a.sick ? 'รอ' + LINES[a.kind].take : ''].filter(Boolean).join(' · ');
  /* { why } or { act, say, minutes, key } */
  function care(G, i, act) {
    const a = G.animals[i]; if (!a) return { why: 'ไม่พบสัตว์ตัวนี้' }; const k = act || next(a), v = game().village;
    if (!k) return { why: `${a.name}อิ่มใจแล้ววันนี้ · หัวใจ ${hearts(a)} จาก 10` }; let say, key;
    if (k === 'cure') {
      if (!a.sick) return { why: a.name + 'ไม่ได้ป่วย' };
      if ((G.basket.herb || 0) >= CURE.herb) { G.basket.herb -= CURE.herb; if (!G.basket.herb) delete G.basket.herb; say = `ต้มสมุนไพร ${CURE.herb} ต้นให้${a.name}กิน หายป่วยแล้ว` }
      else if ((v.coins || 0) >= CURE.coins) { v.coins -= CURE.coins; say = `ซื้อยาให้${a.name} ${CURE.coins} เหรียญ หายป่วยแล้ว` } else return { why: `ยาใช้สมุนไพร ${CURE.herb} ต้น หรือ ${CURE.coins} เหรียญ` };
      a.sick = 0; a.hungry = 0; a.wet = 0;
    } else if (k === 'collect') { if (!a.ready || a.sick || young(a)) return { why: a.name + 'ยังไม่มีอะไรให้เก็บ' }; const r = take(G, a); key = r.key; say = `${verb(a, k)}${a.name} ได้${Gd().GOODS[key].name} ${r.n}` }
    else if (k === 'pat' || k === 'brush') { if (a[k] === today() || k === 'brush' && !inBarn(a)) return { why: 'วันนี้ทำแล้ว' }; a[k] = today(); say = `${verb(a, k)}${a.name} ดูชอบใจ` }
    else return { why: 'ทำไม่ได้' };
    commit(); return { act: k, say, key, minutes: MINUTES[k] };
  }
  function feed(G) { if (!G.animals.length) return { why: 'ยังไม่มีสัตว์' }; if (!room3(G)) return { why: 'รางอาหารเต็มแล้ว' }; const n = fill(G); if (!n) return { why: 'ฟางหมด ซื้อได้ในสมุดไร่' }; commit(); return { say: `เติมรางอาหาร ${n} มัด พออีก ${Math.floor(G.trough / G.animals.length)} วัน`, minutes: MINUTES.feed } }
  function gate(G) {
    if (!G.animals.some(inBarn)) return { why: 'ยังไม่มีสัตว์ในโรงนา' }; G.out = !G.out; commit(); const d = today();
    return { say: !G.out ? 'ต้อนสัตว์กลับโรงนาแล้ว' : Gd().rain(d) ? 'ปล่อยออกทุ่งแล้ว แต่วันนี้ฝนตก สัตว์ไม่ชอบ' : Gd().season(d)[0] === 'winter' ? 'ปล่อยออกทุ่งแล้ว หน้าหนาวไม่มีหญ้าให้กิน' : 'ปล่อยออกทุ่งแล้ว วันนี้กินหญ้าแทนฟาง', minutes: MINUTES.gate };
  }
  /* ---- young ones */
  const eggKey = G => ['', '_m', '_l', '_g'].map(x => 'egg' + x).find(k => G.basket[k] > 0);
  function whyNotHatch(G) { const no = Gd().noRoom(G, 'chicken'); return no || (!eggKey(G) ? 'ต้องมีไข่ไก่ในตะกร้า 1 ฟอง' : room(G) < 1 ? 'คอกเต็มแล้ว' : !G.animals.some(a => a.kind === 'chicken' && !young(a)) ? 'ต้องมีแม่ไก่กก' : '') }
  function hatch(G) { const why = whyNotHatch(G); if (why) return why; const k = eggKey(G); if (!--G.basket[k]) delete G.basket[k]; G.eggs.push({ left: HATCH, pts: START + ['egg', 'egg_m', 'egg_l', 'egg_g'].indexOf(k) * 10 }); commit(); return '' }
  const breedCost = a => Math.round(Gd().ANIMALS[a.kind].cost / 2);
  function whyNotBreed(G, i) { const a = G.animals[i]; return !a || !inBarn(a) ? 'ผสมพันธุ์ไม่ได้' : young(a) ? 'ยังไม่โต' : a.due ? 'ท้องอยู่แล้ว' : a.sick ? 'ป่วยอยู่' : hearts(a) < BREED ? `ต้องมีหัวใจ ${BREED} ดวง` : room(G) < 1 ? 'คอกเต็มแล้ว' : (game().village.coins || 0) < breedCost(a) ? 'เงินไม่พอ' : '' }
  function breed(G, i) { const why = whyNotBreed(G, i); if (why) return why; const a = G.animals[i]; game().village.coins -= breedCost(a); a.due = today() + LINES[a.kind].carry; commit(); return '' }
  function rename(G, i, name) { const a = G.animals[i], n = String(name || '').replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16); if (!a) return 'ไม่พบสัตว์ตัวนี้'; if (!n) return 'ตั้งชื่อก่อน'; if (G.animals.some(x => x !== a && x.name === n)) return 'มีตัวอื่นใช้ชื่อนี้แล้ว'; a.name = n; commit(); return '' }

  root.FarmAnimals = { LINES, MINUTES, SIZE, START, BREED, HATCH, FEED_DAYS, CURE, WELL, hearts, young, inBarn, cap, room, make, fix, fill, room3, grass, sizeOf, take, night, next, verb, state, care, feed, gate, eggKey, whyNotHatch, hatch, breedCost, whyNotBreed, breed, rename };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.FarmAnimals;
})(typeof window !== 'undefined' ? window : globalThis);
