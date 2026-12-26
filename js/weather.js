/* v98.1679 · WEATHER (user, 26 Dec 2026: wind, falling leaves, rain, snow and mist, moving the way nature does, in the towns and on the battlefields).
   One place that says what the sky does. It only changes the picture: no rule of a fight, a farm or a road reads it.
     Weather.at(land, day, minutes, { dry }) → { kind, name, wind, rain, snow, fog, cloud, dust, ash, leaf, dir: [x, z] }      every number 0 … 1 (leaf 0 … 2.5), and they slide from one hour to the next
     Weather.town(id)      → the weather over a town now, by the game's own clock      Weather.field(land) → over a battlefield
     Weather.on            → false when the player switched it off (Settings) · test browsers draw it only with ?nature=1
   The same land, day and hour always give the same weather, so leaving and coming back never changes the sky, and a fight outside a rainy village is a fight in the rain.
   Rain days are the farm's own (js/garden.js rain): on a day the plots water themselves it really rains. tools/test-weather.cjs keeps the two alike.
   ?wx=rain (any kind below) holds one weather, for looking at it. */
(function (root) {
  'use strict';
  const DAY = 1440, BLOCK = 180, N = DAY / BLOCK, TURN = 40;   // eight spells of three hours a day; the last 40 minutes of each slide into the next
  const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296 };   // as js/garden.js
  const SEASON = ['spring', 'summer', 'autumn', 'winter'], RAIN = { spring: .35, summer: .2, autumn: .3, winter: .12 };
  const season = d => SEASON[Math.floor((Math.max(1, d) - 1) / 28) % 4], wetDay = d => hash('rain:' + d) < RAIN[season(d)];
  const K = (name, o) => ({ name, wind: .35, rain: 0, snow: 0, fog: 0, cloud: .3, dust: 0, ash: 0, leaf: 1, ...o });
  const KIND = {
    clear: K('ฟ้าโปร่ง', { wind: .28, cloud: .22 }), breeze: K('ลมพัดเย็น', { wind: .6, cloud: .42, leaf: 1.5 }), gale: K('ลมแรง', { wind: 1, cloud: .62, leaf: 2.5 }), cloudy: K('เมฆมาก', { wind: .42, cloud: .85 }),
    drizzle: K('ฝนปรอย', { wind: .35, rain: .32, cloud: .88, fog: .16 }), rain: K('ฝนตก', { wind: .52, rain: .72, cloud: 1, fog: .2, leaf: .8 }), storm: K('พายุฝน', { wind: .95, rain: 1, cloud: 1, fog: .22, leaf: 1.6 }),
    mist: K('หมอกลง', { wind: .14, fog: .8, cloud: .55, leaf: .5 }), snow: K('หิมะตก', { wind: .3, snow: .55, cloud: .75, fog: .12, leaf: .3 }), blizzard: K('พายุหิมะ', { wind: .9, snow: 1, cloud: .95, fog: .4, leaf: .3 }),
    dust: K('ลมหอบทราย', { wind: .85, dust: .85, cloud: .35, leaf: .6 }), ashfall: K('เถ้าโปรย', { wind: .3, ash: .7, cloud: .8, fog: .18, leaf: .2 }), still: K('อากาศนิ่ง', { wind: .06, cloud: 0, leaf: 0 }),
  };
  /* the dry spells of a land, in shares · wet: what falls on a rain day · dawn: how often a morning starts in mist */
  const LAND = {
    talchor: { dry: 'clear 4 breeze 4 cloudy 2 gale 1', wet: 'drizzle 3 rain 5 storm 1', dawn: .35 }, forest: { dry: 'clear 2 breeze 4 cloudy 2 mist 2', wet: 'drizzle 4 rain 5', dawn: .6 },
    mine: { dry: 'clear 3 breeze 3 gale 2 cloudy 3', wet: 'drizzle 3 rain 4 storm 2', dawn: .4 }, snow: { dry: 'clear 3 breeze 2 snow 5 cloudy 2', wet: 'snow 4 blizzard 3', dawn: .3 },
    coast: { dry: 'clear 4 breeze 5 gale 2', wet: 'drizzle 2 rain 4 storm 3', dawn: .4 }, lake: { dry: 'clear 4 breeze 3 cloudy 2 mist 2', wet: 'drizzle 5 rain 4', dawn: .7 },
    steppe: { dry: 'clear 4 breeze 4 gale 2 dust 2', wet: 'cloudy 3 drizzle 3 storm 2', dawn: .1 }, river: { dry: 'clear 4 breeze 5 cloudy 2', wet: 'drizzle 3 rain 5', dawn: .5 },
    sand: { dry: 'clear 4 breeze 2 gale 1 dust 4', wet: 'dust 4 cloudy 3 gale 2', dawn: 0 }, swamp: { dry: 'mist 5 cloudy 3 clear 2', wet: 'drizzle 4 rain 4 mist 2', dawn: .9 },
    ash: { dry: 'ashfall 5 cloudy 2 gale 2', wet: 'ashfall 5 cloudy 2', dawn: .2 }, highland: { dry: 'clear 3 breeze 3 gale 4 cloudy 2', wet: 'rain 4 storm 3 mist 2', dawn: .5 }, indoor: { dry: 'still 1', wet: 'still 1', dawn: 0 },
  };
  /* towns as in js/town3d/realm-ground.js OF · grounds of js/field-r19-scenes.js */
  const TOWN = { thornwatch: 'forest', logham: 'forest', deepcairn: 'mine', northgate: 'snow', nulasa: 'snow', haven: 'coast', nirasa: 'lake', nolasa: 'steppe', palasa: 'river', vinehollow: 'river' };
  const GROUND = { hills: 'talchor', grass: 'talchor', town: 'talchor', forest: 'forest', mine: 'indoor', swamp: 'swamp', snow: 'snow', sand: 'sand', ash: 'ash', stone: 'highland', highland: 'highland', crater: 'ash' };
  const draw = (list, x) => { const l = list.split(' '); let sum = 0; for (let i = 1; i < l.length; i += 2) sum += +l[i]; for (let i = 0, t = x * sum; i < l.length; i += 2) if ((t -= +l[i + 1]) < 0) return l[i]; return l[0] };
  /* the spell of one block of a day */
  function spell(land, day, b, dry) {
    while (b >= N) { b -= N; day++ } const L = LAND[land] || LAND.talchor, key = land + ':' + day + ':' + b;
    if (!dry && wetDay(day)) { const sure = 2 + Math.floor(hash('wet:' + day) * 3); if (b === sure || b === sure + 1 || hash('fall:' + key) < .55) return draw(L.wet, hash('wx:' + key)) }   // a rain day always has rain between six in the morning and six in the evening
    else if (b === 1 || b === 2) { if (hash('dawn:' + land + ':' + day) < L.dawn) return b === 1 ? 'mist' : 'clear' }
    const k = draw(L.dry, hash('wx:' + key)); return dry && k === 'cloudy' ? 'breeze' : k;
  }
  const FIELDS = ['wind', 'rain', 'snow', 'fog', 'cloud', 'dust', 'ash', 'leaf'];
  function at(land, day, minutes, { dry = false, hold = null } = {}) {
    const m = Math.max(0, minutes) % DAY, b = Math.floor(m / BLOCK), a = KIND[hold] ? hold : spell(land, day, b, dry), z = KIND[hold] ? hold : spell(land, day, b + 1, dry), over = m - b * BLOCK - (BLOCK - TURN), t = over > 0 ? over / TURN : 0, k = t * t * (3 - 2 * t);
    const o = { kind: k < .5 ? a : z }; o.name = KIND[o.kind].name; for (const f of FIELDS) o[f] = KIND[a][f] + (KIND[z][f] - KIND[a][f]) * k;
    const turn = d => .51 + (hash('dir:' + land + ':' + d) - .5) * 1.5, w = turn(day) + (turn(day + 1) - turn(day)) * m / DAY; o.dir = [Math.cos(w), Math.sin(w)]; return o;
  }
  const query = () => { try { return new URLSearchParams(root.location.search) } catch (e) { return new URLSearchParams() } };
  const on = () => { const q = query(), n = q.get('nature'); if (n === '0') return false; if (n === '1' || q.has('wx')) return true; if (root.navigator?.webdriver) return false; try { return root.localStorage.getItem('projectA.nature') !== 'off' && !root.sessionStorage?.getItem('agrenor-nature-off') } catch (e) { return true } };
  /* the prologue has fair weather: its festival and its scenes are written for it */
  function now(land) { let day = 1, min = 720, dry = false; try { const n = root.WorldState.now(); day = n.day; min = n.minutes; dry = root.WorldState.game()?.village?.story?.mode === 'active' } catch (e) { } return at(land, day, min, { dry, hold: query().get('wx') }) }
  const api = { at, spell, wetDay, KIND, LAND, get on() { return on() }, landOf: id => TOWN[String(id || '').split('~')[0]] || 'talchor', groundOf: g => GROUND[g] || 'talchor', town: id => now(api.landOf(id)), field: g => now(api.groundOf(g)) };
  root.Weather = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
