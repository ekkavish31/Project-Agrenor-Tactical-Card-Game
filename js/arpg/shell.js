/* ARPG demo · the page round the stage (arpg-demo.html). It stands where the game's page does for village-3d.html (window.GameHost, the 'init' message)
   and loads the battle's own pictures-in-motion (monsters, attack poses, VFX) into that frame, then js/arpg/arpg.js. */
(function (root) {
  'use strict';
  const V = '?v=arpg1', frame = document.getElementById('stage'), say = t => { document.getElementById('say').textContent = t }, WS = root.WorldState;
  /* the same files, in the same order of need, as js/town-battle.js loads for a fight */
  const FILES = ['attack-profiles', 'hero-attacks', 'elements', 'monster-animation', 'battle-polish', 'battle-vfx', 'vfx-gl', 'vfx-evolve-gl', 'vfx-elem-gl', 'vfx-fire-big-gl', 'vfx-great-gl', 'vfx-lightning-gl', 'vfx-lightning-call-gl',
    'vfx-ice-gl', 'vfx-ice-ray-gl', 'vfx-water-gl', 'vfx-water-lance-gl', 'vfx-wind-gl', 'vfx-earth-gl', 'vfx-holy-gl', 'vfx-dark-gl', 'vfx-arcane-gl', 'vfx-heal-gl', 'vfx-melee-gl', 'vfx-aid-gl', 'vfx-sig-gl', 'vfx-ally-gl', 'vfx-blast-gl', 'vfx-kit', 'battle-text', 'arpg/arpg'];
  const g = WS.game(); g.inventory = [{ id: 'arpg-sword', kind: 'sword' }]; g.equipped = 'arpg-sword';   /* the sword on the back of the walking hero (js/weapon-anchors.js heroStow) */
  root.GameHost = { game: () => WS.game(), save() { }, heroName: () => WS.heroName() };
  root.Story = { timeScale: () => 0, talked: () => false, questTargets: () => null, questEvent: async () => null };
  const post = m => frame.contentWindow.postMessage({ source: 'project-a-game', ...m }, '*');
  const state = () => ({ location: 'home', name: WS.heroName(), day: 1, minutes: g.minutes, hp: 100, stamina: 100, coins: 0, message: '', exits: [], actions: [] });
  const until = f => new Promise(r => { const go = () => { let v = null; try { v = f() } catch (e) { } v ? r(v) : setTimeout(go, 80) }; go() });
  async function start() {
    const w = frame.contentWindow; await until(() => w.V3D && w.TownNPC?.list() && w.__townDrawnAt); say('กำลังเตรียมการต่อสู้');
    await Promise.all(FILES.map(f => new Promise(r => { const s = w.document.createElement('script'); s.src = 'js/' + f + '.js' + V; s.async = false; s.onload = r; s.onerror = () => { console.error('[arpg] missing ' + f); r() }; w.document.head.append(s) })));
    await w.Arpg.start(); frame.classList.add('on'); document.getElementById('wait').classList.add('off'); w.focus();
  }
  let on = false; addEventListener('message', e => {
    if (e.source !== frame.contentWindow || e.data?.source !== 'project-a-town' || e.data.type !== 'ready') return;
    post({ type: 'init', data: state() }); post({ type: 'visibility', visible: true }); if (!on) { on = true; start().catch(x => { console.error(x); say('เปิดเดโมไม่สำเร็จ: ' + x.message) }) }
  });
  frame.src = 'village-3d.html?check=1';
})(window);
