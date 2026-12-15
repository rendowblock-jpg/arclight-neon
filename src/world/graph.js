import { Vector3 } from 'three'

const Y_AXIS = new Vector3(0, 1, 0)
const Z_AXIS = new Vector3(0, 0, 1)

export const DEFAULT_SECTOR_DEFS = [
  {
    id: 'kepler',
    name: 'Kepler Reach',
    gate: 'Kepler',
    type: 'Ocean world',
    color: '#70cfff',
    code: 'KR–01',
    safeSpawn: [0, 0, 0],
    celestial: {
      sunDir: [-0.351, 0.085, -1],
      keyDir: [-0.85, 0.56, -0.72],
      keyColor: 0xffe2be,
      hemiSky: 0xbcdcff,
      hemiGround: 0x3b5d85,
      planetBounce: 0x2473c2
    },
    gates: [
      { id: 'k-v', to: 'vesper', pos: [2040, 490, -7130], yaw: -0.73, scale: 11 },
      { id: 'k-u', to: 'umbra', pos: [-7900, 1140, 3840], yaw: 1.62, scale: 10 }
    ]
  },
  {
    id: 'vesper',
    name: 'Vesper Drift',
    gate: 'Vesper',
    type: 'Ringed giant',
    color: '#ffc17f',
    code: 'VD–02',
    safeSpawn: [0, 0, 0],
    celestial: {
      sunDir: [0.61, 0.21, -1],
      keyDir: [0.85, 0.56, -0.72],
      keyColor: 0xffdca7,
      hemiSky: 0xbfc6dc,
      hemiGround: 0x6b5038,
      planetBounce: 0xd98a3c
    },
    gates: [
      { id: 'v-u', to: 'umbra', pos: [1870, -530, -8610], yaw: 0.34, scale: 12 },
      { id: 'v-k', to: 'kepler', pos: [6240, -890, 3830], yaw: -1.62, scale: 10 }
    ]
  },
  {
    id: 'umbra',
    name: 'Umbra Expanse',
    gate: 'Umbra',
    type: 'Iron desert',
    color: '#ef8b88',
    code: 'UE–03',
    safeSpawn: [0, 0, 0],
    celestial: {
      sunDir: [-0.59, -0.044, -1],
      keyDir: [-0.85, 0.56, -0.72],
      keyColor: 0xffc1aa,
      hemiSky: 0xe4caff,
      hemiGround: 0x6e3139,
      planetBounce: 0xb84038
    },
    gates: [
      { id: 'u-k', to: 'kepler', pos: [-2150, -580, -6240], yaw: 0.82, scale: 9 },
      { id: 'u-v', to: 'vesper', pos: [-5420, 1350, 7320], yaw: 2.92, scale: 11 }
    ]
  }
]

function assertFiniteVec3(arr, label) {
  if (!Array.isArray(arr) || arr.length !== 3 || !arr.every(Number.isFinite)) {
    throw new Error(`Invalid vec3 for ${label}`)
  }
}

export function compileRouteGraph(sectorDefs = DEFAULT_SECTOR_DEFS) {
  if (!Array.isArray(sectorDefs) || sectorDefs.length === 0) {
    throw new Error('Route graph requires at least one sector')
  }

  const byId = new Map()
  const indexById = new Map()
  const gateIds = new Set()

  sectorDefs.forEach((def, index) => {
    if (!def || typeof def.id !== 'string' || !def.id.trim()) {
      throw new Error(`Sector at index ${index} requires a non-empty string id`)
    }
    if (byId.has(def.id)) {
      throw new Error(`Duplicate sector id: ${def.id}`)
    }
    const spawn = def.safeSpawn || [0, 0, 0]
    assertFiniteVec3(spawn, `sector ${def.id}.safeSpawn`)
    if (!Array.isArray(def.gates) || def.gates.length === 0) {
      throw new Error(`Sector ${def.id} must define at least one outbound gate`)
    }
    indexById.set(def.id, index)
    byId.set(def.id, def)
  })

  const sectors = sectorDefs.map((def, index) => {
    const compiledGates = def.gates.map((g, gateIndex) => {
      if (!g || typeof g.id !== 'string' || !g.id.trim()) {
        throw new Error(`Gate ${gateIndex} in sector ${def.id} requires a non-empty string id`)
      }
      if (gateIds.has(g.id)) {
        throw new Error(`Duplicate gate id: ${g.id}`)
      }
      gateIds.add(g.id)
      if (!indexById.has(g.to)) {
        throw new Error(`Gate ${g.id} references unknown destination sector: ${g.to}`)
      }
      if (g.to === def.id) {
        throw new Error(`Gate ${g.id} cannot target its own sector (${def.id})`)
      }
      assertFiniteVec3(g.pos, `gate ${g.id}.pos`)
      if (!Number.isFinite(g.yaw)) {
        throw new Error(`Gate ${g.id} requires finite yaw`)
      }
      if (!Number.isFinite(g.scale) || g.scale <= 0) {
        throw new Error(`Gate ${g.id} requires positive finite scale`)
      }
      const pos = new Vector3(g.pos[0], g.pos[1], g.pos[2])
      const axis = Z_AXIS.clone().applyAxisAngle(Y_AXIS, g.yaw).normalize()
      const toIndex = indexById.get(g.to)
      return Object.freeze({
        id: g.id,
        from: def.id,
        fromIndex: index,
        to: g.to,
        toIndex,
        pos,
        yaw: g.yaw,
        scale: g.scale,
        axis,
        apertureRadius: 73 * g.scale,
        rimOuterRadius: 102 * g.scale,
        rimHalfDepth: 16 * g.scale
      })
    })

    return Object.freeze({
      index,
      id: def.id,
      name: def.name || def.id,
      gate: def.gate || def.name || def.id,
      type: def.type || 'Sector',
      color: def.color || '#70cfff',
      code: def.code || `SC–0${index + 1}`,
      safeSpawn: new Vector3(...(def.safeSpawn || [0, 0, 0])),
      celestial: def.celestial || DEFAULT_SECTOR_DEFS[0].celestial,
      gates: Object.freeze(compiledGates)
    })
  })

  // Validate reachability from sector 0 to every sector in the graph.
  const visited = new Set([0])
  const queue = [0]
  while (queue.length) {
    const cur = queue.shift()
    for (const g of sectors[cur].gates) {
      if (!visited.has(g.toIndex)) {
        visited.add(g.toIndex)
        queue.push(g.toIndex)
      }
    }
  }
  if (visited.size !== sectors.length) {
    const missing = sectors.filter((_, i) => !visited.has(i)).map(s => s.id)
    throw new Error(`Unreachable sectors in route graph: ${missing.join(', ')}`)
  }

  const sectorById = new Map(sectors.map(s => [s.id, s]))
  const worlds = sectors.map(s => ({
    id: s.id,
    name: s.name,
    gate: s.gate,
    type: s.type,
    color: s.color,
    code: s.code
  }))
  const routes = sectors.map(s => s.gates)
  const stops = routes[0]

  return Object.freeze({
    sectors: Object.freeze(sectors),
    sectorById,
    indexById,
    worlds,
    routes,
    stops,
    getSector(sectorIndexOrId) {
      if (typeof sectorIndexOrId === 'string') return sectorById.get(sectorIndexOrId) || null
      return sectors[sectorIndexOrId] || null
    },
    resolveDestination(sectorIndex, gateIndex) {
      const s = sectors[sectorIndex]
      if (!s) throw new RangeError(`Invalid sector index: ${sectorIndex}`)
      const g = s.gates[gateIndex]
      if (!g) throw new RangeError(`Invalid gate index ${gateIndex} for sector ${s.id}`)
      return g.toIndex
    }
  })
}

export const WORLD_GRAPH = compileRouteGraph(DEFAULT_SECTOR_DEFS)
