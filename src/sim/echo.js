import { Vector3, Quaternion } from 'three'
import {
  EXPEDITION_DATA,
  getSiteById,
  getSitesForSector,
  getStationById,
  resolveEntityWorldPos,
  resolveEntityWorldVelocity
} from '../world/expedition.js'
import {
  NACRE_ROT_SPEED,
  nacreLocalToSector,
  sectorToNacreLocal
} from '../world/nacre-terrain.js'
import { sweepSegmentSphere } from './contacts.js'

const RAD2DEG = 180 / Math.PI
const DEG2RAD = Math.PI / 180
const Y_AXIS = new Vector3(0, 1, 0)
const BASE_FWD = new Vector3(0, 0, -1)

// Module-scoped scratch math objects for zero-allocation 120 Hz hot loops.
const _inspSitePos = new Vector3()
const _inspSiteVel = new Vector3()
const _inspOffsetWorld = new Vector3()
const _inspRelVel = new Vector3()
const _inspOffsetFrame = new Vector3()

const _tickSitePos = new Vector3()
const _tickToSite = new Vector3()
const _tickDirToSite = new Vector3()
const _tickShipFwd = new Vector3()
const _tickOriginFrame = new Vector3()
const _tickDirFrame = new Vector3()

const _snapSitePos = new Vector3()
const _snapSiteVel = new Vector3()
const _snapToSite = new Vector3()
const _snapDirWorld = new Vector3()
const _snapLocalDir = new Vector3()
const _snapRelVel = new Vector3()
const _snapOriginFrame = new Vector3()
const _snapDirFrame = new Vector3()
const _snapRayOrigin = new Vector3()
const _snapRayDir = new Vector3()
const _snapCenter = new Vector3()
const _snapLateral = new Vector3()
const _snapFixWorld = new Vector3()
const _snapSiteWorld = new Vector3()
const _snapInvQ = new Quaternion()

export const ECHO_HOLD_TICKS = 240
export const ECHO_CONE_DEG = 6
export const ECHO_MIN_BASELINE_M = 350
export const ECHO_MIN_ANGLE_DEG = 12
export const ECHO_MAX_ANGLE_DEG = 155
export const ECHO_INSPECT_DIST_M = 180
export const ECHO_INSPECT_SPEED_MPS = 12
export const ECHO_INSPECT_ARC_RAD = Math.PI / 4
export const ECHO_RIBBON_HZ = 5
export const ECHO_RIBBON_INTERVAL_SEC = 1 / ECHO_RIBBON_HZ
export const ECHO_RIBBON_MAX_POINTS = 600

export const VOYAGE_FORMAT = 'arclight.voyage'
export const VOYAGE_SCHEMA = 1

const VALID_STATES = new Set(['available', 'one_bearing', 'located', 'recorded', 'filed'])

const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x)

function toVec3(v, out = new Vector3()) {
  if (!v) return null
  if (Array.isArray(v) && v.length === 3) {
    const [x, y, z] = v
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return null
    return out.set(x, y, z)
  }
  if (typeof v === 'object' && Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z)) {
    return out.set(v.x, v.y, v.z)
  }
  return null
}

function rotateDirY(dir, angleRad, out = new Vector3()) {
  const c = Math.cos(angleRad)
  const s = Math.sin(angleRad)
  return out.set(dir.x * c + dir.z * s, dir.y, -dir.x * s + dir.z * c)
}

function worldToSiteFramePos(worldPos, frame, timeSec, out = new Vector3()) {
  if (frame === 'nacre') {
    return sectorToNacreLocal(worldPos, timeSec, out)
  }
  return out.copy(worldPos)
}

function worldToSiteFrameDir(worldDir, frame, timeSec, out = new Vector3()) {
  if (frame === 'nacre') {
    return rotateDirY(worldDir, -timeSec * NACRE_ROT_SPEED, out).normalize()
  }
  return out.copy(worldDir).normalize()
}

function siteFrameToWorldPos(framePos, frame, timeSec, out = new Vector3()) {
  if (frame === 'nacre') {
    return nacreLocalToSector(framePos, timeSec, out)
  }
  return out.copy(framePos)
}

function siteFrameToWorldDir(frameDir, frame, timeSec, out = new Vector3()) {
  if (frame === 'nacre') {
    return rotateDirY(frameDir, timeSec * NACRE_ROT_SPEED, out).normalize()
  }
  return out.copy(frameDir).normalize()
}

/**
 * Exact skew-ray closest-point midpoint triangulation for rays p + s*u and q + t*v
 * in a common reference frame.
 *
 * Formulas:
 *   w = p - q
 *   b = u · v, d = u · w, e = v · w
 *   denom = 1 - b^2
 *   s = (b*e - d) / denom
 *   t = (e - b*d) / denom
 *
 * Rejects near-zero denominators (parallel/anti-parallel rays), non-finite inputs,
 * zero-length ray directions, or negative ray distances (s < 0 or t < 0).
 *
 * @returns {{ point: Vector3, residualM: number, s: number, t: number, angleDeg: number } | null}
 */
export function triangulateRays(p, u, q, v) {
  const pv = toVec3(p, new Vector3())
  const uv = toVec3(u, new Vector3())
  const qv = toVec3(q, new Vector3())
  const vv = toVec3(v, new Vector3())
  if (!pv || !uv || !qv || !vv) return null

  const uLen = uv.length()
  const vLen = vv.length()
  if (!Number.isFinite(uLen) || !Number.isFinite(vLen) || uLen < 1e-9 || vLen < 1e-9) {
    return null
  }
  uv.divideScalar(uLen)
  vv.divideScalar(vLen)

  const w = new Vector3().subVectors(pv, qv)
  const b = uv.dot(vv)
  const d = uv.dot(w)
  const e = vv.dot(w)
  const denom = 1 - b * b

  if (!Number.isFinite(denom) || denom < 1e-6) {
    return null
  }

  const s = (b * e - d) / denom
  const t = (e - b * d) / denom

  if (!Number.isFinite(s) || !Number.isFinite(t) || s < 0 || t < 0) {
    return null
  }

  const c1 = pv.clone().addScaledVector(uv, s)
  const c2 = qv.clone().addScaledVector(vv, t)
  const point = c1.clone().add(c2).multiplyScalar(0.5)
  const residualM = c1.distanceTo(c2)
  const angleDeg = Math.acos(clamp(b, -1, 1)) * RAD2DEG

  if (
    !Number.isFinite(point.x) ||
    !Number.isFinite(point.y) ||
    !Number.isFinite(point.z) ||
    !Number.isFinite(residualM) ||
    !Number.isFinite(angleDeg)
  ) {
    return null
  }

  return { point, residualM, s, t, angleDeg }
}

function resolveSectorRocks(rockCatalog, sectorIndex) {
  if (!rockCatalog) return null
  if (typeof rockCatalog.forSector === 'function') {
    return rockCatalog.forSector(sectorIndex)
  }
  return rockCatalog
}

/**
 * Checks whether the line of sight segment [origin -> targetPos] is clear of
 * sector asteroids using continuous swept sphere intersection.
 */
export function checkLineOfSight(origin, targetPos, sectorRocks) {
  if (!sectorRocks) return { clear: true, blocker: null, t: null }

  const candidates = typeof sectorRocks.querySegment === 'function'
    ? sectorRocks.querySegment(origin, targetPos, 150)
    : (Array.isArray(sectorRocks.rocks) ? sectorRocks.rocks : [])

  let closest = null
  for (let i = 0; i < candidates.length; i++) {
    const rock = candidates[i]
    if (!rock || !rock.pos) continue
    const radius = Number.isFinite(rock.r) && rock.r > 0
      ? rock.r
      : (Number.isFinite(rock.collisionRadius) ? rock.collisionRadius : 0)
    if (radius <= 0) continue

    const hit = sweepSegmentSphere(origin, targetPos, rock.pos, radius)
    if (hit && (!closest || hit.t < closest.t)) {
      closest = { rock, t: hit.t }
    }
  }

  if (closest) {
    return { clear: false, blocker: closest.rock, t: closest.t }
  }
  return { clear: true, blocker: null, t: null }
}

function createInitialSiteProgress(site) {
  return {
    id: site.id,
    state: 'available',
    bearings: [],
    fix: null,
    inspection: {
      arcRad: 0,
      lastDir: null,
      _lastDirVec: new Vector3(),
      inZone: false,
      lastEmittedStep: 0,
      completedTick: null
    },
    receiptId: null,
    filedAtStation: null,
    filedTick: null,
    standoffPos: null
  }
}

function getSectorIdForIndex(sectorIndex) {
  return EXPEDITION_DATA.sectors[sectorIndex]?.id || 'kepler'
}

/**
 * Pure headless Echo Cyberspace survey, triangulation, inspection, filing,
 * finale tracking, and 5 Hz bounded flight ribbon system.
 */
export class EchoSystem {
  constructor(options = {}) {
    this.onEvent = typeof options.onEvent === 'function' ? options.onEvent : null
    this.holdTicksRequired = options.holdTicks ?? ECHO_HOLD_TICKS
    this.coneDeg = options.coneDeg ?? ECHO_CONE_DEG
    this.minimumBaselineM = options.minimumBaselineM ?? ECHO_MIN_BASELINE_M
    this.minimumAngleDeg = options.minimumAngleDeg ?? ECHO_MIN_ANGLE_DEG
    this.maximumAngleDeg = options.maximumAngleDeg ?? ECHO_MAX_ANGLE_DEG
    this.inspectDistanceM = options.inspectDistanceM ?? ECHO_INSPECT_DIST_M
    this.inspectSpeedMps = options.inspectSpeedMps ?? ECHO_INSPECT_SPEED_MPS
    this.inspectArcRad = options.inspectArcRad ?? ECHO_INSPECT_ARC_RAD
    this.maxRibbonPoints = options.maxPoints ?? options.maxRibbonPoints ?? ECHO_RIBBON_MAX_POINTS
    this.ribbonIntervalSec = options.ribbonIntervalSec ?? ECHO_RIBBON_INTERVAL_SEC
    this.slot = options.slot || 'pilot-01'

    this.active = false
    this.scanPulse = 0
    this.selectedSiteId = EXPEDITION_DATA.firstExpedition.source
    this.holdTicks = 0
    this.acquiringSiteId = null

    this.worldTick = 0
    this.revision = 0
    this.eventSeq = 0
    this.lastAnchor = { id: 'kepler', kind: 'space', sector: 'kepler' }

    this.sites = new Map()
    for (const site of EXPEDITION_DATA.sites) {
      this.sites.set(site.id, createInitialSiteProgress(site))
    }

    this.receipts = []
    this.worldDeltas = []
    this.hints = []
    this.ribbon = []
    this._ribbonAccum = 0
    this._ribbonLastSector = null

    this.finaleMainUnlocked = false
    this.finaleAlternateUnlocked = false
    this.finaleMainCompleted = false
    this.finaleAlternateCompleted = false

    this.hintText = 'Open Echo to survey the faint signal return.'
    this.lastRejectReason = null
    this._lastOccluded = false
    this._surfaceReceiverActive = false
    this._surfaceReceiverReady = false
    this._pendingEvents = []
    this._tickEvents = []
  }

  _emit(kind, subjectId = null, payload = null) {
    this.eventSeq++
    const evt = {
      tick: this.worldTick,
      seq: this.eventSeq,
      kind,
      subjectId,
      payload
    }
    this._pendingEvents.push(evt)
    this._tickEvents.push(evt)
    if (this.onEvent) this.onEvent(evt)
    return evt
  }

  drainEvents() {
    const out = this._pendingEvents.slice()
    this._pendingEvents.length = 0
    return out
  }

  setActive(on) {
    const next = Boolean(on)
    if (this.active === next) return this.active
    this.active = next
    if (!next) {
      this.holdTicks = 0
      this.acquiringSiteId = null
      this._surfaceReceiverActive = false
    }
    this._emit('echo-toggle', this.selectedSiteId, { active: this.active })
    return this.active
  }

  toggle(forceState) {
    if (typeof forceState === 'boolean') return this.setActive(forceState)
    return this.setActive(!this.active)
  }

  selectSite(siteId) {
    const site = getSiteById(siteId)
    if (!site) return false
    if (this.selectedSiteId !== site.id) {
      this.selectedSiteId = site.id
      this.holdTicks = 0
      this.acquiringSiteId = null
      this.lastRejectReason = null
    }
    return true
  }

  getSiteState(siteId) {
    return this.sites.get(siteId) || null
  }

  _resolveSelectedSiteForSector(sectorIndex) {
    const current = this.selectedSiteId ? getSiteById(this.selectedSiteId) : null
    if (current && current.sectorIndex === sectorIndex) {
      return current
    }
    const sectorSites = getSitesForSector(sectorIndex)
    if (!sectorSites.length) return null
    const unfiledMain = sectorSites.find(s => s.main && this.sites.get(s.id).state !== 'filed')
    const unfiledAny = sectorSites.find(s => this.sites.get(s.id).state !== 'filed')
    const chosen = unfiledMain || unfiledAny || sectorSites[0]
    this.selectedSiteId = chosen.id
    return chosen
  }

  /**
   * Records and evaluates a bearing sample for `siteId` from `originWorld` along `dirWorld`.
   * Converts coordinates into the site's reference frame (rotating Nacre frame or sector frame),
   * enforces rock line-of-sight (if rockCatalog provided), minimum 350 m baseline,
   * 12-155 deg ray angle, and skew-ray triangulation residual tolerance.
   */
  submitBearing(siteId, originWorld, dirWorld, options = {}) {
    const site = getSiteById(siteId)
    if (!site) return { accepted: false, reason: 'unknown-site' }
    const progress = this.sites.get(site.id)
    if (progress.state !== 'available' && progress.state !== 'one_bearing') {
      return { accepted: false, reason: 'already-located', state: progress.state }
    }

    const origin = toVec3(originWorld, new Vector3())
    const dir = toVec3(dirWorld, new Vector3())
    if (!origin || !dir || dir.lengthSq() < 1e-12) {
      return { accepted: false, reason: 'invalid-vector' }
    }
    dir.normalize()

    const timeSec = Number.isFinite(options.timeSec) ? options.timeSec : 0
    const tick = Number.isFinite(options.tick) ? options.tick : this.worldTick
    const uncertaintyM = Number.isFinite(options.uncertaintyM) && options.uncertaintyM > 0
      ? options.uncertaintyM
      : 35

    if (options.rockCatalog) {
      const targetPos = resolveEntityWorldPos(site, timeSec, new Vector3())
      const sectorRocks = resolveSectorRocks(options.rockCatalog, site.sectorIndex)
      const los = checkLineOfSight(origin, targetPos, sectorRocks)
      if (!los.clear) {
        this.lastRejectReason = 'occluded'
        this.hintText = 'Signal occluded by asteroid — reposition for clear sightline.'
        return { accepted: false, reason: 'occluded', blockerId: los.blocker?.id || null }
      }
    }

    const originFrame = worldToSiteFramePos(origin, site.frame, timeSec, new Vector3())
    const dirFrame = worldToSiteFrameDir(dir, site.frame, timeSec, new Vector3())

    if (progress.state === 'available') {
      const bearing = {
        origin: originFrame.clone(),
        dir: dirFrame.clone(),
        frame: site.frame,
        tick,
        timeSec,
        uncertaintyM
      }
      progress.bearings.push(bearing)
      progress.state = 'one_bearing'
      this.lastRejectReason = null
      this.hintText = `First bearing locked on ${site.name} — fly laterally >= ${this.minimumBaselineM} m for parallax.`
      this._emit('echo-sample', site.id, {
        siteId: site.id,
        bearingIndex: 0,
        origin: origin.toArray(),
        dir: dir.toArray(),
        frame: site.frame,
        uncertaintyM
      })
      return { accepted: true, state: progress.state, bearing }
    }

    // Second bearing evaluation against first bearing in the shared site frame.
    const b0 = progress.bearings[0]
    const baselineM = originFrame.distanceTo(b0.origin)
    if (baselineM < this.minimumBaselineM) {
      this.lastRejectReason = 'low-baseline'
      this.hintText = `Baseline too short (${Math.round(baselineM)} m < ${this.minimumBaselineM} m) — fly laterally before sampling again.`
      return { accepted: false, reason: 'low-baseline', baselineM }
    }

    const cosAng = clamp(dirFrame.dot(b0.dir), -1, 1)
    const angleDeg = Math.acos(cosAng) * RAD2DEG
    if (angleDeg < this.minimumAngleDeg) {
      this.lastRejectReason = 'narrow-angle'
      this.hintText = `Bearing angle too narrow (${angleDeg.toFixed(1)}° < ${this.minimumAngleDeg}°) — fly across the line of sight.`
      return { accepted: false, reason: 'narrow-angle', angleDeg, baselineM }
    }
    if (angleDeg > this.maximumAngleDeg) {
      this.lastRejectReason = 'wide-angle'
      this.hintText = `Bearing angle too wide (${angleDeg.toFixed(1)}° > ${this.maximumAngleDeg}°) — move to a cross-bearing.`
      return { accepted: false, reason: 'wide-angle', angleDeg, baselineM }
    }

    const fix = triangulateRays(b0.origin, b0.dir, originFrame, dirFrame)
    if (!fix) {
      this.lastRejectReason = 'no-intersection'
      this.hintText = 'Rays do not converge forward — acquire a fresh cross-bearing.'
      return { accepted: false, reason: 'no-intersection', angleDeg, baselineM }
    }

    const maxResidualM = options.maxResidualM ?? Math.max(150, (b0.uncertaintyM + uncertaintyM) * 3.5)
    if (fix.residualM > maxResidualM) {
      this.lastRejectReason = 'high-residual'
      this.hintText = `Triangulation residual too large (${Math.round(fix.residualM)} m) — re-acquire signal.`
      return { accepted: false, reason: 'high-residual', residualM: fix.residualM, maxResidualM }
    }

    const bearing = {
      origin: originFrame.clone(),
      dir: dirFrame.clone(),
      frame: site.frame,
      tick,
      timeSec,
      uncertaintyM
    }
    progress.bearings.push(bearing)
    const worldFixPoint = siteFrameToWorldPos(fix.point, site.frame, timeSec, new Vector3())
    progress.fix = {
      point: fix.point.clone(),
      worldPoint: worldFixPoint,
      frame: site.frame,
      residualM: fix.residualM,
      angleDeg: fix.angleDeg,
      baselineM,
      s: fix.s,
      t: fix.t,
      uncertaintyM: Math.max(fix.residualM, (b0.uncertaintyM + uncertaintyM) * 0.5),
      tick
    }
    progress.state = 'located'
    this.lastRejectReason = null
    this.hintText = `${site.name} triangulated (${fix.angleDeg.toFixed(1)}°) — approach within ${this.inspectDistanceM} m at <= ${this.inspectSpeedMps} m/s.`

    this._emit('echo-sample', site.id, {
      siteId: site.id,
      bearingIndex: 1,
      origin: origin.toArray(),
      dir: dir.toArray(),
      frame: site.frame,
      uncertaintyM
    })
    this._emit('echo-fix', site.id, {
      siteId: site.id,
      point: worldFixPoint.toArray(),
      localPoint: fix.point.toArray(),
      frame: site.frame,
      residualM: fix.residualM,
      angleDeg: fix.angleDeg,
      baselineM
    })

    return { accepted: true, state: progress.state, bearing, fix: progress.fix }
  }

  _recordRibbonSample(dt, flight, timeSec) {
    if (!flight || flight.jump > 0 || !flight.pos) return
    if (!Number.isFinite(flight.pos.x) || !Number.isFinite(flight.pos.y) || !Number.isFinite(flight.pos.z)) {
      return
    }
    const safeDt = Number.isFinite(dt) && dt > 0 ? dt : 0
    this._ribbonAccum += safeDt

    if (this._ribbonAccum + 1e-9 < this.ribbonIntervalSec) return
    // Step at bounded 5 Hz cadence without accumulating burst duplicates.
    this._ribbonAccum = this._ribbonAccum % this.ribbonIntervalSec

    const sectorIndex = flight.sector ?? 0
    this.ribbon.push({
      sector: sectorIndex,
      sectorId: getSectorIdForIndex(sectorIndex),
      t: Number.isFinite(timeSec) ? timeSec : this.worldTick / 120,
      tick: this.worldTick,
      pos: [flight.pos.x, flight.pos.y, flight.pos.z]
    })
    this._ribbonLastSector = sectorIndex

    if (this.ribbon.length > this.maxRibbonPoints) {
      this._decimateRibbon()
    }
  }

  _decimateRibbon() {
    const cap = Math.max(4, this.maxRibbonPoints)
    if (this.ribbon.length <= cap) return

    // Preserve the most recent 40% at full 5 Hz fidelity and decimate older segments by 2x
    // while retaining the very first point and sector transition boundaries.
    const recentCount = Math.max(2, Math.floor(cap * 0.4))
    const splitIdx = Math.max(2, this.ribbon.length - recentCount)
    const older = this.ribbon.slice(0, splitIdx)
    const recent = this.ribbon.slice(splitIdx)

    const reduced = []
    for (let i = 0; i < older.length; i++) {
      const pt = older[i]
      const isEdge = i === 0 || i === older.length - 1
      const isSectorBoundary = i > 0 && older[i - 1].sector !== pt.sector
      if (isEdge || isSectorBoundary || (i % 2 === 0)) {
        reduced.push(pt)
      }
    }

    let merged = reduced.concat(recent)
    // Hard-cap guarantee if dense sector transitions kept more than maxRibbonPoints.
    while (merged.length > cap) {
      const next = [merged[0]]
      for (let i = 1; i < merged.length - 1; i++) {
        if (i % 2 === 0 || i >= merged.length - Math.floor(cap * 0.25)) {
          next.push(merged[i])
        }
      }
      next.push(merged[merged.length - 1])
      if (next.length >= merged.length) {
        merged = merged.slice(merged.length - cap)
        break
      }
      merged = next
    }
    this.ribbon = merged
  }

  _recordSite(site, progress, flight, method) {
    progress.state = 'recorded'
    progress.inspection.inZone = false
    progress.inspection.completedTick = this.worldTick
    progress.standoffPos = flight.pos.clone()
    const dockStation = getStationById(site.dockId)
    this.hintText = `${site.name} recording complete — dock at ${dockStation ? dockStation.name : 'station'} to file.`
    this._emit('echo-recorded', site.id, {
      siteId: site.id,
      siteName: site.name,
      dockId: site.dockId,
      method,
      arcRad: progress.inspection.arcRad,
      standoffPos: progress.standoffPos.toArray(),
      timestampSplit: true
    })
  }

  _tickInspection(site, progress, flight, sectorRocks, timeSec) {
    const sitePos = resolveEntityWorldPos(site, timeSec, _inspSitePos)
    const siteVel = resolveEntityWorldVelocity(site, timeSec, _inspSiteVel)
    _inspOffsetWorld.subVectors(flight.pos, sitePos)
    const dist = _inspOffsetWorld.length()
    _inspRelVel.subVectors(flight.vel, siteVel)
    const relSpeed = _inspRelVel.length()
    const los = checkLineOfSight(flight.pos, sitePos, sectorRocks)

    const inRange = dist > 1e-3 && dist <= this.inspectDistanceM
    const inSpeed = relSpeed <= this.inspectSpeedMps

    if (inRange && inSpeed && los.clear) {
      // Express radial vector in site's own reference frame so Nacre rotation cannot fabricate orbit arc.
      if (site.frame === 'nacre') {
        rotateDirY(_inspOffsetWorld, -timeSec * NACRE_ROT_SPEED, _inspOffsetFrame).normalize()
      } else {
        _inspOffsetFrame.copy(_inspOffsetWorld).normalize()
      }

      const wasInZone = progress.inspection.inZone
      progress.inspection.inZone = true

      if (progress.inspection.lastDir) {
        const dot = clamp(_inspOffsetFrame.dot(progress.inspection.lastDir), -1, 1)
        const deltaAng = Math.acos(dot)
        if (Number.isFinite(deltaAng) && deltaAng > 0) {
          progress.inspection.arcRad += deltaAng
        }
      }
      if (!progress.inspection._lastDirVec) progress.inspection._lastDirVec = new Vector3()
      progress.inspection._lastDirVec.copy(_inspOffsetFrame)
      progress.inspection.lastDir = progress.inspection._lastDirVec

      const frac = clamp(progress.inspection.arcRad / this.inspectArcRad, 0, 1)
      const pct = Math.round(frac * 100)
      const arcDeg = Math.round(progress.inspection.arcRad * RAD2DEG)
      const reqDeg = Math.round(this.inspectArcRad * RAD2DEG)
      const milestone = Math.floor(frac * 4)

      if (!wasInZone || milestone > progress.inspection.lastEmittedStep) {
        progress.inspection.lastEmittedStep = Math.max(progress.inspection.lastEmittedStep, milestone)
        this._emit('echo-inspect', site.id, {
          siteId: site.id,
          arcRad: progress.inspection.arcRad,
          requiredArcRad: this.inspectArcRad,
          progress: frac,
          rangeM: dist,
          relSpeedMps: relSpeed
        })
      }

      this.hintText = `Inspecting ${site.name} · ${pct}% (${arcDeg}°/${reqDeg}° orbit · ${Math.round(dist)} m · ${relSpeed.toFixed(1)} m/s) — strafe U/O/I/K around target.`

      if (progress.inspection.arcRad >= this.inspectArcRad - 1e-6) {
        this._recordSite(site, progress, flight, 'orbital-inspection')
      }
    } else {
      // Preserve partial arcRad progress cleanly if occluded or momentarily outside bounds.
      progress.inspection.inZone = false
      progress.inspection.lastDir = null

      if (site.id === this.selectedSiteId) {
        if (!los.clear && dist <= this.inspectDistanceM * 2) {
          this.hintText = `Inspection occluded — clear line of sight (progress ${Math.round(clamp(progress.inspection.arcRad / this.inspectArcRad, 0, 1) * 100)}% preserved).`
        } else if (inRange && !inSpeed) {
          this.hintText = `Reduce relative speed (${relSpeed.toFixed(1)} m/s > ${this.inspectSpeedMps} m/s at ${Math.round(dist)} m) then orbit ${site.name} with U/O/I/K.`
        } else {
          this.hintText = `${site.name} located (${Math.round(dist)} m) — move within ${this.inspectDistanceM} m at <= ${this.inspectSpeedMps} m/s and orbit 45° (U/O/I/K).`
        }
      }
    }
  }

  /**
   * Advances Echo simulation by one fixed step `dt` (typically 1/120 s).
   * Emits typed events and returns the events emitted on this tick.
   */
  tick(dt, flight, rockCatalog = null, timeSec = 0, surface = null) {
    this._tickEvents = []
    this._surfaceReceiverActive = false
    this._surfaceReceiverReady = false
    if (!flight) return this._tickEvents

    this.worldTick = Number.isFinite(flight.tickIndex) && flight.tickIndex > this.worldTick
      ? flight.tickIndex
      : this.worldTick + 1

    const safeDt = Number.isFinite(dt) && dt > 0 ? dt : 0

    // Smooth scanPulse envelope [0..1].
    if (this.active) {
      this.scanPulse = clamp(this.scanPulse + safeDt * 2.2, 0, 1)
    } else {
      this.scanPulse = clamp(this.scanPulse - safeDt * 3.0, 0, 1)
    }

    this._recordRibbonSample(safeDt, flight, timeSec)

    if (flight.jump > 0) {
      this.holdTicks = 0
      return this._tickEvents
    }

    const sectorIndex = flight.sector ?? 0
    const sectorRocks = resolveSectorRocks(rockCatalog, sectorIndex)

    // The fixed receiver on Rim can observe the return directly. Resolve umbra.rim
    // directly so landing on Rim Observatory never soft-locks when another site was selected.
    // Count only actual simulation ticks on its locked landing pad, never a flyover,
    // menu refresh, or an airborne bearing held just before touchdown.
    const groundId = 'surface:umbra.rim'
    const rimSite = getSiteById('umbra.rim')
    const rimProg = rimSite ? this.sites.get(rimSite.id) : null
    const landedOnRim = Boolean(
      rimSite &&
      rimProg &&
      surface?.landed &&
      surface.padId === rimSite.anchor &&
      rimProg.state !== 'filed' &&
      rimProg.state !== 'recorded'
    )
    if (!landedOnRim && this.acquiringSiteId === groundId) {
      this.holdTicks = 0
      this.acquiringSiteId = null
    }
    if (landedOnRim) {
      if (this.selectedSiteId !== rimSite.id) {
        this.selectedSiteId = rimSite.id
        if (this.acquiringSiteId !== groundId) {
          this.holdTicks = 0
          this.acquiringSiteId = null
        }
        this.lastRejectReason = null
      }
      this._surfaceReceiverActive = this.active
      this._surfaceReceiverReady = !this.active
      this._lastOccluded = false
      if (this.active) {
        if (this.acquiringSiteId !== groundId) this.holdTicks = 0
        this.acquiringSiteId = groundId
        if (safeDt > 0) this.holdTicks++
        const pct = Math.floor(100 * this.holdTicks / this.holdTicksRequired)
        this.hintText = `Rim Observatory · Receiving surface return ${pct}% · Stay landed`
        if (this.holdTicks >= this.holdTicksRequired) {
          this.holdTicks = 0
          this.acquiringSiteId = null
          this._surfaceReceiverActive = false
          this._surfaceReceiverReady = false
          this._recordSite(rimSite, rimProg, flight, 'surface-receiver')
        }
        return this._tickEvents
      }
      this.holdTicks = 0
      this.acquiringSiteId = null
      this.hintText = 'Rim Observatory pad locked — press X to keep Echo active 2 s for ground return.'
      return this._tickEvents
    }

    const selectedSite = this._resolveSelectedSiteForSector(sectorIndex)

    // 1. Bearing acquisition while Echo cyberspace layer is active.
    if (selectedSite) {
      const progress = this.sites.get(selectedSite.id)
      const sitePos = resolveEntityWorldPos(selectedSite, timeSec, _tickSitePos)
      _tickToSite.subVectors(sitePos, flight.pos)
      const rangeM = _tickToSite.length()
      if (rangeM > 1e-6) {
        _tickDirToSite.copy(_tickToSite).divideScalar(rangeM)
      } else {
        _tickDirToSite.set(0, 0, -1)
      }
      _tickShipFwd.copy(BASE_FWD).applyQuaternion(flight.q).normalize()
      const pointingAngleDeg = Math.acos(clamp(_tickShipFwd.dot(_tickDirToSite), -1, 1)) * RAD2DEG
      const inCone = pointingAngleDeg <= this.coneDeg
      const los = checkLineOfSight(flight.pos, sitePos, sectorRocks)
      this._lastOccluded = !los.clear

      let liveBaselineM = null
      let liveBearingAngleDeg = null
      if (progress.state === 'one_bearing' && progress.bearings.length > 0) {
        const b0 = progress.bearings[0]
        worldToSiteFramePos(flight.pos, selectedSite.frame, timeSec, _tickOriginFrame)
        worldToSiteFrameDir(_tickDirToSite, selectedSite.frame, timeSec, _tickDirFrame)
        liveBaselineM = _tickOriginFrame.distanceTo(b0.origin)
        liveBearingAngleDeg = Math.acos(clamp(_tickDirFrame.dot(b0.dir), -1, 1)) * RAD2DEG
      }

      if (this.active && (progress.state === 'available' || progress.state === 'one_bearing')) {
        if (!los.clear) {
          this.holdTicks = 0
          this.acquiringSiteId = null
          this.lastRejectReason = 'occluded'
          this.hintText = 'Signal occluded by asteroid — reposition for clear sightline.'
        } else if (inCone && rangeM > 1e-3) {
          let geometryReject = null
          if (progress.state === 'one_bearing' && progress.bearings.length > 0) {
            if (liveBaselineM < this.minimumBaselineM) {
              geometryReject = 'low-baseline'
              this.hintText = `Baseline too short (${Math.round(liveBaselineM)} m / ${this.minimumBaselineM} m required) — fly laterally for parallax.`
            } else if (liveBearingAngleDeg < this.minimumAngleDeg) {
              geometryReject = 'narrow-angle'
              this.hintText = `Bearing angle too narrow (${liveBearingAngleDeg.toFixed(1)}° / ${this.minimumAngleDeg}° min) — fly across the line of sight.`
            } else if (liveBearingAngleDeg > this.maximumAngleDeg) {
              geometryReject = 'wide-angle'
              this.hintText = `Bearing angle too wide (${liveBearingAngleDeg.toFixed(1)}° > ${this.maximumAngleDeg}° max) — move to a cross-bearing.`
            }
          }

          if (geometryReject) {
            this.holdTicks = 0
            this.acquiringSiteId = null
            this.lastRejectReason = geometryReject
          } else {
            this.lastRejectReason = null
            if (this.acquiringSiteId !== selectedSite.id) {
              this.acquiringSiteId = selectedSite.id
              this.holdTicks = 0
            }
            if (safeDt > 0) this.holdTicks++
            const pct = Math.min(100, Math.round((this.holdTicks / this.holdTicksRequired) * 100))
            this.hintText = `Acquiring bearing on ${selectedSite.name}… ${pct}%`

            if (this.holdTicks >= this.holdTicksRequired) {
              this.holdTicks = 0
              this.acquiringSiteId = null
              // Sensor uncertainty scales modestly with off-axis angle and distance.
              const uncertaintyM = Math.max(12, Math.sin(pointingAngleDeg * DEG2RAD) * rangeM * 0.04 + 12)
              this.submitBearing(selectedSite.id, flight.pos, _tickDirToSite, {
                timeSec,
                tick: this.worldTick,
                uncertaintyM
              })
            }
          }
        } else {
          this.holdTicks = 0
          this.acquiringSiteId = null
          if (progress.state === 'available') {
            this.hintText = `Align nose within ${this.coneDeg}° of ${selectedSite.name} signal (${pointingAngleDeg.toFixed(1)}° off-axis).`
          } else if (liveBaselineM !== null && liveBaselineM < this.minimumBaselineM) {
            this.hintText = `Fly laterally for 2nd bearing (${Math.round(liveBaselineM)} m / ${this.minimumBaselineM} m baseline).`
          } else if (liveBearingAngleDeg !== null && liveBearingAngleDeg < this.minimumAngleDeg) {
            this.hintText = `Fly across sightline for 2nd bearing (${liveBearingAngleDeg.toFixed(1)}° / ${this.minimumAngleDeg}° min angle).`
          } else if (liveBearingAngleDeg !== null && liveBearingAngleDeg > this.maximumAngleDeg) {
            this.hintText = `Shift to cross-bearing (${liveBearingAngleDeg.toFixed(1)}° > ${this.maximumAngleDeg}° max angle).`
          } else if (!this.lastRejectReason) {
            this.hintText = `Parallax ready (${Math.round(liveBaselineM || 0)} m · ${(liveBearingAngleDeg || 0).toFixed(1)}°) — align nose within ${this.coneDeg}° (${pointingAngleDeg.toFixed(1)}° off-axis).`
          }
        }
      } else {
        this.holdTicks = 0
        this.acquiringSiteId = null
      }
    }

    // 2. Close-orbit inspection for any located site in the current sector.
    const sectorSites = getSitesForSector(sectorIndex)
    for (let i = 0; i < sectorSites.length; i++) {
      const s = sectorSites[i]
      const prog = this.sites.get(s.id)
      if (prog.state === 'located') {
        this._tickInspection(s, prog, flight, sectorRocks, timeSec)
      }
    }

    return this._tickEvents
  }

  /**
   * Idempotent filing of recorded discoveries at a dockable station.
   * Commits receipt + worldDelta + reward hint atomically once.
   * Repeat calls return the original receipt(s) with no duplicate entries.
   */
  fileAtStation(stationId, specificSiteId = null) {
    const station = getStationById(stationId)
    if (!station) {
      return {
        ok: false,
        reason: 'unknown-station',
        stationId,
        committed: [],
        receipts: [],
        receiptId: null,
        deltas: [],
        hints: []
      }
    }

    const candidates = specificSiteId
      ? (getSiteById(specificSiteId) ? [getSiteById(specificSiteId)] : [])
      : EXPEDITION_DATA.sites

    const recordedSites = candidates.filter(s => this.sites.get(s.id).state === 'recorded')

    if (recordedSites.length === 0) {
      // Idempotent return of previously filed receipts (for specific site or this station).
      const alreadyFiled = candidates.filter(s => {
        const p = this.sites.get(s.id)
        if (p.state !== 'filed') return false
        return specificSiteId ? true : (p.filedAtStation === station.id || s.dockId === station.id)
      })
      if (alreadyFiled.length > 0) {
        const existingReceipts = alreadyFiled.map(s => this.sites.get(s.id).receiptId || s.commitId)
        const existingDeltas = alreadyFiled.map(s => s.effect)
        const existingHints = alreadyFiled.map(s => s.rewardHint).filter(Boolean)
        return {
          ok: true,
          idempotent: true,
          alreadyFiled: true,
          stationId: station.id,
          committed: [],
          receipts: existingReceipts,
          receiptId: existingReceipts[0] || null,
          deltas: existingDeltas,
          hints: existingHints,
          finale: this.getFinaleStatus()
        }
      }

      return {
        ok: false,
        reason: 'nothing-recorded',
        stationId: station.id,
        committed: [],
        receipts: [],
        receiptId: null,
        deltas: [],
        hints: [],
        finale: this.getFinaleStatus()
      }
    }

    const committed = []
    const newReceipts = []
    const newDeltas = []
    const newHints = []

    for (const site of recordedSites) {
      const progress = this.sites.get(site.id)
      progress.state = 'filed'
      progress.receiptId = site.commitId
      progress.filedAtStation = station.id
      progress.filedTick = this.worldTick

      if (!this.receipts.includes(site.commitId)) {
        this.receipts.push(site.commitId)
      }
      if (site.effect && !this.worldDeltas.includes(site.effect)) {
        this.worldDeltas.push(site.effect)
      }
      // Hints reveal destination leads without awarding the hinted discovery.
      if (site.rewardHint && !this.hints.includes(site.rewardHint)) {
        this.hints.push(site.rewardHint)
      }

      committed.push(site.id)
      newReceipts.push(site.commitId)
      newDeltas.push(site.effect)
      if (site.rewardHint) newHints.push(site.rewardHint)

      this._emit('echo-filed', site.id, {
        stationId: station.id,
        siteId: site.id,
        siteName: site.name,
        receiptId: site.commitId,
        delta: site.effect,
        hint: site.rewardHint
      })
    }

    if (this.selectedSiteId && committed.includes(this.selectedSiteId)) {
      const filedSite = getSiteById(this.selectedSiteId)
      const secSites = getSitesForSector(filedSite ? filedSite.sectorIndex : station.sectorIndex)
      const nextMain = secSites.find(s => s.main && this.sites.get(s.id)?.state !== 'filed')
      const nextAny = secSites.find(s => this.sites.get(s.id)?.state !== 'filed')
      if (nextMain || nextAny) {
        this.selectedSiteId = (nextMain || nextAny).id
        this.holdTicks = 0
        this.acquiringSiteId = null
        this.lastRejectReason = null
      }
    }

    this.revision++
    this.lastAnchor = { id: station.id, kind: 'docked', sector: station.sectorId }

    const finale = this.getFinaleStatus()
    if (finale.mainAvailable && !this.finaleMainUnlocked) {
      this.finaleMainUnlocked = true
      this._emit('echo-finale', EXPEDITION_DATA.finale.dock, {
        tier: 'main',
        available: true,
        atMeridian: station.id === EXPEDITION_DATA.finale.dock,
        receipts: this.receipts.slice()
      })
    }
    if (finale.alternateAvailable && !this.finaleAlternateUnlocked) {
      this.finaleAlternateUnlocked = true
      this._emit('echo-finale', EXPEDITION_DATA.finale.dock, {
        tier: 'alternate',
        available: true,
        atMeridian: station.id === EXPEDITION_DATA.finale.dock,
        receipts: this.receipts.slice()
      })
    }

    this.hintText = finale.alternateAvailable
      ? 'All nine discoveries filed — return to Meridian for the alternate return replay.'
      : finale.mainAvailable
        ? 'Three critical paths filed — return to Meridian to align the receiver.'
        : `Filed at ${station.name} (${newReceipts.join(', ')}).`

    return {
      ok: true,
      idempotent: false,
      alreadyFiled: false,
      stationId: station.id,
      committed,
      receipts: newReceipts,
      receiptId: newReceipts[0] || null,
      deltas: newDeltas,
      hints: newHints,
      finale
    }
  }

  getFinaleStatus() {
    const needed = EXPEDITION_DATA.finale.needs
    let mainFiledCount = 0
    for (const id of needed) {
      if (this.sites.get(id)?.state === 'filed') mainFiledCount++
    }
    let totalFiledCount = 0
    for (const prog of this.sites.values()) {
      if (prog.state === 'filed') totalFiledCount++
    }

    const mainRequired = needed.length
    const alternateRequired = EXPEDITION_DATA.finale.alternateCount
    const mainAvailable = mainFiledCount >= mainRequired
    const alternateAvailable = totalFiledCount >= alternateRequired
    const hasFlightRibbon = this.ribbon.length > 0

    return Object.freeze({
      dockId: EXPEDITION_DATA.finale.dock,
      mainRequired,
      mainFiledCount,
      mainAvailable,
      alternateRequired,
      totalFiledCount,
      alternateAvailable,
      mainCompleted: this.finaleMainCompleted,
      alternateCompleted: this.finaleAlternateCompleted,
      mode: alternateAvailable ? 'alternate' : mainAvailable ? 'main' : 'locked',
      hasFlightRibbon,
      reconstructedFromSurveys: !hasFlightRibbon
    })
  }

  /**
   * Builds the finale flight replay ribbon from recorded 5 Hz flight poses, or
   * substitutes a clearly marked reconstruction from saved survey positions if
   * the ribbon is unavailable (e.g. after a save migration).
   */
  buildFinaleReplay() {
    if (this.ribbon.length > 0) {
      return {
        reconstructed: false,
        label: 'Recorded Arclight 07 flight ribbon (5 Hz)',
        points: this.ribbon.map(pt => ({
          sector: pt.sector,
          sectorId: pt.sectorId,
          t: pt.t,
          tick: pt.tick,
          pos: [...pt.pos]
        }))
      }
    }

    // Fallback reconstruction from saved survey bearings/fixes and station positions.
    const points = []
    let t = 0
    for (const site of EXPEDITION_DATA.sites) {
      const prog = this.sites.get(site.id)
      if (!prog || prog.state !== 'filed') continue
      if (prog.bearings.length > 0) {
        for (const b of prog.bearings) {
          const wp = siteFrameToWorldPos(b.origin, b.frame, 0, new Vector3())
          points.push({
            sector: site.sectorIndex,
            sectorId: site.sectorId,
            t,
            tick: b.tick || 0,
            pos: [wp.x, wp.y, wp.z]
          })
          t += 5
        }
      }
      const sitePos = resolveEntityWorldPos(site, 0, new Vector3())
      points.push({
        sector: site.sectorIndex,
        sectorId: site.sectorId,
        t,
        tick: prog.filedTick || 0,
        pos: [sitePos.x, sitePos.y, sitePos.z]
      })
      t += 5
    }

    return {
      reconstructed: true,
      label: 'Reconstructed return path from saved survey records',
      points
    }
  }

  /**
   * Activates the Meridian finale replay once 3 main receipts (or all 9 receipts) are filed.
   */
  triggerFinale(stationId = EXPEDITION_DATA.finale.dock) {
    if (stationId !== EXPEDITION_DATA.finale.dock) {
      return { ok: false, reason: 'wrong-station', requiredDock: EXPEDITION_DATA.finale.dock }
    }
    const status = this.getFinaleStatus()
    if (!status.mainAvailable) {
      return { ok: false, reason: 'insufficient-receipts', status }
    }

    const tier = status.alternateAvailable ? 'alternate' : 'main'
    const replay = this.buildFinaleReplay()
    let newlyCompleted = false
    if (!this.finaleMainCompleted) {
      this.finaleMainCompleted = true
      newlyCompleted = true
    }
    if (tier === 'alternate' && !this.finaleAlternateCompleted) {
      this.finaleAlternateCompleted = true
      newlyCompleted = true
    }

    if (newlyCompleted) {
      this.revision++
    }
    this._emit('echo-finale', stationId, {
      tier,
      completed: true,
      replay: !newlyCompleted,
      reconstructed: replay.reconstructed,
      pointCount: replay.points.length
    })

    return {
      ok: true,
      tier,
      reconstructedFromSurveys: replay.reconstructed,
      replay,
      status: this.getFinaleStatus()
    }
  }

  /**
   * Exposes a read-only presentation snapshot for HUD, 3D Echo cyberspace overlay,
   * and spatial audio.
   */
  getSnapshot(flight, timeSec = 0, rockCatalog = null) {
    const sectorIndex = flight?.sector ?? 0
    const selectedSite = this._resolveSelectedSiteForSector(sectorIndex)
    const selectedProg = selectedSite ? this.sites.get(selectedSite.id) : null
    const sectorSites = getSitesForSector(sectorIndex)

    let homingStrength = 0
    let stereoPan = 0
    let pointingAngleDeg = 180
    let inCone = false
    let occluded = this._lastOccluded
    let rangeM = 0
    let relSpeedMps = 0
    let baselineM = null
    let bearingAngleDeg = null
    let uncertaintyEllipsoid = null

    if (selectedSite && flight?.pos && flight?.q) {
      const sitePos = resolveEntityWorldPos(selectedSite, timeSec, _snapSitePos)
      _snapToSite.subVectors(sitePos, flight.pos)
      rangeM = _snapToSite.length()
      if (rangeM > 1e-6) {
        _snapDirWorld.copy(_snapToSite).divideScalar(rangeM)
      } else {
        _snapDirWorld.set(0, 0, -1)
      }

      if (flight.vel) {
        const siteVel = resolveEntityWorldVelocity(selectedSite, timeSec, _snapSiteVel)
        relSpeedMps = _snapRelVel.subVectors(flight.vel, siteVel).length()
      }

      if (rockCatalog) {
        const sectorRocks = resolveSectorRocks(rockCatalog, sectorIndex)
        occluded = !checkLineOfSight(flight.pos, sitePos, sectorRocks).clear
      }

      _snapInvQ.copy(flight.q).invert()
      _snapLocalDir.copy(_snapDirWorld).applyQuaternion(_snapInvQ).normalize()
      stereoPan = clamp(_snapLocalDir.x, -1, 1)
      pointingAngleDeg = Math.acos(clamp(-_snapLocalDir.z, -1, 1)) * RAD2DEG
      inCone = pointingAngleDeg <= this.coneDeg

      const alignForward = Math.max(0, -_snapLocalDir.z)
      const coneBoost = inCone ? 0.32 * (1 - pointingAngleDeg / this.coneDeg) : 0
      const distFactor = clamp(1 / (1 + rangeM / 18000), 0.15, 1)
      const occFactor = occluded ? 0.12 : 1
      homingStrength = clamp((alignForward * alignForward * 0.72 + coneBoost) * distFactor * occFactor, 0, 1)

      if (selectedProg.state === 'one_bearing' && selectedProg.bearings.length > 0) {
        const b0 = selectedProg.bearings[0]
        worldToSiteFramePos(flight.pos, selectedSite.frame, timeSec, _snapOriginFrame)
        worldToSiteFrameDir(_snapDirWorld, selectedSite.frame, timeSec, _snapDirFrame)
        baselineM = _snapOriginFrame.distanceTo(b0.origin)
        bearingAngleDeg = Math.acos(clamp(_snapDirFrame.dot(b0.dir), -1, 1)) * RAD2DEG
      }

      // Uncertainty ellipsoid geometry for cyberspace rendering.
      if (selectedProg.state === 'available') {
        const radiusM = Math.max(800, rangeM * 0.35)
        uncertaintyEllipsoid = {
          center: sitePos.toArray(),
          radiusM,
          semiMajorM: radiusM,
          semiMinorM: radiusM,
          majorAxis: _snapDirWorld.toArray(),
          suggestedMoveDir: null
        }
      } else if (selectedProg.state === 'one_bearing' && selectedProg.bearings.length > 0) {
        const b0 = selectedProg.bearings[0]
        const rayOrigin = siteFrameToWorldPos(b0.origin, b0.frame, timeSec, _snapRayOrigin)
        const rayDir = siteFrameToWorldDir(b0.dir, b0.frame, timeSec, _snapRayDir)
        const estDist = Math.max(1500, rayOrigin.distanceTo(sitePos))
        _snapCenter.copy(rayOrigin).addScaledVector(rayDir, estDist)
        _snapLateral.crossVectors(rayDir, Y_AXIS)
        if (_snapLateral.lengthSq() < 1e-4) _snapLateral.set(1, 0, 0)
        _snapLateral.normalize()
        uncertaintyEllipsoid = {
          center: _snapCenter.toArray(),
          radiusM: estDist * 0.45,
          semiMajorM: estDist * 0.55,
          semiMinorM: Math.max(240, b0.uncertaintyM * 6),
          majorAxis: rayDir.toArray(),
          suggestedMoveDir: _snapLateral.toArray()
        }
      } else if (selectedProg.state === 'located' && selectedProg.fix) {
        const fixWorld = siteFrameToWorldPos(selectedProg.fix.point, selectedProg.fix.frame, timeSec, _snapFixWorld)
        const rad = Math.max(25, selectedProg.fix.uncertaintyM)
        uncertaintyEllipsoid = {
          center: fixWorld.toArray(),
          radiusM: rad,
          semiMajorM: rad * 1.25,
          semiMinorM: rad * 0.75,
          majorAxis: _snapDirWorld.toArray(),
          suggestedMoveDir: null
        }
      } else {
        uncertaintyEllipsoid = {
          center: sitePos.toArray(),
          radiusM: 0,
          semiMajorM: 0,
          semiMinorM: 0,
          majorAxis: [0, 1, 0],
          suggestedMoveDir: null
        }
      }
    }

    if (this._surfaceReceiverActive) {
      homingStrength = 1
      occluded = false
    }

    // Active bearing rays for selected site and up to two secondary leads in current sector.
    const bearingRays = []
    for (let i = 0; i < sectorSites.length; i++) {
      const s = sectorSites[i]
      const prog = this.sites.get(s.id)
      const siteWorld = resolveEntityWorldPos(s, timeSec, _snapSiteWorld)
      for (let bi = 0; bi < prog.bearings.length; bi++) {
        const b = prog.bearings[bi]
        const originWorld = siteFrameToWorldPos(b.origin, b.frame, timeSec, _snapRayOrigin)
        const dirWorld = siteFrameToWorldDir(b.dir, b.frame, timeSec, _snapRayDir)
        const lengthM = prog.fix
          ? originWorld.distanceTo(siteFrameToWorldPos(prog.fix.point, prog.fix.frame, timeSec, _snapFixWorld))
          : Math.max(4000, originWorld.distanceTo(siteWorld) * 1.1)
        bearingRays.push({
          siteId: s.id,
          index: bi,
          selected: selectedSite ? s.id === selectedSite.id : false,
          origin: originWorld.toArray(),
          dir: dirWorld.toArray(),
          lengthM,
          tick: b.tick,
          uncertaintyM: b.uncertaintyM
        })
      }
    }

    const summarizeSite = s => {
      const p = this.sites.get(s.id)
      const wp = resolveEntityWorldPos(s, timeSec, _snapSiteWorld)
      return {
        id: s.id,
        name: s.name,
        sectorId: s.sectorId,
        sectorIndex: s.sectorIndex,
        main: s.main,
        optional: s.optional,
        state: p.state,
        bearingCount: p.bearings.length,
        inspectProgress: clamp(p.inspection.arcRad / this.inspectArcRad, 0, 1),
        effect: s.effect,
        receiptId: p.receiptId,
        worldPos: wp.toArray()
      }
    }

    return Object.freeze({
      active: this.active,
      scanPulse: this.scanPulse,
      selectedSiteId: selectedSite?.id || null,
      selectedSiteName: selectedSite?.name || null,
      selectedState: selectedProg?.state || null,
      holdTicks: this.holdTicks,
      holdRequired: this.holdTicksRequired,
      holdProgress: clamp(this.holdTicks / this.holdTicksRequired, 0, 1),
      inspectProgress: selectedProg ? clamp(selectedProg.inspection.arcRad / this.inspectArcRad, 0, 1) : 0,
      inspectArcDeg: selectedProg ? selectedProg.inspection.arcRad * RAD2DEG : 0,
      inspectDistanceM: this.inspectDistanceM,
      inspectSpeedMps: this.inspectSpeedMps,
      inspectInZone: Boolean(selectedProg?.inspection?.inZone),
      baselineM,
      baselineRequiredM: this.minimumBaselineM,
      bearingAngleDeg,
      minAngleDeg: this.minimumAngleDeg,
      maxAngleDeg: this.maximumAngleDeg,
      relSpeedMps,
      surfaceReceiverActive: this._surfaceReceiverActive,
      surfaceReceiverReady: this._surfaceReceiverReady,
      homingStrength,
      stereoPan,
      pointingAngleDeg,
      inCone,
      occluded,
      rangeM,
      bearingRays: Object.freeze(bearingRays),
      uncertaintyEllipsoid,
      hintText: this.hintText,
      lastRejectReason: this.lastRejectReason,
      worldDeltas: Object.freeze([...this.worldDeltas]),
      receipts: Object.freeze([...this.receipts]),
      hints: Object.freeze([...this.hints]),
      finale: this.getFinaleStatus(),
      sites: Object.freeze(sectorSites.map(summarizeSite)),
      allSites: Object.freeze(EXPEDITION_DATA.sites.map(summarizeSite)),
      ribbonCount: this.ribbon.length,
      maxRibbonPoints: this.maxRibbonPoints
    })
  }

  /**
   * Serializes stable expedition progress to the arclight.voyage v1 schema
   * documented in docs/05-CONTENT.md (zero DOM/GPU/runtime handles).
   */
  serialize(context = {}) {
    const signals = {}
    for (const [siteId, prog] of this.sites.entries()) {
      if (
        prog.state === 'available' &&
        prog.bearings.length === 0 &&
        prog.inspection.arcRad === 0
      ) {
        continue
      }
      const entry = { state: prog.state }
      if (prog.bearings.length > 0) {
        entry.bearings = prog.bearings.map(b => ({
          origin: b.origin.toArray(),
          dir: b.dir.toArray(),
          frame: b.frame,
          tick: b.tick,
          timeSec: b.timeSec,
          uncertaintyM: b.uncertaintyM
        }))
      }
      if (prog.fix) {
        entry.fix = {
          point: prog.fix.point.toArray(),
          frame: prog.fix.frame,
          residualM: prog.fix.residualM,
          angleDeg: prog.fix.angleDeg,
          baselineM: prog.fix.baselineM,
          s: prog.fix.s,
          t: prog.fix.t,
          uncertaintyM: prog.fix.uncertaintyM,
          tick: prog.fix.tick
        }
      }
      if (prog.inspection.arcRad > 0) {
        entry.inspectionArcRad = prog.inspection.arcRad
      }
      if (prog.receiptId) entry.receiptId = prog.receiptId
      if (prog.filedAtStation) entry.filedAtStation = prog.filedAtStation
      if (prog.filedTick != null) entry.filedTick = prog.filedTick
      if (prog.standoffPos) entry.standoffPos = prog.standoffPos.toArray()
      signals[siteId] = entry
    }

    const vessel = context.vessel
      ? {
          hull: context.vessel.hull || 'arclight-07',
          charge: Number.isFinite(context.vessel.charge) ? context.vessel.charge : 1,
          assist: context.vessel.assist !== false
        }
      : { hull: 'arclight-07', charge: 1, assist: true }

    const anchor = context.anchor
      ? {
          id: String(context.anchor.id || 'kepler'),
          kind: String(context.anchor.kind || 'space'),
          sector: String(context.anchor.sector || 'kepler')
        }
      : { ...this.lastAnchor }

    return {
      format: VOYAGE_FORMAT,
      schema: VOYAGE_SCHEMA,
      content: EXPEDITION_DATA.contentId,
      generator: 1,
      slot: String(context.slot || this.slot || 'pilot-01'),
      revision: this.revision,
      worldTick: this.worldTick,
      anchor,
      vessel,
      signals,
      receipts: [...this.receipts],
      deltas: [...this.worldDeltas],
      hints: [...this.hints],
      finale: {
        mainCompleted: this.finaleMainCompleted,
        alternateCompleted: this.finaleAlternateCompleted
      },
      ribbon: this.ribbon.map(pt => ({
        sector: pt.sector,
        sectorId: pt.sectorId,
        t: pt.t,
        tick: pt.tick,
        pos: [...pt.pos]
      }))
    }
  }

  /**
   * Validates and hydrates an arclight.voyage v1 save snapshot.
   * Rejects malformed or future-schema saves without corrupting current state.
   */
  hydrate(saved) {
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) {
      throw new Error('Invalid voyage save payload')
    }
    if (saved.format !== VOYAGE_FORMAT) {
      throw new Error(`Unsupported voyage format: ${saved.format}`)
    }
    if (saved.schema !== VOYAGE_SCHEMA) {
      throw new Error(`Unsupported voyage schema version: ${saved.schema}`)
    }

    const nextSites = new Map()
    for (const site of EXPEDITION_DATA.sites) {
      nextSites.set(site.id, createInitialSiteProgress(site))
    }

    const nextReceipts = []
    const nextDeltas = []
    const nextHints = []

    const addUnique = (arr, val) => {
      if (typeof val === 'string' && val.trim() && !arr.includes(val)) {
        arr.push(val)
      }
    }

    if (Array.isArray(saved.receipts)) {
      for (const r of saved.receipts) addUnique(nextReceipts, r)
    }
    if (Array.isArray(saved.deltas)) {
      for (const d of saved.deltas) addUnique(nextDeltas, d)
    }
    if (Array.isArray(saved.hints)) {
      for (const h of saved.hints) addUnique(nextHints, h)
    }

    if (saved.signals && typeof saved.signals === 'object' && !Array.isArray(saved.signals)) {
      for (const [siteId, rawSig] of Object.entries(saved.signals)) {
        if (!Object.prototype.hasOwnProperty.call(saved.signals, siteId)) continue
        const site = getSiteById(siteId)
        if (!site || !rawSig || typeof rawSig !== 'object') continue

        const state = VALID_STATES.has(rawSig.state) ? rawSig.state : 'available'
        const prog = nextSites.get(site.id)
        prog.state = state

        if (Array.isArray(rawSig.bearings)) {
          for (const rb of rawSig.bearings.slice(0, 2)) {
            const origin = toVec3(rb?.origin, new Vector3())
            const dir = toVec3(rb?.dir, new Vector3())
            if (!origin || !dir || dir.lengthSq() < 1e-12) continue
            prog.bearings.push({
              origin,
              dir: dir.normalize(),
              frame: typeof rb.frame === 'string' ? rb.frame : site.frame,
              tick: Number.isFinite(rb.tick) ? rb.tick : 0,
              timeSec: Number.isFinite(rb.timeSec) ? rb.timeSec : 0,
              uncertaintyM: Number.isFinite(rb.uncertaintyM) && rb.uncertaintyM > 0 ? rb.uncertaintyM : 35
            })
          }
        }

        if (rawSig.fix && typeof rawSig.fix === 'object') {
          const pt = toVec3(rawSig.fix.point, new Vector3())
          if (pt) {
            const frame = typeof rawSig.fix.frame === 'string' ? rawSig.fix.frame : site.frame
            prog.fix = {
              point: pt,
              worldPoint: siteFrameToWorldPos(pt, frame, 0, new Vector3()),
              frame,
              residualM: Number.isFinite(rawSig.fix.residualM) ? rawSig.fix.residualM : 0,
              angleDeg: Number.isFinite(rawSig.fix.angleDeg) ? rawSig.fix.angleDeg : 0,
              baselineM: Number.isFinite(rawSig.fix.baselineM) ? rawSig.fix.baselineM : 0,
              s: Number.isFinite(rawSig.fix.s) ? rawSig.fix.s : 0,
              t: Number.isFinite(rawSig.fix.t) ? rawSig.fix.t : 0,
              uncertaintyM: Number.isFinite(rawSig.fix.uncertaintyM) ? rawSig.fix.uncertaintyM : 35,
              tick: Number.isFinite(rawSig.fix.tick) ? rawSig.fix.tick : 0
            }
          }
        }

        if (Number.isFinite(rawSig.inspectionArcRad) && rawSig.inspectionArcRad >= 0) {
          prog.inspection.arcRad = rawSig.inspectionArcRad
        }
        if (typeof rawSig.receiptId === 'string') prog.receiptId = rawSig.receiptId
        if (typeof rawSig.filedAtStation === 'string') prog.filedAtStation = rawSig.filedAtStation
        if (Number.isFinite(rawSig.filedTick)) prog.filedTick = rawSig.filedTick
        const standoff = toVec3(rawSig.standoffPos, new Vector3())
        if (standoff) prog.standoffPos = standoff

        if (state === 'filed') {
          prog.receiptId = prog.receiptId || site.commitId
          prog.filedAtStation = prog.filedAtStation || site.dockId
          addUnique(nextReceipts, prog.receiptId)
          addUnique(nextDeltas, site.effect)
          if (site.rewardHint) addUnique(nextHints, site.rewardHint)
        }
      }
    }

    // Reconcile receipts -> filed site states for minimal saves.
    for (const site of EXPEDITION_DATA.sites) {
      if (nextReceipts.includes(site.commitId)) {
        const prog = nextSites.get(site.id)
        prog.state = 'filed'
        prog.receiptId = site.commitId
        prog.filedAtStation = prog.filedAtStation || site.dockId
        addUnique(nextDeltas, site.effect)
        if (site.rewardHint) addUnique(nextHints, site.rewardHint)
      }
    }

    const nextRibbon = []
    if (Array.isArray(saved.ribbon)) {
      for (const rpt of saved.ribbon) {
        const p = toVec3(rpt?.pos, new Vector3())
        if (!p) continue
        const secIdx = Number.isInteger(rpt.sector) && rpt.sector >= 0 && rpt.sector < EXPEDITION_DATA.sectors.length
          ? rpt.sector
          : 0
        nextRibbon.push({
          sector: secIdx,
          sectorId: getSectorIdForIndex(secIdx),
          t: Number.isFinite(rpt.t) ? rpt.t : 0,
          tick: Number.isFinite(rpt.tick) ? rpt.tick : 0,
          pos: [p.x, p.y, p.z]
        })
      }
    }

    // Commit validated state atomically.
    this.sites = nextSites
    this.receipts = nextReceipts
    this.worldDeltas = nextDeltas
    this.hints = nextHints
    this.ribbon = nextRibbon
    if (this.ribbon.length > this.maxRibbonPoints) {
      this._decimateRibbon()
    }

    this.slot = typeof saved.slot === 'string' && saved.slot.trim() ? saved.slot : this.slot
    this.revision = Number.isInteger(saved.revision) && saved.revision >= 0 ? saved.revision : 0
    this.worldTick = Number.isInteger(saved.worldTick) && saved.worldTick >= 0 ? saved.worldTick : 0
    if (saved.anchor && typeof saved.anchor === 'object') {
      this.lastAnchor = {
        id: String(saved.anchor.id || 'kepler'),
        kind: String(saved.anchor.kind || 'space'),
        sector: String(saved.anchor.sector || 'kepler')
      }
    }

    this.finaleMainCompleted = Boolean(saved.finale?.mainCompleted)
    this.finaleAlternateCompleted = Boolean(saved.finale?.alternateCompleted)
    const fin = this.getFinaleStatus()
    this.finaleMainUnlocked = fin.mainAvailable
    this.finaleAlternateUnlocked = fin.alternateAvailable

    this.holdTicks = 0
    this.acquiringSiteId = null
    this.lastRejectReason = null
    this._surfaceReceiverActive = false
    this._surfaceReceiverReady = false

    return true
  }
}
