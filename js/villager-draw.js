/* v97.37 · look.sprite draws a picture set instead of the code figure (see spriteDraw). v92.17 · Code-drawn people (no image needed): villagers, inn regulars and recruits. Shared by the place interiors and the battle
   (companions without their own picture). look = { coat, apron, hair, hat: none|cap|hood|scarf|straw|helm|bandana|hat, hatCol, skin,
   beard, cape, weapon: sword|axe|bow|staff|dagger|lute|mug|broom|hammer|book, small, tall }.
   VillagerDraw(g, look, x, y, t, { walking, face: SE|SW|NE|NW, scale, phase, act, gait: walk cycles done so far, for legs that follow the ground }) — feet at (x, y). */
(function (root) {
  'use strict';
  function weapon(g, w, s, sw, back) {
    if (!w) return;
    g.save(); g.translate(15 * s - sw, -33 * s);
    if (w === 'sword') { g.rotate(-.5); g.fillStyle = '#d8dde4'; g.fillRect(-1.5 * s, -34 * s, 3 * s, 32 * s); g.fillStyle = '#7a5a2a'; g.fillRect(-5 * s, -3 * s, 10 * s, 3 * s); g.fillRect(-1.5 * s, 0, 3 * s, 7 * s) }
    else if (w === 'axe') { g.rotate(-.4); g.fillStyle = '#6a4a2a'; g.fillRect(-1.5 * s, -30 * s, 3 * s, 36 * s); g.fillStyle = '#b8bec6'; g.beginPath(); g.moveTo(1 * s, -30 * s); g.quadraticCurveTo(14 * s, -26 * s, 12 * s, -14 * s); g.lineTo(1 * s, -18 * s); g.closePath(); g.fill() }
    else if (w === 'bow') { g.strokeStyle = '#7a5a2a'; g.lineWidth = 2.5 * s; g.beginPath(); g.arc(0, -10 * s, 18 * s, -1.2, 1.2); g.stroke(); g.strokeStyle = '#eee'; g.lineWidth = 1; g.beginPath(); g.moveTo(Math.cos(-1.2) * 18 * s, -10 * s + Math.sin(-1.2) * 18 * s); g.lineTo(Math.cos(1.2) * 18 * s, -10 * s + Math.sin(1.2) * 18 * s); g.stroke() }
    else if (w === 'staff') { g.fillStyle = '#6a4a2a'; g.fillRect(-1.5 * s, -44 * s, 3 * s, 54 * s); g.fillStyle = '#8fd0ff'; g.beginPath(); g.arc(0, -46 * s, 4.5 * s, 0, 7); g.fill() }
    else if (w === 'dagger') { g.rotate(.6); g.fillStyle = '#d8dde4'; g.fillRect(-1 * s, -14 * s, 2.5 * s, 13 * s); g.fillStyle = '#3a2a1a'; g.fillRect(-1 * s, -1 * s, 2.5 * s, 5 * s) }
    else if (w === 'hammer') { g.rotate(-.3); g.fillStyle = '#6a4a2a'; g.fillRect(-1.5 * s, -24 * s, 3 * s, 28 * s); g.fillStyle = '#8a8f96'; g.fillRect(-6 * s, -30 * s, 12 * s, 8 * s) }
    else if (w === 'mug') { g.fillStyle = '#b8864a'; g.fillRect(-4 * s, -9 * s, 8 * s, 10 * s); g.fillStyle = '#fff6d8'; g.fillRect(-4 * s, -10 * s, 8 * s, 3 * s); g.strokeStyle = '#8a6030'; g.lineWidth = 1.5 * s; g.beginPath(); g.arc(5 * s, -4 * s, 3 * s, -1.5, 1.5); g.stroke() }
    else if (w === 'broom') { g.rotate(.25); g.fillStyle = '#8a6a3a'; g.fillRect(-1.2 * s, -34 * s, 2.4 * s, 40 * s); g.fillStyle = '#d8b86a'; g.beginPath(); g.moveTo(-6 * s, 6 * s); g.lineTo(6 * s, 6 * s); g.lineTo(3 * s, -2 * s); g.lineTo(-3 * s, -2 * s); g.closePath(); g.fill() }
    else if (w === 'book') { g.fillStyle = '#7a2a2a'; g.fillRect(-6 * s, -8 * s, 11 * s, 8 * s); g.fillStyle = '#f2e6c8'; g.fillRect(-5 * s, -7 * s, 9 * s, 2 * s) }
    else if (w === 'lute') { g.translate(-15 * s, 4 * s); g.rotate(-.6); g.fillStyle = '#b07a3a'; g.beginPath(); g.ellipse(0, 0, 8 * s, 6 * s, 0, 0, 7); g.fill(); g.fillStyle = '#6a4a2a'; g.fillRect(6 * s, -1.5 * s, 16 * s, 3 * s); g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(0, 0, 2 * s, 0, 7); g.fill() }
    g.restore();
  }
  function fx(g, act, x, y, s, t, ph) {
    if (act === 'sleep') { g.save(); g.fillStyle = '#f2f2ff'; g.font = `700 ${12 * s}px AgThai,system-ui`; const k = (t * .001 + ph) % 1; g.globalAlpha = 1 - k; g.fillText('z', x + 12 * s, y - 80 * s - k * 16); g.restore() }
    if (act === 'play') { g.save(); g.fillStyle = '#ffe9a0'; g.font = `700 ${13 * s}px AgThai,system-ui`; for (let i = 0; i < 2; i++) { const k = (t * .0007 + ph + i * .5) % 1; g.globalAlpha = 1 - k; g.fillText('♪', x + (10 + i * 6) * s + Math.sin(k * 6) * 6, y - 70 * s - k * 30) } g.restore() }
  }
  /* v97.37 · picture-based people. look.sprite = 'bram' → assets/village-town/npc/bram/<se|sw|ne|nw>-<stand|walk1..walk4>.webp
     (384×384, feet at y=360). v97.59: a direction without its own pictures uses the opposite one mirrored (SE←SW, NW←NE and back), so two directions are enough ·
     walk frames: 12 = a full 12-picture cycle (per-direction counts in wn; a direction with fewer pictures than its mirror uses the mirror's, flipped) · 4 = left contact, passing, right contact, passing · 2 = contact A, stand, contact B, stand · 1 = contact, stand, contact, stand · 0 = the standing picture with a bob.
     Falls back to the code-drawn figure until a standing picture has loaded. */
  /* v98.126 · new cast pictures (standing SW/NE + one walking picture SW/NE each, SE/NW = mirrored files): bram / luna / the recruits use walk 1 (contact, stand, contact, stand) */
  const SPR_INFO = { darren: { dirs: ['sw', 'ne'], walk: 1 }, helga: { dirs: ['sw', 'ne'], walk: 1 }, ingrid: { dirs: ['sw', 'ne'], walk: 1 },
    /* v98.1698 · story people who only stand in their town (no walking pictures) */
    corvin: { dirs: ['sw', 'ne'], walk: 0 }, mierris: { dirs: ['sw', 'ne'], walk: 0 }, lorrik: { dirs: ['sw', 'ne'], walk: 0 }, serrien: { dirs: ['sw', 'ne'], walk: 0 }, vik: { dirs: ['sw', 'ne'], walk: 0 }, irene: { dirs: ['sw', 'ne'], walk: 0 }, torben: { dirs: ['sw', 'ne'], walk: 0 },
    mil: { dirs: ['sw', 'se', 'ne', 'nw'], walk: 0 }, graven: { dirs: ['sw', 'se', 'ne', 'nw'], walk: 1 }, tess: { dirs: ['sw', 'se', 'ne', 'nw'], walk: 1 }, ash: { dirs: ['sw', 'se', 'ne', 'nw'], walk: 1 }, pell: { dirs: ['sw', 'se', 'ne', 'nw'], walk: 1 }, hugo: { dirs: ['sw', 'se', 'ne', 'nw'], walk: 1 }, pim: { dirs: ['sw', 'se', 'ne', 'nw'], walk: 1, ageScaleBaked: true }, pip: { dirs: ['sw', 'se', 'ne', 'nw'], walk: 1, ageScaleBaked: true },
    finn: { dirs: ['sw', 'se', 'ne', 'nw'], walk: 1 }, berg: { dirs: ['sw', 'se', 'ne', 'nw'], walk: 1 }, ken: { dirs: ['sw', 'se', 'ne', 'nw'], walk: 1 }, shep: { dirs: ['sw', 'se', 'ne', 'nw'], walk: 1 }, vera: { dirs: ['sw', 'se', 'ne', 'nw'], walk: 1 },
    oren: { dirs: ['sw', 'ne'], walk: 1 }, joe: { dirs: ['sw', 'ne'], walk: 1 }, ella: { dirs: ['sw', 'ne'], walk: 1 }, mother: { dirs: ['sw', 'ne'], walk: 1 }, hilda: { dirs: ['sw', 'ne'], walk: 1 }, marta: { dirs: ['sw', 'ne'], walk: 1 }, gus: { dirs: ['sw', 'ne'], walk: 1 }, mira: { dirs: ['sw', 'ne'], walk: 1 }, saf: { dirs: ['sw', 'ne'], walk: 1 }, bryn: { dirs: ['sw', 'ne'], walk: 1 },   /* v98.300 · painted people: front/back pictures (npc sheets, tools/build-npc-sprites.py) */
    may: { dirs: ['sw', 'ne'], walk: 1 }, tom: { dirs: ['sw', 'ne'], walk: 1 }, lin: { dirs: ['sw', 'ne'], walk: 1 }, guard: { dirs: ['sw', 'ne'], walk: 1 }, bram: { dirs: ['se', 'sw', 'ne', 'nw'], walk: 1, wn: { sw: 12 } }, luna: { dirs: ['se', 'sw', 'ne', 'nw'], walk: 1 }, kier: { dirs: ['se', 'sw', 'ne', 'nw'], walk: 0, wn: { sw: 12, ne: 12 } },
    /* v98.86 · recruits (front view = SW; NE is the front picture mirrored for now, replace ne-stand.webp when the back view exists). No walk frames yet: the standing picture bobs. */
    ren: { dirs: ['se', 'sw', 'ne', 'nw'], walk: 1 }, nadia: { dirs: ['se', 'sw', 'ne', 'nw'], walk: 1 }, sigrid: { dirs: ['se', 'sw', 'ne', 'nw'], walk: 1 }, orla: { dirs: ['se', 'sw', 'ne', 'nw'], walk: 1 }, olwen: { dirs: ['se', 'sw', 'ne', 'nw'], walk: 1 } }, FOLK = root.TownFolk?.LOOKS || [], dn = (info, d) => (info.wn && info.wn[d] != null ? info.wn[d] : info.walk), SPR = {}, MIR = { se: 'sw', sw: 'se', ne: 'nw', nw: 'ne' };
  /* v98.1638 · the unnamed townspeople (js/town-folk.js) are put together from parts by js/town-folk-kit.js: standing + walking pictures SW + NE, made the first time they are drawn */
  const FOLK_BODY = Object.fromEntries(FOLK.map(f => [f.id, f.recipe]));
  for (const f of FOLK) { const n = d => root.TownFolkKit?.walks(f.recipe.body, d) || 0; SPR_INFO[f.id] = { dirs: ['sw', 'ne'], walk: n('sw'), wn: { ne: n('ne'), nw: n('ne') }, ms: 100, recipe: f.recipe } }
  /* Use the Asset Studio walk sets and tactical idle sprites. A finalized villageStand entry overrides the tactical idle in village scenes. */
  function sprites(name) {
    let S = SPR[name]; if (S) return S; S = SPR[name] = {}; const base = SPR_INFO[name]; if (!base || typeof Image === 'undefined') return S;
    if (base.recipe) { S = SPR[name] = root.TownFolkKit.pictures(base.recipe); const k = d => base.wn[d] ?? base.walk; S.info = base; S.ms = Object.fromEntries(['sw', 'se', 'ne', 'nw'].map(d => [d, k(d) < 12 ? base.ms * .8 : base.ms])); return S }
    const M = root.ASSET_MANIFEST || {}, W = (M.studioAllyWalks || {})[name] || {}, A = new Map((M.assets || []).map(a => [a.id, a])), info = { ...base, wn: { ...(base.wn || {}) } }, ms = {}, doubled = {};
    const load = src => { const im = new Image(); im.src = src; return im };
    for (const d of ['sw', 'ne', 'se', 'nw']) {
      const villageStand = A.get('npc-' + name + '-' + d + '-stand');
      const tacticsStand = A.get('tactics-' + name + '-' + d + '-idle');
      const a = villageStand?.villageStand && villageStand.status === 'final' && villageStand.file ? villageStand : tacticsStand || villageStand;
      const w = W[d.toUpperCase()];
      if (a && a.status === 'final' && a.file) S[d + '-stand'] = load(a.file + (a.artRevision ? '?r=' + a.artRevision : ''));
      /* v98.1733 · a walk with pictures in between (js/walk-between.js) is twice as long; the other side of it is the same walk mirrored, unless that side was painted on its own */
      const play = (srcs, t) => { const more = root.WalkBetween?.of(srcs), twin = (d === 'se' || d === 'nw') && doubled[MIR[d]]; if (!more && twin) { info.wn[d] = 0; ms[d] = ms[MIR[d]]; return } (more || srcs).forEach((s, i) => { S[d + '-walk' + (i + 1)] = load(s) }); doubled[d] = !!more; info.wn[d] = (more || srcs).length; ms[d] = more ? t / 2 : t };
      if (w && w.frames && w.frames.length) play(w.frames.map(f => { const fa = A.get(f.assetId); return (fa?.file || f.src) + (fa?.artRevision ? '?r=' + fa.artRevision : '') }), w.frames[0].ms || 100);
      else {
        /* v98.968 · a villager's walk made in Asset Studio is a row of slots (studioOwner npc:<id> · pose walk · this direction · frame 1…N): ALL of them play (ms of the first frame), not only walk1 */
        const frs = (M.assets || []).filter(a => a.studioOwner?.id === 'npc:' + name && a.pose === 'walk' && a.view === d.toUpperCase() && a.file && !a.studioAllyWalk && !['missing', 'planned', 'unused'].includes(a.status)).sort((x, y) => (x.frame || 1) - (y.frame || 1));
        if (frs.length > 1) play(frs.map(a => a.file + (a.artRevision ? '?r=' + a.artRevision : '')), frs[0].ms || 110);
        else { const step = A.get('npc-' + name + '-' + d + '-walk1');
          if (step?.status === 'final' && step.file) { S[d + '-walk1'] = load(step.file + (step.artRevision ? '?r=' + step.artRevision : '')); info.wn[d] = 1 } }
      }
    }
    for (const d of base.dirs) for (const k of ['stand', ...Array.from({ length: dn(base, d) }, (_, n) => 'walk' + (n + 1))]) if (!S[d + '-' + k] && !(k !== 'stand' && info.wn[d] != null && ms[d])) S[d + '-' + k] = load('assets/village-town/npc/' + name + '/' + d + '-' + k + '.webp');
    S.info = info; S.ms = ms; return S;
  }
  const ready = im => im && im.complete && im.naturalWidth > 0;
  /* v98.261 · feet on the ground + size as the ⚖ Scale Lineup shows it. (1) the picture's own lowest opaque row is put on the ground (Luna's pictures end at y=360, not 372, so she floated);
     (2) allies are drawn at 1.45/1.6 of the hero's canvas (93.6 px), the same rule the lineup uses for metres — before, they were 1.04× the hero's canvas, so Luna stood taller than the hero. */
  const LINEUP_ALLY = new Set(['darren', 'helga', 'ingrid', 'corvin', 'mierris', 'lorrik', 'serrien', 'vik', 'irene', 'torben', 'graven', 'tess', 'ash', 'pell', 'hugo', 'pim', 'pip', 'finn', 'berg', 'ken', 'shep', 'vera', 'bram', 'luna', 'kier', 'mil', 'ren', 'nadia', 'sigrid', 'orla', 'olwen', 'may', 'tom', 'lin', 'guard', 'oren', 'joe', 'ella', 'mother', 'hilda', 'marta', 'gus', 'mira', 'saf', 'bryn', ...FOLK.map(f => f.id)]);   /* every picture-based person is sized by the lineup rule */
  const allyK = () => CharSize.VILLAGE_HERO_PX * CharSize.DRAW.ally / CharSize.DRAW.hero / CharSize.NPC_CANVAS_K;   /* v98.264 · numbers live in js/char-size.js */
  function pic(S, d, k) { const own = S[d + '-' + k]; if (ready(own)) return { im: own, flip: false }; const m = S[MIR[d] + '-' + k]; return ready(m) ? { im: m, flip: true } : null }
  /* v98.1733 · someone with a single walking picture walks by js/walk-rig.js: 16 pictures of a whole step cycle, left and right foot in turn, made from the standing one */
  const rigged = (L, d) => root.WalkRig?.of(L.sprite, d === 'sw' || d === 'se' ? 'sw' : 'ne', FOLK_BODY[L.sprite]);
  /* v98.152 · ONE shadow for every walker (village, battle-in-village, interiors): a soft wide oval + a darker contact core right under the feet, both sized by the character's scale */
  function contactShadow(g, x, y, s) { g.save(); g.fillStyle = 'rgba(20,16,10,.17)'; g.beginPath(); g.ellipse(x, y, 19 * s, 7.6 * s, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(20,16,10,.34)'; g.beginPath(); g.ellipse(x, y, 11 * s, 4.2 * s, 0, 0, 7); g.fill(); g.restore() }
  const wrap01 = v => v - Math.floor(v);
  /* which picture of the set shows this moment, how big and how far off the ground · spriteDraw() paints it, draw.still() names it */
  // Props belong to a workplace. Do not turn a walking or rear-facing villager towards the camera.
  const routines = {
    may:   [['npc0', 'market'], 2500, 850],
    ella:  [['npc8', 'market', 'square'], 1450, 1550],
    hilda: [['npc13', 'farm', 'hildaFarm', 'market'], 2000, 1200],
    tess:  [['market', 'temple'], 840, 620],
    lin:   [['npc2', 'square'], 3300, 1700],
    mira:  [['npc5', 'temple', 'shop', 'square'], 2650, 1250]
  };
  function routinePic(S, id, d, t, o) {
    const spec = routines[id];
    if (!spec || o.walking || (d !== 'sw' && d !== 'se') || !spec[0].includes(o.workplace) ||
        (o.act && o.act !== 'work' && o.act !== 'stand')) return null;
    if (!S.routine) S.routine = [0, 1].map(i => {
      const im = new Image(); im.src = 'assets/characters/routines/' + id + '-' + i + '.webp'; return im
    });
    if (!S.routine.every(ready)) return null;
    const time = (t + (o.phase || 0) * 1000) % (spec[1] + spec[2]);
    const held = root.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    return { im: S.routine[!held && time >= spec[1] ? 1 : 0], flip: d === 'se' };
  }
  function spritePose(L, t, o) {
    const S = sprites(L.sprite), info = S.info || SPR_INFO[L.sprite], d = (o.face || 'SE').toLowerCase(), ph = o.phase || 0, act = o.act || '', walking = !!o.walking;
    let P = routinePic(S, L.sprite, d, t, o) || pic(S, d, 'stand'); if (!P) return null;
    // Pim/Pip are smaller in the image itself, matching the lineup. L.small
    // remains for the code fallback, but must not shrink these pictures again.
    const s = (o.scale || 1) * (L.small && !info.ageScaleBaked ? .72 : 1) * (L.spriteScale || 1), k = s * 84 / 330 * (LINEUP_ALLY.has(L.sprite) ? allyK() : 1) * (o.poseAdj && root.CharScaleAdjust ? root.CharScaleAdjust.poseFactor(L.sprite, walking && act === '' ? 'walk' : 'idle', null, o.face || 'SE') : 1);   /* v98.1004 · the size set for this pose in 📐 เรียงท่า (walk@SW …) — only for callers that ask (poseAdj): village, sub-maps, rooms */
    let wn = dn(info, d), wsrc = d, wflip = false; if (dn(info, MIR[d]) > wn) { wn = dn(info, MIR[d]); wsrc = MIR[d]; wflip = true }
    /* v98.1700 · one step cycle: by the ground walked (gait) or 0.84 s — the 0.52 s of before changed the picture 8 times a second */
    const stepP = o.gait != null ? o.gait * Math.PI * 2 + ph : t * .0075 + ph;
    const rig = walking && act === '' && wn === 1 ? rigged(L, d) : null, base = d === 'sw' || d === 'se' ? 'sw' : 'ne', own = rig && pic(S, base, 'stand');
    if (own && !own.flip) { const N = root.WalkRig.N, i = Math.floor(wrap01(o.gait != null ? o.gait + ph : stepP / (Math.PI * 2)) * N) % N; return { P: { rig: root.WalkRig.view(own.im, rig, base, i), flip: d !== base }, s, k, wn, info, act, ph, procKey: null, proc: null, hop: false, bob: 0 } }
    let procKey = null; if (walking && act === '' && wn) { const p = stepP, N = wn >= 4 ? wn : 4, f = o.gait != null && wn >= 4 ? Math.floor((o.gait + ph) * wn) % wn : S.ms && S.ms[wsrc] && wn >= 4 ? Math.floor((t + ph * 1000) / S.ms[wsrc]) % wn : ((Math.round(p / (Math.PI * 2 / N)) % N) + N) % N; procKey = 'allywalk:' + L.sprite + ':' + wsrc.toUpperCase(); const key = wn >= 4 ? 'walk' + (f + 1) : wn === 1 ? (f % 2 === 0 ? 'walk1' : 'stand') : f === 0 ? 'walk1' : f === 2 ? 'walk2' : 'stand', W = pic(S, wsrc, key); if (W) { P = wflip ? { im: W.im, flip: !W.flip } : W } }
    const proc = procKey && root.ProcMotion && (root.ProcMotion.config ? root.ProcMotion.config(procKey, { frames: wn, pose: 'walk', npc: true }) : root.ProcMotion.raw && root.ProcMotion.raw(procKey));   /* v98.646 · no saved setting → the default (single-frame walk = bob 0.3× / 0.6×) */   /* the studio's ขยับในเกม setting of that walk set (e.g. bob 0.3 / 0.6) replaces the built-in bob */
    /* v98.1700 · the body rises once per step, as the legs pass each other, softly (sin²) and in time with the pictures; a walk of 4 pictures or more has its own rise */
    const hop = proc?.type === 'bob', bob = proc && !hop ? 0 : walking ? (wn >= 4 ? 0 : Math.sin(stepP) ** 2 * (hop ? 384 * k * .027 * (proc.amp ?? 1) : 1.2 * s)) : act === 'play' ? Math.abs(Math.sin(t * .008 + ph)) * 2 * s : Math.sin(t * .002 + ph) * .8;
    return { P, s, k, wn, info, act, ph, procKey, proc, hop, bob };
  }
  function spriteDraw(g, L, x, y, t, o) {
    const pose = spritePose(L, t, o); if (!pose) return false; const { P, s, k, wn, info, act, ph, procKey, proc, hop } = pose, bob = o.still ? 0 : pose.bob;
    const low = P.rig?.low, foot = low ? { img: low.cv, left: (low.x - 192) * k, top: (low.y - CharSize.FEET_Y) * k, w: low.cv.width * k, h: low.cv.height * k } : { img: P.im, left: -192 * k, top: -CharSize.FEET_Y * k, w: 384 * k, h: 384 * k };
    if (!root.UnitGround?.feet(g, { ...foot, x, y: y + (act === 'sit' ? 8 * s : 0), flip: P.flip })) contactShadow(g, x, y, s * (info.ageScaleBaked ? .72 : 1));   /* v98.1550 · a contact spot under each foot (js/unit-ground.js) */
    g.save(); g.translate(x, y - bob + (act === 'sit' ? 8 * s : 0)); if (proc && !hop) { try { root.ProcMotion.apply(g, procKey, { frames: wn, pose: 'walk' }, t, 384 * k * .9, L.sprite) } catch (e) { } } if (P.flip) g.scale(-1, 1);
    /* v98.605 · the villager picture goes through the SAME sharpening / quality pipeline as the hero and the followers (TownArt.draw) — drawn raw it looked soft and aliased next to them */
    if (P.rig) { g.imageSmoothingQuality = 'high'; g.drawImage(P.rig.im, -192 * k, -CharSize.FEET_Y * k, 384 * k, 384 * k) }
    else if (root.TownArt?.draw) root.TownArt.draw(g, P.im, null, [-192 * k, -CharSize.FEET_Y * k, 384 * k, 384 * k], false); else g.drawImage(P.im, -192 * k, -CharSize.FEET_Y * k, 384 * k, 384 * k);
    g.restore();
    fx(g, act, x, y, s, t, ph);
    return true;
  }
  function draw(g, L, x, y, t, o = {}) {
    if (L && L.sprite && spriteDraw(g, L, x, y, t, o)) return;
    const face = o.face || 'SE', back = face === 'NE' || face === 'NW', flip = face === 'SW' || face === 'NW', ph = o.phase || 0, walking = !!o.walking;
    const s = (o.scale || 1) * (L.small ? .72 : L.tall ? 1.1 : 1), act = o.act || '';
    const bob = walking ? Math.sin(t * .012 + ph) ** 2 * 1.5 * s : act === 'play' ? Math.abs(Math.sin(t * .008 + ph)) * 2 * s : Math.sin(t * .002 + ph) * .8;
    contactShadow(g, x, y, s);
    g.save(); g.translate(x, y - bob); if (flip) g.scale(-1, 1);
    const skin = L.skin || '#ecc6a0';
    if (act === 'sit') g.translate(0, 8 * s);
    if (L.cape && !back) { g.fillStyle = L.cape; g.beginPath(); g.moveTo(-14 * s, -56 * s); g.lineTo(-18 * s, -14 * s); g.lineTo(-6 * s, -16 * s); g.closePath(); g.fill() }
    if (L.cape && back) { g.fillStyle = L.cape; g.beginPath(); g.moveTo(-14 * s, -58 * s); g.lineTo(14 * s, -58 * s); g.lineTo(17 * s, -14 * s); g.lineTo(-17 * s, -14 * s); g.closePath(); g.fill() }
    const step = walking ? Math.sin(t * .012 + ph) * 5 * s : 0;
    g.strokeStyle = L.legs || '#3a2a1e'; g.lineWidth = 5 * s; g.lineCap = 'round'; g.beginPath();
    if (act === 'sit') { g.moveTo(-5 * s, -22 * s); g.lineTo(4 * s, -16 * s); g.lineTo(4 * s, -4 * s); g.moveTo(5 * s, -22 * s); g.lineTo(13 * s, -16 * s); g.lineTo(13 * s, -4 * s) }
    else { g.moveTo(-5 * s, -22 * s); g.lineTo(-5 * s + step, -2 * s); g.moveTo(5 * s, -22 * s); g.lineTo(5 * s - step, -2 * s) }
    g.stroke();
    g.fillStyle = L.coat; g.beginPath(); g.moveTo(-14 * s, -20 * s); g.quadraticCurveTo(-16 * s, -50 * s, -9 * s, -58 * s); g.lineTo(9 * s, -58 * s); g.quadraticCurveTo(16 * s, -50 * s, 14 * s, -20 * s); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.moveTo(3 * s, -58 * s); g.lineTo(9 * s, -58 * s); g.quadraticCurveTo(16 * s, -50 * s, 14 * s, -20 * s); g.lineTo(5 * s, -20 * s); g.closePath(); g.fill();
    if (L.belt) { g.fillStyle = L.belt; g.fillRect(-14 * s, -30 * s, 28 * s, 3.5 * s) }
    if (L.apron && !back) { g.fillStyle = L.apron; g.fillRect(-8 * s, -46 * s, 16 * s, 25 * s) }
    const arm = act === 'drink' ? -Math.abs(Math.sin(t * .003 + ph)) * 10 * s : act === 'work' ? Math.sin(t * .01 + ph) * 6 * s : walking ? Math.sin(t * .012 + ph + Math.PI) * 4 * s : 0;
    g.strokeStyle = L.coat; g.lineWidth = 5 * s; g.beginPath(); g.moveTo(-13 * s, -52 * s); g.lineTo(-15 * s - arm * .3, -34 * s); g.moveTo(13 * s, -52 * s); g.lineTo(15 * s - arm, -34 * s + arm); g.stroke();
    g.fillStyle = skin; g.beginPath(); g.arc(-15 * s - arm * .3, -33 * s, 3 * s, 0, 7); g.arc(15 * s - arm, -33 * s + arm, 3 * s, 0, 7); g.fill();
    if (!back) { g.save(); g.translate(-arm, arm); weapon(g, L.weapon, s, 0, back); g.restore() }
    g.fillStyle = skin; g.beginPath(); g.arc(0, -68 * s, 11 * s, 0, 7); g.fill();
    g.fillStyle = L.hair; g.beginPath(); g.arc(0, -70 * s, 11.5 * s, Math.PI * 1.02, back ? Math.PI * 2.98 : Math.PI * 1.98); g.fill(); if (back) { g.beginPath(); g.arc(0, -68 * s, 11 * s, 0, 7); g.fill() }
    if (L.longHair) { g.fillRect(-11 * s, -70 * s, 5 * s, 18 * s); if (back) g.fillRect(-11 * s, -70 * s, 22 * s, 20 * s) }
    if (!back) {
      const blink = (Math.floor((t + ph * 997) / 140) % 37) === 0;
      g.fillStyle = '#2a1a12'; if (!blink) { g.fillRect(2 * s, -69 * s, 2 * s, 2.5 * s); g.fillRect(7 * s, -69 * s, 2 * s, 2.5 * s) } else { g.fillRect(2 * s, -68 * s, 2 * s, .8 * s); g.fillRect(7 * s, -68 * s, 2 * s, .8 * s) }
      if (L.beard) { g.fillStyle = L.beard; g.beginPath(); g.moveTo(-4 * s, -64 * s); g.quadraticCurveTo(5 * s, -50 * s, 12 * s, -63 * s); g.lineTo(10 * s, -60 * s); g.closePath(); g.fill() }
      if (act === 'sleep') { g.fillStyle = '#2a1a12'; g.fillRect(2 * s, -68 * s, 7 * s, 1 * s) }
    }
    const hc = L.hatCol || L.hair; g.fillStyle = hc;
    if (L.hat === 'cap') { g.beginPath(); g.arc(0, -74 * s, 11 * s, Math.PI, 0); g.fill(); g.fillRect(-2 * s, -75 * s, 15 * s, 3 * s) }
    else if (L.hat === 'hood') { g.beginPath(); g.arc(0, -70 * s, 13.5 * s, Math.PI * .9, Math.PI * 2.1); g.lineTo(13 * s, -58 * s); g.lineTo(-13 * s, -58 * s); g.closePath(); g.fill(); if (!back) { g.fillStyle = skin; g.beginPath(); g.arc(2 * s, -67 * s, 8 * s, 0, 7); g.fill(); g.fillStyle = '#2a1a12'; g.fillRect(2 * s, -69 * s, 2 * s, 2.5 * s); g.fillRect(7 * s, -69 * s, 2 * s, 2.5 * s) } }
    else if (L.hat === 'scarf') { g.beginPath(); g.arc(0, -71 * s, 12 * s, Math.PI * 1.05, Math.PI * 1.95); g.lineTo(9 * s, -66 * s); g.lineTo(-9 * s, -66 * s); g.closePath(); g.fill() }
    else if (L.hat === 'straw') { g.beginPath(); g.ellipse(0, -76 * s, 19 * s, 5 * s, 0, 0, 7); g.fill(); g.beginPath(); g.arc(0, -77 * s, 9 * s, Math.PI, 0); g.fill() }
    else if (L.hat === 'helm') { g.beginPath(); g.arc(0, -71 * s, 12.5 * s, Math.PI, 0); g.fill(); g.fillRect(-12.5 * s, -72 * s, 25 * s, 4 * s) }
    else if (L.hat === 'bandana') { g.fillRect(-11.5 * s, -76 * s, 23 * s, 5 * s); g.beginPath(); g.moveTo(-11 * s, -73 * s); g.lineTo(-18 * s, -66 * s); g.lineTo(-13 * s, -70 * s); g.closePath(); g.fill() }
    else if (L.hat === 'hat') { g.beginPath(); g.ellipse(0, -77 * s, 16 * s, 4 * s, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-8 * s, -77 * s); g.lineTo(-4 * s, -92 * s); g.lineTo(9 * s, -88 * s); g.lineTo(8 * s, -77 * s); g.closePath(); g.fill() }
    if (back) weapon(g, L.weapon, s, 0, back);
    g.restore();
    fx(g, act, x, y, s, t, ph);
  }
  /* v98.1714 · the name of the picture draw() would paint now, and `bob` = how far it stands off the ground: whoever shows the same name again can keep the picture and only move it
     (js/town3d/actors3d.js). Paint it with o.still, without the bob. null = it changes all the time or is not loaded yet: draw it as before */
  const names = new WeakMap(); let named = 0; const nameOf = im => names.get(im) || (names.set(im, ++named), named);
  draw.still = (L, t, o = {}) => { if (!L?.sprite || o.act) return null; const q = spritePose(L, t, o); return q && !(q.proc && !q.hop) ? { key: (q.P.rig?.name || nameOf(q.P.im)) + (q.P.flip ? 'f' : '') + '|' + q.k.toFixed(4) + '|' + q.s.toFixed(4), bob: q.bob } : null };
  /* metres one step cycle of this person covers (js/town-npcs.js gaits) */
  draw.stride = L => { const n = L?.sprite && sprites(L.sprite).info; return n && dn(n, 'sw') === 1 && rigged(L, 'sw') ? root.WalkRig.STRIDE : 1.25 };
  root.VillagerDraw = draw; draw.sprites = sprites; draw.shadow = contactShadow;   /* v98.131 · for tests / tools: the pictures a sprite set really uses */
})(globalThis);
