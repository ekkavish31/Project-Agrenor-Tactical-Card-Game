#!/usr/bin/env node
/* Hero house (บ้านของเรา) · collision / door checks for the model built by tools/buildings/hero_house.py.
   Same method as the create-agrenor-building skill's check.cjs (Hotel V5), with the hero house's own parts.
   node tools/buildings/check-hero-house.cjs <Hero-house.glb> [site.json]   (run where the builder wrote its files) */
'use strict'
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict')
const physics = require(path.join(__dirname, '../../.claude/skills/create-agrenor-building/scripts/collision.js'))
const raw = fs.readFileSync(process.argv[2] || 'Hero-house.glb')
const doc = JSON.parse(raw.subarray(20, 20 + raw.readUInt32LE(12)))
const site = doc.nodes[0].extras.agrenor
assert.deepEqual(site, JSON.parse(fs.readFileSync(process.argv[3] || 'site.json')))
let n = 0
for (const yaw of [0, Math.PI / 4, Math.PI / 2, 2.54]) for (const scale of [.7, 1, 1.5]) {
  const { state, move, world } = physics(site, { yaw, scale, x: 4, y: -3, radius: .29 * scale })
  const at = (u, v) => state(...world(u, v))
  function walk(x, y, dx, dy) {
    const [a, b] = world(x, y), [c, d] = world(x + dx, y + dy)
    assert(!state(a, b).blocked, `start ${x},${y} free`)
    const p = move({ x: a, y: b }, c - a, d - b); assert(!p.blocked); return p
  }
  assert.equal(walk(9, -.65, -4, 0).door, 'main')           // up the steps to the front door (east gable)
  assert.equal(walk(1.6, -6, 0, 4).hit, 'bench')             // walking at the long side meets the workbench
  assert.equal(walk(-.25, -6, 0, 4).hit, 'wall')             // …and the wall where the shield leans
  assert.equal(walk(-2, -6, 0, 4).hit, 'rack')               // weapon rack in front of the wall
  assert.equal(walk(-4.6, -9, 0, 3).hit, 'dummy')            // training dummy
  assert.equal(walk(-9.6, -.3, 3, 0).hit, 'wall')            // wood shed side wall
  assert.equal(walk(-1, -6.5, 0, -3).hit, '')                // open yard in front of the house
  assert.equal(at(0, 0).blocked, 'wall')
  assert.equal(at(-3.75, -3.7).blocked, 'barrel')
  assert.equal(at(5.4, 1.9).blocked, 'crate')
  const steps = [5.35, 4.95, 4.55].map(x => at(x, -.65).z)
  assert(steps.every((v, i) => !i || v > steps[i - 1]), 'steps rise toward the door ' + steps)
  n++
}
console.log('PASS', n, 'transformed instances ·', site.blocks.length, 'blocks ·', site.floors.length, 'floors ·', site.doors.length, 'door')
for (const scale of [.7, 1.2, 1.5, 2]) {
  const { world, move } = physics(site, { scale, yaw: .646, x: 12, y: 5 })
  for (const d of site.doors) {
    const [x, y] = world(d.x + 2 * d.nx, d.y + 2 * d.ny), [u, v] = world(d.x - d.nx, d.y - d.ny)
    const q = move({ x, y }, u - x, v - y); assert.equal(q.door, d.role); assert.equal(move(q, x - u, y - v).door, '')
  }
}
console.log('PASS fixed-radius door trigger')
