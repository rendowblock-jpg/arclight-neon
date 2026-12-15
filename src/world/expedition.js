import { Vector3, Quaternion } from 'three'
import {
  NACRE_ANCHORS,
  NACRE_CENTER,
  NACRE_ROT_SPEED,
  nacreLocalToSector
} from './nacre-terrain.js'
import { WORLD_GRAPH } from './graph.js'

const Y_AXIS = new Vector3(0, 1, 0)
const BASE_FWD = new Vector3(0, 0, -1)
const BASE_OUT = new Vector3(0, 0, 1)
const BASE_RIGHT = new Vector3(1, 0, 0)
const BASE_UP = new Vector3(0, 1, 0)

const _nacreRotQ = new Quaternion()
const _velWorldPos = new Vector3()

/**
 * Player-facing world-change copy for all 9 expedition discoveries.
 * Describes the concrete persistent world change and unlocked destination lead.
 */
export const WORLD_DELTA_COPY = Object.freeze({
  'repair-relay': Object.freeze({
    notice: 'Silent Relay repaired · Kepler courier restored to direct lane · Lead: Shepherd Gap',
    journal: 'Kepler courier restored to direct relay lane · Lead unlocked: Shepherd Gap (Vesper)'
  }),
  'open-mirror-lane': Object.freeze({
    notice: 'Mirror Orchard charted · Kepler tender rerouted through mirror lane · Lead: Nightline Array',
    journal: 'Kepler tender rerouted onto Mirror Orchard lane · Lead unlocked: Nightline Array'
  }),
  'unlock-night-record': Object.freeze({
    notice: 'Nightline Array verified · Meridian shadow archive unlocked',
    journal: 'Nightline Array shadow return archived in Meridian ledger'
  }),
  'predict-gaps': Object.freeze({
    notice: 'Shepherd Gap timed · Vesper courier & ring HUD gap predictor online · Lead: Rim Observatory',
    journal: 'Vesper courier & ring HUD gap predictor active · Lead unlocked: Rim Observatory (Nacre)'
  }),
  'unlock-tender-line': Object.freeze({
    notice: 'Glass Wake traced · Vesper tender line unlocked · Lead: Long Shadow',
    journal: 'Vesper tender rerouted along Glass Wake line · Lead unlocked: Long Shadow'
  }),
  'reveal-shadow-track': Object.freeze({
    notice: 'Long Shadow verified · Quiet receiver track archived at Spindle',
    journal: 'Long Shadow rotating-lee receiver track archived at Spindle'
  }),
  'reveal-slope-preview': Object.freeze({
    notice: 'Dust Choir separated · Nacre descent slope preview active · Lead: Shadow Basin',
    journal: 'Nacre descent HUD slope preview enabled · Lead unlocked: Shadow Basin (Nacre)'
  }),
  'activate-surface-guide': Object.freeze({
    notice: 'Rim Observatory uplink live · Umbra Cairn-Rim surface guide active · Lead: Meridian',
    journal: 'Nacre Rim surface guide & Umbra uplink traffic live · Lead unlocked: Meridian Return'
  }),
  'record-basin-return': Object.freeze({
    notice: 'Shadow Basin verified · Canyon reflection return archived at Cairn',
    journal: 'Shadow Basin canyon reflection archived at Cairn'
  })
})

/**
 * Authored expedition catalog matching handoff/expedition.json with resolved
 * Nacre terrain anchors, docking berth geometry, and progression metadata.
 */
export const DEFAULT_EXPEDITION_DEF = Object.freeze({
  schema: 1,
  contentId: 'kr-slice.1',
  units: 'metres, seconds, radians. +Y up, forward -Z.',
  sectors: [
    {
      id: 'kepler',
      name: 'Kepler Reach',
      station: {
        id: 'kepler.meridian',
        name: 'Meridian',
        frame: 'kepler',
        positionM: [-3360, 1460, -7940],
        berthYawRad: 0.44,
        wingEnvelopeM: 15,
        bayLengthM: 48,
        stagingDistM: 420,
        clearanceRangeM: 4500,
        ringSpinRadPerSec: 0.08
      },
      sites: [
        {
          id: 'kepler.silent-relay',
          name: 'Silent Relay',
          frame: 'kepler',
          positionM: [2400, 360, -3900],
          action: 'Resolve two bearings and inspect the split timestamps',
          effect: 'repair-relay',
          main: true,
          commitId: 'kepler.silent-relay.v1',
          rewardHint: 'vesper.shepherd-gap',
          dockId: 'kepler.meridian'
        },
        {
          id: 'kepler.mirror-orchard',
          name: 'Mirror Orchard',
          frame: 'kepler',
          positionM: [-14970, -195, 6450],
          action: 'Match drift and identify which moving mirror creates the false return',
          effect: 'open-mirror-lane',
          main: false,
          commitId: 'kepler.mirror-orchard.v1',
          rewardHint: 'kepler.nightline',
          dockId: 'kepler.meridian'
        },
        {
          id: 'kepler.nightline',
          name: 'Nightline Array',
          frame: 'kepler',
          positionM: [3100, 1700, 22000],
          action: 'Revisit the array from behind the station shadow',
          effect: 'unlock-night-record',
          main: false,
          commitId: 'kepler.nightline.v1',
          rewardHint: null,
          dockId: 'kepler.meridian'
        }
      ]
    },
    {
      id: 'vesper',
      name: 'Vesper Drift',
      station: {
        id: 'vesper.spindle',
        name: 'Spindle',
        frame: 'vesper',
        positionM: [-6400, -920, -10200],
        berthYawRad: 0.56,
        wingEnvelopeM: 15,
        bayLengthM: 48,
        stagingDistM: 420,
        clearanceRangeM: 4500,
        ringSpinRadPerSec: 0.05
      },
      sites: [
        {
          id: 'vesper.shepherd-gap',
          name: 'Shepherd Gap',
          frame: 'vesper',
          positionM: [-7000, 1400, -23800],
          action: 'Use two clearances to time a passage through the ice',
          effect: 'predict-gaps',
          main: true,
          commitId: 'vesper.shepherd-gap.v1',
          rewardHint: 'umbra.rim',
          dockId: 'vesper.spindle'
        },
        {
          id: 'vesper.glass-wake',
          name: 'Glass Wake',
          frame: 'vesper',
          positionM: [5400, 1500, 16700],
          action: 'Follow a tender through a field of reflected trails',
          effect: 'unlock-tender-line',
          main: false,
          commitId: 'vesper.glass-wake.v1',
          rewardHint: 'vesper.long-shadow',
          dockId: 'vesper.spindle'
        },
        {
          id: 'vesper.long-shadow',
          name: 'Long Shadow',
          frame: 'vesper',
          positionM: [13210, 3700, -12090],
          action: 'Find a quiet receiver in the lee of a rotating slab',
          effect: 'reveal-shadow-track',
          main: false,
          commitId: 'vesper.long-shadow.v1',
          rewardHint: null,
          dockId: 'vesper.spindle'
        }
      ]
    },
    {
      id: 'umbra',
      name: 'Umbra Expanse',
      station: {
        id: 'umbra.cairn',
        name: 'Cairn',
        frame: 'nacre',
        anchor: 'orbital-depot',
        berthYawRad: 0.0,
        wingEnvelopeM: 15,
        bayLengthM: 48,
        stagingDistM: 420,
        clearanceRangeM: 4500,
        ringSpinRadPerSec: 0.06
      },
      sites: [
        {
          id: 'umbra.dust-choir',
          name: 'Dust Choir',
          frame: 'umbra',
          positionM: [13225, 5571, -15092],
          action: 'Separate a drifting dust echo from the ground return',
          effect: 'reveal-slope-preview',
          main: false,
          commitId: 'umbra.dust-choir.v1',
          rewardHint: 'umbra.basin',
          dockId: 'umbra.cairn'
        },
        {
          id: 'umbra.rim',
          name: 'Rim Observatory',
          frame: 'nacre',
          anchor: 'rim-pad',
          action: 'Land, observe the original return from ground level and transmit',
          effect: 'activate-surface-guide',
          main: true,
          commitId: 'umbra.rim.v1',
          rewardHint: 'kepler.meridian',
          dockId: 'umbra.cairn'
        },
        {
          id: 'umbra.basin',
          name: 'Shadow Basin',
          frame: 'nacre',
          anchor: 'shadow-basin',
          action: 'Fly the canyon below the receiver horizon and triangulate by reflection',
          effect: 'record-basin-return',
          main: false,
          commitId: 'umbra.basin.v1',
          rewardHint: null,
          dockId: 'umbra.cairn'
        }
      ]
    }
  ],
  firstExpedition: {
    id: 'kepler.missing-return',
    source: 'kepler.silent-relay',
    dock: 'kepler.meridian',
    samplesM: [
      [0, 0, 0],
      [1700, 300, 680]
    ],
    minimumBaselineM: 350,
    minimumAngleDeg: 12,
    maximumAngleDeg: 155,
    holdTicks: 240,
    coneDeg: 6,
    inspectDistanceM: 180,
    inspectSpeedMps: 12,
    commitId: 'kepler.silent-relay.v1',
    reward: 'vesper.shepherd-gap'
  },
  finale: {
    dock: 'kepler.meridian',
    needs: ['kepler.silent-relay', 'vesper.shepherd-gap', 'umbra.rim'],
    alternateCount: 9
  }
})

function assertFiniteVec3(arr, label) {
  if (!Array.isArray(arr) || arr.length !== 3 || !arr.every(Number.isFinite)) {
    throw new Error(`Invalid vec3 for ${label}`)
  }
}

function assertNonEmptyString(val, label) {
  if (typeof val !== 'string' || !val.trim()) {
    throw new Error(`Expected non-empty string for ${label}`)
  }
}

function resolveAnchorOrPos(def, anchors, label) {
  if (def.frame === 'nacre') {
    assertNonEmptyString(def.anchor, `${label}.anchor`)
    const anchor = anchors[def.anchor]
    if (!anchor || !anchor.localPos) {
      throw new Error(`Unresolved Nacre anchor "${def.anchor}" for ${label}`)
    }
    const localPos = anchor.localPos.clone()
    const worldPos0 = nacreLocalToSector(localPos, 0, new Vector3())
    return {
      anchor: def.anchor,
      anchorData: anchor,
      localPos: Object.freeze(localPos),
      pos: Object.freeze(worldPos0),
      positionM: Object.freeze([worldPos0.x, worldPos0.y, worldPos0.z])
    }
  }
  assertFiniteVec3(def.positionM, `${label}.positionM`)
  const pos = new Vector3(def.positionM[0], def.positionM[1], def.positionM[2])
  return {
    anchor: null,
    anchorData: null,
    localPos: Object.freeze(pos.clone()),
    pos: Object.freeze(pos),
    positionM: Object.freeze([pos.x, pos.y, pos.z])
  }
}

/**
 * Validates and compiles the expedition content catalog.
 * Fails fast on unresolved Nacre anchors, duplicate IDs, non-finite vectors,
 * or broken station/site/finale references.
 */
export function compileExpeditionData(
  rawDef = DEFAULT_EXPEDITION_DEF,
  anchors = NACRE_ANCHORS,
  graph = WORLD_GRAPH
) {
  if (!rawDef || !Array.isArray(rawDef.sectors) || rawDef.sectors.length === 0) {
    throw new Error('Expedition catalog requires at least one sector')
  }

  const seenSectorIds = new Set()
  const seenStationIds = new Set()
  const seenSiteIds = new Set()
  const stations = []
  const sites = []
  const stationById = new Map()
  const siteById = new Map()
  const sectorById = new Map()

  const compiledSectors = rawDef.sectors.map((secDef, idx) => {
    assertNonEmptyString(secDef?.id, `sectors[${idx}].id`)
    if (seenSectorIds.has(secDef.id)) {
      throw new Error(`Duplicate expedition sector id: ${secDef.id}`)
    }
    seenSectorIds.add(secDef.id)

    const graphSector = graph.getSector(secDef.id)
    if (!graphSector) {
      throw new Error(`Expedition sector "${secDef.id}" is missing from WORLD_GRAPH`)
    }
    const sectorIndex = graphSector.index

    const stDef = secDef.station
    if (!stDef) {
      throw new Error(`Expedition sector "${secDef.id}" requires a dockable station`)
    }
    assertNonEmptyString(stDef.id, `sector ${secDef.id}.station.id`)
    assertNonEmptyString(stDef.name, `station ${stDef.id}.name`)
    assertNonEmptyString(stDef.frame, `station ${stDef.id}.frame`)
    if (seenStationIds.has(stDef.id)) {
      throw new Error(`Duplicate station id: ${stDef.id}`)
    }
    seenStationIds.add(stDef.id)

    const stGeom = resolveAnchorOrPos(stDef, anchors, `station ${stDef.id}`)
    const berthYawRad = Number.isFinite(stDef.berthYawRad) ? stDef.berthYawRad : 0
    const localBerthQ = new Quaternion().setFromAxisAngle(Y_AXIS, berthYawRad)

    const compiledStation = Object.freeze({
      kind: 'station',
      id: stDef.id,
      name: stDef.name,
      sectorId: secDef.id,
      sectorIndex,
      frame: stDef.frame,
      anchor: stGeom.anchor,
      anchorData: stGeom.anchorData,
      localPos: stGeom.localPos,
      pos: stGeom.pos,
      positionM: stGeom.positionM,
      berthYawRad,
      localBerthQ: Object.freeze(localBerthQ),
      wingEnvelopeM: stDef.wingEnvelopeM ?? 15,
      bayLengthM: stDef.bayLengthM ?? 48,
      stagingDistM: stDef.stagingDistM ?? 420,
      clearanceRangeM: stDef.clearanceRangeM ?? 4500,
      ringSpinRadPerSec: stDef.ringSpinRadPerSec ?? 0.06
    })
    stations.push(compiledStation)
    stationById.set(compiledStation.id, compiledStation)

    if (!Array.isArray(secDef.sites) || secDef.sites.length === 0) {
      throw new Error(`Expedition sector "${secDef.id}" must define explorable sites`)
    }

    const sectorSites = secDef.sites.map((siteDef, sIdx) => {
      assertNonEmptyString(siteDef?.id, `sector ${secDef.id}.sites[${sIdx}].id`)
      assertNonEmptyString(siteDef.name, `site ${siteDef.id}.name`)
      assertNonEmptyString(siteDef.frame, `site ${siteDef.id}.frame`)
      assertNonEmptyString(siteDef.action, `site ${siteDef.id}.action`)
      assertNonEmptyString(siteDef.effect, `site ${siteDef.id}.effect`)
      if (seenSiteIds.has(siteDef.id)) {
        throw new Error(`Duplicate site id: ${siteDef.id}`)
      }
      seenSiteIds.add(siteDef.id)

      const siteGeom = resolveAnchorOrPos(siteDef, anchors, `site ${siteDef.id}`)
      const isMain = Boolean(siteDef.main)
      const compiledSite = Object.freeze({
        kind: 'site',
        id: siteDef.id,
        name: siteDef.name,
        sectorId: secDef.id,
        sectorIndex,
        frame: siteDef.frame,
        anchor: siteGeom.anchor,
        anchorData: siteGeom.anchorData,
        localPos: siteGeom.localPos,
        pos: siteGeom.pos,
        positionM: siteGeom.positionM,
        action: siteDef.action,
        effect: siteDef.effect,
        main: isMain,
        optional: !isMain,
        commitId: siteDef.commitId || `${siteDef.id}.v1`,
        rewardHint: siteDef.rewardHint ?? null,
        dockId: siteDef.dockId || compiledStation.id
      })
      sites.push(compiledSite)
      siteById.set(compiledSite.id, compiledSite)
      return compiledSite
    })

    const compiledSector = Object.freeze({
      index: sectorIndex,
      id: secDef.id,
      name: secDef.name || graphSector.name,
      station: compiledStation,
      sites: Object.freeze(sectorSites)
    })
    sectorById.set(secDef.id, compiledSector)
    return compiledSector
  })

  // Validate cross-references on firstExpedition and finale.
  const first = rawDef.firstExpedition
  if (!first || !siteById.has(first.source)) {
    throw new Error(`firstExpedition.source references unknown site: ${first?.source}`)
  }
  if (!stationById.has(first.dock)) {
    throw new Error(`firstExpedition.dock references unknown station: ${first?.dock}`)
  }
  if (first.reward && !siteById.has(first.reward)) {
    throw new Error(`firstExpedition.reward references unknown site: ${first.reward}`)
  }

  const finale = rawDef.finale
  if (!finale || !stationById.has(finale.dock)) {
    throw new Error(`finale.dock references unknown station: ${finale?.dock}`)
  }
  if (!Array.isArray(finale.needs) || finale.needs.length === 0) {
    throw new Error('finale.needs must list required critical site IDs')
  }
  for (const reqId of finale.needs) {
    if (!siteById.has(reqId)) {
      throw new Error(`finale.needs references unknown site: ${reqId}`)
    }
  }
  if (finale.alternateCount !== sites.length) {
    throw new Error(
      `finale.alternateCount (${finale.alternateCount}) does not match compiled site count (${sites.length})`
    )
  }

  for (const s of sites) {
    if (!stationById.has(s.dockId)) {
      throw new Error(`Site "${s.id}" references unknown dock station: ${s.dockId}`)
    }
    if (s.rewardHint && !siteById.has(s.rewardHint) && !stationById.has(s.rewardHint)) {
      throw new Error(`Site "${s.id}" references unknown rewardHint target: ${s.rewardHint}`)
    }
  }

  const sectorsByIndex = []
  for (const sec of compiledSectors) {
    sectorsByIndex[sec.index] = sec
  }

  return Object.freeze({
    schema: rawDef.schema ?? 1,
    contentId: rawDef.contentId || 'kr-slice.1',
    units: rawDef.units || 'metres, seconds, radians. +Y up, forward -Z.',
    sectors: Object.freeze(sectorsByIndex),
    stations: Object.freeze(stations),
    sites: Object.freeze(sites),
    sectorById,
    stationById,
    siteById,
    firstExpedition: Object.freeze({
      ...first,
      samplesM: Object.freeze(first.samplesM.map(v => Object.freeze([...v])))
    }),
    finale: Object.freeze({
      ...finale,
      needs: Object.freeze([...finale.needs])
    })
  })
}

export const EXPEDITION_DATA = compileExpeditionData(DEFAULT_EXPEDITION_DEF)

/**
 * Returns the compiled dockable station for a sector index (0..2) or sector ID string.
 */
export function getStationForSector(sectorIndex) {
  if (typeof sectorIndex === 'string') {
    return EXPEDITION_DATA.sectorById.get(sectorIndex)?.station || null
  }
  return EXPEDITION_DATA.sectors[sectorIndex]?.station || null
}

/**
 * Returns a station by stable ID (e.g. 'kepler.meridian').
 */
export function getStationById(id) {
  if (typeof id !== 'string') return null
  return EXPEDITION_DATA.stationById.get(id) || null
}

/**
 * Returns the frozen array of explorable sites for a sector index (0..2) or sector ID string.
 */
export function getSitesForSector(sectorIndex) {
  if (typeof sectorIndex === 'string') {
    return EXPEDITION_DATA.sectorById.get(sectorIndex)?.sites || Object.freeze([])
  }
  return EXPEDITION_DATA.sectors[sectorIndex]?.sites || Object.freeze([])
}

/**
 * Returns an explorable site by stable ID (e.g. 'kepler.silent-relay').
 */
export function getSiteById(id) {
  if (typeof id !== 'string') return null
  return EXPEDITION_DATA.siteById.get(id) || null
}

/**
 * Resolves a station or site's authoritative sector-world position at `timeSec`.
 * Nacre-frame anchors rotate smoothly via nacreLocalToSector().
 */
export function resolveEntityWorldPos(entity, timeSec = 0, out = new Vector3()) {
  const target = typeof entity === 'string'
    ? (getSiteById(entity) || getStationById(entity))
    : entity
  if (!target) return null

  const t = Number.isFinite(timeSec) ? timeSec : 0
  if (target.frame === 'nacre') {
    const localPos = target.localPos || (target.anchor ? NACRE_ANCHORS[target.anchor]?.localPos : null)
    if (!localPos) {
      throw new Error(`Unable to resolve Nacre anchor position for entity "${target.id || 'unknown'}"`)
    }
    return nacreLocalToSector(localPos, t, out)
  }

  if (target.pos && Number.isFinite(target.pos.x)) {
    return out.copy(target.pos)
  }
  if (Array.isArray(target.positionM) && target.positionM.length === 3) {
    return out.set(target.positionM[0], target.positionM[1], target.positionM[2])
  }
  throw new Error(`Entity "${target.id || 'unknown'}" lacks a valid position`)
}

/**
 * Resolves a station or site's instantaneous linear velocity in sector coordinates at `timeSec`.
 * Static entities have zero velocity; Nacre-frame entities move with omega x r.
 */
export function resolveEntityWorldVelocity(entity, timeSec = 0, out = new Vector3()) {
  const target = typeof entity === 'string'
    ? (getSiteById(entity) || getStationById(entity))
    : entity
  if (!target || target.frame !== 'nacre') {
    return out.set(0, 0, 0)
  }

  const worldPos = resolveEntityWorldPos(target, timeSec, _velWorldPos)
  const rx = worldPos.x - NACRE_CENTER.x
  const rz = worldPos.z - NACRE_CENTER.z
  // Derivative of nacreLocalToSector rotation around +Y by ang = +NACRE_ROT_SPEED * t.
  return out.set(NACRE_ROT_SPEED * rz, 0, -NACRE_ROT_SPEED * rx)
}

/**
 * Resolves a station's complete docking berth reference frame at `timeSec`.
 * - `forward` (-Z local): ideal nose direction into the bay
 * - `approachAxis` (+Z local): outward corridor axis pointing from berth toward approach
 * - `right` (+X local), `up` (+Y local)
 *
 * Pass an optional preallocated `outFrame` to eliminate per-tick heap allocations.
 */
export function resolveStationFrame(stationOrId, timeSec = 0, outFrame = null) {
  const station = typeof stationOrId === 'string' ? getStationById(stationOrId) : stationOrId
  if (!station) return null

  const t = Number.isFinite(timeSec) ? timeSec : 0
  const frame = outFrame || {
    station,
    pos: new Vector3(),
    vel: new Vector3(),
    q: new Quaternion(),
    forward: new Vector3(),
    approachAxis: new Vector3(),
    right: new Vector3(),
    up: new Vector3()
  }
  frame.station = station
  const pos = frame.pos || (frame.pos = new Vector3())
  const vel = frame.vel || (frame.vel = new Vector3())
  const q = frame.q || (frame.q = new Quaternion())
  const forward = frame.forward || (frame.forward = new Vector3())
  const approachAxis = frame.approachAxis || (frame.approachAxis = new Vector3())
  const right = frame.right || (frame.right = new Vector3())
  const up = frame.up || (frame.up = new Vector3())

  resolveEntityWorldPos(station, t, pos)
  resolveEntityWorldVelocity(station, t, vel)

  if (station.frame === 'nacre') {
    _nacreRotQ.setFromAxisAngle(Y_AXIS, t * NACRE_ROT_SPEED)
    q.copy(_nacreRotQ).multiply(station.localBerthQ)
  } else {
    q.copy(station.localBerthQ)
  }
  q.normalize()

  forward.copy(BASE_FWD).applyQuaternion(q).normalize()
  approachAxis.copy(BASE_OUT).applyQuaternion(q).normalize()
  right.copy(BASE_RIGHT).applyQuaternion(q).normalize()
  up.copy(BASE_UP).applyQuaternion(q).normalize()

  return frame
}
