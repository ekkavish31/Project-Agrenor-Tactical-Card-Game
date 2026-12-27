// Starts the 3D world map for world-map.html · v98.1633. js/world-map.js keeps the rules and asks here for the picture:
//   World3D.make({ world, G, … }) → the view (js/world3d/view.js) · World3D.shown(view) lifts the curtain · World3D.fail(error) says what went wrong (js/only-3d.js)
import { makeView } from './view.js';
import { loadLands } from './lands.js';

const W3 = window.World3D, L = window.StdLoader, veil = document.getElementById('wm3dVeil');
const step = (text, k) => { window.Only3D.moved(); if (L && veil) { L.step(veil, text); L.progress(veil, k) } };
W3.start({
  make: async o => makeView({ ...o, lands: await loadLands(), canvas: document.getElementById('wm3d'), step }),
  shown: v => { W3.view = v; W3.ready = true; window.Only3D.moved(); if (L && veil) { L.progress(veil, 1); L.hide(veil) } else veil?.remove() }
});
