import { Vector3 } from 'three'
import { randStream } from './rng.js'
import { WORLD_GRAPH } from './graph.js'

const clamp01 = x => Math.max(0, Math.min(1, x))
const Z_AXIS = new Vector3(0, 0, 1)
const GRID_CELL = 512

export const ROCK_SEED = 761
export const ROCK_RADIUS_FACTOR = 1.05
export const SHIP_COLLISION_MARGIN = 10

function cellKey(cx, cy, cz) {
  return `${cx},${cy},${cz}`
}

function buildSpatialIndex(rocks) {
  const buckets = new Map()
  const bounds = new Int32Array(rocks.length * 6)
  for (let i = 0; i < rocks.length; i++) {
    const rock = rocks[i]
    const eff = rock.r * ROCK_RADIUS_FACTOR + SHIP_COLLISION_MARGIN + 20
    const minX = Math.floor((rock.pos.x - eff) / GRID_CELL)
    const maxX = Math.floor((rock.pos.x + eff) / GRID_CELL)
    const minY = Math.floor((rock.pos.y - eff) / GRID_CELL)
    const maxY = Math.floor((rock.pos.y + eff) / GRID_CELL)
    const minZ = Math.floor((rock.pos.z - eff) / GRID_CELL)
    const maxZ = Math.floor((rock.pos.z + eff) / GRID_CELL)
    bounds.set([minX, maxX, minY, maxY, minZ, maxZ], i * 6)
    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        for (let z = minZ; z <= maxZ; z++) {
          const k = cellKey(x, y, z)
          let list = buckets.get(k)
          if (!list) {
            list = []
            buckets.set(k, list)
          }
          list.push(rock)
        }
      }
    }
  }

  // Reusable deduplication set avoids per-tick allocations in the 120 Hz loop.
  const seen = new Set()
  const results = []

  return function querySegment(p0, p1, pad = 0) {
    seen.clear()
    results.length = 0
    const minX = Math.floor((Math.min(p0.x, p1.x) - pad) / GRID_CELL)
    const maxX = Math.floor((Math.max(p0.x, p1.x) + pad) / GRID_CELL)
    const minY = Math.floor((Math.min(p0.y, p1.y) - pad) / GRID_CELL)
    const maxY = Math.floor((Math.max(p0.y, p1.y) + pad) / GRID_CELL)
    const minZ = Math.floor((Math.min(p0.z, p1.z) - pad) / GRID_CELL)
    const maxZ = Math.floor((Math.max(p0.z, p1.z) + pad) / GRID_CELL)

    // The box of a long diagonal Echo ray can span millions of empty cells.
    // Intersect each rock's *cell bounds* instead, preserving exactly the same
    // candidates (including padded edge cells) in their stable catalog order.
    const cellCount = (maxX - minX + 1) * (maxY - minY + 1) * (maxZ - minZ + 1)
    if (cellCount > rocks.length) {
      for (let i = 0, j = 0; i < rocks.length; i++, j += 6) {
        if (bounds[j] > maxX || bounds[j + 1] < minX ||
            bounds[j + 2] > maxY || bounds[j + 3] < minY ||
            bounds[j + 4] > maxZ || bounds[j + 5] < minZ) continue
        results.push(rocks[i])
      }
      return results
    }

    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        for (let z = minZ; z <= maxZ; z++) {
          const list = buckets.get(cellKey(x, y, z))
          if (!list) continue
          for (let i = 0; i < list.length; i++) {
            const rock = list[i]
            if (!seen.has(rock.index)) {
              seen.add(rock.index)
              results.push(rock)
            }
          }
        }
      }
    }
    if (results.length > 1) results.sort((a, b) => a.index - b.index)
    return results
  }
}

// Preserves the exact RNG sequence, authored hero rocks, spins, angles,
// and sector clearing rules of the original Arclight field.
export function createRockCatalog(graph = WORLD_GRAPH) {
  const random = randStream(ROCK_SEED)
  const stops = graph.stops

  const item = (x, y, z, r) => ({
    basePos: new Vector3(x, y, z),
    r,
    spin: (random() - 0.5) * 0.085,
    angles: [random() * 6, random() * 6, random() * 6]
  })

  const baseRocks = [
    item(1160, -255, -1530, 90),
    item(880, -386, -2080, 53),
    item(-870, -119, -1420, 36),
    item(-1744, 60, -3710, 51),
    item(2480, 820, -3370, 102),
    item(980, -178, -1580, 19)
  ]

  for (let i = 0; i < 85; i++) {
    const s = random()
    const depth = 1600 + random() * 8000
    const x = 0.32 + 0.76 * s
    const y = -0.29 + s * 0.29 + (random() - 0.44) * 0.26
    baseRocks.push(item(x * depth, y * depth, -depth, (0.0009 + 0.012 * random() ** 4) * depth))
  }

  for (let i = 0; i < 290; i++) {
    const a = random() * 6.283
    const r = 1200 + random() * 11200
    const x = Math.cos(a) * r
    const z = Math.sin(a) * r
    const y = (random() - 0.5) * r * 0.64
    if (z < 0 && x > z * 0.91 && x < -z * 0.91) continue
    if (stops.some(g => Math.hypot(g.pos.x - x, g.pos.z - z) < 1800)) continue
    baseRocks.push(item(x, y, z, 7 + random() ** 3 * 135))
  }

  // Append two fractured shoals. Preserve every existing rock ID and RNG
  // sample. The same spatial index drives collisions, Echo and rendering.
  for (const [cx,cy,cz] of [[-580,165,-1350],[1530,-400,-2440]]) {
    const first = baseRocks.length
    for (let j=0; j<34; j++) {
      const t = j===0 ? 0 : random()*2-1
      const r = j===0 ? 58 : 4+random()**3*31
      const x = cx+435*t+(random()-.5)*180
      const y = cy-145*t+(random()-.5)*115
      const z = cz-465*t+(random()-.5)*180
      let clear = true
      for (let k=first; k<baseRocks.length; k++) {
        const b = baseRocks[k], p = b.basePos
        if(Math.hypot(p.x-x,p.y-y,p.z-z)<b.r+r+15) clear=false
      }
      if (clear && Math.hypot(x,y)>r+300) baseRocks.push(item(x,y,z,r))
    }
  }

  const sectorAngles = [0, 2.45, 0.95]
  const bySector = graph.sectors.map((sector, sectorIndex) => {
    const twist = sectorIndex < sectorAngles.length ? sectorAngles[sectorIndex] : ((sectorIndex * 1.17) % (Math.PI * 2))
    const rocks = baseRocks.map((b, i) => {
      const pos = b.basePos.clone().applyAxisAngle(Z_AXIS, twist)
      if (sectorIndex > 0) {
        pos.x *= 1.1
        pos.y *= 0.85
        if (sectorIndex === 2 && i < 6) pos.y *= -0.57
      }
      for (const gate of sector.gates) {
        const lenSq = gate.pos.lengthSq()
        if (lenSq > 0) {
          const nearest = gate.pos.clone().multiplyScalar(clamp01(pos.dot(gate.pos) / lenSq))
          if (nearest.distanceTo(pos) < b.r + 220 || pos.distanceTo(gate.pos) < 1400) {
            pos.y += 2300
          }
        }
      }
      return Object.freeze({
        id: `${sector.id}.rock.${String(i).padStart(3, '0')}`,
        index: i,
        pos: Object.freeze(pos),
        r: b.r,
        collisionRadius: b.r * ROCK_RADIUS_FACTOR + SHIP_COLLISION_MARGIN,
        spin: b.spin,
        angles: Object.freeze([...b.angles])
      })
    })
    return Object.freeze({
      sectorId: sector.id,
      rocks: Object.freeze(rocks),
      querySegment: buildSpatialIndex(rocks)
    })
  })

  return Object.freeze({
    seed: ROCK_SEED,
    count: baseRocks.length,
    bySector: Object.freeze(bySector),
    forSector(sectorIndex) {
      return bySector[sectorIndex] || bySector[0]
    }
  })
}

export const DEFAULT_ROCK_CATALOG = createRockCatalog(WORLD_GRAPH)
