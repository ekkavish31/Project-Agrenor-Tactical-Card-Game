/* Authored melee poses for companions. Rows are weapon families. Columns are
   SW windup/strike followed by NE windup/strike. SE and NW use reflected art. */
(function (root) {
  'use strict';
  const FAMILIES = { sword: 0, knife: 1, rapier: 1, hammer: 2, axe: 2, spear: 3 };
  const GRIPS = {
    ren: [[0.286,0.26,-15],[0.214,0.62,-112],[0.682,0.255,20],[0.786,0.578,112],[0.354,0.474,-100],[0.224,0.458,-100],[0.594,0.516,75],[0.823,0.422,75],[0.359,0.214,-25],[0.417,0.646,-130],[0.688,0.271,22],[0.74,0.557,130],[0.557,0.531,-108],[0.536,0.521,-108],[0.734,0.536,70],[0.818,0.406,70]],
    kier: [[0.312,0.229,-15],[0.24,0.625,-112],[0.688,0.198,20],[0.75,0.578,112],[0.328,0.474,-100],[0.203,0.479,-100],[0.62,0.516,75],[0.781,0.365,75],[0.359,0.229,-25],[0.37,0.625,-130],[0.635,0.203,22],[0.734,0.557,130],[0.573,0.51,-108],[0.375,0.536,-108],[0.755,0.474,70],[0.802,0.396,70]],
    sigrid: [[0.297,0.286,-15],[0.255,0.708,-112],[0.714,0.224,20],[0.797,0.562,112],[0.307,0.526,-100],[0.203,0.51,-100],[0.646,0.536,75],[0.818,0.359,75],[0.354,0.203,-25],[0.391,0.823,-130],[0.677,0.167,22],[0.792,0.562,130],[0.594,0.51,-108],[0.552,0.458,-108],[0.708,0.531,70],[0.807,0.438,70]],
  };
  const files = key => `assets/tactics/companion-attacks/${key}.webp`;
  function pick(key, weapon, pose, dir) {
    const row = Object.hasOwn(FAMILIES, weapon) ? FAMILIES[weapon] : undefined;
    const frames = GRIPS[key];
    if (row === undefined || !frames || (pose !== 'windup' && pose !== 'strike')) return null;
    if (!['SW', 'SE', 'NE', 'NW'].includes(dir)) return null;
    const back = dir === 'NE' || dir === 'NW', flip = dir === 'SE' || dir === 'NW';
    const col = (back ? 2 : 0) + (pose === 'strike' ? 1 : 0);
    const [x, y, angle] = frames[row * 4 + col];
    return { file: files(key), row, col, flip, grip: { x, y, a: angle } };
  }
  root.CompanionAttacks = { pick, files, has: key => Object.hasOwn(GRIPS, key) };
})(globalThis);
