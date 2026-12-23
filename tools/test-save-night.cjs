// A save is never thrown away because of the hour or the stamina (prologue audit, 23 Dec 2026).
// js/core.js refused every save outside 8:00–20:00 or above 100 stamina: the page began a new day 1 and wrote it over the save and the run's auto save.
//   node tools/test-save-night.cjs      (no browser, no server)
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'core.js'), 'utf8');
let bad = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) bad++ };
const KEY = 'three-card-forge-v4', ASIDE = 'three-card-forge-rejected';
function load(raw) {
  const mem = raw == null ? {} : { [KEY]: raw };
  const cfg = { cards: Array.from({ length: 8 }, () => ({})) };
  const box = { console, DEFAULT_CARD_CONFIG: cfg, localStorage: { getItem: k => k in mem ? mem[k] : null, setItem: (k, v) => { mem[k] = String(v) } } };
  // only the part that reads the save: the card settings above it need the real cards file
  const from = src.indexOf('function fresh()'), to = src.indexOf('const cap=()'); if (from < 0 || to < 0) throw Error('js/core.js changed: fresh() … cap not found');
  vm.runInNewContext("let storageWarning='';const SAVE_KEY='" + KEY + "';" + src.slice(from, to) + ';globalThis.out={s,fresh}', box);
  return { s: box.out.s, fresh: box.out.fresh(), mem };
}
const base = load(null).fresh, make = o => JSON.stringify({ ...base, day: 3, wins: 7, ...o });
for (const [h, m] of [[0, 0], [2, 39], [7, 59], [8, 0], [20, 0], [20, 1], [21, 0], [23, 59]]) { const r = load(make({ minutes: h * 60 + m })); ok(r.s.day === 3 && r.s.wins === 7 && r.s.minutes === h * 60 + m, `a save at ${h}:${String(m).padStart(2, '0')} loads as it was`) }
{ const r = load(make({ stamina: 112, maxStamina: 120 })); ok(r.s.day === 3 && r.s.stamina === 112, 'stamina above 100 loads when the level allows it') }
{ const r = load(make({ stamina: 150, maxStamina: 120 })); ok(r.s.day === 3 && r.s.stamina === 120, 'stamina above the maximum is lowered, the save stays') }
{ const r = load(make({ minutes: 1500 })); ok(r.s.day === 4 && r.s.minutes === 60, 'a clock past midnight rolls into the next day') }
{ const r = load('{broken'); ok(r.s.day === 1 && r.mem[ASIDE] === '{broken', 'a save that cannot be read is kept aside') }
{ const r = load(null); ok(r.s.day === 1 && !(ASIDE in r.mem), 'no save = a new game, nothing kept aside') }
console.log(bad ? `FAIL ${bad}` : 'PASS'); process.exit(bad ? 1 : 0);
