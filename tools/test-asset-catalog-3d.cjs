#!/usr/bin/env node
/* 3D asset catalog (js/asset-catalog-3d.js): tags use the vocabulary, every model in assets/village-town/3d has an entry and
   every entry has its model, and the theme rules hold for the real towns (no snow pine in Fernvale, no oak in Northgate,
   no Talchor-only sign in Haven, no dead tree in a lived-in town). Picks are seeded: same town → same result.
   node tools/test-asset-catalog-3d.cjs */
'use strict'
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict')
const C = require('../js/asset-catalog-3d.js'), ROOT = path.join(__dirname, '..'), A = path.join(ROOT, 'assets')
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++ }
/* 1 · tags */
const ids = new Set()
for (const e of C.ENTRIES) {
  ok(!ids.has(e.id), 'unique id ' + e.id); ids.add(e.id)
  for (const k of ['kind', 'role']) ok(C.VOCAB[k].includes(e[k]), `${e.id} ${k}=${e[k]}`)
  for (const k of ['style', 'biome', 'tier', 'season', 'place']) { ok(Array.isArray(e[k]) && e[k].length, `${e.id} has ${k}`); for (const v of e[k]) ok(C.VOCAB[k].includes(v), `${e.id} ${k}: ${v}`) }
  if (e.kind !== 'building') { ok(Array.isArray(e.with) && e.with.length, e.id + ' has with'); for (const v of e.with) ok(C.VOCAB.with.includes(v), `${e.id} with: ${v}`) }
  if (e.kind === 'tree') ok(!e.biome.includes('any'), e.id + ': trees name real biomes, never any')
  if (e.sig) ok(e.kind === 'prop' && !e.with.includes('any'), e.id + ': a signature prop belongs to named building roles')
  ok(e.file.startsWith('village-town/3d/'), e.id + ' file path')
}
/* 2 · files: entry ↔ model (only when the asset repo is checked out at ./assets) */
if (fs.existsSync(path.join(A, 'village-town/3d'))) {
  const D = path.join(A, 'village-town/3d'), files = fs.readdirSync(D)
  for (const e of C.ENTRIES) {
    ok(fs.existsSync(path.join(A, e.file)), 'model exists: ' + e.file)
    ok(fs.existsSync(path.join(D, e.id + '.site.json')), 'site data exists: ' + e.id)
    if (e.src) ok(fs.existsSync(path.join(A, e.src)), `${e.id} source picture ${e.src}`)
  }
  for (const f of files) if (/\.glb(\.gz)?$/.test(f)) ok(C.byId(f.replace(/\.glb(\.gz)?$/, '')), 'catalog entry for ' + f)
  for (const e of C.ENTRIES.filter(e => e.kind === 'tree')) { const s = JSON.parse(fs.readFileSync(path.join(D, e.id + '.site.json'))); ok(s.blocks.length && s.blocks.every(b => b.role === 'trunk' && b.r > 0), e.id + ' trunk blockers'); ok(s.canopy && s.canopy.z1 > s.canopy.z0, e.id + ' canopy') }
} else console.log('(assets/ not checked out: file checks skipped)')
/* 3 · theme rules on the real towns */
const T = t => C.contextFor(t), L = (q, t, o) => C.list(q, o ? C.contextFor(t, o) : T(t)).map(e => e.id)
ok(!L({ kind: 'tree' }, 'fernvale').includes('tree-snow-pine'), 'no snow pine in Fernvale')
ok(L({ kind: 'tree' }, 'fernvale').includes('tree-oak'), 'oak in Fernvale')
ok(!L({ kind: 'tree' }, 'northgate').some(id => /oak|round|blossom|broadleaf|willow/.test(id)), 'Northgate (snow) only conifers')
ok(L({ kind: 'tree' }, 'northgate').includes('tree-snow-pine'), 'snow pine in Northgate')
ok(L({ kind: 'tree' }, 'willowshore').includes('tree-willow') && !L({ kind: 'tree' }, 'fernvale').includes('tree-willow'), 'willow by the lake only')
ok(!L({ kind: 'tree' }, 'fernvale').includes('tree-blossom') && L({ kind: 'tree' }, 'fernvale', { season: 'spring' }).includes('tree-blossom'), 'blossom only in spring')
ok(L({ kind: 'tree' }, 'fernvale', { season: 'autumn' }).includes('tree-autumn') && !L({ kind: 'tree' }, 'fernvale', { season: 'autumn' }).includes('tree-oak'), 'autumn swaps green oaks for autumn trees')
for (const t of Object.keys(C.TOWNS)) for (const s of ['spring', 'summer', 'autumn', 'winter']) ok(!L({ kind: 'tree' }, t, { season: s }).includes('tree-dead') || ['camp', 'hamlet'].includes(C.TOWNS[t].tier), `no dead tree in lived-in ${t} (${s})`)
ok(!L({ kind: 'prop' }, 'haven').some(id => /^kit-sign-/.test(id)), 'Talchor iron signs stay out of Haven (palfren)')
ok(L({ kind: 'prop' }, 'haven').includes('street-well'), 'common goods are borrowed by every realm')
ok(!L({ kind: 'building' }, 'nulasa').includes('building-market-a'), 'Fernvale half-timber market not in Nulasa')
ok(L({ kind: 'building', role: 'market' }, 'nulasa').includes('building-market-c'), 'stone market fits Nulasa')
ok(!L({ kind: 'building' }, 'lakenhold').includes('building-house-hero-a') && L({ kind: 'building' }, 'fernvale').includes('building-house-hero-a'), "heroes' house only in Fernvale")
ok(!L({ kind: 'building' }, 'lakenhold').some(id => /villager/.test(id)), 'small villager houses not in the capital')
/* 4 · picking */
const a = C.dress('smith', T('fernvale'), 'x').map(e => e.id), b = C.dress('smith', T('fernvale'), 'x').map(e => e.id)
ok(JSON.stringify(a) === JSON.stringify(b), 'dress is seeded')
for (const id of ['kit-anvil-stand', 'kit-quench-barrel', 'kit-sign-forge']) ok(a.includes(id), 'forge yard has ' + id)
ok(!C.dress('smith', T('haven'), 'x').some(e => e.id === 'kit-sign-forge'), 'Haven forge yard without the Talchor sign')
ok(new Set(a).size === a.length, 'no repeated prop in one yard')
const used = new Map(), olds = []; for (let i = 0; i < 20; i++) { const e = C.pick({ kind: 'tree', place: 'forest-edge' }, T('fernvale'), 'f' + i, used); if (e?.id === 'tree-old-oak') olds.push(i) }
ok(olds.length <= 1, 'old oak at most once per map (max 1)')
const fresh = new Map(), first = [...Array(4)].map((_, i) => C.pick({ kind: 'tree', place: 'roadside' }, T('fernvale'), i, fresh).id)
ok(new Set(first).size === first.length, 'picks use every fitting model before repeating one')
const markets = new Set(Object.keys(C.TOWNS).map(t => C.variant('market', T(t))?.id).filter(Boolean))
ok(markets.size >= 2, 'towns of one realm do not all get the same market')
for (const t of Object.keys(C.TOWNS)) { const v = C.variant('market', T(t)); if (v) ok(C.fits(v, T(t)), `${t} market variant fits`) }
console.log(`PASS test-asset-catalog-3d · ${n} checks · ${C.ENTRIES.length} entries (${['building', 'prop', 'tree'].map(k => C.ENTRIES.filter(e => e.kind === k).length + ' ' + k).join(' · ')})`)
