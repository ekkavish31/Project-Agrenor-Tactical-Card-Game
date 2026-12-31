/* v98.1444 · HERO STANCES — the hero's battle-ready pose by the weapon in his hand (owner 11 Dec 2026).
   The artist drew each stance with the held item painted flat purple; the purple was removed (the body behind it restored from the other frames of the
   same direction) and kept as a separate GRIP layer: assets/characters/hero-male/stance/<group>-<sw|ne>.webp + <group>-<sw|ne>-grip.webp.
   Groups by how the weapon is held: unarmed · one-hand (sword knife rapier) · heavy (hammer log axe) · long (spear staff) · bow · tome.
   SE / NW = the SW / NE picture mirrored. Unsupported loadouts and views keep the previous ready pose.
   Drawing (js/town-battle.js drawHero): weapon UNDER the body → body → the same weapon again OVER the body, but only inside the grip layer
   (where the purple was), so fingers stay in front of the grip and a gap in the weapon shows the body or the ground behind it.
   Grip anchors (x, y = the hand, 0–1 of the 384 frame · a = blade direction, degrees clockwise from up) were measured from the purple layer;
   heavy / bow (NE) / long (SW) were set by hand. Weapon length = the weapon's own scale (a knife stays short, a spear long). */
(function (root) {
  'use strict';
  const BASE = 'assets/characters/hero-male/stance/';
  const GROUP = { sword: 'one-hand', knife: 'one-hand', rapier: 'one-hand', oldKnife: 'one-hand', hammer: 'heavy', log: 'heavy', axe: 'heavy', spear: 'long', staff: 'long', bow: 'bow', tome: 'tome', wand: 'wand', orb: 'orb' };
  const ANCHOR = {
    'one-hand:SW': { x: .357, y: .375, a: 19 }, 'one-hand:NE': { x: .667, y: .324, a: 21 },   /* v98.1539 · angles measured from the purple grip layer (the blade leans with the fist; SW was drawn straight up) */
    'heavy:SW': { x: .386, y: .606, a: -86 }, 'heavy:NE': { x: .665, y: .594, a: 85 },
    'long:SW': { x: .316, y: .514, a: -74 }, 'long:NE': { x: .68, y: .542, a: 98 },
    'bow:SW': { x: .253, y: .51, a: 162 }, 'bow:NE': { x: .734, y: .487, a: 14 }   /* v98.1785 · waits with the bow lowered; it is drawn in the wind-up only */
  };
  /* v98.1721 · where the TWO fists close round the shaft in those pictures (from the purple layer): js/weapon-anchors.js lays the shaft through both. Not listed = only one hand shows */
  const FISTS = { 'male:heavy:SW': [[.345, .592], [.45, .605]], 'male:heavy:NE': [[.70, .587], [.625, .592]], 'male:long:SW': [[.325, .515], [.575, .582]], 'male:long:NE': [[.72, .555], [.635, .543]],
    'female:heavy:SW': [[.41, .375], [.50, .46]], 'female:long:SW': [[.335, .40], [.645, .55]] };
  const MIR = { SE: 'SW', NW: 'NE' };
  /* v98.1489 · ART_REV goes on every battle pose picture: the pictures were redrawn (v98.1477–1480) without a new address, so a browser / service worker could keep
     the OLD body under the NEW grip anchor and blink points (weapon floating above the fist, eyelids beside the eyes). Raise it when these pictures change. */
  const ART_REV = 'v98.1788', rev = src => src + '?v=' + ART_REV;
  const PICS = {}, pic = src => PICS[src] || (PICS[src] = Object.assign(new Image(), { src: rev(src) }));
  const ok = i => !!(i && i.complete && i.naturalWidth);
  const groupOf = weapon => weapon ? GROUP[weapon] || null : 'unarmed';
  function files() { const out = []; for (const g of ['unarmed', ...new Set(Object.values(GROUP))]) for (const d of ['sw', 'ne']) { out.push(BASE + g + '-' + d + '.webp'); if (g !== 'unarmed') out.push(BASE + g + '-' + d + '-grip.webp') } return out }
  // Rear-view grips use independent coordinates. The spear pivot lies behind the cape on the shaft line.
  const FEMALE_READY = {
    'bow:SW': {x:.20,y:.346,a:180}, 'bow:NE': {x:.744,y:.326,a:0},
    'tome:SW': null, 'tome:NE': null, 'wand:SW': null, 'wand:NE': null,
    'orb:SW': null, 'orb:NE': null,
    'unarmed:SW': null,
    'one-hand:SW': {x:.3165,y:.4547,a:-29.8},
    'heavy:SW': {x:.4593,y:.4301,a:-37.1},
    'long:SW': {x:.6509,y:.5576,a:-64.1},
    'unarmed:NE': null,
    'one-hand:NE': {x:.6636,y:.4170,a:30.2},
    'heavy:NE': {x:.5728,y:.4412,a:34.4},
    'long:NE': {x:.3770,y:.5322,a:65.4}
  };
  function femaleReadyFiles() {
    return Object.keys(FEMALE_READY).flatMap(key => {
      const [group,dir] = key.split(':'), file = HEROINE+'stance/'+group+'-'+dir.toLowerCase();
      return FEMALE_READY[key] && group !== 'bow' ? [file+'.webp',file+'-grip.webp'] : [file+'.webp'];
    });
  }
  function preload() { files().concat(femaleReadyFiles()).forEach(pic) }
  /* the stance for this look / weapon / screen direction → { group, src, body, grip, flip, anchor } or null (keep the old pose) */
  function pick(look, weapon, dir) {
    const female = look === 'female'; if (!female && look !== 'male') return null;
    const g = groupOf(weapon), base = MIR[dir] || dir; if (!g || !['SW', 'NE'].includes(base)) return null;
    const key = g + ':' + base;
    if (female && !Object.hasOwn(FEMALE_READY,key)) return null;
    const folder = female ? HEROINE+'stance/' : BASE;
    const src = folder + g + '-' + base.toLowerCase() + '.webp', body = pic(src); if (!ok(body)) return null;
    const flip = !!MIR[dir];
    if (female && ['tome','wand','orb'].includes(g)) return femaleFocus(src, body, flip, g);
    const grip = g === 'unarmed' || (female && g === 'bow') ? null : pic(src.replace('.webp','-grip.webp'));
    if (female && grip && !ok(grip)) return null;
    // The open book overlay already includes the correct cover/pages and finger cutouts.
    if (g === 'tome' || g === 'wand' || g === 'orb') return ok(grip) ? { group:g, src: rev(src), body, held:grip, flip, anchor:null } : null;
    let anchor = (female ? FEMALE_READY : ANCHOR)[key] || null;
    // Offset along the shaft for short hafts and the staff's large crystal, keeping the same weapon scale.
    const two = ['heavy', 'long'].includes(g) && FISTS[look + ':' + key]; if (anchor && two) anchor = { ...anchor, x: two[0][0], y: two[0][1], f: [two[1]] };
    else if (female && anchor) {
      const offset = (base === 'SW' ? {staff: .096, axe: -.053, log: -.043} : {staff: .156, spear: .016, hammer: .025})[weapon];
      if (offset) {
        const angle = anchor.a * Math.PI / 180;
        anchor = {...anchor, x:anchor.x + offset*Math.sin(angle), y:anchor.y - offset*Math.cos(angle)};
      }
    }
    if (anchor && flip) anchor = { ...anchor, x: 1 - anchor.x, ...(anchor.f ? { f: anchor.f.map(([x, y]) => [1 - x, y]) } : {}), a: g === 'bow' ? 180 - anchor.a : -anchor.a };   /* v98.1448 · the bow picture is not symmetric (string on its left): mirrored = turned, so the string stays toward the archer · SW was drawn back to front */
    /* v98.1730 · facing the camera both hands close round the shaft (js/grip-hands.js): weapon over the body, hands over the weapon */
    const e = two && anchor && root.GripHands?.elbows('hero-' + look, 'stance:' + g, dir); if (e) return { group: g, src: rev(src), body, grip: null, flip, over: true, anchor: { ...anchor, layer: 'over', who: 'hero-' + look, e } };
    return { group: g, src: rev(src), body, grip: ok(grip) ? grip : null, flip, anchor };
  }
  /* the weapon OVER the body, clipped to the grip layer (drawn into a scratch canvas, then 'destination-in' the grip picture) */
  let cv = null;
  function drawOver(g, st, wimg, def, size, left, top) {
    if (!st.grip || !st.anchor || !root.WeaponAnchors) return;
    const n = Math.max(1, Math.ceil(size)); cv ||= document.createElement('canvas'); if (cv.width !== n || cv.height !== n) { cv.width = n; cv.height = n }
    const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, n, n);
    root.WeaponAnchors.draw(c, wimg, def, st.anchor, size, 0, 0);
    c.globalCompositeOperation = 'destination-in';
    if (st.flip) { c.save(); c.translate(n, 0); c.scale(-1, 1); c.drawImage(st.grip, 0, 0, n, n); c.restore() } else c.drawImage(st.grip, 0, 0, n, n);
    c.globalCompositeOperation = 'source-over';
    g.drawImage(cv, 0, 0, n, n, left, top, size, size);
  }
  function drawUnder(g, st, wimg, def, size, left, top) { if (st.anchor && root.WeaponAnchors) root.WeaponAnchors.draw(g, wimg, def, st.anchor, size, left, top) }
  /* a slow breath around the feet (the transform origin is the ground point, so the feet never move) · every fighter gets its own phase */
  function breath(u, t) {
    let ph = 0; for (const ch of String(u?.id || '')) ph = (ph * 31 + ch.charCodeAt(0)) % 997; ph = ph / 997 * 6.283;
    const k = Math.sin(t * .0021 + ph), k2 = Math.sin(t * .0009 + ph * 1.7);
    return { dx: 0, dy: 0, rot: k2 * .006, sx: 1 - k * .006, sy: 1 + k * .014, wpn: 0 };
  }
  /* v98.1446 · ACTION POSES (owner 11 Dec 2026, from the action sheets): cast (2 frames: wind-up · release, a staff in the purple) and victory
     (1 = fist up · 2 = sword raised). Same shape as a stance, so js/town-battle.js draws them the same way. A weapon is drawn in the pose only when it is
     held the way the purple shows (cast → staff / spear · victory 2 → one-handed); otherwise the pose shows empty hands (victory falls back to frame 1).
     Pictures: assets/characters/hero-male/<file>-<sw|ne>-<n>.webp + -grip.webp (alpha = the purple). A missing picture → null → the old pose. */
  const HERO = 'assets/characters/hero-male/';
  const HEROINE = 'assets/characters/hero-female/';
  // Grip center and angle measured on her victory art, independently of Arz.
  const FEMALE_WIN = {SW:{x:.2932,y:.1264,a:24}, NE:{x:.6628,y:.1266,a:29}};
  function femaleBattleFiles(){
    return glances.map(name => HEROINE+name+'-sw.webp').concat(['sw','ne'].flatMap(d=>[
      'cast/cast-'+d+'-1','cast/cast-'+d+'-2','cast/tome-cast-'+d,'cast/wand-cast-'+d,'cast/orb-cast-'+d,
      'idle/weight-shift-'+d,'idle/item-use-'+d,
      'victory/victory-'+d+'-1','victory/victory-'+d+'-2','victory/victory-'+d+'-2-grip'].map(f=>HEROINE+f+'.webp')));
  }
  const ACTION = { cast: { file: 'cast/cast-{d}-{n}', frames: 2, holds: 'long' }, victory: { file: 'victory/victory-{d}-{n}', frames: 2, holds: 'one-hand' } };
  const ACT_ANCHOR = {
    'cast-1:SW': { x: 0.4523, y: 0.4669, a: -33 }, 'cast-2:SW': { x: 0.1816, y: 0.3555, a: -71 }, 'victory-2:SW': { x: 0.3135, y: 0.1257, a: 53 },
    'cast-1:NE': { x: 0.6553, y: 0.428, a: 29 }, 'cast-2:NE': { x: 0.4913, y: 0.4559, a: 67 }, 'victory-2:NE': { x: .7164, y: .1642, a: -61 }
  };
  /* v98.1544 · where a spell gathers in each casting picture (x, y = 0–1 of the 384 frame): the orb over the palm · the wand's tip · the front fist · the open hand of the tome cast.
     Read off the pictures. A long weapon (staff / spear) uses its own head instead: js/town-battle.js notePalm. */
  const PALM = {
    'stance/orb-sw': [.303, .322], 'stance/orb-ne': [.695, .323], 'cast/orb-cast-sw': [.250, .234], 'cast/orb-cast-ne': [.724, .253],
    'stance/wand-sw': [.282, .292], 'stance/wand-ne': [.727, .286], 'cast/wand-cast-sw': [.175, .243], 'cast/wand-cast-ne': [.784, .229],
    'cast/cast-sw-1': [0.3492, 0.3186], 'cast/cast-ne-1': [0.703, 0.315], 'cast/cast-sw-2': [0.152, 0.3465], 'cast/cast-ne-2': [0.8717, 0.3033],
    'cast/tome-cast-sw': [.290, .268], 'cast/tome-cast-ne': [.845, .30]
  };
  // Share the original item-only layers. Offsets are measured in the unmirrored 384px frame.
  const focusOffsets = {
    'stance/tome-sw': [-.015,.025], 'stance/tome-ne': [-.015,.04],
    'stance/orb-sw': [.01,.025], 'stance/orb-ne': [.02,.018],
    'stance/wand-sw': [.016,.065], 'stance/wand-ne': [-.005,-.016],
    'cast/tome-cast-sw': [-.046,.018], 'cast/tome-cast-ne': [.011,.071],
    'cast/orb-cast-sw': [.025,.018], 'cast/orb-cast-ne': [-.023,.014],
    'cast/wand-cast-sw': [.055,.014], 'cast/wand-cast-ne': [-.052,.018]
  };
  const femaleCast = {
    'cast-1:SW': {x:.348,y:.36,a:-30}, 'cast-2:SW': {x:.215,y:.36,a:-68},
    'cast-1:NE': {x:.66,y:.33,a:30}, 'cast-2:NE': {x:.784,y:.32,a:68}
  };
  function femaleFocus(src, body, flip, group) {
    const key = src.slice(HEROINE.length,-5);
    const shared = HERO + key + '.webp';
    const held = pic(key.startsWith('stance/') ? shared.replace('.webp','-grip.webp') : overlay(shared));
    if (!ok(body) || !ok(held)) return null;
    return { group, src:rev(src), body, held, heldOffset:focusOffsets[key], flip, anchor:null, act:key.startsWith('cast/') ? group : undefined };
  }
  /* the point as it appears on screen (mirrored with the picture) or null */
  function palmOf(pose) {
    const m = /hero-(female|male)\/(.+)\.webp/.exec(pose?.src || '');
    if (!m || !PALM[m[2]]) return null;
    const cast = m[1] === 'female' && /^cast\/cast-(sw|ne)-(\d)$/.exec(m[2]);
    const hand = cast && femaleCast['cast-'+cast[2]+':'+cast[1].toUpperCase()];
    const [dx,dy] = pose.heldOffset || [0,0];
    const x = hand ? hand.x : PALM[m[2]][0]+dx;
    return {x:pose.flip ? 1-x : x, y:hand ? hand.y : PALM[m[2]][1]+dy};
  }
  const actFile = (kind, d, n, folder = HERO) => folder + ACTION[kind].file.replace('{d}', d).replace('{n}', n) + '.webp';
  function actionFiles() { const out = []; for (const k of Object.keys(ACTION)) for (const d of ['sw', 'ne']) for (let n = 1; n <= ACTION[k].frames; n++) { const f = actFile(k, d, n); out.push(f, f.replace(/\.webp$/, '-grip.webp')) } return out }
  const extras = ['cast/wand-cast','cast/orb-cast','idle/weight-shift','idle/item-use','cast/tome-cast'];
  function extraFiles(){
    return extras.flatMap(p=>['sw','ne'].flatMap(d=>{
      const src=HERO+p+'-'+d+'.webp';
      return p==='idle/weight-shift'?[src]:[src,src.replace('.webp','-grip.webp')];
    }));
  }
  // An authored transparent overlay already cut to the hand silhouette.
  const overlay=src=>/\/(wand|orb)(-cast)?-(sw|ne)\.webp$/.test(src)
    ? src.replace('.webp','-grip.webp') : src.replace(/\/(idle|cast)\//,'/held/');
  function extra(look,kind,dir){
    const base=MIR[dir]||dir;
    if(!['SW','NE'].includes(base)||!extras.includes(kind))return null;
    if (look === 'female') {
      const src = HEROINE+kind+'-'+base.toLowerCase()+'.webp', body = pic(src);
      if (kind.startsWith('cast/')) return femaleFocus(src, body, !!MIR[dir], kind);
      // Her flask is painted directly into the item-use frame.
      return ok(body) ? {src:rev(src),body,held:null,flip:!!MIR[dir],anchor:null,act:kind} : null;
    }
    if(look!=='male')return null;
    const src=HERO+kind+'-'+base.toLowerCase()+'.webp',body=pic(src);
    const held=kind==='idle/weight-shift'?null:pic(overlay(src));
    if(!ok(body)||(held&&!ok(held)))return null;
    return {src:rev(src),body,held,flip:!!MIR[dir],anchor:null,act:kind};
  }
  // Visual casting focus only. Never assign equipment, stats or inventory to the hero.
  const wandSpells = new Set(['windBlade','thunder','lightningArc','lightLance','runeBolt','stoneSpike','galeLance','holyRay','blinkBolt']);
  function castFocus(weapon, card) {
    if (weapon || !card) return weapon;
    return wandSpells.has(card) ? 'wand' : 'orb';
  }
  function action(look, weapon, kind, frame, dir, card) {
    if (kind === 'cast') {
      const focus = castFocus(weapon,card);
      if (focus === 'orb' || focus === 'wand') {
        const pose = frame === 2 ? extra(look,'cast/'+focus+'-cast',dir) : pick(look,focus,dir);
        if (pose) return pose;
      }
    }
    if(kind==='drink')return extra(look,'idle/item-use',dir);
    if(kind==='cast'&&weapon==='tome')return extra(look,'cast/tome-cast',dir);
    const A = ACTION[kind], female = look === 'female';
    if ((!female && look !== 'male') || !A) return null;
    const base = MIR[dir] || dir; if (!['SW', 'NE'].includes(base)) return null;
    const g = groupOf(weapon), holds = g === A.holds; let n = Math.max(1, Math.min(A.frames, frame || 1));
    if (kind === 'victory') n = holds ? 2 : 1;
    const src = actFile(kind, base.toLowerCase(), n, female ? HEROINE : HERO), body = pic(src); if (!ok(body)) return null;
    const flip = !!MIR[dir]; let anchor = holds ? (female && kind === 'victory' ? FEMALE_WIN[base] : (female ? femaleCast : ACT_ANCHOR)[kind + '-' + n + ':' + base]) || null : null;
    const grip = anchor && !(female && kind === 'cast') ? pic(src.replace(/\.webp$/, '-grip.webp')) : null;
    if (anchor && flip) anchor = { ...anchor, x: 1 - anchor.x, a: -anchor.a };
    return { group: g, src: rev(src), body, grip: ok(grip) ? grip : null, flip, anchor, act: kind };
  }
  // Only front glances are drawn. Preserve the usual weight shift from behind.
  const glances = ['idle/look-left', 'idle/look-right'];
  const gazeFiles = glances.map(p => HERO + p + '-sw.webp');
  function waiting(look, dir, phase) {
    const kind = glances[phase - 1];
    if (!kind || (MIR[dir] || dir) !== 'SW') return extra(look, 'idle/weight-shift', dir);
    if (!['male','female'].includes(look)) return null;
    const src = look === 'female' ? HEROINE+kind+'-sw.webp' : gazeFiles[phase-1], body = pic(src);
    return ok(body) ? {src:rev(src), body, held:null, flip:!!MIR[dir], anchor:null, act:kind} : null;
  }
  function preloadActions() {
    actionFiles().concat(extraFiles(), gazeFiles, femaleBattleFiles()).forEach(pic);
    extraFiles().filter(f=>!f.includes('weight-shift')&&!f.includes('-grip')).forEach(f=>pic(overlay(f)));
  }
  /* v98.1446 · VILLAGE IDLE (owner's sheets 11 Dec 2026): standing still in town for a while, the male lead now and then looks left / right, stretches,
     yawns, crouches or puts his hands on his hips, then goes back to the normal idle. Same 384 frame and ground line as the village idle (feet row 359).
     villageIdle(look, dir, stillMs, seed) → { src, flipImage } while a pose is showing, else null (normal idle). A picture not loaded yet → null. */
  const VILLAGE = ['look-left', 'look-right', 'stretch', 'yawn', 'crouch', 'hips'];
  const VILLAGE_MS = { 'look-left': 2200, 'look-right': 2200, stretch: 2600, yawn: 2600, crouch: 3400, hips: 3000 };
  const V_WAIT = 6500, V_GAP = 5500;
  const V_CYCLE=VILLAGE.length*V_GAP+Object.values(VILLAGE_MS).reduce((a,b)=>a+b,0);
  const villageFile = (pose, d, look) => (look === 'female' ? HEROINE : HERO) + 'village/' + pose + '-' + d + '.webp';
  const villageFiles = (look='male') => VILLAGE.flatMap(p => ['sw', 'ne'].map(d => villageFile(p, d, look)));
  function villagePose(stillMs, seed) {
    if(!Number.isFinite(stillMs))return null;
    // Each six-pose pass uses every pose once. Bound work after a long idle.

    let t = (stillMs - V_WAIT)%V_CYCLE;
    for (let k = 0; t >= 0 && k<VILLAGE.length; k++) {
      const i = (Math.abs(((seed + 1) * 2654435761) | 0)+[0,3,1,5,2,4][k])%VILLAGE.length;
      const pose = VILLAGE[i], len = VILLAGE_MS[pose]; if (t < len) return pose; t -= len + V_GAP;
    }
    return null;
  }
  function villageIdle(look, dir, stillMs, seed = 0) {
    if (!['male','female'].includes(look) || !(stillMs >= V_WAIT)) return null;
    const base = MIR[dir] || dir; if (!['SW', 'NE'].includes(base)) return null;
    const pose = villagePose(stillMs, seed); if (!pose) return null;
    const src = villageFile(pose, base.toLowerCase(), look), im = pic(src); if (!ok(im)) return null;
    return { src: rev(src), flipImage: !!MIR[dir], pose };
  }
  root.HeroStances = { FISTS, palmOf, ART_REV, castFocus, BASE, GROUP, ANCHOR, ACTION, ACT_ANCHOR, groupOf, files: () => files().concat(femaleReadyFiles(), actionFiles(), villageFiles(), extraFiles(), gazeFiles, femaleBattleFiles(), villageFiles('female')), waiting, extra, overlay, stanceFiles: () => files().concat(femaleReadyFiles()), actionFiles, villageFiles, VILLAGE, preload: () => { preload(); preloadActions() }, preloadVillage: () => villageFiles(root.HeroVariant?.get?.()).forEach(pic), pick, action, villageIdle, drawUnder, drawOver, breath };
})(typeof globalThis !== 'undefined' ? globalThis : this);
