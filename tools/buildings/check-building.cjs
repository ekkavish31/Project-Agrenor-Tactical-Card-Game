#!/usr/bin/env node
/* Generic checks for a building body made in this folder (Mira-house.glb, Market.glb, …), same method as the
   create-agrenor-building skill's check.cjs: GLB extras = <name>.site.json; for 12 placements (yaw × scale) every door is
   reached by walking in along its normal and left by walking out; the first wall blocks its own middle; the floors
   (steps) in front of a door rise toward it.
   node tools/buildings/check-building.cjs <Name.glb> [Name.site.json] */
'use strict'
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict')
const physics = require(path.join(__dirname, '../../.claude/skills/create-agrenor-building/scripts/collision.js'))
const file = process.argv[2], raw = fs.readFileSync(file)
const site = JSON.parse(raw.subarray(20, 20 + raw.readUInt32LE(12))).nodes[0].extras.agrenor
assert.deepEqual(site, JSON.parse(fs.readFileSync(process.argv[3] || file.replace(/\.glb$/, '.site.json'))))
if (!site.doors.length && site.blocks.some(b => b.role === 'basin')) {   // open landmark (fountain): no door, the basin blocks
  for (const yaw of [0, 2.54]) { const { state, world } = physics(site, { yaw, scale: 1, x: 4, y: -3, radius: .29 }), b = site.blocks[0]
    assert.equal(state(...world(b.x, b.y)).blocked, 'basin'); assert.equal(state(...world(b.x, b.y - b.r - 1)).blocked, '') }
  console.log('PASS', path.basename(file), 'open landmark · basin blocks its middle, the ground around it is free'); process.exit(0)
}
assert(site.doors.length, 'has a door'); const wall = site.blocks.find(b => b.role === 'wall'); assert(wall, 'has a wall')
let n = 0
for (const yaw of [0, Math.PI / 4, Math.PI / 2, 2.54]) for (const scale of [.7, 1, 1.5]) {
  const { state, move, world } = physics(site, { yaw, scale, x: 4, y: -3, radius: .29 * scale })
  assert.equal(state(...world(wall.x, wall.y)).blocked, 'wall')
  for (const d of site.doors) {
    const [x, y] = world(d.x + 3 * d.nx, d.y + 3 * d.ny), [u, v] = world(d.x - d.nx, d.y - d.ny)
    assert.equal(state(x, y).blocked, '', `${d.role}: outside the door is free`)
    const q = move({ x, y }, u - x, v - y); assert.equal(q.door, d.role, `${d.role}: walking in reaches the door`)
    assert.equal(move(q, x - q.x, y - q.y).door, '', `${d.role}: walking out leaves it`)
    const steps = site.floors.filter(f => Math.hypot(f.x - d.x, f.y - d.y) < 2.2).sort((a, b) => ((b.x - d.x) * d.nx + (b.y - d.y) * d.ny) - ((a.x - d.x) * d.nx + (a.y - d.y) * d.ny))
    const z = steps.map(f => state(...world(f.x, f.y)).z); assert(z.every((h, i) => !i || h > z[i - 1]), `${d.role}: steps rise toward the door`)
  }
  n++
}
console.log('PASS', path.basename(file), n, 'placements ·', site.blocks.length, 'blocks ·', site.floors.length, 'floors ·', site.doors.map(d => d.role).join(' '))
