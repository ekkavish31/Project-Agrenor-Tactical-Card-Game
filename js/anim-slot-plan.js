/* v98.1445 · ANIMATION SLOT PLAN — the list of character animation pictures that are planned (TODO §62).
   One template list (SETS) + a list of characters that use it. tools/add-anim-slots.cjs expands this into Asset Studio slots
   (manifest assets, category 'anim-<character>'), so the editor shows every planned picture as an empty slot with its prompt,
   and the slot fills when a file is dropped in. Another character (companion, monster) = one more CHARACTERS row.

   Slot fields
     key      unique inside the set → slot id '<character>-<key>-<dir>[-<frame>]'
     group    heading in the editor (GROUPS)
     file     path under the character's base; {dir} = sw | ne, {f} = frame number
     dirs     views drawn (SE / NW are the game's mirror of SW / NE)
     frames   frames per view (a clip of several frames shows as one set tile in the editor)
     guide    true = also a purple GRIP GUIDE slot ('-grip' file, alpha mask where the held item goes; the weapon is drawn inside it)
     wired    true = the game already reads this file (a missing file falls back to the old pose) → status 'missing'
              false = the picture can be dropped in now, but the game needs code before it shows it → status 'planned'
     subject  English subject for the image prompt (the character's style prompt goes in front)
     use      Thai: where the game shows it */
(function (root) {
  'use strict';
  const GROUPS = {
    stance: 'ท่ายืนสู้ถืออาวุธ (สนามรบ)',
    offhand: 'ท่ายืนสู้ 2 มือ (รอช่องมือรอง)',
    magic: 'เวทมือเดียว: คทา (wand) · ลูกแก้ว · ตำรา',
    cast: 'ร่ายเวท',
    react: 'ท่าระหว่างรอ / ชนะ / ใช้ของ',
    attackNE: 'ท่าโจมตีมุมหลัง (NE)',
    village: 'ท่าพักในเมือง',
    face: 'กะพริบตา',
    run: 'วิ่ง'
  };
  const POSE = 'same body proportions, scale, framing and feet position as the battle stance sheet; both feet planted';
  const GRIP = 'held item painted flat purple (#8A2BE2) as a grip guide, no real weapon drawn';
  const SETS = {
    hero: [
      /* ---- wired in v98.1444 (js/hero-stances.js) ---- */
      { key: 'stance-unarmed', group: 'stance', file: 'stance/unarmed-{dir}.webp', dirs: ['sw', 'ne'], wired: true, subject: 'battle-ready stance, fists raised in a light guard, ' + POSE, use: 'สนามรบ · ยืนสู้มือเปล่า' },
      { key: 'stance-one-hand', group: 'stance', file: 'stance/one-hand-{dir}.webp', dirs: ['sw', 'ne'], guide: true, wired: true, subject: 'battle-ready stance holding a one-handed sword forward in the right hand, ' + GRIP + ', ' + POSE, use: 'สนามรบ · ดาบ / มีด / เรเปียร์' },
      { key: 'stance-heavy', group: 'stance', file: 'stance/heavy-{dir}.webp', dirs: ['sw', 'ne'], guide: true, wired: true, subject: 'battle-ready stance holding a heavy two-handed hammer resting on the shoulder, ' + GRIP + ', ' + POSE, use: 'สนามรบ · ค้อน / ขวาน / ท่อนไม้' },
      { key: 'stance-long', group: 'stance', file: 'stance/long-{dir}.webp', dirs: ['sw', 'ne'], guide: true, wired: true, subject: 'battle-ready stance holding a long spear diagonally with both hands, ' + GRIP + ', ' + POSE, use: 'สนามรบ · หอก / ไม้เท้า' },
      { key: 'stance-bow', group: 'stance', file: 'stance/bow-{dir}.webp', dirs: ['sw', 'ne'], guide: true, wired: true, subject: 'battle-ready stance holding a bow low in the left hand, ' + GRIP + ', ' + POSE, use: 'สนามรบ · ธนู' },
      { key: 'stance-tome', group: 'stance', file: 'stance/tome-{dir}.webp', dirs: ['sw', 'ne'], guide: true, wired: true, subject: 'battle-ready stance holding an open spell book in front of the chest, ' + GRIP + ', ' + POSE, use: 'สนามรบ · ตำรา' },
      /* ---- two items at once: needs the off-hand slot (TODO §62 stage 2–3) ---- */
      { key: 'stance-dual', group: 'offhand', file: 'stance/dual-{dir}.webp', dirs: ['sw', 'ne'], guide: true, subject: 'battle-ready stance holding a one-handed sword in each hand, both blade tips angled down and outward, ' + GRIP + ', ' + POSE, use: 'สนามรบ · ถือ 2 อาวุธ (dual)' },
      { key: 'stance-shield', group: 'offhand', file: 'stance/one-hand-shield-{dir}.webp', dirs: ['sw', 'ne'], guide: true, subject: 'battle-ready stance, sword in the right hand and a round shield on the left arm, ' + GRIP + ', ' + POSE, use: 'สนามรบ · ดาบ + โล่' },
      { key: 'stance-sword-tome', group: 'offhand', file: 'stance/one-hand-tome-{dir}.webp', dirs: ['sw', 'ne'], guide: true, subject: 'battle-ready stance, sword in the right hand and an open spell book in the left hand, ' + GRIP + ', ' + POSE, use: 'สนามรบ · ดาบ + ตำรา' },
      { key: 'stance-sword-orb', group: 'offhand', file: 'stance/one-hand-orb-{dir}.webp', dirs: ['sw', 'ne'], guide: true, subject: 'battle-ready stance, sword in the right hand and a crystal orb resting on the open left palm, ' + GRIP + ', ' + POSE, use: 'สนามรบ · ดาบ + ลูกแก้ว' },
      /* ---- one-handed magic (owner 11 Dec 2026): wand = its own weapon type (not the two-handed staff) · orb · casting with a tome ---- */
      { key: 'stance-wand', wired: true, group: 'magic', file: 'stance/wand-{dir}.webp', dirs: ['sw', 'ne'], guide: true, subject: 'battle-ready stance holding a short one-handed wand with a round head up in front, ' + GRIP + ', ' + POSE, use: 'สนามรบ · ยืนสู้ถือคทา (wand)' },
      { key: 'cast-wand', wired: true, group: 'magic', file: 'cast/wand-cast-{dir}.webp', dirs: ['sw', 'ne'], guide: true, subject: 'casting with a one-handed wand, arm fully extended pointing the wand at the enemy, other hand open behind, ' + GRIP + ', ' + POSE, use: 'สนามรบ · ร่ายเวทด้วยคทา (wand)' },
      { key: 'stance-orb', wired: true, group: 'magic', file: 'stance/orb-{dir}.webp', dirs: ['sw', 'ne'], guide: true, subject: 'battle-ready stance, a crystal orb resting on the open right palm, left hand a loose fist, ' + GRIP + ', ' + POSE, use: 'สนามรบ · ยืนสู้ถือลูกแก้ว' },
      { key: 'cast-orb', wired: true, group: 'magic', file: 'cast/orb-cast-{dir}.webp', dirs: ['sw', 'ne'], guide: true, subject: 'casting with a crystal orb floating just above the extended open palm, ' + GRIP + ', ' + POSE, use: 'สนามรบ · ร่ายเวทด้วยลูกแก้ว (ลอยเหนือมือ)' },
      { key: 'cast-tome', wired: true, group: 'magic', file: 'cast/tome-cast-{dir}.webp', dirs: ['sw', 'ne'], guide: true, subject: 'casting from an open spell book held in one hand, the other hand raised open toward the enemy, ' + GRIP + ', ' + POSE, use: 'สนามรบ · ร่ายเวทถือตำรา' },
      /* ---- poses that need code before the game plays them ---- */
      { key: 'cast', group: 'cast', file: 'cast/cast-{dir}-{f}.webp', dirs: ['sw', 'ne'], frames: 2, guide: true, wired: true, subject: 'casting a spell with a staff, frame {f} of 2 (1 = staff held across the body gathering power, 2 = staff thrust forward releasing it), ' + GRIP + ', ' + POSE, use: 'สนามรบ · ใช้การ์ดเวท' },
      { key: 'victory', group: 'react', file: 'victory/victory-{dir}-{f}.webp', dirs: ['sw', 'ne'], frames: 2, guide: true, wired: true, subject: 'victory pose after a won battle, frame {f} of 2 (1 = fist pumped up, empty hands · 2 = one-handed sword raised high), ' + GRIP + ', ' + POSE, use: 'สนามรบ · ชนะ' },
      { key: 'look-left', group: 'react', wired: true, file: 'idle/look-left-sw.webp', dirs: ['sw'], subject: 'standing guard, head turned to glance to his right side (viewer left), body unchanged, ' + POSE, use: 'สนามรบ · ระหว่างรอ หันมองซ้าย' },
      { key: 'look-right', group: 'react', wired: true, file: 'idle/look-right-sw.webp', dirs: ['sw'], subject: 'standing guard, head turned to glance to his left side (viewer right), body unchanged, ' + POSE, use: 'สนามรบ · ระหว่างรอ หันมองขวา' },
      { key: 'weight-shift', wired: true, group: 'react', file: 'idle/weight-shift-{dir}.webp', dirs: ['sw', 'ne'], subject: 'standing guard with weight shifted onto the back leg, shoulders slightly lowered, ' + POSE, use: 'สนามรบ · ระหว่างรอ ถ่ายน้ำหนัก' },
      { key: 'item-use', wired: true, group: 'react', file: 'idle/item-use-{dir}.webp', dirs: ['sw', 'ne'], guide: true, subject: 'drinking from a small potion bottle held up in the right hand, bottle ' + GRIP.replace('held item ', '') + ', ' + POSE, use: 'สนามรบ · ใช้ไอเทม (ยา)' },
      { key: 'attack-windup', group: 'attackNE', file: 'attack/windup-ne.webp', dirs: ['ne'], guide: true, subject: 'back view (NE), plain wind-up with a one-handed sword (no weapon set), matching the SW windup picture, ' + GRIP, use: 'สนามรบ · ง้าง แบบพื้นฐาน (หันหลัง) · มีภาพแล้ว ยังไม่ต่อเข้าเกม' },
      { key: 'attack-strike', group: 'attackNE', file: 'attack/strike-ne.webp', dirs: ['ne'], guide: true, subject: 'back view (NE), plain strike with a one-handed sword (no weapon set), matching the SW strike picture, ' + GRIP, use: 'สนามรบ · ฟัน แบบพื้นฐาน (หันหลัง) · มีภาพแล้ว ยังไม่ต่อเข้าเกม' },
      { key: 'attack-slash', group: 'attackNE', guide: true, wired: true, file: 'attack/slash-ne-{f}.webp', dirs: ['ne'], frames: 4, subject: 'back view (NE), one-handed sword slash, frame {f} of 4 matching the SW slash set, ' + GRIP, use: 'สนามรบ · ฟัน (หันหลัง)' },
      { key: 'attack-thrust', group: 'attackNE', guide: true, wired: true, file: 'attack/thrust-ne-{f}.webp', dirs: ['ne'], frames: 4, subject: 'back view (NE), spear thrust, frame {f} of 4 matching the SW thrust set, ' + GRIP, use: 'สนามรบ · แทง (หันหลัง)' },
      { key: 'attack-slash2', group: 'attackNE', guide: true, wired: true, file: 'attack/slash2-ne-{f}.webp', dirs: ['ne'], frames: 4, subject: 'back view (NE), heavy two-handed overhead swing, frame {f} of 4 matching the SW slash2 set, ' + GRIP, use: 'สนามรบ · ฟันหนัก (หันหลัง)' },
      { key: 'attack-thrust2', group: 'attackNE', guide: true, wired: true, file: 'attack/thrust2-ne-{f}.webp', dirs: ['ne'], frames: 4, subject: 'back view (NE), two-handed lunge, frame {f} of 4 matching the SW thrust2 set, ' + GRIP, use: 'สนามรบ · แทงหนัก (หันหลัง)' },
      { key: 'attack-bowdraw', group: 'attackNE', guide: true, wired: true, file: 'attack/bowdraw-ne.webp', dirs: ['ne'], subject: 'back view (NE), bow fully drawn, matching the SW bowdraw pose, ' + GRIP, use: 'สนามรบ · ง้างธนู (หันหลัง)' },
      { key: 'attack-read', group: 'attackNE', guide: true, wired: true, file: 'attack/read-ne.webp', dirs: ['ne'], subject: 'back view (NE), reading an open spell book held up, matching the SW read pose, ' + GRIP, use: 'สนามรบ · อ่านตำรา (หันหลัง)' },
      { key: 'village-look-left', group: 'village', file: 'village/look-left-{dir}.webp', dirs: ['sw', 'ne'], wired: true, subject: 'standing relaxed in town, head turned to glance left, no weapon, feet on the same ground line as the village idle frame', use: 'ในเมือง · ยืนนาน ๆ หันมองซ้าย' },
      { key: 'village-look-right', group: 'village', file: 'village/look-right-{dir}.webp', dirs: ['sw', 'ne'], wired: true, subject: 'standing relaxed in town, head turned to glance right, no weapon, feet on the same ground line as the village idle frame', use: 'ในเมือง · หันมองขวา' },
      { key: 'village-stretch', group: 'village', file: 'village/stretch-{dir}.webp', dirs: ['sw', 'ne'], wired: true, subject: 'relaxed in town, stretching both arms up overhead, no weapon, feet on the same ground line as the village idle frame', use: 'ในเมือง · บิดขี้เกียจ' },
      { key: 'village-yawn', group: 'village', file: 'village/yawn-{dir}.webp', dirs: ['sw', 'ne'], wired: true, subject: 'relaxed in town, yawning with a hand over the mouth, no weapon, feet on the same ground line as the village idle frame', use: 'ในเมือง · หาว' },
      { key: 'village-crouch', group: 'village', file: 'village/crouch-{dir}.webp', dirs: ['sw', 'ne'], wired: true, subject: 'crouching down on his heels to look at the ground, no weapon, feet on the same ground line as the village idle frame', use: 'ในเมือง · ย่อตัวดูพื้น' },
      { key: 'village-hips', group: 'village', file: 'village/hips-{dir}.webp', dirs: ['sw', 'ne'], wired: true, subject: 'standing in town with palms on the sides of the waist, thumbs back, fingers toward the front, elbows out, far hand naturally occluded by cape in rear view, confident smile, no weapon, feet on the same ground line as the village idle frame', use: 'ในเมือง · เท้าสะเอว' },
      { key: 'blink', group: 'face', file: 'blink/head-{dir}.webp', dirs: ['sw', 'ne'], subject: 'head only with eyes closed (blink), same head size and position as the unarmed stance, everything else transparent', use: 'กะพริบตา · แปะทับหัวทุกท่า' },
      { key: 'run', group: 'run', file: 'run/run-{dir}-{f}.webp', dirs: ['sw', 'ne'], frames: 8, subject: 'running cycle frame {f} of 8, no weapon, same scale as the walk cycle', use: 'วิ่ง (ไม่บังคับ)' }
    ]
  };
  const CHARACTERS = {
    /* owner = the character in Asset Studio › Animation (js/studio-catalog.js owner) · variant = the hero look it belongs to (js/studio-variants.js) */
    'hero-male': { omit: ['run', 'blink'], name: 'ตัวเอกชาย', base: 'assets/characters/hero-male/', set: 'hero', style: 'hero', size: [384, 384], owner: { id: 'hero', name: 'ตัวหลัก · Hero', group: 'characters' }, variant: 'male' },
    'hero-female': {
      name:'ตัวเอกหญิง', base:'assets/characters/hero-female/', set:'hero', size:[384,384],
      owner:{id:'hero',name:'ตัวหลัก · Hero',group:'characters'}, variant:'female',
      promptStyle:'Same Agrenor heroine as the female idle reference. Chestnut braided high ponytail, brick red ribbon, embroidered red cape, ivory blouse, brown leather bodice, boots and fingerless gloves. Semi-SD 4.5 heads, full body, warm fine outlines.',
      include:['village-look-left','village-look-right','village-stretch','village-yawn','village-crouch','village-hips','weight-shift','item-use','victory','stance-unarmed','stance-one-hand','stance-heavy','stance-long'],
      views:{stance:['sw']}
    }
  };
  const category = id => 'anim-' + id;
  /* Thai row name of a slot key in the editor ('stance-one-hand' → 'ยืนสู้ · ดาบ / มีด / เรเปียร์') */
  function label(key, grip) { for (const set of Object.values(SETS)) { const s = set.find(x => x.key === key); if (s) return s.use.replace(/^สนามรบ · /, '') + (grip ? ' · ชั้นม่วงจุดจับ' : '') } return key }
  const order = key => { for (const set of Object.values(SETS)) { const i = set.findIndex(x => x.key === key); if (i >= 0) return i } return 99 };
  /* every slot of one character, guide slots right after their picture */
  function slots(id) {
    const c = CHARACTERS[id]; if (!c) return [];
    const out = [];
    for (const s of SETS[c.set] || []) for (const dir of c.views?.[s.group] || s.dirs) {
      if (c.omit?.includes(s.key) || (c.include && !c.include.includes(s.key))) continue;
      const n = s.frames || 1;
      for (let f = 1; f <= n; f++) {
        const sub = t => t.replace(/\{dir\}/g, dir).replace(/\{f\}/g, f);
        const sid = id + '-' + s.key + '-' + dir + (n > 1 ? '-' + f : '');
        const row = { id: sid, file: c.base + sub(s.file), group: s.group, key: s.key, view: dir.toUpperCase(), wired: !!s.wired, subject: sub(s.subject), use: s.use, size: c.size };
        // The potion is painted into her frame. The second victory and armed stances use masks.
        if(id==='hero-female'){
          if(s.key==='item-use') row.subject='Drinking a small red glass potion, rim touching lips, right hand holding the bulb, left arm relaxed, '+POSE;
          if(s.key==='victory') row.subject=(f===1?'Celebrating with an empty raised right fist':'Celebrating with a raised sword in her right hand, '+GRIP)+', '+POSE;
          if(s.key.startsWith('village-')||s.group==='stance') row.subject=row.subject.replaceAll(' his ',' her ');
        }
        if (n > 1) Object.assign(row, { clip: id + '.' + s.key + '.' + dir, frame: f, frames: n });
        out.push(row);
        const held = /^(stance-(wand|orb|tome)|cast-(wand|orb))$/.test(s.key);
        if (s.guide && (id!=='hero-female'||s.group==='stance'||(s.key==='victory'&&f===2))) out.push(Object.assign({}, row, { id: sid + '-grip', file: row.file.replace(/\.webp$/, '-grip.webp'), guideOf: sid, clip: undefined, frame: undefined, frames: undefined,
          heldLayer: held, subject: held ? 'Transparent painted item layer for '+sid+', fingers excluded, aligned to body.' : 'grip guide mask for ' + sid + ': only the purple held-item area of that picture, flat purple (#8A2BE2) on transparent, same size and position' }));
      }
    }
    return out;
  }
  const api = { version: 1, GROUPS, SETS, CHARACTERS, category, slots, label, order, characters: () => Object.keys(CHARACTERS) };
  root.AnimSlotPlan = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
