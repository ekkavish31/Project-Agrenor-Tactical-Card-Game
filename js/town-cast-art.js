/* v98.1421 · Image-based story cast beside their existing town stations.
   Only a finalized standing slot is eligible; the host's live talk actions decide presence. */
(function (root) {
  'use strict';
  function spots(map, actions, places, door, blocked) {
    const assets = root.ASSET_MANIFEST?.assets || [], seen = new Set(), used = {}, out = [];
    for (const a of actions) {
      if (!['darren', 'helga', 'ingrid', 'corvin', 'mierris', 'lorrik', 'vik', 'irene', 'torben'].includes(a.who)) continue;
      if (!/^[a-z0-9_-]+$/i.test(a.who || '') || seen.has(a.who) || !Array.isArray(a.with)) continue;
      if (!assets.some(x => x.id === 'npc-' + a.who + '-sw-stand' && x.status === 'final' && x.file)) continue;
      const place = places.find(p => !p.hidden && (map.acts[p.id] || []).some(x => a.with.includes(x)));
      if (!place) continue;
      const d = door(place), n = used[place.id] || 0, offset = 1.4 + n * .9;
      const q = [[offset, 0], [0, offset], [-offset, 0], [0, -offset]].map(([u, v]) => ({ u: d.u + u, v: d.v + v })).find(p => !blocked(p.u, p.v));
      if (!q) continue;
      seen.add(a.who); used[place.id] = n + 1;
      out.push({ ...q, who: a.who, place, label: a.name || 'คุย' });
    }
    return out;
  }
  root.TownCastArt = { spots };
})(typeof window !== 'undefined' ? window : globalThis);
