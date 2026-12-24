/* v98.1600 · the unnamed townspeople (js/town-folk.js): looks, pictures, crowd sizes, and which towns get them. Run: node tools/test-town-folk.cjs */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('node:assert/strict'), R = f => path.join(__dirname, '..', f);
globalThis.window = globalThis;
require(R('js/settlements.js')); require(R('js/town-services.js')); require(R('js/placeable-art.js')); const TW = require(R('js/town-walk-maps.js')), TB = require(R('js/town-builder.js')); TB.install(TW);
const F = require(R('js/town-folk.js')), TM = require(R('js/town-maps.js')), TP = require(R('js/town-people.js'));
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++ };
for (const L of F.LOOKS) for (const d of ['sw', 'ne']) for (const k of ['stand', ...Array.from({ length: d === 'ne' ? L.ne : 12 }, (_, i) => 'walk' + (i + 1))]) ok(fs.existsSync(R(`assets/village-town/npc/${L.id}/${d}-${k}.webp`)), `${L.id} ${d}-${k} is missing`);
const fv = F.roster(), empty = !F.LOOKS.length;   /* v98.1624 · no looks = nobody walks: Fernvale and Tal'Chor's towns have no unnamed people */
if (empty) ok(Object.values(F.COUNT).every(c => c === 0), 'no looks: every crowd size is 0');
ok(fv.length === F.COUNT.fernvale && new Set(fv.map(p => p.look.sprite)).size === fv.length, 'Fernvale: nobody shares a look');
ok(fv.every(p => p.mute && p.crowd && p.folk), 'townspeople have no talk window');
for (const [per, l] of Object.entries(F.LINES)) ok(l.length && l.every(t => t && t.length <= 30), per + ': short lines');
for (const per of ['morning', 'day', 'evening', 'night']) for (let r = 0; r < 1; r += .1) ok(F.line(per, r), per + ' always has a line');
let tal = 0, other = 0;
for (const id of Object.keys(TM.TOWNS || Settlements.SETTLEMENTS)) { const m = TM.get(id); if (!m) continue; const c = TP.roster(m, id).filter(p => p.crowd), S = Settlements.SETTLEMENTS[id]; if (!S) continue; if (S.realm === 'aldren' && empty) { tal++; ok(!c.length, id + ': no crowd'); continue } if (!c.length) continue;
  if (S.realm === 'aldren') { tal++; ok(c.length === F.COUNT[S.size], id + ' crowd size ' + c.length); ok(c.every(p => p.folk && /^folk\d\d$/.test(p.look.sprite)), id + ': painted crowd'); ok(new Set(c.map(p => p.look.sprite)).size === c.length, id + ': nobody shares a look') }
  else { other++; ok(c.every(p => !p.folk && !p.look.sprite), id + ': keeps its realm clothes') } }
ok(tal >= 5 && other >= 3, 'towns checked: ' + tal + ' + ' + other);
console.log(`town folk: ${n} checks passed (${tal} Tal'Chor towns, ${other} others)`);
