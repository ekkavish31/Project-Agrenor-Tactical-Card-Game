/* v98.1619 · CARD FACE (paper): the card look the creator chose on 24 Dec 2026 — cream paper on a frame in the element's colour, gold foil, symbols instead of stat names, night-compass back.
   CardFace.html(card, { mini, art, rules })  → the face of a card of js/card-studio.js (all 9 families)
   CardFace.back()                            → the back
   CardFace.fit(root)                         → shrinks a name / text that does not fit its box (call it after the html is on the page)
   CardFace.stats(card) / extras(card)        → the numbers and rule words, read from the RULES of the game (js/flat-battle.js), never typed twice
   Pictures: assets/cards/paper/ (one paper per element, back, sym/) · boxes: measured on the 1500 × 2202 px paper, written here as px and turned into cqw / %.
   Two looks: 'full' (v98.1628 · the picture fills the card, the element orb in a compass ring, light words on a leather foot — the creator's picks of 24 and 27 Dec; the corners show the rarity) and 'paper' (v98.1619). CardFace.look() reads it, ?card=paper / ?card=full in the address tries the other one.
   In a text: {atk} {target} {def} … puts that symbol in the line. Look: css/card-face.css. */
(function (root) {
  'use strict';
  const DIR = 'assets/cards/paper/', PAPERS = ['fire', 'water', 'light', 'dark', 'wind', 'ice', 'earth', 'nature', 'chaos', 'fusion'];
  /* the pictures that show the character of the card (tools/cards/full-face.html) and the frames (tools/cards/build-frames.cjs: raised gold on leather, the material of the back); a card whose picture was changed in the editor keeps its own */
  /* v98.1691 · the card shows about 60 % of a 7:5 picture's width: where to look when the person or the point of the picture is not in the middle (0 = left edge, 100 = right edge) */
  const FOCUS = { sunfall: 8, mixCS: 64, mixRCS: 72, mixRMS: 62, mixRG: 38, mixRCG: 100, mixMG: 78, mixWR: 38, mixWCS: 62, moonless: 62 };
  const FULL = 'assets/cards/full/', FRAME = 'assets/cards/frame/', RANKS = { common: 1, good: 1, rare: 1, epic: 1, legend: 1 };
  // A full illustration is tied to the shipped source. Keep replacement images from the editor.
  const CAST = {
    backstab: 'tactic-backstab', ambush: 'tactic-ambush',
    tide: 'tactic-tide', evade: 'tactic-evade', firstAid: 'tactic-firstAid', counter: 'tactic-counter',
    pull: 'tactic-pull', dive: 'tactic-dive', formation: 'tactic-formation',
    skill: 'tactic-skill', spell: 'tactic-spell',
    rest: 'tactic-rest', push: 'tactic-push', mend: 'tactic-mend',
    attack: 'tactic-attack', guard: 'tactic-guard', line: 'tactic-line', snipe: 'skills/snipe',
    frost: 'tactic-frost', whirl: 'tactic-whirl', flame: 'tactic-flame'
  };
  const MOVE_ART = { step: 'tactic-step', walk: 'tactic-walk', run: 'tactic-run', sprint: 'tactic-sprint' };
  const sister = () => { try { return (root.HeroVariant?.get?.() || localStorage.getItem('projectA.heroVariant')) === 'female' } catch (e) { return false } };
  let LOOK = 'full'; try { const w = new URLSearchParams(root.location?.search).get('card'); if (w === 'paper' || w === 'full') LOOK = w } catch (e) { }
  const SYMBOLS = { atk: 'พลังโจมตี', target: 'ระยะ', def: 'ป้องกัน', heal: 'ฟื้นเลือด', bolt: 'ฟื้นแรง', speed: 'เดิน', push: 'ผลักถอย', pull: 'ดึงเข้าหา', behind: 'โบนัสตีจากหลัง', leap: 'กระโจนเข้าหา', evade: 'หลบ', burst: 'โดนหลายเป้า', fire: 'โอกาสติดไหม้', ice: 'โอกาสแช่แข็ง', skull: 'โอกาสติดพิษ', hp: 'พลังชีวิต' };
  const STATUS_SYM = { burn: 'fire', freeze: 'ice', poison: 'skull', toxin: 'skull' };
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FB = () => root.FlatBattle, num = v => Number.isFinite(+v) ? +v : 0, pct = p => Math.round(p * 100) + '%';
  const sym = (k, cls = '') => SYMBOLS[k] ? `<img class="cf-sym ${cls}" src="${DIR}sym/${k}.webp" alt="${SYMBOLS[k]}" title="${SYMBOLS[k]}" draggable="false">` : '';

  /* ---------- numbers: from the rules ---------- */
  const ruleOf = c => { const F = FB(); if (!F) return null; return c.family === 'action' ? F.baseRule(c.ref) : c.family === 'consumable' ? F.itemRule(c.ref) : null };
  const statusOf = (c, r) => c.family === 'action' ? FB()?.CARD_STATUS?.[c.ref] : r?.status;
  const moveOf = c => root.TacticsDecks?.MOVE?.[c.ref];
  /* the element of a combat card is part of its rule too (CARD_EL); cards without one follow the weapon in hand and keep the element of the design */
  function element(c) { const e = c.family === 'action' && FB()?.CARD_EL?.[c.ref] || c.element || ''; return e === 'lightning' ? 'wind' : e }
  function cost(c) {
    if (c.family === 'move') return moveOf(c)?.stamina ?? c.cost?.energy ?? '';
    if (c.family === 'action') { const r = ruleOf(c); return r ? r.st || 0 : c.cost?.energy ?? '' }
    return c.family === 'equip' ? c.cost?.energy || '' : '';
  }
  function ruleStats(c, r) {
    const out = [], S = statusOf(c, r);
    if (r.dmg) out.push(['atk', r.dmg + (r.hits ? '×' + r.hits : '')]);
    if (r.range) out.push(['target', r.range]);
    if (r.guard || r.guardAfter) out.push(['def', r.guard || r.guardAfter]);
    if (r.heal || r.drain) out.push(['heal', r.heal || r.drain]);
    if (r.restore) out.push(['bolt', r.restore]);
    if (r.move) out.push(['speed', '+' + r.move]);
    if (r.push) out.push(['push', r.push]);
    if (r.pull || r.pullN) out.push(['pull', r.pull || r.pullN]);
    if (r.behind) out.push(['behind', '+' + r.behind]);
    if (r.evade || r.evadeAfter || r.ward) out.push(['evade', 1]);
    if (S && STATUS_SYM[S[0]]) out.push([STATUS_SYM[S[0]], pct(S[1])]);
    if (r.leap) out.push(['leap', '']);
    if (r.aoe) out.push(['burst', '']);
    return out;
  }
  function allStats(c) {
    const a = c.attr || {}, r = ruleOf(c); if (r) return ruleStats(c, r);
    if (c.family === 'move') { const m = moveOf(c); return [['speed', m?.move ?? a.move ?? ''], ...(m?.guard ? [['def', m.guard]] : [])] }
    const far = num(a.ranged) > num(a.atk), W = c.family === 'equip' && root.TacticsCore?.WEAPONS?.[c.ref || String(c.id).replace(/^e-/, '')];
    const L = c.family === 'unit' || c.family === 'enemy' ? [['hp', a.hp], ['atk', far ? a.ranged : a.atk], ['target', far || !num(a.ranged) ? c.range : 0], ['speed', a.move], ['def', a.def]]
      : c.family === 'equip' ? [['atk', W?.damage || a.atk], ['target', W?.range || (a.atk ? c.range : 0)], ['def', a.def]]
      : c.family === 'consumable' ? [['atk', a.power], ['target', a.power ? c.range : 0], ['heal', a.hp], ['bolt', a.stamina]] : [];
    return L.filter(([, v]) => num(v) > 0);
  }
  const MAX = 4, stats = c => allStats(c).slice(0, MAX);
  /* rule words that have no symbol, or that did not fit in the row */
  function extras(c) {
    const r = ruleOf(c), a = c.attr || {};
    if (['enemy', 'unit'].includes(c.family) && num(a.atk) && num(a.ranged)) return [num(a.ranged) > num(a.atk) ? 'ประชิด {atk} ' + a.atk : `ยิงไกล {atk} ${a.ranged} {target} ${c.range}`]; // two attacks: the stronger one is in the row, the other one here
    if (!r) return [];
    const out = allStats(c).slice(MAX).map(([k, v]) => `{${k}} ${v === '' ? SYMBOLS[k] : v}`), S = statusOf(c, r), F = FB();
    if (S && !STATUS_SYM[S[0]]) out.push((F.STATUS[S[0]]?.name || S[0]) + (S[1] < 1 ? ' ' + pct(S[1]) : ''));
    if (r.pierce) out.push('ทะลุถึงตัวหลัง'); if (r.chain) out.push('เด้งต่อ ' + pct(r.chain.p)); if (r.slow) out.push('เป้าเดินช้าลง'); if (r.turnAway) out.push('เป้าหันหลังให้'); if (r.douse) out.push('ดับไหม้');
    if (r.bumpDmg) out.push('ชนสิ่งกีดขวาง {atk} ' + r.bumpDmg); if (r.bounce) out.push('ตัวที่โดนชน {atk} ' + r.bounce); if (r.vortex) out.push('ดูดศัตรูรอบเป้าเข้าหากัน');
    if (r.through) out.push('ไปโผล่ข้างหลังเป้า'); if (r.retreat) out.push('ตีแล้วถอย ' + r.retreat + ' ช่อง'); if (r.perLevel || r.upLevel) out.push('{atk} +' + (r.perLevel || r.upLevel) + ' ต่อระดับความสูง');
    if (r.followUp) out.push('เป้าเพิ่งถูกขยับ {atk} +' + r.followUp); if (r.team) out.push('เพื่อนข้างเป้า {atk} +' + r.team + ' ต่อคน'); if (r.throwBack) out.push('เหวี่ยงไปข้างหลัง ' + r.throwBack + ' ช่อง');
    if (r.mark) out.push('ประทับตรา +1'); if (r.burst) out.push('ตราละ {atk} +' + r.burst); if (r.seed) out.push('ดูดเลือดคืนเรา 2 เทิร์น'); if (r.counter) out.push('โดนตีแล้วสวนกลับ'); if (r.ambush) out.push('ตีครั้งถัดไป ×' + r.ambush);
    if (r.tile) out.push(r.tile === 'fire' ? 'พื้นติดไฟ 2 เทิร์น' : 'พื้นเป็นน้ำแข็ง 2 เทิร์น'); if (r.pillar) out.push('เสาหินกั้น 2 เทิร์น'); if (r.swap) out.push('สลับที่กับเป้า'); if (r.baton) out.push('เพื่อนใกล้สุด {def} 8 และตีถัดไป ×1.3');
    if (r.mirror) out.push('สะท้อนการยิงครั้งถัดไป'); if (r.focus) out.push('เวทใบถัดไป ×' + r.focus); if (r.perch) out.push('โบนัสความสูง ×' + r.perch); if (r.climb) out.push('ข้ามต่างระดับได้ 2');
    if (r.aura) out.push(['ทีมในระยะ ' + r.aura.r, r.aura.guard && '{def} ' + r.aura.guard, r.aura.heal && '{heal} ' + r.aura.heal, r.aura.amp && 'ตีถัดไป ×' + r.aura.amp].filter(Boolean).join(' '));
    if (r.cure) out.push('ล้างสถานะผิดปกติ'); if (r.thorns) out.push('ผู้ตีประชิดโดน {atk} ' + r.thorns); if (r.coat) out.push('ตีครั้งถัดไป' + (F.STATUS[r.coat[0]]?.name || '') + ' ' + pct(r.coat[1]));
    if (r.weapon) out.push('ต้องถือ' + (r.weapon.includes('sword') && r.weapon.includes('hammer') ? 'อาวุธประชิด' : r.weapon.map(w => F.WEAPON_TH?.[w] || w).join(' หรือ ')));   // any blade, spear or hammer
    return out;
  }

  /* ---------- words ---------- */
  function typeLine(c) { const a = c.attr || {}; return c.family === 'enemy' ? [a.title || '', a.rank && a.rank !== 'ทั่วไป' ? a.rank : '', a.title ? '' : c.type].filter(Boolean).slice(0, 2).join(' · ') : c.type || '' }
  /* the sentence on the card: the creator's own (paperText) or the short line the card already has. The old "effects" of combat cards repeat numbers that the rules have moved on from, so they are not used. */
  const SAID = /^(ในสนามรบ: ?)?((ฟื้น ?)?(HP|แรง) ?\d+( และแรง \d+)?|ได้เกราะกันความเสียหาย \d+|.*ความเสียหาย \d+)$/; // an item sentence that only repeats the numbers in the row
  function baseText(c) {
    if (c.family === 'action') return c.main?.label || '';
    if (c.family === 'move') return moveOf(c)?.note || (c.effects || [])[0] || '';
    const L = (c.effects || []).filter(x => String(x).trim()).slice(0, 3);
    return (ruleOf(c) ? L.map(x => String(x).split(' · ').filter(p => !SAID.test(p.trim())).join(' · ')).filter(Boolean) : L).join('\n');
  }
  const text = c => c.paperText ?? baseText(c);
  const rich = t => esc(t).replace(/\{(\w+)\}/g, (m, k) => sym(k, 'in') || m);
  function lines(c) {
    const L = String(text(c)).split('\n').map(x => x.trim()).filter(Boolean);
    // Some shipped labels already end with a rule, e.g. snipe's status chance.
    const X = extras(c).filter(rule => !L.some(line => line === rule || line.endsWith(' ' + rule)));
    for (let i = 0; i < X.length; i += 2) L.push(X.slice(i, i + 2).join(' · '));
    return L;
  }

  /* ---------- html ---------- */
  function html(c, opt = {}) {
    const el = element(c), paper = PAPERS.includes(el) ? el : 'plain', a = c.art || {}, src = a.data || a.src || opt.fallbackArt, k = cost(c), T = typeLine(c), L = lines(c);
    const fit = a.fit || (['enemy', 'unit'].includes(c.family) ? 'contain' : 'cover');
    const full = LOOK === 'full', original = full && (c.family === 'action' ? CAST[c.ref] : c.family === 'move' && MOVE_ART[c.ref]);
    const shown = original && src === `assets/cards/${original}.webp`
      ? FULL + 'art-' + c.ref + (c.ref === 'flame' ? (sister() ? '-female' : '-male') : '') + '.webp' : src;
    const pic = src ? `<img src="${esc(shown)}" alt="" draggable="false" loading="lazy" style="object-fit:${fit};${c.family === 'action' && FOCUS[c.ref] != null ? `object-position:${FOCUS[c.ref]}% 50%;` : ''}transform:translate(${num(a.x)}%,${num(a.y)}%) rotate(${num(a.rot)}deg) scale(${(a.scale || 1) * (a.flipX ? -1 : 1)},${a.scale || 1})">` : `<span class="cf-noart">${opt.noArt || 'ยังไม่มีภาพ'}</span>`;
    if (full) {
      const row = stats(c), one = ([s, v]) => `<b>${sym(s)}${esc(v)}</b>`, side = row.length > 1 ? row.slice(0, 2) : [];
      return `<div class="cface full${opt.mini ? ' mini' : ''}${side.length ? ' sides' : ''}" data-card="${esc(c.id)}" data-el="${paper}"><div class="cf-art">${pic}</div><img class="cf-paper" src="${FRAME + (opt.mini ? 'mini-' : '') + paper}.webp" alt="" draggable="false">${opt.mini ? '' : `<img class="cf-rank" src="${FRAME}rank-${RANKS[c.rarity] ? c.rarity : c.rarity === 'uncommon' ? 'good' : 'common'}.webp" alt="" draggable="false">`}${paper !== 'plain' ? `<img class="cf-seal" src="assets/cards/elements/${el}.webp" alt="" draggable="false">` : ''}
 <div class="cf-name"><span>${esc(c.name)}</span></div>${k === '' || k == null || opt.mini && !+k ? '' : `<div class="cf-cost" title="แรงที่ใช้">${esc(k)}</div>`}${side.map((x, i) => `<div class="cf-side s${i}"><span>${one(x)}</span></div>`).join('')}
 <div class="cf-stats"><span>${row.map(one).join('')}</span></div><div class="cf-text"><div>${L.map(x => `<p>${rich(x)}</p>`).join('')}</div></div><div class="cf-type"><span>${esc(T)}</span></div></div>`;
    }
    return `<div class="cface${opt.mini ? ' mini' : ''}" data-card="${esc(c.id)}"><div class="cf-art">${pic}</div><img class="cf-paper" src="${DIR + paper}.webp" alt="" draggable="false">${PAPERS.includes(el) ? `<img class="cf-seal" src="assets/cards/elements/${el}.webp" alt="" draggable="false">` : ''}
 <div class="cf-name"><span>${esc(c.name)}</span></div>${k === '' || k == null || opt.mini && !+k ? '' : `<div class="cf-cost" title="แรงที่ใช้">${esc(k)}</div>`}<div class="cf-type"><span>${esc(T)}</span></div>
 <div class="cf-stats"><span>${stats(c).map(([s, v]) => `<b>${sym(s)}${esc(v)}</b>`).join('')}</span></div><div class="cf-text"><div>${L.map(x => `<p>${rich(x)}</p>`).join('')}</div></div></div>`;
  }
  const back = () => `<div class="cface cf-back"><img class="cf-paper" src="${DIR}back.webp" alt="หลังการ์ด" draggable="false"></div>`;
  function fit(el) {
    el.querySelectorAll('.cf-name,.cf-type,.cf-side,.cf-stats,.cf-text').forEach(b => { const x = b.firstElementChild; if (!x || !b.clientWidth) return; b.style.fontSize = ''; let f = parseFloat(getComputedStyle(b).fontSize), n = 0; while ((x.scrollWidth > b.clientWidth + 1 || x.offsetHeight > b.clientHeight + 1) && n++ < 30) { f *= .95; b.style.fontSize = f + 'px' } b.dataset.shrunk = n });
  }
  /* v98.1622 · every face that comes onto the page is fitted by itself, and again when its size changes (a closed window has no size yet), so the many places that print a card need no extra call */
  if (root.MutationObserver && root.ResizeObserver) {
    let due = false; const ro = new ResizeObserver(L => L.forEach(e => e.contentRect.width && fit(e.target)));
    const look = () => { due = false; document.querySelectorAll('.cface:not([data-fit])').forEach(e => { e.dataset.fit = 1; ro.observe(e) }) };
    new MutationObserver(M => { if (!due && M.some(m => m.addedNodes.length)) { due = true; requestAnimationFrame(look) } }).observe(document, { childList: true, subtree: true });
  }
  const api = { html, back, fit, look: () => LOOK, stats, extras, element, cost, text, baseText, sym, SYMBOLS, ruleOf };
  root.CardFace = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
