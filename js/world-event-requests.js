/* v98.1482 · TODO §10 WE4/WE5 — import world-event REQUESTS (data/world-event-requests.json) into the repo through the existing push (js/github-push.js).
   Rules (WE criteria: "a proposal never becomes confirmed during export / import"):
   • a request that is new to the file always comes in as status "proposed" — whatever the imported file says (accepted / rejected are decided here, by the creator, not by a file)
   • a request already in the file keeps its status and its lore flag; an import may only make lore stricter (ok → pending), never looser
   • the text (event · needs) of a request already in the file is replaced by the imported one only when it changed, and is reported
   • broken rows (no id · no needs array · a need without key) are skipped and reported
   merge(current, incoming) → { doc, added:[ids], changed:[ids], kept:[ids], skipped:[{id, why}], demoted:[ids] }   (pure: never changes its inputs) */
(function (root) {
  'use strict';
  const STATUS = ['proposed', 'accepted', 'rejected'], LORE = ['ok', 'pending'];
  const clone = o => JSON.parse(JSON.stringify(o));
  function check(r) {
    if (!r || typeof r !== 'object') return 'ไม่ใช่ออบเจกต์';
    if (!r.id || typeof r.id !== 'string') return 'ไม่มี id';
    if (!Array.isArray(r.needs) || !r.needs.length) return 'ไม่มีรายการสิ่งที่ต้องการ';
    for (const n of r.needs) if (!n || !n.key || !Array.isArray(n.words)) return 'รายการสิ่งที่ต้องการไม่มีชื่อหรือคำค้น';
    return '';
  }
  function list(x) { return Array.isArray(x) ? x : Array.isArray(x?.requests) ? x.requests : [] }
  function merge(current, incoming) {
    const doc = clone(current && typeof current === 'object' ? current : { schemaVersion: 1, requests: [] }); doc.requests ||= [];
    const byId = new Map(doc.requests.map(r => [r.id, r])), out = { doc, added: [], changed: [], kept: [], skipped: [], demoted: [] };
    for (const raw of list(incoming)) {
      const why = check(raw); if (why) { out.skipped.push({ id: raw?.id || '?', why }); continue }
      const r = clone(raw), had = byId.get(r.id);
      if (!had) {
        if (r.status && r.status !== 'proposed') out.demoted.push(r.id);
        r.status = 'proposed'; if (!LORE.includes(r.lore)) r.lore = 'pending';
        doc.requests.push(r); byId.set(r.id, r); out.added.push(r.id); continue;
      }
      const before = JSON.stringify({ event: had.event, needs: had.needs, lore: had.lore });
      had.event = r.event ?? had.event; had.needs = r.needs;
      if (r.lore === 'pending') had.lore = 'pending';   /* stricter only */
      if (!STATUS.includes(had.status)) had.status = 'proposed';
      (before === JSON.stringify({ event: had.event, needs: had.needs, lore: had.lore }) ? out.kept : out.changed).push(r.id);
    }
    return out;
  }
  /* the creator's own decision on one request (the only way a status changes) */
  function setStatus(current, id, status) {
    if (!STATUS.includes(status)) throw new Error('status ' + status); const doc = clone(current), r = (doc.requests || []).find(x => x.id === id); if (!r) throw new Error('ไม่มีคำขอ ' + id); r.status = status; return doc;
  }
  const text = doc => JSON.stringify(doc, null, 2) + '\n';
  root.WorldEventRequests = { STATUS, LORE, merge, setStatus, check, text, PATH: 'data/world-event-requests.json' };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.WorldEventRequests;
})(typeof window !== 'undefined' ? window : globalThis);
