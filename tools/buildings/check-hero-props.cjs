#!/usr/bin/env node
/* Hero house decoration props (hero-<part>.glb from tools/buildings/hero_house.py <part>): each is its own asset.
   Checks: the GLB carries the same site data as <name>.site.json, the prop has a blocker at its own footprint,
   and a walker 3 m away is free and gets stopped by the prop (or walks under it, for open roofs on posts).
   node tools/buildings/check-hero-props.cjs  (run in the builder's work folder) */
'use strict'
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict')
const physics = require(path.join(__dirname, '../../.claude/skills/create-agrenor-building/scripts/collision.js'))
const files = fs.readdirSync('.').filter(f => /^hero-.*\.glb$/.test(f)); assert(files.length, 'no hero-*.glb here')
for (const f of files) {
  const raw = fs.readFileSync(f), doc = JSON.parse(raw.subarray(20, 20 + raw.readUInt32LE(12))), site = doc.nodes[0].extras.agrenor
  assert.deepEqual(site, JSON.parse(fs.readFileSync(f.replace(/\.glb$/, '.site.json'))), f + ' site data')
  if (!site.blocks.length) { console.log('PASS', f.padEnd(28), 'decor only (no blockers)'); continue }
  for (const yaw of [0, Math.PI / 2, 2.54]) for (const scale of [.7, 1, 1.5]) {
    const { state, move, world } = physics(site, { yaw, scale, x: 3, y: -2, radius: .29 * scale })
    const b = site.blocks[0], [sx, sy] = world(b.x, b.y - 4)
    assert.equal(state(sx, sy).blocked, '', f + ' start free')
    const [tx, ty] = world(b.x, b.y)
    assert.equal(state(tx, ty).blocked, b.role, f + ' centre blocked')
    const p = move({ x: sx, y: sy }, tx - sx, ty - sy); assert.equal(p.hit, b.role, f + ' walker stopped')
  }
  console.log('PASS', f.padEnd(28), site.blocks.length, 'blockers ·', site.blocks.map(b => b.role).join(' '))
}
