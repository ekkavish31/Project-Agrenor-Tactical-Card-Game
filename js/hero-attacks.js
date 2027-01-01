/* Weapon-specific character poses shared by battle rendering and the weapon editor.
   Authored SW pictures are reflected for SE. Existing rear-view studio clips take precedence. */
(function (root) {
  'use strict';
  const BASE = 'assets/characters/hero-male/attack/';
  const sequence = (base, name, ext = 'webp') => [1, 2, 3, 4].map(i => `${base}${name}-${i}.${ext}`);
  /* v98.1785 · REELS (user, 31 Dec 2026: his own 8-picture sheet and three clips): one drawn movement of 8-10 pictures instead of four and their in-betweens.
     wind / strike = how many pictures the wind-up and the blow take (spread over the profile's windMs / strikeMs; the wind-up holds its last one) · follow = ms of each picture after the blow, the last one stays.
     FINISHED PICTURES (data/video-poses.json): do not regenerate or overwrite the -rN files unless Arze asks.
     The body leans and the cape flies in the pictures themselves, so the code adds no follow-through of its own. */
  const REELS = {
    slash: { wind: 1, strike: 2, follow: [70, 70, 75, 80, 90] }, 'slash-ne': { wind: 2, strike: 2, follow: [65, 70, 75, 80, 90] },
    thrust: { wind: 2, strike: 2, follow: [60, 65, 70, 75, 80, 90] }, slash2: { wind: 2, strike: 3, follow: [70, 75, 80, 85, 90] },
    /* v98.1809 · back = ms of each picture on the way BACK to the ready stance: played once the held blow is let go (js/town-battle.js settle), so the fighter does not jump into his stance */
    'thrust-ne': { wind: 3, strike: 2, follow: [70, 80, 90], back: [55, 55, 55, 65] }, 'slash2-ne': { wind: 5, strike: 3, follow: [75, 90], back: [60, 55, 55, 60, 65] },
    /* v98.1814 · the front two-hand thrust: lowered onto the line of the blow (2), straight out (2), the cape flies (2), back (4) */
    thrust2: { wind: 2, strike: 2, follow: [90, 110], back: [65, 60, 60, 70] },
    'thrust2-ne': { wind: 3, strike: 2, follow: [75, 85, 90], back: [55, 55, 55, 60, 65] }
  };
  const reelFiles = (name, n) => Array.from({ length: n }, (_, i) => `${BASE}${name}-r${i + 1}.webp`);
  const SETS = {
    male: {
      slash: { srcs: reelFiles('slash', 8) }, thrust: { srcs: reelFiles('thrust', 10) },
      thrust2: { srcs: reelFiles('thrust2', 10), frontGrip: true }, slash2: { srcs: reelFiles('slash2', 10) },   /* v98.1394 · the male two-hand slash / bow / read pictures are WebP now (they were PNG — the game asked for .webp first and fell back: 6 × 404 per page) */
      bowdraw: { srcs: [BASE + 'bowdraw.webp'] }, read: { srcs: [BASE + 'read.webp'] }
    }
  };
  const available = { female: ['slash', 'thrust', 'slash2', 'thrust2'], kier: ['slash', 'thrust', 'slash2', 'thrust2'], bram: ['slash', 'slash2'], luna: ['slash', 'thrust', 'thrust2'], mil: ['slash', 'thrust'],
    sigrid: ['slash', 'slash2'], nadia: ['thrust'], olwen: ['thrust2'], orla: ['thrust2'] };   /* v98.1720 · four pictures of their own (tools/cut-companion-attacks.py) */
  for (const [char, names] of Object.entries(available)) {
    const base = char === 'female' ? 'assets/characters/hero-female/attack/' : `assets/tactics/companion-attacks/${char}/`;
    SETS[char] = Object.fromEntries(names.map(name => [name, { srcs: sequence(base, name) }]));
  }
  // Companion expansions share the master's timing, with their own picture and grip keys.
  const expansions = { kier: ['thrust', 'slash2'], mil: ['thrust', 'slash2'], orla: ['thrust2'] };
  for (const [who, names] of Object.entries(expansions)) for (const name of names) {
    const set = SETS[who][name] ||= {}, r = REELS[name];
    set.reelKey = name + '-r';
    set.frontGrip = !!SETS.male[name].frontGrip;
    set.srcs = Array.from({ length: r.wind + r.strike + r.follow.length + (r.back?.length || 0) }, (_, i) =>
      `assets/tactics/companion-attacks/${who}/${set.reelKey}${i + 1}.webp`);
  }
  const heroine = 'assets/characters/hero-female/attack/';
  for (const name of available.female) {
    SETS.female[name].backSrcs = sequence(heroine, name+'-ne');
    SETS.female[name].backKey = name+'-ne';
  }
  for (const name of ['bowdraw','read']) {
    SETS.female[name] = { srcs:[heroine+name+'.webp'], backSrcs:[heroine+name+'-ne.webp'], backKey:name+'-ne' };
  }
  const bramBase = 'assets/tactics/companion-attacks/bram/';
  for (const name of ['slash', 'slash2']) SETS.bram[name].backSrcs = sequence(bramBase, name + '-ne');
  /* v98.1720 · seen from behind: their own four pictures. A set without them still uses the character's own rear wind-up / strike picture */
  for (const [char, name] of Object.entries({ kier: 'slash', luna: 'thrust2', mil: 'thrust', sigrid: 'slash2', nadia: 'thrust', olwen: 'thrust2', orla: 'thrust2' }))
    Object.assign(SETS[char][name], { backSrcs: sequence(`assets/tactics/companion-attacks/${char}/`, name + '-ne'), backKey: name + '-ne' });
  Object.assign(SETS.sigrid.slash, { backSrcs: sequence('assets/tactics/companion-attacks/sigrid/', 'slash-ne'), backKey: 'slash-ne' });   /* v98.1763 · her one-hand slash (Luna's has no rear pictures yet) */
  const castFrames = dir => ['ready', 'ready', 'release', 'release'].map(phase => bramBase + 'cast-' + phase + '-' + dir + '.webp');
  SETS.bram.read = { srcs: castFrames('sw'), backSrcs: castFrames('ne') };
  /* v98.1448 · the male lead's own REAR-VIEW (NE) attack pictures: NE plays them, NW = the same picture mirrored; each has a -grip.webp (the weapon's place, purple)
     so the part of the weapon in front of the body is drawn over it. A picture that is not there (or not loaded yet) → the old front picture mirrored, as before. */
  for (const name of ['thrust', 'slash2', 'thrust2']) Object.assign(SETS.male[name], { backSrcs: reelFiles(name + '-ne', { thrust: 12, slash2: 15, thrust2: 13 }[name]), backKey: name + '-ne', checkBack: true });
  Object.assign(SETS.male.slash, { backSrcs: reelFiles('slash-ne', 9), backKey: 'slash-ne' });   /* the whole weapon lies behind the body in these: no purple guide */
  for (const name of ['bowdraw', 'read']) Object.assign(SETS.male[name], { backSrcs: [BASE + name + '-ne.webp'], backKey: name + '-ne', checkBack: true });
  /* v98.1689 · the two archers of the team draw the bow like the leads: one picture, front and rear */
  for (const who of ['ren', 'berg']) { const at = `assets/tactics/companion-attacks/${who}/bowdraw`; SETS[who] = { bowdraw: { srcs: [at + '.webp'], backSrcs: [at + '-ne.webp'], backKey: 'bowdraw-ne' } } }
  /* v98.1700 · the picture the wind-up is HELD on = the one with the weapon farthest back. In the sets below that is picture 1 (picture 2 is the blow already on its way down or out,
     so the fighter stood charging with the weapon in front); picture 2 then opens the strike. In every other set picture 1 leads into picture 2, as drawn. front = SW / SE, back = NE / NW. */
  const HOLD1 = {
    female: { slash: 'front', slash2: 'both', thrust: 'front', thrust2: 'both' },
    kier: { slash: 'both', slash2: 'both', thrust: 'both', thrust2: 'both' }, luna: { slash: 'both', thrust: 'both', thrust2: 'both' }, mil: { slash: 'both', thrust: 'both' },
    sigrid: { slash2: 'both' }, nadia: { thrust: 'both' }, olwen: { thrust2: 'both' }, orla: { thrust2: 'both' }
  };
  /* v98.1760 · in-between pictures of the follow-through (5–7: the cape flies and settles, the arm crosses), played after picture 3 has landed and before picture 4.
     mid = seen from the front, backMid = from behind (both mirrored for the other side) */
  /* v98.1761 · TWO GROUPS, each with its own timing (user, 30 Dec 2026: "ฟัน/ทุบมือเดียว … ยกเว้น Bram กับ Sigrid ที่ฟัน/ทุบสองมือ ต้องจัดกลุ่มแยกกัน"). A fighter may be in both: put the pictures 5–7 and rear 5–7 in the folder and the name in `who`.
     after / ms = how long picture 3 stays after the blow, then pictures 5, 6, 7 · follow = the body goes on into the blow and comes back (js/town-battle.js poseTarget): from when, how long, px, radians · still = sides whose pictures do that already */
  const GROUPS = {
    slash: { hands: 1, who: ['female', 'kier', 'bram', 'sigrid', 'luna'], after: 65, ms: [50, 60, 75], follow: { after: 40, ms: 330, px: 5, rot: .07 }, still: [] },
    slash2: { hands: 2, who: ['bram', 'sigrid'], after: 65, ms: [60, 70, 85], follow: { after: 40, ms: 380, px: 6, rot: .085 }, still: [] }
  };
  const dirOf = who => who === 'male' ? BASE : who === 'female' ? heroine : `assets/tactics/companion-attacks/${who}/`;
  for (const [name, G] of Object.entries(GROUPS)) for (const who of G.who) Object.assign(SETS[who][name], { mid: [5, 6, 7].map(i => `${dirOf(who)}${name}-${i}.webp`), ...(SETS[who][name].backSrcs && { backMid: [5, 6, 7].map(i => `${dirOf(who)}${name}-ne-${i}.webp`) }) });
  const groupOf = name => GROUPS[name.replace(/-ne$/, '')] || GROUPS.slash;
  // Each timeline indexes its own body pictures. A repeated pose can still have a different blade angle.
  // Keep the original numbered slots for ready poses, scale adjustments, clothing and the editor.
  function slashTrack(who, name, view, order, fresh = false) {
    const set = SETS[who][name] ||= {}, rear = view === 'NE', key = name + (rear ? '-ne' : '');
    const list = rear ? 'backSrcs' : 'srcs';
    if (fresh) set[list] = sequence(dirOf(who) + 'slash-study/', key);
    if (rear) set.backKey = key;
    const pics = set[list].concat((rear ? set.backMid : set.mid) || []);
    (set.tracks ||= {})[view] = order.map((id, i) => ({
      src: pics[id - 1], anchorKey: key + '-r:' + (i + 1), bodyKey: key + ':' + id, back: rear
    }));
  }
  slashTrack('female', 'slash', 'SW', [1,2,3,5,6,7,7,4]);
  slashTrack('female', 'slash', 'NE', [1,2,3,5,5,6,7,7,4]);
  slashTrack('female', 'slash2', 'SW', [1,1,2,2,3,3,4,4,4,4]);
  slashTrack('female', 'slash2', 'NE', [1,1,1,1,1,1,2,3,3,4,4,4,4,4,2]);
  slashTrack('kier', 'slash', 'SW', [1,2,3,5,6,7,7,4]);
  slashTrack('kier', 'slash', 'NE', [1,2,3,5,5,6,7,7,4]);
  slashTrack('kier', 'slash2', 'NE', [3,3,1,1,1,1,4,2,2,2,2,2,3,3,3], true);
  slashTrack('bram', 'slash', 'SW', [1,2,3,5,6,7,7,4]);
  slashTrack('bram', 'slash', 'NE', [1,2,3,5,5,6,7,7,4]);
  slashTrack('bram', 'slash2', 'SW', [1,2,2,3,3,5,6,7,7,4]);
  slashTrack('bram', 'slash2', 'NE', [1,1,2,2,2,2,3,3,5,6,7,4,4,4,1]);
  slashTrack('mil', 'slash', 'SW', [1,2,3,3,4,4,4,4]);
  slashTrack('mil', 'slash', 'NE', [1,1,3,2,4,4,4,4,4], true);
  slashTrack('mil', 'slash2', 'NE', [3,3,1,1,1,1,4,2,2,2,2,2,3,3,3], true);
  slashTrack('luna', 'slash', 'SW', [1,2,3,5,6,7,7,4]);
  slashTrack('luna', 'slash', 'NE', [1,1,3,2,4,4,4,4,4], true);
  slashTrack('luna', 'slash2', 'SW', [1,1,3,4,2,2,2,2,2,2], true);
  slashTrack('luna', 'slash2', 'NE', [3,3,1,1,1,1,4,2,2,2,2,2,3,3,3], true);
  slashTrack('sigrid', 'slash', 'SW', [1,2,3,5,6,7,7,4]);
  slashTrack('sigrid', 'slash', 'NE', [1,2,3,5,5,6,7,7,4]);
  slashTrack('sigrid', 'slash2', 'SW', [1,2,2,3,3,5,6,7,7,4]);
  slashTrack('sigrid', 'slash2', 'NE', [1,1,2,2,2,2,3,3,5,6,7,4,4,4,1]);
  slashTrack('nadia', 'slash', 'SW', [1,3,2,2,4,4,4,4], true);
  slashTrack('nadia', 'slash', 'NE', [1,1,3,2,4,4,4,4,4], true);
  slashTrack('nadia', 'slash2', 'SW', [1,1,3,4,2,2,2,2,2,2], true);
  slashTrack('nadia', 'slash2', 'NE', [3,3,1,1,1,1,4,2,2,2,2,2,3,3,3], true);
  slashTrack('orla', 'slash', 'SW', [1,3,2,2,4,4,4,4], true);
  slashTrack('orla', 'slash', 'NE', [1,1,3,2,4,4,4,4,4], true);
  slashTrack('orla', 'slash2', 'SW', [1,1,3,4,2,2,2,2,2,2], true);
  slashTrack('orla', 'slash2', 'NE', [3,3,1,1,1,1,4,2,2,2,2,2,3,3,3], true);
  slashTrack('olwen', 'slash', 'SW', [1,3,2,2,4,4,4,4], true);
  slashTrack('olwen', 'slash', 'NE', [1,1,3,2,4,4,4,4,4], true);
  slashTrack('olwen', 'slash2', 'SW', [1,1,3,4,2,2,2,2,2,2], true);
  slashTrack('olwen', 'slash2', 'NE', [3,3,1,1,1,1,4,2,2,2,2,2,3,3,3], true);
  slashTrack('ren', 'slash', 'SW', [1,3,2,2,4,4,4,4], true);
  slashTrack('ren', 'slash', 'NE', [1,1,3,2,4,4,4,4,4], true);
  slashTrack('ren', 'slash2', 'SW', [1,1,3,4,2,2,2,2,2,2], true);
  slashTrack('ren', 'slash2', 'NE', [3,3,1,1,1,1,4,2,2,2,2,2,3,3,3], true);
  slashTrack('berg', 'slash', 'SW', [1,3,2,2,4,4,4,4], true);
  slashTrack('berg', 'slash', 'NE', [1,1,3,2,4,4,4,4,4], true);
  slashTrack('berg', 'slash2', 'SW', [1,1,3,4,2,2,2,2,2,2], true);
  slashTrack('berg', 'slash2', 'NE', [3,3,1,1,1,1,4,2,2,2,2,2,3,3,3], true);
  const trackFor = (set, dir) => set?.tracks?.[dir === 'NE' || dir === 'NW' ? 'NE' : 'SW'];
  const reflected = dir => dir === 'SE' || dir === 'NW';
  function followOf(char, weapon, style, dir) { const set = setFor(char, weapon, style); if (trackFor(set, dir) || !set?.mid || set.reelKey || (owner(char) === 'male' && reelOf(set.name))) return null; const G = groupOf(set.name); return G.still.includes(owner(char) + ':' + (dir === 'NE' || dir === 'NW' ? 'back' : 'front')) ? null : G.follow }
  const midFiles = () => Object.values(SETS).flatMap(sets => Object.values(sets).flatMap(s => [...(s.mid || []), ...(s.backMid || [])]));
  function midAt(set, frames, past) {   /* past = ms since the blow landed */
    const MID = groupOf(set.name);
    const f = frames[2], list = f.back ? set.backMid : f.src === set.srcs[2] ? set.mid : null; if (!list || past < MID.after || !list.map(x => probe(x, true)).every(Boolean)) return null;
    let e = past - MID.after, i = 0; while (i < list.length && e >= MID.ms[i]) e -= MID.ms[i++]; if (i >= list.length) return null;
    return { ...f, src: list[i], grip: f.back ? frames[3].grip : null, n: 5 + i };
  }
  const holdOf = (char, name, dir) => { const track = trackFor(SETS[owner(char)]?.[name], dir); if (track) return REELS[track[0].back ? name + "-ne" : name].wind; if (SETS[owner(char)]?.[name]?.reelKey && dir !== 'NE' && dir !== 'NW') return REELS[name].wind; if (owner(char) === 'male' && (dir === 'NE' || dir === 'NW') && REELS[name + '-ne']) return REELS[name + '-ne'].wind; const h = HOLD1[owner(char)]?.[name]; return h === 'both' || h === (dir === 'NE' || dir === 'NW' ? 'back' : 'front') ? 1 : 2 };
  const LEAD_IN = .35;   /* share of the strike time picture 2 is shown when the wind-up was held on picture 1 */
  const gripOf = src => src.replace(/\.webp$/, '-grip.webp');
  const backState = new Map();   // src → true (loaded) / false (missing or loading)
  function probe(src, plain) {
    if (backState.has(src)) return backState.get(src);
    backState.set(src, false);
    if (typeof Image === 'function') { const i = new Image(); i.onload = () => backState.set(src, true); i.src = src; if (!plain) { const gi = new Image(); gi.src = gripOf(src) } }
    return false;
  }
  const hasBack = set => !set.checkBack || set.backSrcs.map(probe).every(Boolean);
  const backFiles = () => Object.values(SETS.male).filter(s => s.checkBack)
    .flatMap(s => [...s.backSrcs, ...(s.frontGrip ? s.srcs : [])].flatMap(f => [f, gripOf(f)]))
    .concat(SETS.male.slash.backSrcs, Object.values(SETS.female).flatMap(s => s.backSrcs),
      Object.keys(expansions).flatMap(who => Object.values(SETS[who]).filter(s => s.frontGrip).flatMap(s => s.srcs.flatMap(f => [f, gripOf(f)]))));
  const owner = char => char.startsWith('hero-') ? char.slice(5) : char;
  const SET_OF_KIND = { slash: 'slash', smash: 'slash', thrust: 'thrust', jab: 'thrust' };
  const SET_OF_WEAPON = { spear: 'thrust2', staff: 'thrust2', hammer: 'slash2', log: 'slash2', axe: 'slash2', bow: 'bowdraw', tome: 'read' };
  /* v98.1330 · the card's attack style (js/tactics-decks.js STYLE) picks slash / thrust; two-handed weapons use the heavy variant */
  const TWO_H = { spear: 1, staff: 1, hammer: 1, log: 1, axe: 1 }, SET_OF_STYLE = { slash: ['slash', 'slash2'], thrust: ['thrust', 'thrust2'], smash: ['slash2', 'slash2'] };
  function setFor(char, weapon, style) {
    const AP = root.AttackProfiles;
    if (!weapon || !AP) return null;
    const byStyle = style && SET_OF_STYLE[style] && SETS[owner(char)]?.[SET_OF_STYLE[style][TWO_H[weapon] ? 1 : 0]] ? SET_OF_STYLE[style][TWO_H[weapon] ? 1 : 0] : null;
    const name = byStyle || SET_OF_WEAPON[weapon] || SET_OF_KIND[AP.kindOf(weapon)];
    const set = SETS[owner(char)]?.[name];
    return set ? { name, ...set } : null;
  }
  function frameInfo(char, pose, dir, ready = false) {
    const match = /^(slash2|slash|thrust2|thrust|read):(\d+)$/.exec(pose);
    const name = match ? match[1] : pose, index = match ? Number(match[2]) - 1 : 0;
    const set = SETS[owner(char)]?.[name];
    const track = trackFor(set, dir);
    if (track && !ready) return track[index] ? { ...track[index], flip: reflected(dir) } : null;
    if (set?.backSrcs && (dir === 'NE' || dir === 'NW') && hasBack(set)) return !set.backSrcs[index] ? null : { src: set.backSrcs[index], flip: dir === 'NW', back: true, grip: set.checkBack ? gripOf(set.backSrcs[index]) : null, anchorKey: set.backKey ? (set.backSrcs.length === 1 ? set.backKey : set.backKey + ':' + (index + 1)) : null };
    const src = set?.srcs[index];
    if (set?.reelKey && (dir === 'NE' || dir === 'NW')) return null;
    return src ? { src, flip: dir === 'SE' || dir === 'NE', ...(set.frontGrip && { grip: gripOf(src) }), ...(set.reelKey && { anchorKey: set.reelKey + ':' + (index + 1) }) } : null;
  }
  function framesOf(set, char, dirTable, dir) {
    let frames = dirTable?.[set.name + 'Frames'];
    /* a studio list for a rear view that only repeats the FRONT pictures is not a rear view (female lead NW) */
    if ((dir === 'NE' || dir === 'NW') && frames?.every(f => set.srcs.includes(f.src))) frames = null;
    if (frames?.length >= set.srcs.length) return frames.slice(0, set.srcs.length).map(f => ({ src: f.src, flip: !!f.flipImage, ...(set.frontGrip && { grip: gripOf(f.src) }) }));
    if (!['SW', 'SE', 'NW', 'NE'].includes(dir)) return null;
    /* v98.1540 · facing away with no rear pictures for this set (female lead · Luna · Mil · Kier): the front picture turned the fighter's back to the enemy → null,
       so the page draws that character's own rear windup / strike pose instead */
    if (dir === 'NE' || dir === 'NW') return set.backSrcs && hasBack(set) ? set.backSrcs.map(src => ({ src, flip: dir === 'NW', back: true, grip: set.checkBack ? gripOf(src) : null })) : null;
    return set.srcs.map(src => ({ src, flip: dir === 'SE' || dir === 'NE', ...(set.frontGrip && { grip: gripOf(src) }) }));
  }
  /* which picture of a reel is on at this moment, and how long it stays (ms): the weapon turns from the last picture's angle to this one's in that time */
  const reelOf = key => REELS[key] || null;
  function reelAt(R, count, pose, e, P, ret) {
    if (ret >= 0 && R.back) { let p = ret, i = 0; while (i < R.back.length - 1 && p >= R.back[i]) p -= R.back[i++]; return { n: count - R.back.length + i + 1, T: R.back[i], e: p, part: 'back' } }
    if (R.back) count -= R.back.length;
    if (pose === 'windup') { const T = P.windMs / R.wind, i = Math.min(R.wind - 1, Math.max(0, Math.floor(e / T))); return { n: i + 1, T, e: e - i * T, part: 'wind' } }
    if (e < P.strikeMs) { const T = P.strikeMs / R.strike, i = Math.min(R.strike - 1, Math.max(0, Math.floor(e / T))); return { n: R.wind + i + 1, T, e: e - i * T, part: 'strike' } }
    let p = e - P.strikeMs, i = 0; while (i < R.follow.length - 1 && p >= R.follow[i]) p -= R.follow[i++];
    return { n: Math.min(count, R.wind + R.strike + i + 1), T: R.follow[i], e: p, part: 'follow' };
  }
  function pick(char, weapon, pose, elapsed, profile, dir, dirTable, style, ret) {   /* ret = ms since he began to go back to his stance */
    if (!['windup', 'strike'].includes(pose)) return null;
    const set = setFor(char, weapon, style);
    if (!set || !profile) return null;
    const track = trackFor(set, dir);
    // Ignore the stock four-picture lists from the old manifest. An explicit studio sequence wins.
    const custom = dirTable?.[set.name + 'Frames'];
    const override = track && custom?.length >= 4 && custom.some(f => !set.srcs.includes(f.src) && !set.backSrcs.includes(f.src));
    if (track && !override && ['SW','SE','NE','NW'].includes(dir)) {
      const keyBase = track[0].back ? set.backKey : set.name, spec = REELS[keyBase];
      const reel = reelAt(spec, track.length, pose, elapsed, profile, ret);
      return { ...track[reel.n - 1], n: reel.n, reel, hold: spec.wind, name: set.name, keyBase, flip: reflected(dir) };
    }
    const frames = framesOf(set, char, dirTable, dir);
    if (!frames) return null;
    const reel = (owner(char) === 'male' || set.reelKey) && /-r\d+\.webp$/.test(frames[0].src) && reelOf(frames[0].back ? set.backKey : set.name);
    if (reel) { const k = frames[0].back ? set.backKey : set.name, r = reelAt(reel, frames.length, pose, elapsed, profile, ret), f = frames[r.n - 1]; return { ...f, n: r.n, hold: reel.wind, reel: r, name: set.name, keyBase: k, anchorKey: (frames[0].back ? k : set.reelKey || k) + ':' + r.n } }
    const hold = track && override ? 2 : holdOf(char, set.name, dir);
    const n = frames.length === 1 ? 1 : pose === 'windup' ? (hold === 1 || elapsed < profile.windMs * .45 ? 1 : 2)
      : hold === 1 && elapsed < profile.strikeMs * LEAD_IN ? 2 : (elapsed < profile.strikeMs + profile.hold * .5 ? 3 : 4);
    if (pose === 'strike' && frames.length === 4 && set.mid && !override) {
      const m = midAt(set, frames, elapsed - profile.strikeMs),
        k = frames[2].back && set.backKey ? set.backKey : set.name;
      if (m) return { ...m, hold, name: set.name, keyBase: k, anchorKey: k + ':' + m.n };
    }
    const keyBase = frames[n - 1].back && set.backKey ? set.backKey : set.name;   /* rear pictures have their own grips ('slash-ne:2' …) */
    return { ...frames[n - 1], n, hold, name: set.name, keyBase, anchorKey: frames.length === 1 ? keyBase : keyBase + ':' + n };
  }
  const backMs = (char, weapon, style, dir) => {
    const s = setFor(char, weapon, style), rear = dir === 'NE' || dir === 'NW';
    if (!s || (!trackFor(s, dir) && owner(char) !== 'male' && (rear || !s.reelKey))) return 0;
    const r = rear ? s.backSrcs && hasBack(s) && REELS[s.backKey] : REELS[s.name];
    return r?.back?.reduce((a, b) => a + b, 0) || 0;
  };
  /* v98.1809 · the whole body movement is drawn in the pictures: the game must not lean (shear) them on top of it */
  const drawnBody = (char, weapon, style, dir) => { const s = setFor(char, weapon, style), male = owner(char) === 'male'; return !!trackFor(s, dir) || !!(s && (dir === 'NE' || dir === 'NW' ? male && REELS[s.name + '-ne'] : (male || s.reelKey) && REELS[s.name])) };
  root.HeroAttacks = { backMs, drawnBody, SETS, setFor, pick, holdOf, LEAD_IN, GROUPS, REELS, groupOf, followOf, midFiles, frameInfo, backFiles, hasBack };
})(globalThis);
