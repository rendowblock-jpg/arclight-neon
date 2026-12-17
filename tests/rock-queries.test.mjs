import assert from 'node:assert/strict'
import test from 'node:test'
import { Vector3 } from 'three'
import { DEFAULT_ROCK_CATALOG } from '../src/world/rocks.js'
import { checkLineOfSight } from '../src/sim/echo.js'
import { randStream } from '../src/world/rng.js'

// Independent reference: enumerate each rock's occupied voxels, then retain
// every rock with at least one voxel inside the padded query. Order matters
// for equal-distance contacts. Never walk the empty space between endpoints.
function occupiedCells(rocks) {
  const entries = []
  for (const rock of rocks) {
    const r = rock.collisionRadius + 20
    const lo = rock.pos.clone().addScalar(-r).divideScalar(512).floor()
    const hi = rock.pos.clone().addScalar(r).divideScalar(512).floor()
    for (let x = lo.x; x <= hi.x; x++) {
      for (let y = lo.y; y <= hi.y; y++) {
        for (let z = lo.z; z <= hi.z; z++) entries.push({ rock, x, y, z })
      }
    }
  }
  return entries
}

test('Grid and long-ray queries return the same unique records in stable order across sectors', () => {
  const rand = randStream(923)
  for (const sector of DEFAULT_ROCK_CATALOG.bySector) {
    const cells = occupiedCells(sector.rocks)
    const compare = (start, end, pad) => {
      const lo = start.clone().min(end).addScalar(-pad).divideScalar(512).floor()
      const hi = start.clone().max(end).addScalar(pad).divideScalar(512).floor()
      const expected = new Set()
      for (const { rock, x, y, z } of cells) {
        if (x >= lo.x && x <= hi.x && y >= lo.y && y <= hi.y && z >= lo.z && z <= hi.z) expected.add(rock)
      }
      const actual = sector.querySegment(start, end, pad)
      assert.equal(actual.length, expected.size)
      let i = 0
      for (const rock of expected) assert.equal(actual[i++], rock)
    }
    // Exactly at and immediately above the broad-phase cutover, including
    // negative coordinates and an endpoint on a grid plane.
    const x = Math.floor(sector.rocks.length / 2)
    for (const n of [sector.rocks.length - 1, sector.rocks.length]) {
      compare(new Vector3(-512 * x, 0, -1536), new Vector3(512 * (n - x), 0, -1536), 0)
    }
    for (let i = 0; i < 75; i++) {
      const end = sector.rocks[Math.floor(rand() * sector.rocks.length)].pos
      const start = new Vector3(rand() - .5, rand() - .5, rand() - .5)
        .multiplyScalar([0, 650, 4800, 18000, 130000][i % 5]).add(end)
      const pad = [0, 140, 150, 180][i % 4]
      compare(start, end, pad)
      compare(end, start, pad)
      // A brute-force sweep over the entire catalog must agree on the first
      // real blocker, even for rays originating far outside the asteroid belt.
      assert.deepEqual(checkLineOfSight(start, end, sector), checkLineOfSight(start, end, { rocks: sector.rocks }))
    }
  }
})
