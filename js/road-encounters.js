/* Local stops on otherwise empty travelling hexes. No world-story flags, new NPCs or secondary save. */
(function (root) {
  'use strict';
  const sites = {
    ambush: {
      title: 'เกวียนพลิกคว่ำ', text: 'ลูกธนูยังปักอยู่ที่ล้อ รอยเท้าพวกโจรหายไปหลังโขดหิน',
      options: [
        ['เก็บแอปเปิลที่ยังดี', 'เสบียง +2', { food: 2 }],
        ['ตามรอยเท้าจากระยะไกล', 'เผยแผนที่รอบตัว', { reveal: 3 }]
      ]
    },
    'lost-camp': {
      title: 'ค่ายร้างหลังฝน', text: 'เถ้าถ่านยังอุ่นอยู่ ทางใต้ต้นสนพอหลบฝนได้',
      options: [
        ['นั่งผิงไฟสักครู่', 'ลดความเหนื่อย 12', { fatigue: -12 }],
        ['สำรวจทางออกจากค่าย', 'เผยแผนที่รอบตัว', { reveal: 3 }]
      ]
    },
    treasure: {
      title: 'แสงใต้รากไม้', text: 'ใต้รากไม้มีหีบซ่อนอยู่ ฝาแง้มจนเห็นเหรียญกับขวดยา แต่รากไม้ทับแน่น หยิบได้แค่อย่างเดียว',
      options: [
        ['หยิบถุงเหรียญ', 'เงิน +18', { gold: 18 }],
        ['ดึงขวดยาออกมา', 'ยาฟื้นฟู +1', { potions: 1 }]
      ]
    },
    traveler: {
      title: 'คนเจ็บริมทาง', text: 'ชายคนหนึ่งนั่งพิงต้นไม้ เขาพันแผลที่แขนไว้แล้ว แต่ยังลุกเดินไม่ไหว',
      options: [
        ['แบ่งเสบียงให้เขา', 'ใช้เสบียง 1 เขาเผยแผนที่บริเวณกว้าง', { food: -1, reveal: 4 }],
        ['ให้ยาฟื้นฟู', 'ใช้ยา 1 เขามอบเงิน 20 เหรียญ', { potions: -1, gold: 20 }]
      ]
    }
  };
  function pick(s, tile, key, scale, random = Math.random) {
    if (tile.poi || tile.enc || s.roadStopDay === s.day || s.cleared[key] ||
        !['grass', 'forest', 'hills'].includes(tile.biome)) return null;
    if (random() >= .055 / Math.max(1, scale)) return null;
    const pair = tile.biome === 'forest' ? ['lost-camp', 'treasure'] :
      tile.biome === 'hills' ? ['ambush', 'lost-camp'] : ['traveler', 'ambush'];
    return pair[random() < .5 ? 0 : 1];
  }
  const can = (s, effects) => Object.entries(effects).every(([k, n]) =>
    k === 'fatigue' ? s.fatigue > 0 : n >= 0 || s[k] >= -n);
  async function visit(id, s, t, key, hero, ask, reveal) {
    const site = sites[id];
    if (!site || s.cleared[key] || s.roadStopDay === s.day) return null;
    const options = site.options.map(([label, hint, effects], i) => ({
      label, hint, value: String(i), disabled: !can(s, effects)
    }));
    options.push({ label: 'เดินทางต่อ', value: 'leave', quiet: true });
    const choice = await ask(site.title, { who: hero, text: site.text, card: null,
      bg: 'assets/scenes/roads/' + id + '.webp', options });
    if (s.cleared[key] || s.roadStopDay === s.day) return null;
    const row = choice === '0' || choice === '1' ? site.options[Number(choice)] : null;
    if (!row && choice !== 'leave') return null;
    if (row && !can(s, row[2])) return null;
    s.cleared[key] = true;
    s.roadStopDay = s.day;
    if (!row) return site.title + ' · เดินทางต่อ';
    for (const [k, n] of Object.entries(row[2])) {
      if (k === 'reveal') reveal(t.c, t.r, n);
      else s[k] = Math.max(0, (s[k] || 0) + n);
    }
    return site.title + ' · ' + row[0] + ' · ' + row[1];
  }
  root.RoadEncounters = { pick, visit, sites };
})(typeof window === 'undefined' ? globalThis : window);
