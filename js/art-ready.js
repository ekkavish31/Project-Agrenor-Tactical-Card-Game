/* v98.1352 · ART READY LIST — which pictures the town builder (TODO 48.15 TB4) may use (creator 3 Dec 2026).
   "Ready" = the creator ticked ALL THREE review checks in the 🔍 detail window: 🟦 order frame (กรอบฟ้า · การบัง) · 🟥 block frame (กรอบแดง · บล็อกการเดิน) · 📐 size against the hero (สัดส่วน).
   The ticks live per PICTURE (ArtFrames template `chk {b,r,s}` · js/art-frames.js · one key per picture file after ArtFrames.norm) — this file only READS them. The AI builder uses ONLY ready pictures,
   from every town (no more "fernvale-only").
   What the ticks do not say — role · biome · door — is a GUESS made here from the catalogue (group / name / file); the creator corrects it on asset-ready.html and the correction is saved
   in localStorage 'art-meta-v1' = { key: { role, biome, by:'creator' } } (⬆ Push with the maps). The guess is marked by:'ai' until corrected.
   role  = building (has an entrance · the red frame is cut open at the door) · prop (hides / blocks: crates, wagons, stalls) · deco (ornament: benches, flowers) · fence (walls / fences)
   biome = any · temperate · snow · coast · forest · ruins · mine · farm
   API: ArtReady.{GUESS(item), meta(key), setMeta(key, {role,biome}), rows(), ready(filter), counts(), TICKS}  ·  node: tools/report-art-ready.cjs */
(function (root) {
  'use strict';
  const KEY = 'art-meta-v1', TICKS = ['b', 'r', 's'];
  const ROLE_BY_GROUP = [[/อาคาร/, 'building'], [/วิหาร|สมาคม|สถานพยาบาล/, 'prop'], [/รั้ว|กำแพง|ประตูเมือง/, 'fence'], [/ร้านค้า|ตลาด|โรงตีเหล็ก|งานช่าง|คลอง|เส้นทาง|ค่ายพัก|สนามรบ|ซากปรัก|หิน|แร่|ไร่|ฟาร์ม/, 'prop']];
  const BIOME_BY_GROUP = [[/หิมะ/, 'snow'], [/ชายฝั่ง|คลอง/, 'coast'], [/ป่า|ต้นไม้/, 'forest'], [/ซากปรัก|สนามรบ/, 'ruins'], [/หิน|แร่|คริสตัล/, 'mine'], [/ไร่|ฟาร์ม|พืชผัก/, 'farm']];
  const BUILDING_FILE = /\/buildings\/|\/village-town\/(forge|healer|inn|market|player-house|shop|temple|adventurer-guild)\.webp|objects\/house-|adventurer-guild/;
  const pick = (table, s) => { for (const [re, v] of table) if (re.test(s)) return v; return null };
  /* the guess for one picture (catalogue item or a bare path) */
  function GUESS(it) {
    const src = it.src || '', g = it.g || '', n = it.n || '', all = g + ' ' + n + ' ' + src;
    let role = BUILDING_FILE.test(src) ? 'building' : pick(ROLE_BY_GROUP, g) || (/fence|wall|gate/i.test(src) ? 'fence' : 'deco');
    if (role === 'prop' && /bench|flower|plant|urn|lamp|banner|signpost|statue|pennant|ribbon|lantern/i.test(all)) role = 'deco';
    if (/snow|frozen/i.test(src)) return { role, biome: 'snow', by: 'ai' };
    if (/coast|pier|boat|dock/i.test(src)) return { role, biome: 'coast', by: 'ai' };
    return { role, biome: pick(BIOME_BY_GROUP, g) || 'any', by: 'ai' };
  }
  const store = () => { try { return JSON.parse(root.localStorage?.getItem(KEY) || '{}') || {} } catch (e) { return {} } };
  const meta = (key, item) => { const s = store()[key]; return s && s.role ? s : GUESS(item || { src: String(key).replace(/^(img|v:pic|v:repoasset):/, '') }) };
  function setMeta(key, m) { const s = store(); s[key] = { ...(s[key] || {}), ...m, by: 'creator' }; try { root.localStorage.setItem(KEY, JSON.stringify(s)); root.dispatchEvent?.(new Event('art-meta')) } catch (e) { } return s[key] }
  /* the roof zone of a building picture (js/roof-tint.js): { poly:[[x,y]…] in picture pixels, w, h, hmax } — saved with the role so the guess never hides it */
  function setRoof(key, roof, item) { const m = meta(key, item); return setMeta(key, { role: m.role, biome: m.biome, roof: roof && roof.poly && roof.poly.length >= 3 ? roof : undefined }) }
  const norm = a => root.ArtFrames?.same ? root.ArtFrames.same(a) : a;
  /* every picture we know: the catalogue + the pictures the walkable-town maps use (the buildings folder is not in the catalogue) */
  function pictures() {
    const out = new Map();
    for (const i of root.PLACEABLE_ART?.items || []) out.set(norm(i.sub), { key: norm(i.sub), src: i.src, n: i.n, g: i.g, width: i.sw || i.tw });
    const add = a => { if (typeof a !== 'string' || !/^img:/.test(a)) return; const k = norm(a); if (!out.has(k)) out.set(k, { key: k, src: a.slice(4), n: a.split('/').pop().replace(/\.webp$/, ''), g: '(แมพเมือง)' }) };
    for (const m of Object.values(root.TownWalkMaps?.MAPS || {})) { for (const s of m.stations || []) add(s.art); for (const p of m.props || []) add(p.art) }
    return [...out.values()];
  }
  function rows() {
    const AF = root.ArtFrames; const rs = pictures().map(p => { const c = AF?.tickOf?.(p.key) || AF?.get?.(p.key)?.chk || {}; return { ...p, chk: { b: !!c.b, r: !!c.r, s: !!c.s }, ready: TICKS.every(k => !!c[k]), meta: meta(p.key, p) } });
    return rs.sort((a, b) => (b.ready - a.ready) || String(a.g).localeCompare(String(b.g)) || String(a.n).localeCompare(String(b.n)));
  }
  const ready = (f = {}) => rows().filter(r => r.ready && (!f.role || r.meta.role === f.role) && (!f.biome || r.meta.biome === f.biome || r.meta.biome === 'any'));
  function counts() { const rs = rows(), by = {}; for (const r of rs) if (r.ready) by[r.meta.role] = (by[r.meta.role] || 0) + 1; return { all: rs.length, ready: rs.filter(r => r.ready).length, partial: rs.filter(r => !r.ready && TICKS.some(k => r.chk[k])).length, byRole: by } }
  root.ArtReady = { KEY, TICKS, GUESS, meta, setMeta, setRoof, pictures, rows, ready, counts };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.ArtReady;
})(typeof window !== 'undefined' ? window : globalThis);
