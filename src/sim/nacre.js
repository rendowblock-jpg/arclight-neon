import { Vector3, Quaternion, MathUtils } from 'three'
import {
  NACRE_SECTOR_INDEX,
  NACRE_CENTER,
  NACRE_RADIUS,
  NACRE_ROT_SPEED,
  NACRE_HANDOVER_ALT,
  NACRE_SURFACE_GRAVITY,
  NACRE_SAFE_SLOPE_DEG,
  NACRE_ANCHORS,
  sampleNacreHeight,
  sampleNacreSurface,
  nacreLocalToSector,
  sectorToNacreLocal
} from '../world/nacre-terrain.js'

// Landing gear, envelope, and assisted descent constants.
export const GEAR_AUTO_DEPLOY_ALT = 140
export const GEAR_AUTO_RETRACT_ALT = 180
export const GEAR_DEPLOY_RATE = 0.75 // full extend/retract in ~1.33 s
export const GEAR_CLEARANCE_DEPLOYED = 3.2
export const GEAR_CLEARANCE_RETRACTED = 2.1
export const TOUCHDOWN_MIN_GEAR_DEPLOY = 0.7
export const TOUCHDOWN_MAX_SINK_MPS = 8
export const TOUCHDOWN_MAX_LATERAL_MPS = 6
export const ASSIST_DESCENT_MPS = 4.5
export const ASSIST_FLARE_MPS = 1.5
export const LIFTOFF_INPUT_THRESHOLD = 0.1

const HANDOVER_BLEND_SPAN = 350 // smooth C1 transition band [1450 m, 1800 m]
const TERRAIN_MAX_HEIGHT_BOUND = 220
const CONTACT_SKIN = 0.004
const MAX_SUB_CONTACTS = 4
const REBOUND_RESTITUTION = 0.42
const RESTING_GEAR_COMPRESSION = 0.32

const Y_AXIS = Object.freeze(new Vector3(0, 1, 0))
const RIM_UNIT_DIR = NACRE_ANCHORS['rim-pad'].unitDir
const BASIN_UNIT_DIR = NACRE_ANCHORS['shadow-basin'].unitDir

// Module-scoped scratch objects to avoid per-tick GC pressure.
const _surfNormal = new Vector3()
const _p0 = new Vector3()
const _p1 = new Vector3()
const _curP0 = new Vector3()
const _curP1 = new Vector3()
const _lp0 = new Vector3()
const _lp1 = new Vector3()
const _seg = new Vector3()
const _closest = new Vector3()
const _probe = new Vector3()
const _hitLocal = new Vector3()
const _hitDirLocal = new Vector3()
const _hitPosSector = new Vector3()
const _hitUpSector = new Vector3()
const _hitNormalSector = new Vector3()
const _hitVSurface = new Vector3()
const _finalLocal = new Vector3()
const _finalLocalDir = new Vector3()
const _relPos = new Vector3()
const _localPos = new Vector3()
const _localDir = new Vector3()
const _localUp = new Vector3()
const _vSurface = new Vector3()
const _vRel = new Vector3()
const _vTan = new Vector3()
const _vNorm = new Vector3()
const _vRelNew = new Vector3()
const _velBefore = new Vector3()
const _dv = new Vector3()
const _expectedPos = new Vector3()
const _landedLocalPos = new Vector3()
const _normalSector = new Vector3()
const _padDirSector = new Vector3()
const _horizDir = new Vector3()
const _desiredVel = new Vector3()
const _shipUp = new Vector3()
const _shipRight = new Vector3()
const _tmp = new Vector3()
const _spinQ = new Quaternion()
const _alignQ = new Quaternion()
const _targetQ = new Quaternion()

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x)
const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x)
const smoothstep = (e0, e1, x) => {
  const t = clamp01((x - e0) / (e1 - e0))
  return t * t * (3 - 2 * t)
}

function getClearance(gearDeploy) {
  return MathUtils.lerp(GEAR_CLEARANCE_RETRACTED, GEAR_CLEARANCE_DEPLOYED, clamp01(gearDeploy))
}

function surfaceArcDistanceM(localDir, anchorUnitDir) {
  const dot = clamp(
    localDir.x * anchorUnitDir.x + localDir.y * anchorUnitDir.y + localDir.z * anchorUnitDir.z,
    -1,
    1
  )
  return Math.acos(dot) * NACRE_RADIUS
}

/**
 * Tangential sector velocity of Nacre's rotating frame at `sectorPos`: omega x (pos - NACRE_CENTER).
 * Matches `nacreLocalToSector()` right-handed rotation around +Y at +NACRE_ROT_SPEED rad/s.
 */
function surfaceVelocityAt(sectorPos, out) {
  const rx = sectorPos.x - NACRE_CENTER.x
  const rz = sectorPos.z - NACRE_CENTER.z
  return out.set(NACRE_ROT_SPEED * rz, 0, -NACRE_ROT_SPEED * rx)
}

/**
 * Pure rotation of a direction/normal vector from Nacre body-fixed coordinates to Umbra sector space.
 */
function rotateLocalVecToSector(localVec, timeSec, out) {
  const ang = timeSec * NACRE_ROT_SPEED
  const c = Math.cos(ang)
  const s = Math.sin(ang)
  const x = localVec.x
  const y = localVec.y
  const z = localVec.z
  return out.set(x * c + z * s, y, -x * s + z * c)
}

/**
 * Shortest-arc alignment of ship local +Y to `targetUp` (unit vector) capped at `maxAngleRad`.
 * Safe for exact alignment and 180-deg antipodal inversion (zero NaN).
 */
function alignUpQuaternion(q, targetUp, maxAngleRad) {
  if (maxAngleRad <= 0) return
  _shipUp.set(0, 1, 0).applyQuaternion(q)
  const dot = clamp(_shipUp.dot(targetUp), -1, 1)
  if (dot > 0.999999) return
  if (dot < -0.9999) {
    _shipRight.set(1, 0, 0).applyQuaternion(q).normalize()
    _alignQ.setFromAxisAngle(_shipRight, Math.PI)
  } else {
    _alignQ.setFromUnitVectors(_shipUp, targetUp)
  }
  _targetQ.copy(_alignQ).multiply(q).normalize()
  q.rotateTowards(_targetQ, maxAngleRad).normalize()
}

/**
 * Computes signed clearance above Nacre terrain + hull/gear clearance at body-fixed `localPos`.
 */
function terrainClearancePhi(localPos, clearance) {
  const r = localPos.length()
  if (r < 1e-4) return -(NACRE_RADIUS + clearance)
  const invR = 1 / r
  const h = sampleNacreHeight(localPos.x * invR, localPos.y * invR, localPos.z * invR)
  return r - (NACRE_RADIUS + h + clearance)
}

/**
 * Swept terrain contact solver along body-fixed segment [lp0 -> lp1].
 * Returns { s, overlap } for earliest intersection where phi(s) <= 0, or null when clear.
 */
function sweepNacreLocalSegment(lp0, lp1, clearance) {
  const bound = NACRE_RADIUS + TERRAIN_MAX_HEIGHT_BOUND + clearance
  _seg.subVectors(lp1, lp0)
  const segLenSq = _seg.lengthSq()
  let sClosest = 0
  if (segLenSq > 1e-12) {
    sClosest = clamp(-lp0.dot(_seg) / segLenSq, 0, 1)
  }
  _closest.copy(lp0).addScaledVector(_seg, sClosest)
  if (_closest.lengthSq() > bound * bound) return null

  const phi0 = terrainClearancePhi(lp0, clearance)
  if (phi0 <= 0) {
    return { s: 0, overlap: true, phi0 }
  }

  const segLen = Math.sqrt(segLenSq)
  if (segLen < 1e-9) return null

  // Sample densely enough (<= 2 m) that sharp crater rims cannot be tunneled even at BOOST.
  const steps = Math.max(4, Math.min(64, Math.ceil(segLen / 2.0)))
  let prevS = 0
  for (let i = 1; i <= steps; i++) {
    const s = i / steps
    _probe.lerpVectors(lp0, lp1, s)
    if (terrainClearancePhi(_probe, clearance) <= 0) {
      let lo = prevS
      let hi = s
      for (let k = 0; k < 14; k++) {
        const mid = (lo + hi) * 0.5
        _probe.lerpVectors(lp0, lp1, mid)
        if (terrainClearancePhi(_probe, clearance) <= 0) hi = mid
        else lo = mid
      }
      return { s: hi, overlap: false, phi0 }
    }
    prevS = s
  }

  return null
}

/**
 * Headless continuous Orbit-to-Surface Nacre Gravity, Rotating Frame & Landing Gear Controller.
 */
export class NacreFlightController {
  constructor(options = {}) {
    this.onEvent = typeof options.onEvent === 'function' ? options.onEvent : null
    this.reset()
  }

  reset() {
    this.gearDeploy = 0
    this.gearCompression = 0
    this.gearOverride = null // null = auto (< 140 m AGL), true = forced deployed, false = forced retracted
    this.landed = false
    this.padId = null
    this.landedLocalDir = new Vector3(0, 1, 0)
    this.landedSurfaceRadiusM = NACRE_RADIUS
    this.landedSurfaceSlopeDeg = 0
    this.landedSurfaceNormalLocal = new Vector3(0, 1, 0)
    this.landedBiome = null
    this.landingAssist = false
    this._assistPhase = null
    this.targetPadId = 'rim-pad'
    this.dustIntensity = 0
    this._touchdownDustBurst = 0
    this._liftoffGrace = 0
    this._alertCooldown = 0
    this._warnTimer = 0
    this._latchedWarning = null
    this._latchedSlopeWarning = false
    this._latchedSinkWarning = false
    this._prevPos = null
    this._prevVel = new Vector3()
    this._prevSpeed = 0
    this._lastFlightTickIndex = null
    this._lastSector = null
    this._lastTimeSec = null
    this._lastLocalDir = null
    this._lastSnapshot = this._makeInactiveSnapshot()
  }

  cloneState() {
    return {
      gearDeploy: this.gearDeploy,
      gearCompression: this.gearCompression,
      gearOverride: this.gearOverride,
      landed: this.landed,
      padId: this.padId,
      landedLocalDir: this.landedLocalDir.toArray(),
      landedSurfaceRadiusM: this.landedSurfaceRadiusM,
      landedSurfaceSlopeDeg: this.landedSurfaceSlopeDeg,
      landedSurfaceNormalLocal: this.landedSurfaceNormalLocal.toArray(),
      landedBiome: this.landedBiome,
      landingAssist: this.landingAssist,
      _assistPhase: this._assistPhase,
      targetPadId: this.targetPadId,
      dustIntensity: this.dustIntensity,
      _touchdownDustBurst: this._touchdownDustBurst,
      _liftoffGrace: this._liftoffGrace,
      _alertCooldown: this._alertCooldown,
      _warnTimer: this._warnTimer,
      _latchedWarning: this._latchedWarning,
      _latchedSlopeWarning: this._latchedSlopeWarning,
      _latchedSinkWarning: this._latchedSinkWarning
    }
  }

  restoreState(saved) {
    if (!saved) return
    this.gearDeploy = saved.gearDeploy ?? 0
    this.gearCompression = saved.gearCompression ?? 0
    this.gearOverride = saved.gearOverride ?? null
    this.landed = Boolean(saved.landed)
    this.padId = saved.padId ?? null
    if (Array.isArray(saved.landedLocalDir)) this.landedLocalDir.fromArray(saved.landedLocalDir).normalize()
    this.landedSurfaceRadiusM = saved.landedSurfaceRadiusM ?? NACRE_RADIUS
    this.landedSurfaceSlopeDeg = saved.landedSurfaceSlopeDeg ?? 0
    if (Array.isArray(saved.landedSurfaceNormalLocal)) {
      this.landedSurfaceNormalLocal.fromArray(saved.landedSurfaceNormalLocal).normalize()
    }
    this.landedBiome = saved.landedBiome ?? null
    this.landingAssist = Boolean(saved.landingAssist)
    this._assistPhase = this.landingAssist ? (saved._assistPhase ?? null) : null
    this.targetPadId = saved.targetPadId || 'rim-pad'
    this.dustIntensity = saved.dustIntensity ?? 0
    this._touchdownDustBurst = saved._touchdownDustBurst ?? 0
    this._liftoffGrace = saved._liftoffGrace ?? 0
    this._alertCooldown = saved._alertCooldown ?? 0
    this._warnTimer = saved._warnTimer ?? 0
    this._latchedWarning = saved._latchedWarning ?? null
    this._latchedSlopeWarning = Boolean(saved._latchedSlopeWarning)
    this._latchedSinkWarning = Boolean(saved._latchedSinkWarning)
    this._prevPos = null
    this._lastFlightTickIndex = null
  }

  get snapshot() {
    return this._lastSnapshot
  }

  getTelemetry() {
    return this._lastSnapshot
  }

  /**
   * Explicitly toggles landing gear (`true` deploy, `false` retract, `null` restore auto-deploy).
   * Retracting is interlocked off while resting on the surface (`landed === true`).
   */
  setGear(on) {
    if (on === null || on === undefined) {
      this.gearOverride = null
      return this.gearOverride
    }
    const wantDeploy = Boolean(on)
    if (!wantDeploy && this.landed) {
      return true
    }
    this.gearOverride = wantDeploy
    return wantDeploy
  }

  setTargetPad(padId) {
    if (padId === 'rim-pad' || padId === 'shadow-basin') {
      this.targetPadId = padId
    }
    return this.targetPadId
  }

  /**
   * Engages or cancels Assisted Landing targeting `rim-pad` or `shadow-basin`.
   * Accepts `(true, 'rim-pad' | 'shadow-basin')`, `(false)`, or shorthand `('rim-pad')`.
   */
  setLandingAssist(on, targetPadId = null) {
    if (typeof on === 'string') {
      targetPadId = on
      on = true
    }
    const enable = Boolean(on)
    if (!enable || this.landed) {
      this.landingAssist = false
      this._assistPhase = null
      return false
    }
    if (targetPadId === 'rim-pad' || targetPadId === 'shadow-basin') {
      this.targetPadId = targetPadId
    } else if (this._lastLocalDir) {
      const dRim = this._lastLocalDir.dot(NACRE_ANCHORS['rim-pad'].unitDir)
      const dBasin = this._lastLocalDir.dot(NACRE_ANCHORS['shadow-basin'].unitDir)
      this.targetPadId = dBasin > dRim ? 'shadow-basin' : 'rim-pad'
    } else if (this.targetPadId !== 'rim-pad' && this.targetPadId !== 'shadow-basin') {
      this.targetPadId = 'rim-pad'
    }
    // Ensure manual gear-retract override cannot block assisted touchdown.
    if (this.gearOverride === false) this.gearOverride = null
    this.landingAssist = true
    return true
  }

  _emit(flight, kind, subjectId = null, payload = null) {
    if (this.onEvent) {
      this.onEvent({ kind, subjectId, payload })
      if (kind !== 'touchdown' && kind !== 'liftoff' && flight && typeof flight.emit === 'function') {
        flight.emit(kind, subjectId, payload)
      }
      return
    }
    if (flight && typeof flight.emit === 'function') {
      flight.emit(kind, subjectId, payload)
    }
  }

  _makeInactiveSnapshot() {
    return Object.freeze({
      active: false,
      inGravityWell: false,
      aglM: Infinity,
      radialDistM: Infinity,
      sinkRateMps: 0,
      lateralSpeedMps: 0,
      slopeDeg: 0,
      safeSlope: true,
      gearDeploy: this.gearDeploy,
      gearCompression: 0,
      landed: false,
      padId: null,
      biome: null,
      dustIntensity: 0,
      localUp: Object.freeze([0, 1, 0]),
      landingAssist: false,
      assistPhase: null,
      warning: null,
      slopeWarning: false,
      sinkWarning: false,
      targetPadId: this.targetPadId,
      recommendedPadId: this.targetPadId,
      rimPadDistM: Infinity,
      shadowBasinDistM: Infinity,
      targetPadDistM: Infinity,
      gravityMps2: 0,
      frameBlend: 0
    })
  }

  _recordHistory(flight, timeSec, localDir) {
    if (!this._prevPos) this._prevPos = new Vector3()
    this._prevPos.copy(flight.pos)
    this._prevVel.copy(flight.vel)
    this._prevSpeed = flight.speed
    this._lastTimeSec = timeSec
    this._lastSector = flight.sector
    if (localDir) {
      if (!this._lastLocalDir) this._lastLocalDir = new Vector3()
      this._lastLocalDir.copy(localDir)
    }
  }

  _animateGear(dt, inGravityWell, aglM) {
    let targetGear
    if (this.landed) {
      targetGear = 1
    } else if (this.gearOverride !== null) {
      targetGear = this.gearOverride ? 1 : 0
    } else if (inGravityWell && aglM < GEAR_AUTO_DEPLOY_ALT) {
      targetGear = 1
    } else if (!inGravityWell || aglM > GEAR_AUTO_RETRACT_ALT) {
      targetGear = 0
    } else {
      targetGear = this.gearDeploy >= 0.5 ? 1 : 0
    }

    if (dt > 0) {
      const delta = targetGear - this.gearDeploy
      const step = GEAR_DEPLOY_RATE * dt
      if (Math.abs(delta) <= step) this.gearDeploy = targetGear
      else this.gearDeploy = clamp01(this.gearDeploy + Math.sign(delta) * step)
    }
  }

  /**
   * Advances Nacre orbital-to-surface physics, rotating frame, landing gear, and swept contact.
   * Updates `flight.pos`, `flight.vel`, `flight.speed`, and `flight.q`, returning a frozen telemetry snapshot.
   */
  tick(dt, flight, input = {}, timeSec = 0, berthControlled = false, velocityTarget = null) {
    const safeDt = Number.isFinite(dt) && dt > 0 ? dt : 0
    const safeTime = Number.isFinite(timeSec) ? timeSec : (this._lastTimeSec ?? 0) + safeDt

    const active = Boolean(flight && flight.sector === NACRE_SECTOR_INDEX && !(flight.jump > 0))
    if (!active) {
      if (this._lastSector === NACRE_SECTOR_INDEX) {
        this.landed = false
        this.padId = null
        this.landingAssist = false
        this._assistPhase = null
        this.gearCompression = 0
        this.dustIntensity = 0
        this._touchdownDustBurst = 0
        this._warnTimer = 0
        this._latchedWarning = null
        this._latchedSlopeWarning = false
        this._latchedSinkWarning = false
        this._prevPos = null
        this._lastFlightTickIndex = null
        this._lastLocalDir = null
      }
      if (safeDt > 0) {
        const targetGear = this.gearOverride === null ? 0 : (this.gearOverride ? 1 : 0)
        const delta = targetGear - this.gearDeploy
        const step = GEAR_DEPLOY_RATE * safeDt
        this.gearDeploy = Math.abs(delta) <= step ? targetGear : clamp01(this.gearDeploy + Math.sign(delta) * step)
      }
      this._lastSector = flight ? flight.sector : null
      this._lastTimeSec = safeTime
      this._lastSnapshot = this._makeInactiveSnapshot()
      return this._lastSnapshot
    }

    // Detect whether `flight.tick()` already advanced `flight.pos` for this simulation tick.
    const tickIdx = typeof flight.tickIndex === 'number' ? flight.tickIndex : 0
    const flightTicked = this._lastFlightTickIndex === null
      ? tickIdx > 0
      : tickIdx !== this._lastFlightTickIndex
    this._lastFlightTickIndex = tickIdx

    // Advance internal cooldown & latch timers.
    if (this._liftoffGrace > 0) this._liftoffGrace = Math.max(0, this._liftoffGrace - safeDt)
    if (this._alertCooldown > 0) this._alertCooldown = Math.max(0, this._alertCooldown - safeDt)
    if (this._warnTimer > 0) {
      this._warnTimer = Math.max(0, this._warnTimer - safeDt)
      if (this._warnTimer === 0) {
        this._latchedWarning = null
        this._latchedSlopeWarning = false
        this._latchedSinkWarning = false
      }
    }
    if (this._touchdownDustBurst > 0) {
      this._touchdownDustBurst = Math.max(0, this._touchdownDustBurst - safeDt * 1.4)
    }

    const inp = input || {}
    const yaw = Number(inp.yaw) || 0
    const pitch = Number(inp.pitch) || 0
    const roll = Number(inp.roll) || 0
    const thrust = Number(inp.thrust) || 0
    const strafeX = Number(inp.strafeX) || 0
    const strafeY = Number(inp.strafeY) || 0
    const boost = Boolean(inp.boost)
    const brake = Boolean(inp.brake)
    const matchVel = Boolean(inp.matchVel)
    const abort = Boolean(inp.abort || inp.abortLanding)

    // --- LANDED SURFACE HOLD & LIFTOFF ---
    if (this.landed) {
      const landedClearance = getClearance(this.gearDeploy)
      const landedR = this.landedSurfaceRadiusM + landedClearance
      _landedLocalPos.copy(this.landedLocalDir).multiplyScalar(landedR)
      nacreLocalToSector(_landedLocalPos, safeTime, _expectedPos)

      // If caller teleported or reset `flight` externally, release landed lock cleanly.
      if (flight.pos.distanceTo(_expectedPos) > 80) {
        this.landed = false
        this.padId = null
        this.landingAssist = false
        this._assistPhase = null
        this._prevPos = null
      } else {
        rotateLocalVecToSector(this.landedLocalDir, safeTime, _localUp).normalize()
        surfaceVelocityAt(_expectedPos, _vSurface)

        const liftoffRequested =
          strafeY > LIFTOFF_INPUT_THRESHOLD ||
          thrust > LIFTOFF_INPUT_THRESHOLD ||
          boost

        if (liftoffRequested) {
          const prevPad = this.padId
          this.landed = false
          this.padId = null
          this.landingAssist = false
          this._assistPhase = null
          this._liftoffGrace = 0.45
          this._touchdownDustBurst = 0.9

          // Clean upward separation impulse from rotating pad velocity.
          const liftKick = boost
            ? 18
            : strafeY > LIFTOFF_INPUT_THRESHOLD
              ? Math.max(10, 14 * strafeY)
              : Math.max(12, 16 * thrust)

          flight.pos.copy(_expectedPos).addScaledVector(_localUp, 0.12 + liftKick * safeDt)
          flight.vel.copy(_vSurface).addScaledVector(_localUp, liftKick)
          if (thrust > LIFTOFF_INPUT_THRESHOLD) {
            flight.throttle = Math.max(flight.throttle || 0, clamp(0.25 * thrust, 0, 1))
          }
          flight.speed = flight.vel.length()
          this.gearCompression = MathUtils.damp(this.gearCompression, 0, 10, safeDt)

          this._emit(flight, 'liftoff', prevPad, { padId: prevPad })

          const liftClearance = getClearance(this.gearDeploy)
          const radialDistM = flight.pos.distanceTo(NACRE_CENTER)
          const aglM = Math.max(0, radialDistM - this.landedSurfaceRadiusM - liftClearance)
          const rimPadDistM = surfaceArcDistanceM(this.landedLocalDir, RIM_UNIT_DIR)
          const shadowBasinDistM = surfaceArcDistanceM(this.landedLocalDir, BASIN_UNIT_DIR)
          const recommendedPadId = shadowBasinDistM < rimPadDistM ? 'shadow-basin' : 'rim-pad'
          const targetPadDistM = this.targetPadId === 'shadow-basin' ? shadowBasinDistM : rimPadDistM
          this.dustIntensity = clamp01(this._touchdownDustBurst)
          this._recordHistory(flight, safeTime, this.landedLocalDir)
          this._lastSnapshot = Object.freeze({
            active: true,
            inGravityWell: true,
            aglM,
            radialDistM,
            sinkRateMps: -liftKick,
            lateralSpeedMps: 0,
            slopeDeg: this.landedSurfaceSlopeDeg,
            safeSlope: this.landedSurfaceSlopeDeg <= NACRE_SAFE_SLOPE_DEG,
            gearDeploy: this.gearDeploy,
            gearCompression: this.gearCompression,
            landed: false,
            padId: prevPad === 'surface' ? null : prevPad,
            biome: this.landedBiome,
            dustIntensity: this.dustIntensity,
            localUp: Object.freeze([_localUp.x, _localUp.y, _localUp.z]),
            landingAssist: false,
            assistPhase: null,
            warning: null,
            slopeWarning: false,
            sinkWarning: false,
            targetPadId: this.targetPadId,
            recommendedPadId,
            rimPadDistM,
            shadowBasinDistM,
            targetPadDistM,
            gravityMps2: NACRE_SURFACE_GRAVITY * (NACRE_RADIUS / radialDistM) * (NACRE_RADIUS / radialDistM),
            frameBlend: 1
          })
          return this._lastSnapshot
        }

        // Remain securely locked to Nacre's rotating surface.
        this._animateGear(safeDt, true, 0)
        this.gearCompression = safeDt > 0
          ? MathUtils.damp(this.gearCompression, RESTING_GEAR_COMPRESSION, 4.5, safeDt)
          : this.gearCompression

        const finalLandedR = this.landedSurfaceRadiusM + getClearance(this.gearDeploy)
        _landedLocalPos.copy(this.landedLocalDir).multiplyScalar(finalLandedR)
        nacreLocalToSector(_landedLocalPos, safeTime, flight.pos)
        surfaceVelocityAt(flight.pos, flight.vel)
        flight.speed = flight.vel.length()

        if (flight.rate) flight.rate.set(0, 0, 0)
        flight.throttle = 0
        flight.boost = 0
        flight.bank = 0

        if (safeDt > 0) {
          _spinQ.setFromAxisAngle(Y_AXIS, NACRE_ROT_SPEED * safeDt)
          flight.q.premultiply(_spinQ).normalize()
          rotateLocalVecToSector(this.landedSurfaceNormalLocal, safeTime, _normalSector).normalize()
          alignUpQuaternion(flight.q, _normalSector, 3.5 * safeDt)
        }

        this.dustIntensity = safeDt > 0
          ? MathUtils.damp(this.dustIntensity, this._touchdownDustBurst * 0.45, 5, safeDt)
          : this.dustIntensity

        this._recordHistory(flight, safeTime, this.landedLocalDir)
        const safeR = Math.max(NACRE_RADIUS * 0.5, finalLandedR)
        const rimPadDistM = surfaceArcDistanceM(this.landedLocalDir, RIM_UNIT_DIR)
        const shadowBasinDistM = surfaceArcDistanceM(this.landedLocalDir, BASIN_UNIT_DIR)
        const recommendedPadId = shadowBasinDistM < rimPadDistM ? 'shadow-basin' : 'rim-pad'
        const targetPadDistM = this.targetPadId === 'shadow-basin' ? shadowBasinDistM : rimPadDistM
        this._lastSnapshot = Object.freeze({
          active: true,
          inGravityWell: true,
          aglM: 0,
          radialDistM: finalLandedR,
          sinkRateMps: 0,
          lateralSpeedMps: 0,
          slopeDeg: this.landedSurfaceSlopeDeg,
          safeSlope: this.landedSurfaceSlopeDeg <= NACRE_SAFE_SLOPE_DEG,
          gearDeploy: this.gearDeploy,
          gearCompression: this.gearCompression,
          landed: true,
          padId: this.padId,
          biome: this.landedBiome,
          dustIntensity: clamp01(this.dustIntensity),
          localUp: Object.freeze([_localUp.x, _localUp.y, _localUp.z]),
          landingAssist: false,
          assistPhase: null,
          warning: null,
          slopeWarning: false,
          sinkWarning: false,
          targetPadId: this.targetPadId,
          recommendedPadId,
          rimPadDistM,
          shadowBasinDistM,
          targetPadDistM,
          gravityMps2: NACRE_SURFACE_GRAVITY * (NACRE_RADIUS / safeR) * (NACRE_RADIUS / safeR),
          frameBlend: 1
        })
        return this._lastSnapshot
      }
    }

    // --- FREE-FLIGHT, ORBITAL HANDOVER, GRAVITY, ASSISTED LANDING & SWEPT CONTACT ---
    if (flightTicked) {
      const maxExpectedStep = Math.max(flight.vel.length(), this._prevSpeed, 50) * Math.max(safeDt, 1 / 120) * 2.5 + 25
      if (this._prevPos && this._prevPos.distanceTo(flight.pos) <= maxExpectedStep) {
        _p0.copy(this._prevPos)
      } else {
        _p0.copy(flight.pos).addScaledVector(flight.vel, -safeDt)
      }
      _p1.copy(flight.pos)

      // Prevent Flight.tick's <0.1 velocity-squared stop-snap from swallowing gentle lunar gravity near poles.
      const braking = brake || matchVel
      if (
        flight.assist &&
        !flight.auto &&
        !braking &&
        !thrust &&
        !strafeX &&
        !strafeY &&
        !boost &&
        flight.vel.lengthSq() === 0 &&
        this._prevVel.lengthSq() > 0 &&
        this._prevVel.lengthSq() < 0.1
      ) {
        flight.vel.copy(this._prevVel).multiplyScalar(Math.exp(-safeDt * 2.7))
      }
    } else {
      _p0.copy(flight.pos)
      _p1.copy(flight.pos)
    }

    // Immediate manual abort / override cancels Assisted Landing on the same tick.
    const manualOverride =
      abort ||
      Math.abs(yaw) > 0.05 ||
      Math.abs(pitch) > 0.05 ||
      Math.abs(roll) > 0.05 ||
      Math.abs(thrust) > 0.05 ||
      Math.abs(strafeX) > 0.05 ||
      Math.abs(strafeY) > 0.05 ||
      boost ||
      brake ||
      matchVel

    if (this.landingAssist && manualOverride) {
      this.landingAssist = false
      this._assistPhase = null
      this._emit(flight, 'disengage', 'landing-assist', { reason: abort ? 'abort' : 'manual-override' })
    }

    // Evaluate pre-contact radial geometry & terrain directly underneath ship.
    _relPos.subVectors(_p1, NACRE_CENTER)
    const radialDist0 = _relPos.length()
    if (radialDist0 > 1e-4) _localUp.copy(_relPos).divideScalar(radialDist0)
    else _localUp.set(0, 1, 0)

    sectorToNacreLocal(_p1, safeTime, _localPos)
    const localLen0 = _localPos.length()
    if (localLen0 > 1e-4) _localDir.copy(_localPos).divideScalar(localLen0)
    else _localDir.set(0, 1, 0)

    const surf0 = sampleNacreSurface(_localDir, _surfNormal)
    const altAboveMean0 = radialDist0 - NACRE_RADIUS
    const inGravityWell0 = altAboveMean0 < NACRE_HANDOVER_ALT
    const frameBlend0 = inGravityWell0
      ? smoothstep(NACRE_HANDOVER_ALT, NACRE_HANDOVER_ALT - HANDOVER_BLEND_SPAN, altAboveMean0)
      : 0
    const safeR0 = Math.max(NACRE_RADIUS * 0.5, radialDist0)
    const g0 = inGravityWell0
      ? NACRE_SURFACE_GRAVITY * (NACRE_RADIUS / safeR0) * (NACRE_RADIUS / safeR0) * frameBlend0
      : 0

    surfaceVelocityAt(_p1, _vSurface)

    const agl0 = Math.max(0, radialDist0 - surf0.radiusM - getClearance(this.gearDeploy))
    this._animateGear(safeDt, inGravityWell0, agl0)
    this.gearCompression = safeDt > 0
      ? MathUtils.damp(this.gearCompression, 0, 8, safeDt)
      : this.gearCompression

    // Apply assisted landing OR manual rotating-frame + gravity forces.
    _velBefore.copy(flight.vel)
    let useDirectAssistStep = false

    if (this.landingAssist && safeDt > 0) {
      if (flight.auto) flight.auto = false
      flight.throttle = 0
      flight.boost = 0
      if (flight.rate) flight.rate.set(0, 0, 0)

      // When `flight.tick()` already damped velocity toward sector zero, start assist control
      // from previous tick's velocity so coupled zero-throttle damping does not fight landing assist.
      if (flightTicked && this._prevPos && this._prevPos.distanceTo(_p0) < 1e-3) {
        flight.vel.copy(this._prevVel)
      }
      useDirectAssistStep = true

      const anchor = NACRE_ANCHORS[this.targetPadId] || NACRE_ANCHORS['rim-pad']
      rotateLocalVecToSector(anchor.unitDir, safeTime, _padDirSector).normalize()

      const dotPad = clamp(_localUp.dot(_padDirSector), -1, 1)
      const angPad = Math.acos(dotPad)
      const arcDist = angPad * Math.max(radialDist0, NACRE_RADIUS)

      // Tangent direction along the moon sphere toward target pad.
      _horizDir.copy(_padDirSector).addScaledVector(_localUp, -dotPad)
      if (_horizDir.lengthSq() > 1e-10) {
        _horizDir.normalize()
      } else if (dotPad < 0) {
        if (Math.abs(_localUp.y) < 0.9) _horizDir.set(-_localUp.z, 0, _localUp.x).normalize()
        else _horizDir.set(1, 0, 0)
      } else {
        _horizDir.set(0, 0, 0)
      }

      // Compute safe descent speed profile: orbital braking -> 4.5 m/s -> 1.5 m/s flare.
      let targetSink
      const transitMinAgl = arcDist > 55 ? Math.min(420, 85 + arcDist * 0.22) : 0
      if (arcDist > 55 && agl0 < transitMinAgl) {
        targetSink = -Math.min(35, (transitMinAgl - agl0) * 0.5)
        this._assistPhase = 'transit'
      } else if (arcDist > 20 && agl0 < 40) {
        targetSink = clamp((agl0 - 34) * 0.25, -8, 1.5)
        this._assistPhase = 'align'
      } else if (agl0 <= 25) {
        targetSink = MathUtils.lerp(ASSIST_FLARE_MPS, ASSIST_DESCENT_MPS, smoothstep(2, 25, agl0))
        this._assistPhase = 'flare'
      } else if (agl0 <= GEAR_AUTO_DEPLOY_ALT) {
        targetSink = ASSIST_DESCENT_MPS
        this._assistPhase = arcDist > 55 ? 'transit' : 'descent'
      } else {
        const d = agl0 - GEAR_AUTO_DEPLOY_ALT
        const ramp = d / (d + 35)
        targetSink = ASSIST_DESCENT_MPS + Math.min(260, Math.sqrt(2 * 9.5 * d)) * ramp
        this._assistPhase = arcDist > 55 ? 'transit' : 'descent'
      }

      // Pause touchdown until landing struts finish extending past safe threshold.
      if (this.gearDeploy < 0.85 && agl0 < 16) {
        targetSink = Math.min(targetSink, 0)
        this._assistPhase = 'gear-wait'
      }

      // Lateral centering speed: aggressively zero out lateral drift before final flare.
      const maxHoriz = agl0 < 15 ? 1.4 : agl0 < 50 ? 6.0 : agl0 < 150 ? 28.0 : 180.0
      const horizGain = agl0 < 15 ? 0.5 : 0.75
      const desiredHorizSpeed = arcDist < 0.15 ? 0 : Math.min(maxHoriz, arcDist * horizGain)

      _desiredVel
        .copy(_vSurface)
        .multiplyScalar(frameBlend0)
        .addScaledVector(_horizDir, desiredHorizSpeed)
        .addScaledVector(_localUp, -targetSink)

      const assistResp = agl0 < 40 ? 5.5 : 3.6
      const alpha = 1 - Math.exp(-safeDt * assistResp)
      flight.vel.lerp(_desiredVel, alpha)

      // Smoothly co-rotate with Nacre and align ship belly down to local radial up.
      if (frameBlend0 > 0) {
        _spinQ.setFromAxisAngle(Y_AXIS, NACRE_ROT_SPEED * safeDt * frameBlend0)
        flight.q.premultiply(_spinQ).normalize()
      }
      alignUpQuaternion(flight.q, _localUp, 2.0 * safeDt)
    } else if (matchVel && velocityTarget && !berthControlled && safeDt > 0) {
      if (!this.landingAssist) this._assistPhase = null
      // Flight has damped velocity toward zero. Match the selected body's rotating
      // frame instead and hold against gravity while the pilot commands a match.
      const targetVelocity = surfaceVelocityAt(velocityTarget, _tmp)
      const alpha = 1 - Math.exp(-safeDt * 6)
      if (flightTicked) flight.vel.addScaledVector(targetVelocity, alpha)
      else flight.vel.lerp(targetVelocity, alpha)
    } else if (!berthControlled && inGravityWell0 && safeDt > 0) {
      const braking = brake || matchVel
      // Shift coupled / retro-brake zero-velocity reference into Nacre's rotating frame.
      if (frameBlend0 > 0 && (flight.assist || flight.auto || braking)) {
        const k = braking ? 6 : flight.auto ? 4 : 2.7
        const alpha = 1 - Math.exp(-safeDt * k)
        if (flightTicked) {
          flight.vel.addScaledVector(_vSurface, frameBlend0 * alpha)
        } else if (braking) {
          flight.vel.lerp(_vSurface, frameBlend0 * alpha)
        }
      }

      // Apply inverse-square radial gravity (C1-smoothly blended across handover boundary).
      if (g0 > 0) {
        flight.vel.addScaledVector(_localUp, -g0 * safeDt)
      }

      // Maintain clean upward pad separation if lifting off via forward thrust/boost near ground.
      if (this._liftoffGrace > 0 && (thrust > LIFTOFF_INPUT_THRESHOLD || boost) && agl0 < 40) {
        flight.vel.addScaledVector(_localUp, 8 * safeDt)
      }

      // Gentle co-rotation and local-horizon leveling during low-altitude hover/landing.
      const coRotWeight = frameBlend0 * smoothstep(500, 150, agl0)
      if (coRotWeight > 0) {
        _spinQ.setFromAxisAngle(Y_AXIS, NACRE_ROT_SPEED * safeDt * coRotWeight)
        flight.q.premultiply(_spinQ).normalize()
      }

      const relSpeed0 = _tmp.subVectors(flight.vel, _vSurface).length()
      if (
        flight.assist &&
        !flight.auto &&
        agl0 < 350 &&
        relSpeed0 < 120 &&
        Math.abs(pitch) < 0.05 &&
        Math.abs(roll) < 0.05
      ) {
        const horizonRate = 0.65 * smoothstep(350, 80, agl0) * smoothstep(120, 40, relSpeed0)
        if (horizonRate > 1e-4) {
          alignUpQuaternion(flight.q, _localUp, horizonRate * safeDt)
        }
      }
    }

    // Compute full swept segment endpoint `_p1` for this tick.
    if (flightTicked && !useDirectAssistStep) {
      _dv.subVectors(flight.vel, _velBefore)
      _p1.addScaledVector(_dv, safeDt)
    } else {
      _p1.copy(_p0).addScaledVector(flight.vel, safeDt)
    }

    // --- CONTINUOUS SWEPT HULL / GEAR CONTACT SOLVER (p0 -> p1) ---
    const clearance = getClearance(this.gearDeploy)
    let remaining = safeDt
    let tStart = safeTime - safeDt
    _curP0.copy(_p0)
    _curP1.copy(_p1)

    if (safeDt === 0) {
      flight.pos.copy(_p1)
    } else {
      for (let iter = 0; iter < MAX_SUB_CONTACTS && remaining > 1e-7; iter++) {
        sectorToNacreLocal(_curP0, tStart, _lp0)
        sectorToNacreLocal(_curP1, tStart + remaining, _lp1)

        const hit = sweepNacreLocalSegment(_lp0, _lp1, clearance)
        if (!hit) {
          flight.pos.copy(_curP1)
          remaining = 0
          break
        }

        // If starting right on the surface during liftoff and cleanly exiting outward, let it rise.
        if (hit.overlap && hit.phi0 >= -0.05) {
          const endPhi = terrainClearancePhi(_lp1, clearance)
          if (endPhi > 0 && this._liftoffGrace > 0) {
            flight.pos.copy(_curP1)
            remaining = 0
            break
          }
        }

        const hitTime = tStart + remaining * hit.s
        _hitLocal.lerpVectors(_lp0, _lp1, hit.s)
        const hitLen = _hitLocal.length()
        if (hitLen > 1e-4) _hitDirLocal.copy(_hitLocal).divideScalar(hitLen)
        else _hitDirLocal.set(0, 1, 0)

        const hitSurf = sampleNacreSurface(_hitDirLocal, _surfNormal)
        const minRadius = hitSurf.radiusM + clearance

        // Project strictly onto safe terrain surface + gear clearance (zero clipping).
        _hitLocal.copy(_hitDirLocal).multiplyScalar(minRadius)
        nacreLocalToSector(_hitLocal, hitTime, _hitPosSector)
        rotateLocalVecToSector(_hitDirLocal, hitTime, _hitUpSector).normalize()
        rotateLocalVecToSector(hitSurf.normal, hitTime, _hitNormalSector).normalize()
        surfaceVelocityAt(_hitPosSector, _hitVSurface)

        // Evaluate touchdown kinematics relative to rotating surface.
        _vRel.subVectors(flight.vel, _hitVSurface)
        const radialVel = _vRel.dot(_hitUpSector)
        const impactSink = Math.max(0, -radialVel)
        const impactNormalSink = Math.max(0, -_vRel.dot(_hitNormalSector))
        const effectiveSink = Math.max(impactSink, impactNormalSink)
        _vTan.copy(_vRel).addScaledVector(_hitUpSector, -radialVel)
        const impactLateral = _vTan.length()

        const gearOk = this.gearDeploy > TOUCHDOWN_MIN_GEAR_DEPLOY
        const sinkOk = effectiveSink <= TOUCHDOWN_MAX_SINK_MPS
        const lateralOk = impactLateral <= TOUCHDOWN_MAX_LATERAL_MPS
        const slopeOk = hitSurf.slopeDeg <= NACRE_SAFE_SLOPE_DEG
        const canLock = this._liftoffGrace <= 0 && gearOk && sinkOk && lateralOk && slopeOk

        if (canLock) {
          this.landed = true
          this.landingAssist = false
          this._assistPhase = null
          this.padId = hitSurf.padId || 'surface'
          this.landedLocalDir.copy(_hitDirLocal)
          this.landedSurfaceRadiusM = hitSurf.radiusM
          this.landedSurfaceSlopeDeg = hitSurf.slopeDeg
          this.landedSurfaceNormalLocal.copy(hitSurf.normal)
          this.landedBiome = hitSurf.biome

          // Snap cleanly onto body-fixed surface at exact end-of-tick time.
          _landedLocalPos.copy(this.landedLocalDir).multiplyScalar(minRadius)
          nacreLocalToSector(_landedLocalPos, safeTime, flight.pos)
          surfaceVelocityAt(flight.pos, flight.vel)
          flight.speed = flight.vel.length()

          flight.throttle = 0
          flight.boost = 0
          flight.bank = 0
          if (flight.rate) flight.rate.set(0, 0, 0)

          rotateLocalVecToSector(this.landedSurfaceNormalLocal, safeTime, _hitNormalSector).normalize()
          alignUpQuaternion(flight.q, _hitNormalSector, 0.45)

          this.gearCompression = clamp(
            RESTING_GEAR_COMPRESSION + (effectiveSink / TOUCHDOWN_MAX_SINK_MPS) * (1 - RESTING_GEAR_COMPRESSION),
            RESTING_GEAR_COMPRESSION,
            1
          )
          this._touchdownDustBurst = clamp(0.45 + effectiveSink / 10, 0.45, 1)
          this._warnTimer = 0
          this._latchedWarning = null
          this._latchedSlopeWarning = false
          this._latchedSinkWarning = false

          this._emit(flight, 'touchdown', this.padId, {
            padId: this.padId,
            biome: hitSurf.biome,
            slopeDeg: hitSurf.slopeDeg,
            sinkRateMps: impactSink,
            lateralSpeedMps: impactLateral,
            aglM: 0
          })

          remaining = 0
          break
        }

        // Touchdown rejected -> elastic rebound, warnings, and 'alert' event with zero clipping.
        const slopeReject = !slopeOk
        const sinkReject = !sinkOk
        const gearReject = !gearOk

        this._latchedSlopeWarning = slopeReject
        this._latchedSinkWarning = sinkReject
        this._latchedWarning = sinkReject
          ? 'HIGH SINK RATE'
          : slopeReject
            ? 'STEEP SLOPE'
            : gearReject
              ? 'DEPLOY GEAR'
              : 'HIGH LATERAL SPEED'
        this._warnTimer = 0.75

        if (this.landingAssist && (sinkReject || slopeReject || gearReject)) {
          this.landingAssist = false
          this._assistPhase = null
        }

        // Place ship strictly outside terrain with contact skin.
        _hitLocal.copy(_hitDirLocal).multiplyScalar(minRadius + CONTACT_SKIN)
        nacreLocalToSector(_hitLocal, hitTime, flight.pos)

        // Elastic rebound across surface normal, preserving safe outward clearance.
        const vn = _vRel.dot(_hitNormalSector)
        _vNorm.copy(_hitNormalSector).multiplyScalar(vn)
        _vTan.subVectors(_vRel, _vNorm)
        const tanDamp = sinkReject ? 0.65 : 0.8
        const outNormalSpeed = Math.max(3.2, -vn * REBOUND_RESTITUTION)
        _vRelNew.copy(_vTan).multiplyScalar(tanDamp).addScaledVector(_hitNormalSector, outNormalSpeed)

        // Guarantee positive outward radial climb away from steep canyon walls.
        const outRadial = _vRelNew.dot(_hitUpSector)
        if (outRadial < 1.8) {
          _vRelNew.addScaledVector(_hitUpSector, 1.8 - outRadial)
        }

        flight.vel.copy(_vRelNew).add(_hitVSurface)
        flight.speed = flight.vel.length()

        flight.shake = Math.max(flight.shake || 0, clamp(0.28 + effectiveSink / 25, 0.28, 1))
        if (sinkReject || gearReject) {
          flight.boost = 0
          flight.throttle = 0
        } else if (slopeReject) {
          flight.boost = 0
          if (flight.throttle > 0) flight.throttle *= 0.25
        }

        if (this.gearDeploy > 0.2) {
          this.gearCompression = clamp(0.45 + effectiveSink / 18, 0.45, 1)
        }
        this._touchdownDustBurst = clamp(Math.max(this._touchdownDustBurst, 0.4 + effectiveSink / 20), 0, 1)

        if (this._alertCooldown <= 0) {
          const reason = sinkReject ? 'sink' : slopeReject ? 'slope' : gearReject ? 'gear' : 'lateral'
          this._emit(flight, 'alert', `nacre-${reason}`, {
            reason,
            slopeDeg: hitSurf.slopeDeg,
            sinkRateMps: effectiveSink,
            lateralSpeedMps: impactLateral,
            gearDeploy: this.gearDeploy
          })
          this._alertCooldown = 0.25
        }

        tStart = hitTime
        remaining = hit.overlap ? 0 : remaining * Math.max(0, 1 - hit.s)
        _curP0.copy(flight.pos)
        _curP1.copy(flight.pos).addScaledVector(flight.vel, remaining)
      }
    }

    // --- FINAL STRICT NON-CLIPPING INVARIANT & TELEMETRY ---
    sectorToNacreLocal(flight.pos, safeTime, _finalLocal)
    let finalR = _finalLocal.length()
    if (finalR > 1e-4) _finalLocalDir.copy(_finalLocal).divideScalar(finalR)
    else _finalLocalDir.set(0, 1, 0)

    const finalSurf = sampleNacreSurface(_finalLocalDir, _surfNormal)
    const finalClearance = getClearance(this.gearDeploy)
    const minAllowedR = finalSurf.radiusM + finalClearance

    if (!this.landed && finalR < minAllowedR) {
      _finalLocal.copy(_finalLocalDir).multiplyScalar(minAllowedR + CONTACT_SKIN)
      nacreLocalToSector(_finalLocal, safeTime, flight.pos)
      finalR = minAllowedR + CONTACT_SKIN
      rotateLocalVecToSector(_finalLocalDir, safeTime, _localUp).normalize()
      surfaceVelocityAt(flight.pos, _vSurface)
      _vRel.subVectors(flight.vel, _vSurface)
      const vRad = _vRel.dot(_localUp)
      if (vRad < 0) {
        flight.vel.addScaledVector(_localUp, -vRad + 1.5)
      }
    } else {
      rotateLocalVecToSector(_finalLocalDir, safeTime, _localUp).normalize()
      surfaceVelocityAt(flight.pos, _vSurface)
    }

    flight.speed = flight.vel.length()

    const radialDistM = flight.pos.distanceTo(NACRE_CENTER)
    const altAboveMean = radialDistM - NACRE_RADIUS
    const inGravityWell = altAboveMean < NACRE_HANDOVER_ALT
    const frameBlend = inGravityWell
      ? smoothstep(NACRE_HANDOVER_ALT, NACRE_HANDOVER_ALT - HANDOVER_BLEND_SPAN, altAboveMean)
      : 0
    const safeR = Math.max(NACRE_RADIUS * 0.5, radialDistM)
    const gravityMps2 = inGravityWell
      ? NACRE_SURFACE_GRAVITY * (NACRE_RADIUS / safeR) * (NACRE_RADIUS / safeR) * frameBlend
      : 0

    const aglM = this.landed ? 0 : Math.max(0, radialDistM - minAllowedR)

    _vRel.subVectors(flight.vel, _vSurface)
    const finalRadialVel = _vRel.dot(_localUp)
    const sinkRateMps = this.landed ? 0 : -finalRadialVel
    _vTan.copy(_vRel).addScaledVector(_localUp, -finalRadialVel)
    const lateralSpeedMps = this.landed ? 0 : _vTan.length()

    const safeSlope = finalSurf.slopeDeg <= NACRE_SAFE_SLOPE_DEG

    // Live approach warnings combined with bounce rejection latches.
    const liveSlopeWarn = !this.landed && inGravityWell && aglM < 160 && !safeSlope
    const liveSinkWarn =
      !this.landed &&
      inGravityWell &&
      sinkRateMps > TOUCHDOWN_MAX_SINK_MPS &&
      aglM < Math.max(140, sinkRateMps * 4.5)
    const slopeWarning = Boolean(liveSlopeWarn || this._latchedSlopeWarning)
    const sinkWarning = Boolean(liveSinkWarn || this._latchedSinkWarning)

    let warning = this._latchedWarning
    if (!warning && !this.landed && inGravityWell) {
      if (sinkWarning) warning = 'HIGH SINK RATE'
      else if (slopeWarning) warning = 'STEEP SLOPE'
      else if (aglM < 80 && lateralSpeedMps > TOUCHDOWN_MAX_LATERAL_MPS) warning = 'HIGH LATERAL SPEED'
      else if (aglM < 50 && this.gearDeploy <= TOUCHDOWN_MIN_GEAR_DEPLOY) warning = 'DEPLOY GEAR'
    }

    // Regolith exhaust dust plume intensity near the surface.
    if (inGravityWell && aglM < 65) {
      const prox = clamp01(1 - aglM / 65)
      const exhaust = this.landed
        ? this._touchdownDustBurst * 0.45
        : clamp01(
          Math.abs(flight.throttle || 0) * 0.9 +
          (flight.boost || 0) * 1.2 +
          Math.hypot(strafeX, strafeY) * 0.65 +
          (this.landingAssist ? 0.55 : 0) +
          (sinkRateMps > 0.25 ? 0.25 : 0) +
          this._touchdownDustBurst
        )
      const targetDust = clamp01(prox * prox * exhaust)
      this.dustIntensity = safeDt > 0
        ? MathUtils.damp(this.dustIntensity, targetDust, 6, safeDt)
        : targetDust
    } else {
      this.dustIntensity = safeDt > 0
        ? MathUtils.damp(this.dustIntensity, 0, 6, safeDt)
        : 0
    }

    this._recordHistory(flight, safeTime, _finalLocalDir)

    if (!this.landingAssist) this._assistPhase = null
    const rimPadDistM = surfaceArcDistanceM(_finalLocalDir, RIM_UNIT_DIR)
    const shadowBasinDistM = surfaceArcDistanceM(_finalLocalDir, BASIN_UNIT_DIR)
    const recommendedPadId = shadowBasinDistM < rimPadDistM ? 'shadow-basin' : 'rim-pad'
    const targetPadDistM = this.targetPadId === 'shadow-basin' ? shadowBasinDistM : rimPadDistM

    this._lastSnapshot = Object.freeze({
      active: true,
      inGravityWell,
      aglM,
      radialDistM,
      sinkRateMps,
      lateralSpeedMps,
      slopeDeg: finalSurf.slopeDeg,
      safeSlope,
      gearDeploy: this.gearDeploy,
      gearCompression: this.gearCompression,
      landed: this.landed,
      padId: this.landed ? this.padId : finalSurf.padId,
      biome: finalSurf.biome,
      dustIntensity: clamp01(this.dustIntensity),
      localUp: Object.freeze([_localUp.x, _localUp.y, _localUp.z]),
      landingAssist: this.landingAssist,
      assistPhase: this.landingAssist ? this._assistPhase : null,
      warning,
      slopeWarning,
      sinkWarning,
      targetPadId: this.targetPadId,
      recommendedPadId,
      rimPadDistM,
      shadowBasinDistM,
      targetPadDistM,
      gravityMps2,
      frameBlend
    })
    return this._lastSnapshot
  }
}
