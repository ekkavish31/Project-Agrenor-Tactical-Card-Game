/* v94.05 · F1 ร้านของเรา (Player shop) — a stall in the market where the hero leaves goods for the villagers to buy.
   • Save: s.village.shop = { slots[6], log[], sold, earned, last, news[], unseen }.
     A slot holds one thing taken out of the bag or the gear list: { kind:'gear', item } or { kind:'bag', key }, plus mult (price × base 0.6–2.0).
   • Customers: every in-game hour, each villager whose schedule (js/village-life.js) says 'market' at that hour may stop by.
     Higher price → lower chance to buy. A buyer whose `likes` mention the item pays +20%. When Graven (rival merchant) is at
     the market, some customers go to him instead.
   • Time away: the save remembers the last hour simulated (shop.last), so hours that passed on the world map are played
     back when the clock is next checked (capped at 7 days).
   • News: each sale is queued in shop.news and handed to the village memory (Mind.emit('shop:sale')) of an open frame,
     so villagers talk about the shop.
   The core (simulate, shelf helpers) is plain data → tested by tools/test-player-shop.cjs. The UI part runs only in index.html. */
(function (root) {
  'use strict';
  const SLOTS = 6, MIN = 0.6, SIZES = [6, 8, 10], UPGRADE = [150, 350], MAX = 2.0, LOG_MAX = 60, CATCHUP_H = 24 * 7, LOOK = 0.22, RIVAL = 0.25, LIKE_BONUS = 1.2;

  function blank() { return { slots: Array(SLOTS).fill(null), log: [], sold: 0, earned: 0, last: null, news: [], unseen: 0 } }
  function ensure(v) {
    const sh = v.shop && typeof v.shop === 'object' ? v.shop : (v.shop = blank());
    if (!Array.isArray(sh.slots)) sh.slots = [];
    sh.size = SIZES.includes(sh.size) ? sh.size : SLOTS;
    while (sh.slots.length < sh.size) sh.slots.push(null);
    sh.slots.length = sh.size;
    if (!Array.isArray(sh.log)) sh.log = []; if (!Array.isArray(sh.news)) sh.news = [];
    sh.sold ??= 0; sh.earned ??= 0; sh.unseen ??= 0;
    return sh;
  }
  /* absolute hour index of the game clock (day 1, 00:00 = 0) */
  const hourOf = g => ((g.day || 1) - 1) * 24 + Math.floor((g.minutes || 0) / 60);
  const clampMult = m => Math.round(Math.max(MIN, Math.min(MAX, m)) * 10) / 10;
  /* chance that a customer who looks at the item buys it: ×1.0 → 85%, ×1.5 → 50%, ×2.0 → 14%, ×0.6 → 95% */
  function buyChance(ratio) { return Math.max(0.03, Math.min(0.95, 0.85 * (2.2 - ratio) / 1.2)) }
  const sellOdds = ratio => Math.min(.95, buyChance(ratio) + (root.Progression?.craft?.('stall') || 0));   /* v98.1808 · a Rogue behind the stall */
  function likesItem(p, name) {
    if (!p?.likes || !name) return false;
    const L = String(p.likes);
    if (L.includes(name)) return true;
    return L.split(/[,·]/).map(w => w.trim()).some(w => w.length > 1 && name.includes(w));
  }
  function atMarket(p, hour) { return (p.sched || []).some(([a, b, pl]) => pl === 'market' && hour >= a && hour < b) }

  /* base price + name of what is on a slot (opt.gearValue / opt.gearName / opt.bagDef come from the game) */
  function slotInfo(sl, opt = {}) {
    if (!sl) return null;
    if (sl.kind === 'gear') return { name: opt.gearName?.(sl.item) || 'อุปกรณ์', base: Math.max(1, Math.round(opt.gearValue?.(sl.item) || 20)) };
    const d = opt.bagDef?.(sl.key);
    return { name: d?.name || sl.key, base: Math.max(1, Math.round(d?.price || 5)) };
  }
  const priceOf = (sl, opt) => { const i = slotInfo(sl, opt); return i ? Math.max(1, Math.round(i.base * (sl.mult || 1))) : 0 };

  /* ---------- shelf ---------- */
  function placeGear(g, id, mult = 1) {
    const sh = ensure(g.village), j = sh.slots.indexOf(null), k = (g.inventory || []).findIndex(x => x.id === id);
    if (j < 0) return 'ชั้นวางเต็มแล้ว'; if (k < 0) return 'ไม่พบอุปกรณ์ชิ้นนี้'; if (g.equipped === id || g.equippedArmor === id || g.equippedTrinket === id || root.Progression?.offhandItem?.(g)?.id === id || (g.village?.party || []).some(p => p.armor === id)) return 'กำลังสวมใส่อยู่';
    sh.slots[j] = { kind: 'gear', item: g.inventory.splice(k, 1)[0], mult: clampMult(mult) }; return '';
  }
  function placeBag(g, key, mult = 1) {
    const sh = ensure(g.village), j = sh.slots.indexOf(null), b = g.village.bag || {};
    if (j < 0) return 'ชั้นวางเต็มแล้ว'; if (!(b[key] > 0)) return 'ไม่มีของชิ้นนี้ในกระเป๋า';
    b[key]--; if (b[key] <= 0) delete b[key];
    sh.slots[j] = { kind: 'bag', key, mult: clampMult(mult) }; return '';
  }
  function takeBack(g, i) {
    const sh = ensure(g.village), sl = sh.slots[i]; if (!sl) return false;
    if (sl.kind === 'gear') (g.inventory ||= []).push(sl.item); else { const b = g.village.bag ||= {}; b[sl.key] = (b[sl.key] || 0) + 1 }
    sh.slots[i] = null; return true;
  }
  /* v95.00 money sink: a bigger stall (6 → 8 → 10 slots) */
  function upgradeCost(g) { const sh = ensure(g.village), k = SIZES.indexOf(sh.size); return k >= 0 && k < UPGRADE.length ? UPGRADE[k] : 0 }
  function upgrade(g) { const sh = ensure(g.village), c = upgradeCost(g); if (!c) return 'ชั้นวางใหญ่สุดแล้ว'; if ((g.village.coins || 0) < c) return 'เงินไม่พอ (◉ ' + c + ')'; g.village.coins -= c; sh.size = SIZES[SIZES.indexOf(sh.size) + 1]; ensure(g.village); return '' }
  function setMult(g, i, m) { const sl = ensure(g.village).slots[i]; if (!sl) return null; sl.mult = clampMult(m); return sl.mult }

  /* ---------- customers ----------
     opt: { people: {id:person}, present(p,day,hour), rng, excluded:Set, gearValue, gearName, bagDef }
     returns the sales made since the last check (and moves shop.last to now) */
  function simulate(g, opt = {}) {
    const sh = ensure(g.village), now = hourOf(g), rng = opt.rng || Math.random;
    if (sh.last == null || sh.last > now) { sh.last = now; return [] }
    const from = Math.max(sh.last + 1, now - CATCHUP_H + 1), sales = [];
    const people = Object.values(opt.people || {}), excluded = opt.excluded || new Set();
    for (let H = from; H <= now; H++) {
      if (!sh.slots.some(Boolean)) break;
      const day = Math.floor(H / 24) + 1, hr = H % 24;
      let crowd = people.filter(p => !excluded.has(p.id) && atMarket(p, hr) && (!opt.present || opt.present(p, day, hr)));
      const rival = crowd.some(p => p.id === 'graven');
      crowd = crowd.filter(p => p.id !== 'graven');
      if (!people.length && hr >= 8 && hr < 18) crowd = [{ id: '', name: 'ชาวบ้าน' }, { id: '', name: 'ชาวบ้าน' }];  // no roster loaded: anonymous buyers
      for (const p of crowd) {
        if (rng() >= LOOK) continue;
        const full = sh.slots.map((x, i) => x ? i : -1).filter(i => i >= 0); if (!full.length) break;
        if (rival && rng() < RIVAL) continue;
        const i = full[Math.floor(rng() * full.length)], sl = sh.slots[i], info = slotInfo(sl, opt);
        const ask = priceOf(sl, opt);
        if (rng() >= sellOdds(ask / info.base)) continue;
        const liked = likesItem(p, info.name), paid = Math.round(ask * (liked ? LIKE_BONUS : 1));
        g.village.coins = (g.village.coins || 0) + paid;
        sh.slots[i] = null; sh.sold++; sh.earned += paid; sh.unseen++;
        const rec = { day, hour: hr, who: p.id, whoName: p.name, item: info.name, price: paid, liked };
        sh.log.unshift(rec); sales.push(rec);
        sh.news.push({ who: p.id, item: info.name, price: paid, t: day * 24 + hr });   // Mind clock = day*24 + hour
      }
    }
    if (sh.log.length > LOG_MAX) sh.log.length = LOG_MAX;
    if (sh.news.length > 20) sh.news.splice(0, sh.news.length - 20);
    sh.last = now;
    return sales;
  }

  const core = { SLOTS, SIZES, UPGRADE, upgradeCost, upgrade, MIN, MAX, CATCHUP_H, blank, ensure, hourOf, buyChance, likesItem, slotInfo, priceOf, placeGear, placeBag, takeBack, setMult, simulate };
  if (typeof module !== 'undefined' && module.exports) { module.exports = core; return }

  /* =================== in the game (index.html) =================== */
  if (typeof document === 'undefined' || typeof s === 'undefined') { root.PlayerShop = core; return }
  const AD = () => root.ADVENTURE_DATA || {};
  /* consumables are valued at 70 % of the travelling merchant's price, so buying them to resell is not free money */
  const bagDef = k => { const G = AD().GOODS?.[k]; if (G) return G; const C = AD().CONSUMABLES?.[k]; return C ? { ...C, price: Math.max(1, Math.round((C.price || 5) * .7)) } : null };
  const gearName = x => (typeof RECIPES !== 'undefined' && typeof itemRecipe === 'function' ? RECIPES[itemRecipe(x)]?.name : '') || 'อุปกรณ์';
  const gearValue = x => { try { return itemValue(x) } catch (e) { return 20 } };
  const OPT = () => ({ gearName, gearValue, bagDef });
  const escH = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const clock = (d, h) => `วันที่ ${d} · ${String(h).padStart(2, '0')}:00`;
  /* v98.1823 · the shop on the merchant's stall (js/shop-stall.js): the hero stands behind it. Three signs: the shelf (a card per slot, price up and down, the chance to sell in coins), putting things out, the sales book */
  let ui = null;
  const here = () => s.village.location === 'market', fresh = () => { try { save() } catch (e) { } try { root.render?.() } catch (e) { } };
  const HERO = { get name() { return s.village.heroName || 'นักผจญภัย' }, role: 'เจ้าของร้าน', src: m => `assets/portraits/hero-${root.HeroVariant?.get?.() === 'female' ? 'female' : 'male'}-${m}.webp` };
  const bagImg = k => k.startsWith('veg_') ? 'assets/ui/trade/farm-' + k.slice(4).replace(/_[mlg]$/, '') + '.webp' : 'assets/cards/item/' + (AD().GOODS?.[k]?.art || (k === 'sporeCap' ? 'mayaSporeCap' : k)) + '.webp';
  const gearPic = x => root.gearImg?.(itemRecipe(x)) || (typeof weaponImg === 'function' ? weaponImg(x) : '');
  const look = sl => sl.kind === 'gear' ? { img: gearPic(sl.item), short: 'คุณภาพ ' + (sl.item.quality || 1) } : { img: bagImg(sl.key), short: bagDef(sl.key)?.text || '', ...(!sl.key.startsWith('veg_') ? { el: 'plain' } : /yarn|wool/.test(sl.key) ? { el: 'dark', sign: 'cloth' } : /egg|milk|cheese|fish|koi|flour|jam|soup|omelette/.test(sl.key) ? { el: 'fire', sign: 'food' } : { el: 'nature', sign: 'wild' }) };
  const worn = x => s.equipped === x.id || s.equippedArmor === x.id || s.equippedTrinket === x.id || root.Progression?.offhandItem?.(s)?.id === x.id || (s.village?.party || []).some(p => p.armor === x.id);
  const guess = o => o >= .7 ? ['happy', 'ราคานี้คงมีคนหยิบไปไม่นาน'] : o >= .4 ? ['neutral', 'ราคานี้ต้องรอคนที่อยากได้จริง ๆ'] : ['worry', 'แพงไปหรือเปล่านะ คงได้ตั้งไว้นานหน่อย'];
  const facePic = id => { const L = root.LocalFaces?.face?.(id); return L?.src || (/^(kier|bram|luna|sigrid|ren|olwen|nadia|mil|orla|berg|marta|gus|oren|hilda|hugo|joe|ken|lin|may|mira|mom|pell|pim|pip|shep|tess|tom|bryn|ella|finn|saf|ash)$/.test(id) ? `assets/portraits/${id}-neutral.webp` : '') };
  function open(tab) {
    const sh = ensure(s.village), news = sh.unseen; sh.unseen = 0;
    const odds = i => { const sl = sh.slots[i], f = slotInfo(sl, OPT()); return sellOdds(priceOf(sl, OPT()) / f.base) };
    const spec = { title: 'ร้านของเรา', who: HERO, coins: () => s.village.coins, tabs: [['shelf', 'ชั้นวาง'], ['put', 'วางของ'], ['log', 'สมุดยอดขาย']].map(([id, name]) => ({ name, on: id === tab, go: () => open(id) })), onClose: () => { if (ui === me) ui = null } };
    if (tab === 'shelf') Object.assign(spec, {
      hello: news ? `มีคนซื้อของไป ${news} ชิ้นตั้งแต่ครั้งก่อน เติมชั้นหน่อยดีกว่า` : sh.slots.some(Boolean) ? 'ของเรียบร้อยดี เดี๋ยวก็มีคนแวะ' : 'ชั้นยังว่างอยู่เลย หยิบอะไรมาวางดีล่ะ', note: here() ? 'คนที่มาตลาดแวะดูทุกชั่วโมง คนที่ชอบของชิ้นนั้นจ่ายเพิ่ม 20%' : 'ปรับราคาได้จากที่นี่ วางหรือเก็บของต้องไปที่ตลาด',
      say: { pick: g => g.blank ? 'ช่องนี้ยังว่าง วางอะไรดีนะ' : guess(g.odds)[1] },
      goods: () => sh.slots.map((sl, i) => { if (!sl) return { id: String(i), blank: true, name: 'ว่าง', price: 0, one: true, text: 'ของที่วางไว้ขายต่อได้แม้เราไม่อยู่', act: { lab: 'ช่องว่าง', value: 0, can: here(), go: here() ? 'เลือกของมาวาง' : 'วางของได้ที่ตลาด' } };
        const f = slotInfo(sl, OPT()), p = priceOf(sl, OPT()), o = odds(i); return { id: String(i), name: f.name, ...look(sl), price: p, one: true, odds: o, text: `ราคาปกติ ${f.base} · คนแวะดูมีโอกาสซื้อ ${Math.round(o * 100)}%`, step: { t: '×' + sl.mult.toFixed(1), d: sl.mult > MIN, u: sl.mult < MAX }, act: { lab: 'ราคาที่ตั้ง', value: p, can: here(), go: here() ? 'เก็บคืน' : 'เก็บคืนได้ที่ตลาด', fly: 'none' } } }),
      step: (i, d) => { setMult(s, +i, sh.slots[i].mult + d * .1); fresh(); return guess(odds(i)) },
      extra: () => { const c = upgradeCost(s); return c ? { go: `ขยายชั้นเป็น ${SIZES[SIZES.indexOf(sh.size) + 1]} ช่อง · ${c} เหรียญ`, can: here() && s.village.coins >= c, run: () => { const why = upgrade(s); if (why) { toast(why); return } fresh(); return 'กว้างขึ้นเยอะเลย วางของได้อีก' } } : null },
      buy: i => { if (!here()) return 0; if (!sh.slots[i]) { open('put'); return 0 } takeBack(s, +i); fresh(); return 'เก็บกลับมาก่อน ไว้ค่อยวางใหม่' } });
    else if (tab === 'put') Object.assign(spec, {
      hello: here() ? 'มีอะไรในกระเป๋าที่พอจะขายได้บ้างนะ' : 'ของพวกนี้ไว้ไปวางที่ตลาด', empty: 'ไม่มีของให้วาง ตีอาวุธ เก็บของป่า หรือเก็บผลผลิตจากไร่มาก่อน', note: 'วางแล้วปรับราคาได้ที่ป้ายชั้นวาง', say: { pick: g => g.name + ' วางไว้หน้าร้านน่าจะดูดี' },
      goods: () => { const full = !sh.slots.includes(null), act = b => ({ lab: 'ราคาปกติ', value: b, can: here() && !full, go: !here() ? 'วางของได้ที่ตลาด' : full ? 'ชั้นเต็มแล้ว' : 'วางบนชั้น' });
        return [...(s.inventory || []).filter(x => !worn(x)).map(x => { const b = slotInfo({ kind: 'gear', item: x }, OPT()).base; return { id: 'g' + x.id, name: gearName(x), ...look({ kind: 'gear', item: x }), price: b, one: true, act: act(b) } }),
          ...Object.entries(s.village.bag || {}).filter(([k, n]) => n > 0 && bagDef(k)).map(([k, n]) => { const f = slotInfo({ kind: 'bag', key: k }, OPT()), L = look({ kind: 'bag', key: k }); return { id: 'b' + k, name: f.name, ...L, text: `มีอยู่ ${n} ชิ้น ${L.short}`, price: f.base, one: true, act: act(f.base) } })] },
      buy: id => { const why = id[0] === 'g' ? placeGear(s, s.inventory.find(x => String(x.id) === id.slice(1))?.id) : placeBag(s, id.slice(1)); if (why) { toast(why); return 0 } sh.last ??= hourOf(s); fresh(); const left = sh.slots.filter(x => !x).length; return left ? `วางแล้ว ยังเหลืออีก ${left} ช่อง` : 'เต็มชั้นพอดี ทีนี้ก็รอลูกค้า' } });
    else Object.assign(spec, { hello: sh.log.length ? 'ดูสิว่าใครซื้ออะไรไปบ้าง' : 'หน้าแรกยังว่างอยู่ รอลูกค้าคนแรก', goods: () => [], page: { n: () => Math.max(1, Math.ceil(sh.log.length / 8)),
      left: p => sh.log.slice(p * 8, p * 8 + 8).map((r, i) => { const f = facePic(r.who); return `<div class="s-rec" style="left:${38 + (i % 2) * 372}px;top:${34 + (i >> 1) * 74}px"><i class="f" style="background-image:url(${f || 'assets/ui/trade/st-coin.webp'})${f ? '' : ';background-size:62%;background-position:50%'}"></i><b>${escH(r.item)}</b>${escH(r.whoName || 'ชาวบ้าน')}${r.liked ? ' <img src="assets/icons/farm/heart.webp" alt="ชอบของชิ้นนี้" title="ชอบของชิ้นนี้ จ่ายเพิ่ม">' : ''} · <em>+${r.price}</em><br><small>${clock(r.day, r.hour)}</small></div>` }).join('') || '<p class="a" style="left:0;right:0;top:150px;text-align:center;font-size:20px">ยังไม่มีใครซื้อของจากร้านเรา</p>',
      cloth: K => `<div class="a ti" style="left:20px">ขายไปแล้ว ${sh.sold} ชิ้น</div><div class="a lab" style="left:20px;top:56px">รายได้รวม</div><div class="a num" style="left:20px;top:82px">${sh.earned}</div><div class="a pile" style="left:150px;top:60px;width:440px;height:120px">${sh.earned ? K.pile(sh.earned, 440) : ''}</div>` } });
    const me = root.ShopStall.open(spec); ui = me;
  }
  root.PlayerShopUI = { open: () => open('shelf') };
  if (typeof openPanel === 'function') { const base = openPanel; openPanel = function (w) { if (w === 'shop') { if (typeof busy !== 'undefined' && busy) return; root.PlayerShopUI.open(); return } return base.apply(this, arguments) } }

  /* ---------- toast + news ---------- */
  function toast(msg) {
    if (root.Toast) return root.Toast.show(msg, { ms: 4200 });
    let el = document.getElementById('pshopToast');
    if (!el) { el = document.createElement('div'); el.id = 'pshopToast'; el.setAttribute('role', 'status'); document.body.appendChild(el) }
    el.textContent = msg; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 4200);
  }
  function mind() {
    const vt = root.VillageTown; for (const f of [vt?.marketFrame, vt?.frame]) { try { const M = f?.contentWindow?.Mind; if (M?.emit) return M } catch (e) { } }
    return null;
  }
  function deliverNews(sh) {
    if (!sh.news.length) return; const M = mind(); if (!M) return;
    for (const n of sh.news.splice(0)) { try { M.emit('shop:sale', { who: n.who || undefined, whoName: n.who ? undefined : 'ชาวบ้าน', result: n.item, gold: n.price, t: n.t }) } catch (e) { } }
    try { save() } catch (e) { }
  }
  function excluded() { const v = s.village, out = new Set(); for (const p of [...(v.party || []), ...(v.bench || [])]) if (p?.key) out.add(p.key); return out }
  function tick() {
    if (!s?.village || root.TitleScreen?.active) return;
    const sh = ensure(s.village), VL = root.VillageLife;
    const sales = simulate(s, { ...OPT(), people: VL?.P || {}, present: VL?.present, excluded: excluded() });
    if (sales.length) {
      try { save() } catch (e) { }
      const total = sales.reduce((a, r) => a + r.price, 0);
      toast(sales.length === 1 ? `ร้านของเรา: ${sales[0].whoName || 'ชาวบ้าน'} ซื้อ ${sales[0].item} · ◉ +${total}` : `ร้านของเรา: ขายได้ ${sales.length} ชิ้น · ◉ +${total}`);
      try { root.render?.() } catch (e) { }
      if (ui) { sh.unseen = 0; ui.draw() }
    }
    deliverNews(sh);
  }
  const st = document.createElement('style');
  st.textContent = `#pshopToast{position:fixed;left:50%;bottom:22px;transform:translate(-50%,20px);background:#3b2a18;color:#fbefd6;padding:9px 16px;border-radius:999px;font-size:14px;opacity:0;pointer-events:none;transition:.3s;z-index:9999;box-shadow:0 6px 18px rgba(0,0,0,.3)}
#pshopToast.on{opacity:1;transform:translate(-50%,0)}`;
  document.head.appendChild(st);
  setInterval(tick, 2000);
  root.PlayerShop = { ...core, tick, toast, bagImg };
})(typeof globalThis !== 'undefined' ? globalThis : this);
