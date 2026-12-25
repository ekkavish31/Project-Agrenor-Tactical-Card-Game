/* v98.297 · SOUND EFFECTS from Kenney's free packs (CC0 — assets/audio/sfx/kenney/LICENSE.txt). The game used procedural beeps; these are real recordings.
   Sfx.play('ui-click')             one random variant of a catalog name (variants are files name-1.mp3 … name-N.mp3, see V below)
   Sfx.battle(kind, strength)       the battle's sound kinds (slash, swing, hammer, block, step …) → returns true when a recording played (else the caller uses its own synth)
   Sfx.walk(dt, moving, surface)    footsteps while a character walks (grass | stone | wood | snow | carpet)
   Auto: every press of a button / link / select / checkbox plays a click (back / confirm / toggle by its text), dialogs open + close, gold changes (coins).
   Opt out: data-nosfx on an element · ?sfx=0 · localStorage project-a-sfx = {"ui":false}.  Volume = the game's effect volume (BattlePolish.volume, 0–1).
   Needs one tap / key first (browsers keep the audio locked until then). Files are converted by tools/build-sfx.py. */
(function (root) {
  'use strict';
  const BASE = 'assets/audio/sfx/kenney/';
  /* name → number of variants */
  const V = { 'ui-click': 3, 'ui-tick': 2, 'ui-back': 2, 'ui-close': 2, 'ui-open': 2, 'ui-toggle': 2, 'ui-select': 3, 'ui-confirm': 3, 'ui-error': 2, 'ui-scroll': 2, 'ui-drop': 2, 'ui-pluck': 2, 'ui-question': 1, 'ui-bong': 1, 'ui-maximize': 2, 'ui-minimize': 2, 'ui-hover': 1, 'ui-mouseclick': 1, 'ui-switch': 2, 'ui-normal': 1, 'ui-get': 1,
    coins: 2, 'door-open': 2, 'door-close': 2, 'book-open': 1, 'book-close': 1, 'book-flip': 2, page: 3, 'card-slide': 4, 'card-place': 4, 'card-fan': 2, 'card-shuffle': 1, 'card-shove': 3, cloth: 2, latch: 2, creak: 2, pot: 2, leather: 2, chop: 1, knife: 2, 'draw-knife': 2, belt: 2,
    'step-grass': 4, 'step-wood': 4, 'step-stone': 4, 'step-snow': 4, 'step-carpet': 4,
    'hit-metal-light': 3, 'hit-metal': 2, 'hit-metal-heavy': 2, 'hit-punch': 3, 'hit-punch-heavy': 2, 'hit-wood': 2, 'hit-wood-heavy': 2, 'hit-plate': 2, 'hit-plate-heavy': 4, 'hit-blade': 4, 'hit-thud': 3, 'hit-soft': 2, 'hit-generic': 2, 'hit-glass': 2, 'hit-bell': 1, 'hit-mining': 2, 'hit-tin': 1,
    'mg-cast': 3, 'mg-magic': 3, 'mg-heal': 3, 'mg-lightning': 3, 'mg-fire': 3, 'mg-earth': 3, 'mg-boom': 2, 'mg-slime': 2, 'mg-shield': 2, 'mg-debuff': 3, 'mg-buff': 3,
    'level-up': 2, 'item-get': 2, notify: 2, defeat: 2, victory: 3, 'quest-done': 2, fanfare: 2 };
  /* loudness per family (the files are normalised to the same level, UI should sit under the game) */
  const GAIN = { ui: .5, step: .42, hit: .8, coins: .55, door: .6, book: .6, page: .55, card: .6, mg: .7, level: .7, item: .6, notify: .5, defeat: .7, victory: .75, quest: .7, fanfare: .7 };
  /* v98.1411 · the creator's own recordings: ui-normal = every ordinary button (not opening the book) · ui-get = a button that RECEIVES something useful (card, item …); the Kenney clicks are aliased to them */
  const GAINX = { 'ui-normal': 1, 'ui-get': .75 };
  const ALIAS = { 'ui-click': 'ui-normal', 'ui-select': 'ui-normal', 'ui-confirm': 'ui-normal', 'ui-toggle': 'ui-normal', 'ui-tick': 'ui-normal', 'ui-mouseclick': 'ui-normal', 'ui-switch': 'ui-normal', 'ui-back': 'ui-normal', 'ui-close': 'ui-normal', 'item-get': 'ui-get' };
  const gainOf = n => GAINX[n] ?? GAIN[n.split('-')[0]] ?? .6;
  /* the battle's own sound kinds → catalog names (v98.298: magic / elements / victory / defeat now have recordings too; a kind that is not listed keeps the old synth) */
  const BATTLE = { slash: ['hit-blade'], swing: ['draw-knife', 'knife'], knife: ['knife', 'hit-metal-light'], spear: ['hit-blade'], rapier: ['hit-metal', 'hit-blade'], sword: ['hit-blade'], hammer: ['hit-plate-heavy', 'hit-thud'], blunt: ['hit-thud'], axe: ['hit-thud', 'chop'], unarmed: ['hit-punch-heavy'], bow: ['hit-generic'], block: ['hit-plate-heavy'], critical: ['hit-plate-heavy', 'hit-metal-heavy'], miss: ['cloth'], down: ['hit-thud'], step: ['step-stone'],
    cast: ['mg-cast'], magic: ['mg-magic'], fusion: ['mg-magic'], staff: ['mg-cast'], tome: ['page'], heal: ['mg-heal'], lightning: ['mg-lightning'], fire: ['mg-fire'], earth: ['mg-earth'], ice: ['hit-glass', 'mg-shield'], shield: ['mg-shield'], buff: ['mg-buff'], debuff: ['mg-debuff'], boom: ['mg-boom'], slime: ['mg-slime'], victory: ['victory'], lose: ['defeat'] };
  /* v98.1151 · MIX (Editor › 🔊 เสียง): per-sound loudness / pitch / mute and which sounds a battle kind uses · stored in localStorage 'project-a-sfx-mix-v1' (pushed like other editor values) */
  const MIXKEY = 'project-a-sfx-mix-v1'; let mixC = null, mixRaw = null;
  const mix = () => { let r = null; try { r = localStorage.getItem(MIXKEY) } catch (e) { } if (r !== mixRaw || !mixC) { mixRaw = r; try { mixC = JSON.parse(r || '{}') || {} } catch (e) { mixC = {} } } return mixC };
  const Q = new URLSearchParams(location.search);
  let ac = null, off = Q.get('sfx') === '0' || Q.get('edit') === '1';
  const cfg = (() => { try { return JSON.parse(localStorage.getItem('project-a-sfx') || '{}') } catch (e) { return {} } })();
  const buf = {}, pend = {};
  const vol = () => { const v = root.BattlePolish?.volume; if (Number.isFinite(v)) return v; try { const p = JSON.parse(localStorage.getItem('project-a-battle-polish') || '{}'); if (Number.isFinite(p.volume)) return p.volume } catch (e) { } return .65 };
  function ctx() { if (!ac) { const A = root.AudioContext || root.webkitAudioContext; if (!A) return null; try { ac = new A() } catch (e) { return null } } if (ac.state === 'suspended') ac.resume().catch(() => { }); return ac }
  const file = (n, i) => BASE + n + (V[n] > 1 ? '-' + i : '') + '.mp3';
  function load(n, i) {
    const f = file(n, i); if (buf[f]) return Promise.resolve(buf[f]); if (pend[f]) return pend[f];
    return pend[f] = fetch(f).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((ok, no) => { const a = ctx(); if (!a) return no(); a.decodeAudioData(b, ok, no) })).then(b => (buf[f] = b)).catch(() => { delete pend[f]; return null });
  }
  const ready = (n, i) => !!buf[file(n, i)];
  /* play one variant · o = { vol (0–1 on top of the family gain), rate (pitch) } · returns true if it started now */
  function play(n, o = {}) {
    n = ALIAS[n] || n; if (off || !V[n]) return false; const v = vol(); if (!v) return false; const a = ctx(); if (!a || a.state !== 'running') return false;
    const M = mix(); if (M.mute?.[n]) return false;
    const i = o.i || 1 + Math.floor(Math.random() * V[n]), b = buf[file(n, i)];
    if (!b) { load(n, i); return false }          /* first time: it loads for the NEXT press */
    const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; s.playbackRate.value = (o.rate || 1) * (M.rate?.[n] || 1) * (o.exact ? 1 : .96 + Math.random() * .08); g.gain.value = Math.min(1, v * gainOf(n) * (M.gain?.[n] ?? 1) * (o.vol ?? 1)); s.connect(g); g.connect(a.destination); s.start(); return true;
  }
  /* the battle's own kinds: true = a recording played */
  function battle(kind, strength = .6) { const L = mix().map?.[kind]?.length ? mix().map[kind] : BATTLE[kind]; if (!L || off) return false; const n = L[Math.floor(Math.random() * L.length)]; return play(n, { vol: .55 + strength * .6, rate: n.startsWith('hit-') ? .9 - Math.min(.15, strength * .1) : 1 }) }   /* v98.1143 · hits a bit lower = heavier */
  /* v98.1146 · cancel / close: soft paper-book thud + a low pluck falling away (replaces the 8-bit bleep) · hover: a light glassy tick */
  function back() { play('ui-normal') }
  let hoverT = 0; function hover() { const n = performance.now(); if (n - hoverT < 70) return; hoverT = n; play('ui-hover', { vol: .55 }) }
  let stepT = 0, stepI = 0;
  function walk(dt, moving, surface = 'grass', every = .36) { if (!moving) { stepT = every * .6; return } stepT += dt; if (stepT >= every) { stepT = 0; stepI++; play('step-' + surface, { vol: .8 + (stepI % 2) * .1 }) } }
  function preload(list) { for (const n of list) if (V[n]) for (let i = 1; i <= V[n]; i++) load(n, i) }
  /* v98.1236 · ENCOUNTER stinger: the exciting 3-second sting (rising whoosh → a hit with the flash → a driving D-minor ostinato → a snare-roll riser → a final accent as the bars open) played with the "ENCOUNTER!" cut
     (js/battle-launcher.js) and the world map's ENCOUNTER! / BOSS! / AMBUSH! screens. Synthesised by tools/synth-vfx-sounds.py → assets/audio/sfx/vfx/encounter.mp3 · volume = the game's effect volume. */
  let encAudio = null;
  /* v98.1467 · kind = 'boss' | 'ambush' | 'night' → its own stinger (tools/synth-vfx-sounds.py encounters) · anything else = the normal one */
  const ENC_KIND = { boss: 'encounter-boss', ambush: 'encounter-ambush', night: 'encounter-night' };
  function encounter(kind) {
    if (off) return false; const v = vol(); if (!v) return false;
    try { if (encAudio) encAudio.pause(); encAudio = new Audio('assets/audio/sfx/vfx/' + (ENC_KIND[kind] || 'encounter') + '.mp3'); encAudio.volume = Math.min(1, v * 1.15); const p = encAudio.play(); if (p && p.catch) p.catch(() => { }); return true } catch (e) { return false }
  }
  /* v98.1241 · a whole recording of an effect (the WebGL spells' sounds) · rate = the battle speed (pitch kept) · several can overlap */
  function recording(file, rate = 1, gain = 1) {
    if (off) return false; const v = vol(); if (!v) return false;
    try { const a = new Audio(file); a.volume = Math.min(1, v * 1.1 * gain); a.playbackRate = Math.max(.5, Math.min(3, rate)); try { a.preservesPitch = true } catch (e) { } const p = a.play(); if (p && p.catch) p.catch(() => { }); return true } catch (e) { return false }
  }
  /* v98.1655 · the blow itself (assets/audio/sfx/vfx/imp-<name>.mp3): decoded beforehand and set on the clock of the sound card, so it falls on the contact to the millisecond (an Audio element starts 20 – 60 ms late).
     name = element or steel · wait = ms from now · gain = by the level of the spell · rate = lower for a heavier one; each blow differs a little, so the same card played twice does not sound copied */
  const IMP = {}, IMPS = ['fire', 'ice', 'water', 'lightning', 'wind', 'earth', 'holy', 'dark', 'arcane', 'nature', 'chaos', 'steel']; let press = null;
  function strikeLoad(n) { return IMP[n] ||= fetch('assets/audio/sfx/vfx/imp-' + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((ok, no) => { const a = ctx(); if (!a) return no(); a.decodeAudioData(b, ok, no) })).then(b => (IMP[n].buf = b), () => { delete IMP[n] }) }
  function strike(n, ms = 0, gain = 1, rate = 1) {
    if (off || !IMPS.includes(n)) return false; const v = vol(), a = v && ctx(); if (!a || a.state !== 'running') return false; const at = a.currentTime + Math.max(0, ms) / 1000;
    const go = b => { if (!b || a.currentTime > at + .06) return; if (!press) { press = a.createDynamicsCompressor(); press.threshold.value = -9; press.ratio.value = 5; press.attack.value = .004; press.release.value = .14; press.connect(a.destination) }
      const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; s.playbackRate.value = rate * (.97 + Math.random() * .06); g.gain.value = v * 1.1 * gain; s.connect(g).connect(press); s.start(Math.max(a.currentTime, at)) };
    if (IMP[n]?.buf) go(IMP[n].buf); else strikeLoad(n)?.then(go); return true;
  }
  const strikeReady = () => IMPS.forEach(strikeLoad);
  const api = root.Sfx = { strike, strikeReady, V, ALIAS, BATTLE, encounter, recording, gainOf, mix, MIXKEY, play, back, hover, battle, walk, preload, has: n => !!V[n], ready, set(p) { Object.assign(cfg, p); try { localStorage.setItem('project-a-sfx', JSON.stringify(cfg)) } catch (e) { } }, off: v => { off = !!v } };

  /* ---- automatic UI sounds ---- */
  const HIT = 'button,[role=button],a[href],summary,select,input[type=checkbox],input[type=radio],.btn,label.chk,[data-a],[data-act]';
  const BACK = /^\s*(✕|✖|×|x\b|ปิด|ออก|ยกเลิก|กลับ|←|ย้อน|back|close|cancel)/i, GET = /^\s*(รับ|เก็บ|หยิบ|ได้รับ|ซื้อ|เปิดหีบ|เปิดกล่อง|claim|collect|loot|take)/i, OK = /^\s*(✓|✔|เสร็จ|ตกลง|ยืนยัน|บันทึก|ซื้อ|ขาย|ใช้|รับ|เริ่ม|เล่น|ok\b|confirm|save|buy)/i;
  let last = 0;
  function onPress(e) {
    if (cfg.ui === false || off) return; const t = e.target.closest?.(HIT); if (!t || t.closest('[data-nosfx]') || t.disabled || t.getAttribute('aria-disabled') === 'true') return;
    const now = performance.now(); if (now - last < 60) return; last = now;
    ctx(); const txt = ((t.textContent || '') + ' ' + (t.getAttribute('aria-label') || '') + ' ' + (t.title || '')).trim();
    let n = 'ui-normal';
    if (t.dataset.sfx === 'get' || t.closest('[data-sfx=get]') || (GET.test(txt) && !t.matches('select,input[type=checkbox],input[type=radio]'))) n = 'ui-get';
    else if (t.matches('input[type=checkbox],input[type=radio]') || t.matches('label.chk')) n = 'ui-normal';
    else if (t.matches('select')) n = 'ui-normal';
    else if (BACK.test(txt) || t.matches('[data-x],.x,.close')) { back(); return }
    else if (OK.test(txt)) n = 'ui-normal';
    else if (t.closest('.hand,.card,[data-card],#hand')) { play('card-slide', { vol: .95, rate: 1.08 }); return }   /* v98.1165 · picking a card = paper picked up (no chime) */
    play(n);
  }
  document.addEventListener('pointerdown', onPress, true);
  document.addEventListener('pointerdown', function first() { document.removeEventListener('pointerdown', first, true); ctx(); preload(['ui-normal', 'ui-get', 'book-close', 'ui-pluck', 'ui-hover', 'ui-click', 'ui-back', 'ui-confirm', 'ui-toggle', 'ui-tick', 'ui-select', 'ui-open', 'ui-close', 'coins', 'step-grass', 'step-stone']) }, true);
  /* dialogs (<dialog>.showModal / .close) */
  try {
    const P = root.HTMLDialogElement?.prototype;
    if (P && !P.__sfx) { P.__sfx = 1; const sm = P.showModal, cl = P.close;
      P.showModal = function () { if (!this.hasAttribute('data-nosfx')) play('ui-open'); return sm.apply(this, arguments) };
      P.close = function () { if (this.open && !this.hasAttribute('data-nosfx')) play('ui-close'); return cl.apply(this, arguments) } }
  } catch (e) { }
})(typeof window !== 'undefined' ? window : globalThis);
