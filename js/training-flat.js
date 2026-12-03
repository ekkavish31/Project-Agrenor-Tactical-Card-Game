/* v95.00 · Training ground on the same card battle as the world map (js/flat-battle.js via town-battle).
   Before this the scarecrow training used the old tactics engine (tactics-core / tactics-ui), so what the player practised was
   not how real fights work. Now: three scarecrows that never hit back, your deck, your companions, heights of the village square.
   • Costs 30 minutes and a little freshness; (the forge-only check lived inside the closure of the archived js/tactics-bridge.js and was never reachable from here, so training opens anywhere — unchanged).
   • Gives hero XP through js/progression.js — 6 per scarecrow, at most 36 a day (so training helps early but cannot replace
     adventure); companions who trained get 80 %.
   The old engine is still loaded for the archived expedition/adventure paths only (TODO C3). */
(function (root) {
  'use strict';
  if (typeof s === 'undefined') return;
  const XP_EACH = 6, XP_DAY = 36, MINUTES = 30, FATIGUE = 6;
  function toast(msg) { try { root.PlayerShop?.toast?.(msg) } catch (e) { } try { $('message').textContent = msg } catch (e) { } }
  try { root.BattleLauncher?.warm() } catch (e) { }
  function open() {
    if (document.getElementById('trainBattle')) return;
    const g = s, v = s.village;
    const party = (v.party || []).filter(p => p.hp > 0).map(p => p.key + ':' + p.hp + ':' + p.max + ':' + (p.order || 'charge') + ':' + (p.level || 1)).join(',');
    const heroQ = root.Progression ? '&' + Progression.battleParam(g, Progression.recipes) : '';
    const fr = document.createElement('iframe'); fr.id = 'trainBattle'; fr.title = 'ลานฝึกหุ่นฟาง';
    fr.style.cssText = 'position:fixed;inset:0;z-index:950;width:100%;height:100%;border:0;background:#07080c';
    fr.src = window.BattleLauncher ? BattleLauncher.url('training', { ms: 'dummy*1,dummy*1,dummy*1', party: party, hhp: g.hp || 60, hmax: g.maxHp || 60, title: 'ลานฝึก ·', raw: heroQ }) : 'village-town.html?v=' + (window.GAME_VERSION?.v || '') + '&battle=1&embed=1&r=5&ms=' + encodeURIComponent('dummy*1,dummy*1,dummy*1') + '&party=' + encodeURIComponent(party) + '&hhp=' + (g.hp || 60) + '&hmax=' + (g.maxHp || 60) + heroQ + '&title=' + encodeURIComponent('ลานฝึก ·');
    try { if ($('panel').open) $('panel').close() } catch (e) { }
    const done = e => {
      if (e.source !== fr.contentWindow || e.data?.type !== 'agrenor-battle') return;
      removeEventListener('message', done);
      const r = e.data, VS = root.VictoryScreen, before = r.outcome === 'win' && VS ? VS.snap(g) : null; let xpPaid = 0; g.minutes = Math.min(1200, (g.minutes || 0) + MINUTES); 
      for (const x of r.party || []) { const p = (v.party || []).find(q => q.key === x.key); if (p && x.order) p.order = x.order }
      const day = g.day, T = v.training ||= {}; if (T.day !== day) { T.day = day; T.xp = 0 }
      const xp = Math.max(0, Math.min(XP_DAY - T.xp, XP_EACH * (r.kills || 0))); T.xp += xp; xpPaid = xp;
      let msg = 'ฝึกเสร็จ · ใช้เวลา ' + MINUTES + ' นาที';
      if (xp > 0) { const ups = gainCharacterXP(xp) || []; for (const p of v.party || []) if ((r.party || []).some(x => x.key === p.key)) root.Progression?.gainAlly(p, Math.round(xp * .8)); msg += ' · EXP +' + xp + (Array.isArray(ups) && ups.length ? ' · เลเวลอัป Lv.' + ups[ups.length - 1] : '') }
      else if (r.outcome === 'win') msg += ' · วันนี้ได้ EXP จากการฝึกครบแล้ว (' + XP_DAY + ')';
      const fin = () => { fr.remove(); try { save() } catch (e) { } try { render() } catch (e) { } toast(msg); VS?.fightUI?.(false) };
      /* v98.996 · a won training fight shows the Victory report over the scene first; the frame goes after Continue */
      if (r.outcome === 'win' && VS) VS.show({ title: 'ลานฝึกหุ่นฟาง', goal: r.goal, kills: r.kills || 0, turns: r.turns, members: VS.members(g, before, xpPaid, { fought: (r.party || []).map(x => x.key) }), stat: r.stat }).then(fin); else fin();
    };
    addEventListener('message', done);
    /* v98.1146 · opens under the encounter cut and waits for the arena (it popped in empty before) */
    if (root.BattleLauncher) root.BattleLauncher.mount(fr); else { root.VictoryScreen?.fightUI?.(true); document.body.appendChild(fr) }
  }
  /* training only — the archived expedition / adventure calls keep the old engine */
  /* v98.444 · the old grid-battle bridge (js/tactics-bridge.js: TacticsLab, expedition, #tacticsLayer) is archived — training is the only battle opened from here */
  root.openTactical = function () { open() };
  /* the scarecrow / "ฝึก" buttons of the old scene went through changeMode('battle') into an in-page battle: send them to the real training battle instead */
  root.toggleTraining = function () { open() };
  if (typeof root.changeMode === 'function') { const baseMode = root.changeMode; root.changeMode = function (m) { if (m === 'battle') return open(); return baseMode.apply(this, arguments) } }
  root.TrainingFlat = { open, XP_EACH, XP_DAY };
})(typeof globalThis !== 'undefined' ? globalThis : this);
