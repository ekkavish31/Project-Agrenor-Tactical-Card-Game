/* v98.1697 · LocalFaces — the painted faces of the town people, the people met only in side quests and the guild staff (assets/portraits/local/<name>-<mood>.webp, cut by tools/cut-local-portraits.py).
   One table for the talk scenes (js/story-actors.js) and the small face boxes (js/story-cast.js face()).
   A person is known by the permanent id (js/settlements.js LOCAL_ID, 'thornwatch.ivy') and, in the side quests, by the speaker id (js/side-quests.js SPEAKERS, 'sqIvy').
   has(id) · set(id) → [set, moods] · face(id, emotion) → {src, pos, size} · idOf(town, name) → the id of the local whose name opens the text ('โบดิล หัวหน้าคนงานเหมือง'), else null */
(function (root) {
  'use strict';
  /* four moods: neutral · happy · angry · worry */
  const FOUR = { 'thornwatch.renald': 'sqRenald', 'thornwatch.ivy': 'sqIvy', 'brookmere.anna': 'sqAnna', 'brookmere.odric': 'sqOdric', 'willowshore.greta': 'sqGreta', 'willowshore.fergus': 'sqFergus',
    'lakenhold.harold': 'sqHarold', 'lakenhold.odette': 'sqOdette', 'lakenhold.silas': 'sqSilas', 'northgate.rowland': 'sqRowland', 'northgate.toby': 'sqToby', 'deepcairn.telma': 'sqTelma', 'deepcairn.bodil': 'sqBodil',
    'talmir.warden': 'sqWarden', 'talmir.wharf': 'sqWharf', 'logham.foreman': 'sqForeman', 'logham.granny': 'sqGranny', 'raftham.elder': 'sqElder', 'raftham.rafter': 'sqRafter' };
  /* one calm face: the locals of the other realms, then id → picture for the quest-only people and the guild staff */
  const ONE = ['haven.valen', 'haven.marla', 'nirasa.selda', 'nirasa.halda', 'nulasa.ingvar', 'nulasa.signe', 'nulasa.brann', 'nulasa.sanna', 'palasa.edrin', 'palasa.meril', 'vinehollow.benedict', 'vinehollow.sabine', 'nolasa.damien', 'nolasa.lis'];
  const OTHER = { sqSurveyor: 'surveyor', sqKeeper: 'keeper', sqCarter: 'carter', sqSeedman: 'seedman', sqBoss: 'millboss', sqDiver: 'diver', sqScout: 'scout', sqTrader: 'trader', g2: 'gareth', g3: 'oswin', g4: 'nyla' };
  const MOODS = { neutral: 'neutral', think: 'neutral', calm: 'neutral', talk: 'neutral', happy: 'happy', angry: 'angry', surprised: 'worry', sad: 'worry', worry: 'worry' };
  const SETS = {}, short = id => 'local/' + id.split('.')[1];
  for (const [id, sq] of Object.entries(FOUR)) SETS[id] = SETS[sq] = [short(id), MOODS];
  for (const id of ONE) SETS[id] = [short(id), ['neutral']];
  for (const [id, pic] of Object.entries(OTHER)) SETS[id] = ['local/' + pic, ['neutral']];
  const has = id => Object.prototype.hasOwnProperty.call(SETS, id), set = id => has(id) ? SETS[id] : null;
  function face(id, emotion = 'neutral') { const s = set(id); return s ? { src: `assets/portraits/${s[0]}-${Array.isArray(s[1]) ? 'neutral' : s[1][emotion] || 'neutral'}.webp`, pos: '50% 0%', size: '170%' } : null }
  function idOf(town, name) { const row = root.Settlements?.LOCAL_ID?.[town] || {}, hit = Object.keys(row).find(n => String(name || '').startsWith(n)); return hit && has(row[hit]) ? row[hit] : null }
  root.LocalFaces = { SETS, has, set, face, idOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.LocalFaces;
})(typeof window !== 'undefined' ? window : globalThis);
