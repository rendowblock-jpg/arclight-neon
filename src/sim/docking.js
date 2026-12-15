import { Vector3, Quaternion, Euler, MathUtils } from 'three'
import {
  EXPEDITION_DATA,
  getStationForSector,
  getStationById,
  getSiteById,
  resolveEntityWorldPos,
  resolveStationFrame
} from '../world/expedition.js'
import { NACRE_ROT_SPEED } from '../world/nacre-terrain.js'
import { WORLD_GRAPH } from '../world/graph.js'

const RAD2DEG = 180 / Math.PI
const BASE_FWD = new Vector3(0, 0, -1)

function makeScratchFrame() {
  return {
    station: null,
    pos: new Vector3(),
    vel: new Vector3(),
    q: new Quaternion(),
    forward: new Vector3(),
    approachAxis: new Vector3(),
    right: new Vector3(),
    up: new Vector3()
  }
}

// Module-scoped scratch math objects for zero-allocation 120 Hz docking & traffic ticks.
const _dockFrame = makeScratchFrame()
const _dockFrameNext = makeScratchFrame()
const _trafficFrame = makeScratchFrame()
const _trafficFramePrev = makeScratchFrame()
const _trafficFrameNext = makeScratchFrame()

const _alignInvBerthQ = new Quaternion()
const _alignRelPosWorld = new Vector3()
const _alignRelPosLocal = new Vector3()
const _alignPointFrameVel = new Vector3()
const _alignRelVelWorld = new Vector3()
const _alignRelVelLocal = new Vector3()
const _alignQRel = new Quaternion()
const _alignEulerRel = new Euler(0, 0, 0, 'YXZ')
const _alignShipFwd = new Vector3()
const _alignOut = {
  invBerthQ: _alignInvBerthQ,
  relPosLocal: _alignRelPosLocal,
  relVelLocal: _alignRelVelLocal,
  lateralX: 0,
  lateralY: 0,
  lateralErr: 0,
  axialDist: 0,
  rollErrDeg: 0,
  facingDot: 0,
  closureMps: 0,
  inSpatialBox: false,
  inAttitude: false,
  inSpeed: false,
  inEnvelope: false
}

const _assistPosL = new Vector3()
const _assistVelL = new Vector3()
const _assistErr = new Vector3()
const _assistDesiredVel = new Vector3()
const _dockPointVel = new Vector3()
const _undockPosLocal = new Vector3()
const _undockVelLocal = new Vector3()
const _dockSafePosLocal = new Vector3()
const _dockSafeVelLocal = new Vector3()

export const DOCK_CAPTURE_AXIAL_MAX_M = 18
export const DOCK_CAPTURE_AXIAL_MIN_M = -6
export const DOCK_CAPTURE_LATERAL_MAX_M = 8
export const DOCK_CAPTURE_ROLL_MAX_DEG = 12
export const DOCK_CAPTURE_CLOSURE_MAX_MPS = 10
export const DOCK_CAPTURE_CLOSURE_MIN_MPS = -1.5
export const DOCK_CLEARANCE_MAX_RANGE_M = 4500
export const DOCK_UNDOCK_CLEAR_DIST_M = 85
export const DOCK_UNDOCK_SPEED_MPS = 24
export const DOCK_ASSIST_MAX_ACCEL = 45
export const DOCK_ASSIST_MAX_JERK = 36

const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x)
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1)
  return t * t * (3 - 2 * t)
}

function hasManualOverride(input) {
  if (!input || typeof input !== 'object') return false
  return Boolean(
    Math.abs(input.yaw || 0) > 1e-4 ||
    Math.abs(input.pitch || 0) > 1e-4 ||
    Math.abs(input.roll || 0) > 1e-4 ||
    Math.abs(input.thrust || 0) > 1e-4 ||
    Math.abs(input.strafeX || 0) > 1e-4 ||
    Math.abs(input.strafeY || 0) > 1e-4 ||
    input.boost ||
    input.brake ||
    input.matchVel
  )
}

function computeFramePointVelocity(frame, worldPos, out = new Vector3()) {
  out.copy(frame.vel)
  if (frame.station && frame.station.frame === 'nacre') {
    const rx = worldPos.x - frame.pos.x
    const rz = worldPos.z - frame.pos.z
    out.x += NACRE_ROT_SPEED * rz
    out.z -= NACRE_ROT_SPEED * rx
  }
  return out
}

function computeBerthAlignment(flight, frame) {
  _alignInvBerthQ.copy(frame.q).invert()
  _alignRelPosWorld.subVectors(flight.pos, frame.pos)
  _alignRelPosLocal.copy(_alignRelPosWorld).applyQuaternion(_alignInvBerthQ)

  computeFramePointVelocity(frame, flight.pos, _alignPointFrameVel)
  _alignRelVelWorld.subVectors(flight.vel, _alignPointFrameVel)
  _alignRelVelLocal.copy(_alignRelVelWorld).applyQuaternion(_alignInvBerthQ)

  // +Z in berth local space extends OUT of the bay entrance; closing reduces axialDist.
  const lateralX = _alignRelPosLocal.x
  const lateralY = _alignRelPosLocal.y
  const axialDist = _alignRelPosLocal.z
  const lateralErr = Math.hypot(lateralX, lateralY)
  const closureMps = -_alignRelVelLocal.z

  _alignQRel.copy(_alignInvBerthQ).multiply(flight.q).normalize()
  _alignEulerRel.setFromQuaternion(_alignQRel, 'YXZ')
  const rollErrDeg = Math.abs(_alignEulerRel.z) * RAD2DEG

  _alignShipFwd.copy(BASE_FWD).applyQuaternion(flight.q).normalize()
  const facingDot = _alignShipFwd.dot(frame.forward)

  const inSpatialBox =
    axialDist > DOCK_CAPTURE_AXIAL_MIN_M &&
    axialDist < DOCK_CAPTURE_AXIAL_MAX_M &&
    lateralErr < DOCK_CAPTURE_LATERAL_MAX_M
  const inAttitude = rollErrDeg < DOCK_CAPTURE_ROLL_MAX_DEG && facingDot > 0.85
  const inSpeed =
    closureMps <= DOCK_CAPTURE_CLOSURE_MAX_MPS &&
    closureMps >= DOCK_CAPTURE_CLOSURE_MIN_MPS

  _alignOut.lateralX = lateralX
  _alignOut.lateralY = lateralY
  _alignOut.lateralErr = lateralErr
  _alignOut.axialDist = axialDist
  _alignOut.rollErrDeg = rollErrDeg
  _alignOut.facingDot = facingDot
  _alignOut.closureMps = closureMps
  _alignOut.inSpatialBox = inSpatialBox
  _alignOut.inAttitude = inAttitude
  _alignOut.inSpeed = inSpeed
  _alignOut.inEnvelope = inSpatialBox && inAttitude && inSpeed
  return _alignOut
}

/**
 * Pure headless station docking controller supporting clearance, local-frame alignment,
 * manual soft-capture, overspeed/misalignment wave-off, jerk-limited assisted approach spline,
 * instant abort on manual override, and safe axial undock push-out.
 */
export class DockingSystem {
  constructor(options = {}) {
    this.onEvent = typeof options.onEvent === 'function' ? options.onEvent : null
    this.clearanceRangeM = options.clearanceRangeM ?? DOCK_CLEARANCE_MAX_RANGE_M
    this.maxAccel = options.maxAccel ?? DOCK_ASSIST_MAX_ACCEL
    this.maxJerk = options.maxJerk ?? DOCK_ASSIST_MAX_JERK

    this.state = 'idle'
    this.stationId = null
    this.assisted = false

    this.lateralX = 0
    this.lateralY = 0
    this.axialDist = 0
    this.rollErrDeg = 0
    this.closureMps = 0
    this.inEnvelope = false
    this.abortReason = null
    this.clearanceCaption = null

    this._assistAccLocal = new Vector3()
    this._assistInitialized = false
    this._assistStaging = false
    this._undockElapsed = 0
    this._undockSpeed = 0
    this._rejectCooldown = 0
    this._eventSeq = 0
  }

  _emit(kind, subjectId = null, payload = null) {
    this._eventSeq++
    const evt = {
      seq: this._eventSeq,
      kind,
      subjectId,
      payload
    }
    if (this.onEvent) this.onEvent(evt)
    return evt
  }

  _applyAlignment(a) {
    this.lateralX = a.lateralX
    this.lateralY = a.lateralY
    this.axialDist = a.axialDist
    this.rollErrDeg = a.rollErrDeg
    this.closureMps = a.closureMps
    this.inEnvelope = a.inEnvelope
  }

  _completeCapture(flight, frame, station, wasAssisted) {
    this.state = 'docked'
    this.assisted = false
    this.abortReason = null
    this.lateralX = 0
    this.lateralY = 0
    this.axialDist = 0
    this.rollErrDeg = 0
    this.closureMps = 0
    this.inEnvelope = true
    this._assistAccLocal.set(0, 0, 0)
    this._assistInitialized = false
    this._assistStaging = false
    this._rejectCooldown = 0

    flight.pos.copy(frame.pos)
    flight.vel.copy(frame.vel)
    flight.q.copy(frame.q)
    flight.rate.set(0, 0, 0)
    flight.throttle = 0
    flight.boost = 0
    flight.bank = 0
    flight.auto = false
    flight.speed = frame.vel.length()

    this.clearanceCaption = `${station.name} Control: Clamps locked. Welcome aboard, Arclight 07.`
    this._emit('dock-captured', station.id, {
      stationId: station.id,
      stationName: station.name,
      assisted: wasAssisted
    })
  }

  requestClearance(flight, timeSec = 0, options = {}) {
    if (!flight) return { ok: false, reason: 'no-flight' }
    if (this.state === 'docked') {
      return { ok: false, reason: 'already-docked', stationId: this.stationId }
    }
    if (this.state === 'undocking') {
      return { ok: false, reason: 'undocking', stationId: this.stationId }
    }

    const station = options.stationId
      ? getStationById(options.stationId)
      : getStationForSector(flight.sector)

    if (!station || station.sectorIndex !== flight.sector) {
      this.abortReason = 'no-station'
      return { ok: false, reason: 'no-station' }
    }

    const frame = resolveStationFrame(station, timeSec, _dockFrame)
    const rangeM = flight.pos.distanceTo(frame.pos)
    const maxRange = options.maxRangeM ?? Math.min(this.clearanceRangeM, station.clearanceRangeM)
    if (rangeM > maxRange) {
      this.abortReason = 'out-of-range'
      this.clearanceCaption = `${station.name} Control: Approach within ${Math.round(maxRange)} m to request berth clearance.`
      return { ok: false, reason: 'out-of-range', rangeM, maxRangeM: maxRange }
    }

    this.state = 'cleared'
    this.stationId = station.id
    this.assisted = false
    this.abortReason = null
    this._assistAccLocal.set(0, 0, 0)
    this._assistInitialized = false
    this._assistStaging = false
    this._rejectCooldown = 0

    const align = computeBerthAlignment(flight, frame)
    this._applyAlignment(align)

    this.clearanceCaption = `${station.name} Control: Arclight 07, cleared for berth approach. Hold closure <= ${DOCK_CAPTURE_CLOSURE_MAX_MPS} m/s.`
    this._emit('dock-cleared', station.id, {
      stationId: station.id,
      stationName: station.name,
      rangeM,
      caption: this.clearanceCaption
    })

    return {
      ok: true,
      state: this.state,
      stationId: station.id,
      rangeM,
      caption: this.clearanceCaption
    }
  }

  engageAssist(on) {
    const want = Boolean(on)
    if (!want) {
      const wasAssisted = this.assisted
      this.assisted = false
      this._assistAccLocal.set(0, 0, 0)
      this._assistInitialized = false
      this._assistStaging = false
      if (this.state === 'approaching') {
        this.state = 'cleared'
      }
      if (wasAssisted) {
        this._emit('dock-assist', this.stationId, { active: false })
      }
      return { ok: true, assisted: false, state: this.state }
    }

    if (this.state !== 'cleared' && this.state !== 'approaching') {
      return { ok: false, reason: 'not-cleared', state: this.state }
    }

    this.assisted = true
    this.state = 'approaching'
    this.abortReason = null
    this._assistAccLocal.set(0, 0, 0)
    this._assistInitialized = false
    this._assistStaging = false
    this.clearanceCaption = 'Approach assist engaged — manual flight input aborts immediately.'
    this._emit('dock-assist', this.stationId, { active: true, stationId: this.stationId })
    return { ok: true, assisted: true, state: this.state }
  }

  abort(reason = 'pilot-abort') {
    if (this.state === 'docked') {
      return { ok: false, reason: 'already-docked', state: this.state }
    }
    if (this.state === 'idle') {
      return { ok: false, reason: 'not-active', state: this.state }
    }

    const prevStation = this.stationId
    this.state = 'idle'
    this.assisted = false
    this.abortReason = reason
    this.inEnvelope = false
    this._assistAccLocal.set(0, 0, 0)
    this._assistInitialized = false
    this._assistStaging = false
    this._rejectCooldown = 0
    this.clearanceCaption = `Docking approach aborted (${reason}) — manual control restored.`
    this._emit('dock-aborted', prevStation, { stationId: prevStation, reason })
    return { ok: true, state: this.state, reason }
  }

  reset() {
    this.state = 'idle'
    this.stationId = null
    this.assisted = false
    this.lateralX = 0
    this.lateralY = 0
    this.axialDist = 0
    this.rollErrDeg = 0
    this.closureMps = 0
    this.inEnvelope = false
    this.abortReason = null
    this.clearanceCaption = null
    this._assistAccLocal.set(0, 0, 0)
    this._assistInitialized = false
    this._assistStaging = false
    this._undockElapsed = 0
    this._undockSpeed = 0
    this._rejectCooldown = 0
  }

  undock(flight, timeSec = 0) {
    if (this.state !== 'docked' || !this.stationId) {
      return { ok: false, reason: 'not-docked', state: this.state }
    }
    const station = getStationById(this.stationId)
    if (!station) {
      this.state = 'idle'
      this.stationId = null
      return { ok: false, reason: 'unknown-station', state: this.state }
    }

    const frame = resolveStationFrame(station, timeSec, _dockFrame)
    this.state = 'undocking'
    this.assisted = false
    this.abortReason = null
    this.inEnvelope = false
    this._undockElapsed = 0
    this._undockSpeed = 0
    this._rejectCooldown = 0

    if (flight) {
      flight.pos.copy(frame.pos).addScaledVector(frame.approachAxis, 1.0)
      flight.vel.copy(frame.vel)
      flight.q.copy(frame.q)
      flight.rate.set(0, 0, 0)
      flight.throttle = 0
      flight.boost = 0
      flight.auto = false
      flight.speed = flight.vel.length()
    }

    this.clearanceCaption = `${station.name} Control: Clamps released. Clearing berth corridor.`
    this._emit('dock-undock-start', station.id, { stationId: station.id })
    return { ok: true, state: this.state, stationId: station.id }
  }

  _stepAssistedSpline(dt, flight, frame, frameNext, align) {
    const posL = _assistPosL.copy(align.relPosLocal)
    const velL = _assistVelL.copy(align.relVelLocal)

    if (!this._assistInitialized) {
      this._assistAccLocal.set(0, 0, 0)
      this._assistInitialized = true
      this._assistStaging = posL.z < 20 && (posL.z < -2 || align.lateralErr > 12)
    }

    if (this._assistStaging && posL.z >= 100) {
      this._assistStaging = false
    } else if (!this._assistStaging && posL.z < -2) {
      this._assistStaging = true
    }

    // Three-phase berth-local spline with hysteresis:
    // 1. Behind/beside bay: hold safe lateral clearance >= 85 m while advancing in front of bay mouth to z = 160 m.
    // 2. Near-mouth alignment: zero lateral offset in front of bay before descending into the clamp.
    // 3. Final corridor glide: approach straight along +Z -> 0 at gentle closure <= 7.2 m/s.
    let targetX = 0
    let targetY = 0
    let targetZ = 0
    let maxSpeed = 120
    let finalDescent = false

    if (this._assistStaging) {
      // Skirt around station hull until safely out in front of the bay entrance.
      if (posL.z < 55) {
        const latR = Math.max(align.lateralErr, 1e-3)
        const dirX = align.lateralErr > 1 ? posL.x / latR : 1
        const dirY = align.lateralErr > 1 ? posL.y / latR : 0
        const safeLat = Math.max(85, align.lateralErr)
        targetX = dirX * safeLat
        targetY = dirY * safeLat
      }
      targetZ = 160
      maxSpeed = 85
    } else if (posL.z < 85 && align.lateralErr > 4.5) {
      targetZ = Math.max(posL.z, 75)
      maxSpeed = 42
    } else {
      targetZ = 0
      finalDescent = true
      if (posL.z > 400) maxSpeed = 120
      else if (posL.z > 80) maxSpeed = clamp(posL.z * 0.24, 14, 95)
      else maxSpeed = clamp(posL.z * 0.14 + 2.4, 2.4, 8.0)
    }

    const err = _assistErr.set(targetX - posL.x, targetY - posL.y, targetZ - posL.z)
    const errDist = err.length()

    const desiredVelLocal = _assistDesiredVel.set(0, 0, 0)
    if (errDist > 1e-4) {
      const latGain = posL.z < 120 ? 0.65 : 0.45
      const desiredVx = clamp(err.x * latGain, -45, 45)
      const desiredVy = clamp(err.y * latGain, -45, 45)
      let desiredVz
      if (finalDescent) {
        const axialSpeed = posL.z > 60
          ? clamp(posL.z * 0.24, 9, maxSpeed)
          : clamp(posL.z * 0.16 + 2.6, 2.6, 7.2)
        desiredVz = posL.z > 0 ? -axialSpeed : clamp(-posL.z * 0.5, -4, 4)
      } else {
        desiredVz = clamp(err.z * 0.55, -maxSpeed, maxSpeed)
      }
      desiredVelLocal.set(desiredVx, desiredVy, desiredVz)
      const len = desiredVelLocal.length()
      if (len > maxSpeed) desiredVelLocal.multiplyScalar(maxSpeed / len)
    }

    // Jerk-limited acceleration controller: ||da/dt|| <= maxJerk, ||a|| <= maxAccel.
    const desiredAcc = desiredVelLocal.sub(velL).multiplyScalar(2.4)
    const desiredAccLen = desiredAcc.length()
    if (desiredAccLen > this.maxAccel) {
      desiredAcc.multiplyScalar(this.maxAccel / desiredAccLen)
    }

    const deltaAcc = desiredAcc.sub(this._assistAccLocal)
    const maxDeltaAcc = this.maxJerk * dt
    const deltaAccLen = deltaAcc.length()
    if (deltaAccLen > maxDeltaAcc) {
      deltaAcc.multiplyScalar(maxDeltaAcc / deltaAccLen)
    }
    this._assistAccLocal.add(deltaAcc)

    // Semi-implicit integration in berth local frame, then transform into frameNext (t + dt)
    // so moving/rotating stations (e.g. Cairn in Nacre frame) incur zero frame-lag drift.
    velL.addScaledVector(this._assistAccLocal, dt)
    posL.addScaledVector(velL, dt)

    flight.pos.copy(posL).applyQuaternion(frameNext.q).add(frameNext.pos)
    const pointVelNext = computeFramePointVelocity(frameNext, flight.pos, _dockPointVel)
    flight.vel.copy(velL).applyQuaternion(frameNext.q).add(pointVelNext)
    flight.speed = flight.vel.length()

    // Smooth attitude alignment toward berth frame quaternion.
    flight.q.rotateTowards(frameNext.q, 2.0 * dt).normalize()
    flight.rate.set(0, 0, 0)
    flight.throttle = 0
    flight.boost = 0
    flight.auto = false
    flight.bank = MathUtils.damp(flight.bank || 0, 0, 5, dt)
  }

  tick(dt, flight, input = {}, timeSec = 0) {
    if (!flight) return this.getSnapshot()
    const safeDt = Number.isFinite(dt) && dt > 0 ? dt : 0
    if (this._rejectCooldown > 0) {
      this._rejectCooldown = Math.max(0, this._rejectCooldown - safeDt)
    }

    if (this.state === 'idle') {
      const station = getStationForSector(flight.sector)
      if (station) {
        const frame = resolveStationFrame(station, timeSec, _dockFrame)
        const align = computeBerthAlignment(flight, frame)
        this._applyAlignment(align)
        this.inEnvelope = false
      }
      return this.getSnapshot()
    }

    const station = getStationById(this.stationId)
    if (!station || station.sectorIndex !== flight.sector || flight.jump > 0) {
      this.abort('sector-changed')
      return this.getSnapshot()
    }

    const frame = resolveStationFrame(station, timeSec, _dockFrame)

    if (this.state === 'docked') {
      flight.pos.copy(frame.pos)
      flight.vel.copy(frame.vel)
      flight.q.copy(frame.q)
      flight.rate.set(0, 0, 0)
      flight.throttle = 0
      flight.boost = 0
      flight.bank = 0
      flight.auto = false
      flight.speed = frame.vel.length()
      this.lateralX = 0
      this.lateralY = 0
      this.axialDist = 0
      this.rollErrDeg = 0
      this.closureMps = 0
      this.inEnvelope = true
      return this.getSnapshot()
    }

    if (this.state === 'undocking') {
      this._undockElapsed += safeDt
      const align = computeBerthAlignment(flight, frame)
      const frameNext = station.frame === 'nacre'
        ? resolveStationFrame(station, timeSec + safeDt, _dockFrameNext)
        : frame
      const currentAxial = Math.max(0, align.axialDist)
      const rampUp = smoothstep(0, 0.75, this._undockElapsed)
      const rampDown = 1 - 0.5 * smoothstep(DOCK_UNDOCK_CLEAR_DIST_M * 0.65, DOCK_UNDOCK_CLEAR_DIST_M, currentAxial)
      const targetSpeed = DOCK_UNDOCK_SPEED_MPS * Math.max(0.25, rampUp) * rampDown
      this._undockSpeed = MathUtils.damp(this._undockSpeed, targetSpeed, 6, safeDt)

      const nextAxial = currentAxial + this._undockSpeed * safeDt
      _undockPosLocal.set(
        MathUtils.damp(align.lateralX, 0, 8, safeDt),
        MathUtils.damp(align.lateralY, 0, 8, safeDt),
        nextAxial
      )
      _undockVelLocal.set(0, 0, this._undockSpeed)

      flight.pos.copy(_undockPosLocal).applyQuaternion(frameNext.q).add(frameNext.pos)
      const pointVelNext = computeFramePointVelocity(frameNext, flight.pos, _dockPointVel)
      flight.vel.copy(_undockVelLocal).applyQuaternion(frameNext.q).add(pointVelNext)
      flight.q.rotateTowards(frameNext.q, 3.0 * safeDt).normalize()
      flight.rate.set(0, 0, 0)
      flight.throttle = 0
      flight.boost = 0
      flight.bank = 0
      flight.auto = false
      flight.speed = flight.vel.length()

      const updated = computeBerthAlignment(flight, frameNext)
      this._applyAlignment(updated)
      this.inEnvelope = false

      if (nextAxial >= DOCK_UNDOCK_CLEAR_DIST_M || this._undockElapsed >= 6.0) {
        const prevStation = this.stationId
        this.state = 'idle'
        this.stationId = null
        this.assisted = false
        this.abortReason = null
        this.inEnvelope = false
        this.clearanceCaption = 'Clear of berth corridor — manual flight restored.'
        this._emit('dock-undocked', prevStation, {
          stationId: prevStation,
          axialDist: nextAxial
        })
      }
      return this.getSnapshot()
    }

    if (this.state === 'approaching') {
      // Any manual control input aborts assisted docking immediately on this tick.
      if (hasManualOverride(input)) {
        this.abort('manual-override')
        return this.getSnapshot()
      }

      const preAlign = computeBerthAlignment(flight, frame)
      const frameNext = station.frame === 'nacre'
        ? resolveStationFrame(station, timeSec + safeDt, _dockFrameNext)
        : frame
      this._stepAssistedSpline(safeDt, flight, frame, frameNext, preAlign)
      const postAlign = computeBerthAlignment(flight, frameNext)
      this._applyAlignment(postAlign)

      if (
        postAlign.inEnvelope &&
        postAlign.axialDist < 10 &&
        postAlign.lateralErr < 4 &&
        postAlign.rollErrDeg < 6
      ) {
        this._completeCapture(flight, frameNext, station, true)
      }
      return this.getSnapshot()
    }

    // State === 'cleared' (manual approach & soft capture)
    const align = computeBerthAlignment(flight, frame)
    this._applyAlignment(align)

    if (align.relPosLocal.length() > this.clearanceRangeM * 1.4) {
      this.abort('left-corridor')
      return this.getSnapshot()
    }

    if (align.inSpatialBox) {
      if (align.closureMps > DOCK_CAPTURE_CLOSURE_MAX_MPS) {
        // Overspeed wave-off: prevent hull clipping, give clear feedback, allow second attempt.
        this.abortReason = 'overspeed'
        this.inEnvelope = false
        this.clearanceCaption = `Wave-off: closure ${align.closureMps.toFixed(1)} m/s exceeds ${DOCK_CAPTURE_CLOSURE_MAX_MPS} m/s limit.`
        if (align.axialDist < 10) {
          _dockSafePosLocal.set(align.lateralX, align.lateralY, 18)
          _dockSafeVelLocal.set(align.relVelLocal.x * 0.3, align.relVelLocal.y * 0.3, 10)
          flight.pos.copy(_dockSafePosLocal).applyQuaternion(frame.q).add(frame.pos)
          computeFramePointVelocity(frame, flight.pos, _dockPointVel)
          flight.vel.copy(_dockSafeVelLocal).applyQuaternion(frame.q).add(_dockPointVel)
          flight.speed = flight.vel.length()
        }
        if (this._rejectCooldown <= 0) {
          this._rejectCooldown = 0.6
          this._emit('dock-rejected', station.id, {
            stationId: station.id,
            reason: 'overspeed',
            closureMps: align.closureMps
          })
        }
        return this.getSnapshot()
      }

      if (!align.inAttitude) {
        const reason = align.rollErrDeg >= DOCK_CAPTURE_ROLL_MAX_DEG
          ? 'roll-misaligned'
          : 'heading-misaligned'
        this.abortReason = reason
        this.inEnvelope = false
        this.clearanceCaption = reason === 'roll-misaligned'
          ? `Align roll within ${DOCK_CAPTURE_ROLL_MAX_DEG}° of berth axis (current ${align.rollErrDeg.toFixed(1)}°).`
          : 'Align ship nose with berth approach axis.'
        if (align.axialDist < 6) {
          _dockSafePosLocal.set(align.lateralX, align.lateralY, 8)
          _dockSafeVelLocal.set(align.relVelLocal.x * 0.4, align.relVelLocal.y * 0.4, Math.max(4, align.relVelLocal.z))
          flight.pos.copy(_dockSafePosLocal).applyQuaternion(frame.q).add(frame.pos)
          computeFramePointVelocity(frame, flight.pos, _dockPointVel)
          flight.vel.copy(_dockSafeVelLocal).applyQuaternion(frame.q).add(_dockPointVel)
          flight.speed = flight.vel.length()
        }
        if (this._rejectCooldown <= 0) {
          this._rejectCooldown = 0.6
          this._emit('dock-rejected', station.id, {
            stationId: station.id,
            reason,
            rollErrDeg: align.rollErrDeg
          })
        }
        return this.getSnapshot()
      }

      if (align.inSpeed) {
        this._completeCapture(flight, frame, station, false)
        return this.getSnapshot()
      }
    } else if (align.axialDist > -6 && align.axialDist < 18 && align.lateralErr >= DOCK_CAPTURE_LATERAL_MAX_M && align.lateralErr < 24) {
      this.abortReason = 'lateral-offset'
      this.clearanceCaption = `Center laterally within ${DOCK_CAPTURE_LATERAL_MAX_M} m of bay axis (offset ${align.lateralErr.toFixed(1)} m).`
    } else if (align.axialDist >= 24 && align.closureMps <= DOCK_CAPTURE_CLOSURE_MAX_MPS) {
      this.abortReason = null
    }

    return this.getSnapshot()
  }

  getSnapshot() {
    return Object.freeze({
      state: this.state,
      stationId: this.stationId,
      assisted: this.assisted,
      lateralX: this.lateralX,
      lateralY: this.lateralY,
      axialDist: this.axialDist,
      rollErrDeg: this.rollErrDeg,
      closureMps: this.closureMps,
      inEnvelope: this.inEnvelope,
      abortReason: this.abortReason,
      clearanceCaption: this.clearanceCaption
    })
  }
}

// ---------------------------------------------------------------------------
// Analytical Living Traffic Scheduler (1 outbound courier + 1 arriving tender per sector)
// ---------------------------------------------------------------------------

const SECTOR_TRAFFIC_DEFS = Object.freeze([
  {
    sectorIndex: 0,
    sectorId: 'kepler',
    stationId: 'kepler.meridian',
    courier: {
      id: 'kepler.courier-04',
      name: 'Courier Halcyon-04',
      destGateId: 'k-v',
      basePeriodSec: 180,
      repairedPeriodSec: 150,
      phaseOffsetSec: 12,
      detourOffset: new Vector3(-2200, 1450, 1800)
    },
    tender: {
      id: 'kepler.tender-02',
      name: 'Tender Kestrel-02',
      fromGateId: 'k-u',
      basePeriodSec: 210,
      repairedPeriodSec: 175,
      phaseOffsetSec: 45,
      approachOffset: new Vector3(1600, -780, 1100)
    }
  },
  {
    sectorIndex: 1,
    sectorId: 'vesper',
    stationId: 'vesper.spindle',
    courier: {
      id: 'vesper.courier-09',
      name: 'Courier Verdigris-09',
      destGateId: 'v-u',
      basePeriodSec: 190,
      repairedPeriodSec: 165,
      phaseOffsetSec: 28,
      detourOffset: new Vector3(1950, 1100, -1400)
    },
    tender: {
      id: 'vesper.tender-05',
      name: 'Tender Iceglass-05',
      fromGateId: 'v-k',
      basePeriodSec: 220,
      repairedPeriodSec: 185,
      phaseOffsetSec: 70,
      approachOffset: new Vector3(-1500, 920, -1200)
    }
  },
  {
    sectorIndex: 2,
    sectorId: 'umbra',
    stationId: 'umbra.cairn',
    courier: {
      id: 'umbra.courier-12',
      name: 'Courier Basalt-12',
      destGateId: 'u-k',
      basePeriodSec: 185,
      repairedPeriodSec: 160,
      phaseOffsetSec: 18,
      detourOffset: new Vector3(-1750, 1250, 1300)
    },
    tender: {
      id: 'umbra.tender-08',
      name: 'Tender Selenite-08',
      fromGateId: 'u-v',
      basePeriodSec: 215,
      repairedPeriodSec: 180,
      phaseOffsetSec: 60,
      approachOffset: new Vector3(1450, 880, 1500)
    }
  }
])

function hasDelta(worldDeltas, key) {
  if (!worldDeltas) return false
  if (worldDeltas instanceof Set) return worldDeltas.has(key)
  if (Array.isArray(worldDeltas)) return worldDeltas.includes(key)
  return false
}

function evalCubicBezier(p0, p1, p2, p3, u, out = new Vector3()) {
  const t = clamp(u, 0, 1)
  const mt = 1 - t
  const mt2 = mt * mt
  const t2 = t * t
  const w0 = mt2 * mt
  const w1 = 3 * mt2 * t
  const w2 = 3 * mt * t2
  const w3 = t2 * t
  return out.set(
    p0.x * w0 + p1.x * w1 + p2.x * w2 + p3.x * w3,
    p0.y * w0 + p1.y * w1 + p2.y * w2 + p3.y * w3,
    p0.z * w0 + p1.z * w1 + p2.z * w2 + p3.z * w3
  )
}

function findGateById(sectorIndex, gateId) {
  const sec = WORLD_GRAPH.sectors[sectorIndex]
  if (!sec) return null
  return sec.gates.find(g => g.id === gateId) || sec.gates[0] || null
}

function normalizedCycle(timeSec, phaseOffsetSec, periodSec) {
  const raw = (timeSec + phaseOffsetSec) % periodSec
  const wrapped = raw < 0 ? raw + periodSec : raw
  return wrapped / periodSec
}

function strobeState(timeSec, periodSec, duty = 0.16) {
  const m = ((timeSec % periodSec) + periodSec) % periodSec
  return m < periodSec * duty
}

/**
 * Deterministic analytical traffic scheduler producing 1 outbound courier and
 * 1 arriving tender per sector with schedule phases, navigation lights,
 * conflict-free bay reservation / right-of-way, and persistent world-delta reactions.
 */
export class TrafficScheduler {
  constructor(options = {}) {
    this.defs = options.defs || SECTOR_TRAFFIC_DEFS
  }

  _resolveDef(sectorIndexOrId) {
    if (typeof sectorIndexOrId === 'string') {
      return this.defs.find(d => d.sectorId === sectorIndexOrId) || null
    }
    return this.defs[sectorIndexOrId] || null
  }

  _evalCourierPos(def, frame, gate, u, laneActive, timeSec) {
    const outAxis = frame.approachAxis
    const berthMouth = frame.pos.clone().addScaledVector(outAxis, 42)
    const corridorMid = frame.pos.clone().addScaledVector(outAxis, 110)
    const corridorExit = frame.pos.clone().addScaledVector(outAxis, 680)
    const gateApproach = gate.pos.clone().addScaledVector(gate.axis, -420)
    const gateEntry = gate.pos.clone()

    // Couriers shift onto restored/predicted lanes persistently once their sector discovery is filed.
    let ctrl1
    let ctrl2
    if (def.sectorId === 'kepler' && laneActive) {
      const relayPos = resolveEntityWorldPos(getSiteById('kepler.silent-relay'), timeSec, new Vector3())
      ctrl1 = relayPos.clone().add(new Vector3(0, 140, 0))
      ctrl2 = relayPos.clone().lerp(gateApproach, 0.55).add(new Vector3(0, 90, 0))
    } else if (def.sectorId === 'vesper' && laneActive) {
      const gapPos = resolveEntityWorldPos(getSiteById('vesper.shepherd-gap'), timeSec, new Vector3())
      const gapEntry = corridorExit.clone().lerp(gapPos, 0.36).add(new Vector3(0, 260, 0))
      ctrl1 = gapEntry
      ctrl2 = gapEntry.clone().lerp(gateApproach, 0.52).add(new Vector3(0, 120, 0))
    } else if (def.sectorId === 'umbra' && laneActive) {
      const rimPos = resolveEntityWorldPos(getSiteById('umbra.rim'), timeSec, new Vector3())
      const uplink = rimPos.clone().add(new Vector3(0, 860, 0))
      ctrl1 = corridorExit.clone().lerp(uplink, 0.45)
      ctrl2 = uplink.clone().lerp(gateApproach, 0.58)
    } else {
      const mid = corridorExit.clone().lerp(gateApproach, 0.5).add(def.courier.detourOffset)
      ctrl1 = corridorExit.clone().lerp(mid, 0.65)
      ctrl2 = mid.clone().lerp(gateApproach, 0.65)
    }

    if (u < 0.10) {
      const p = smoothstep(0, 1, u / 0.10)
      return {
        phase: 'berth-prep',
        phaseProgress: p,
        wantBay: true,
        pos: berthMouth.clone().lerp(corridorMid, p)
      }
    }
    if (u < 0.25) {
      const p = smoothstep(0, 1, (u - 0.10) / 0.15)
      return {
        phase: 'outbound-corridor',
        phaseProgress: p,
        wantBay: u < 0.18,
        pos: corridorMid.clone().lerp(corridorExit, p)
      }
    }
    if (u < 0.80) {
      const p = (u - 0.25) / 0.55
      return {
        phase: 'cruise',
        phaseProgress: p,
        wantBay: false,
        pos: evalCubicBezier(corridorExit, ctrl1, ctrl2, gateApproach, p)
      }
    }
    if (u < 0.92) {
      const p = smoothstep(0, 1, (u - 0.80) / 0.12)
      return {
        phase: 'gate-transit',
        phaseProgress: p,
        wantBay: false,
        pos: gateApproach.clone().lerp(gateEntry, p)
      }
    }
    const p = (u - 0.92) / 0.08
    // Turnaround staging beyond the departure corridor before next scheduled launch.
    return {
      phase: 'turnaround',
      phaseProgress: p,
      wantBay: false,
      pos: gateEntry.clone().addScaledVector(gate.axis, 900 + p * 600)
    }
  }

  _evalTenderPos(def, frame, gate, u, laneActive = false, timeSec = 0) {
    const outAxis = frame.approachAxis
    const gateExit = gate.pos.clone().addScaledVector(gate.axis, 360)
    const stagingPos = frame.pos.clone().addScaledVector(outAxis, 680)
    const berthDockPos = frame.pos.clone().addScaledVector(outAxis, 48)
    const serviceBerthPos = frame.pos.clone().addScaledVector(frame.right, 64).addScaledVector(outAxis, 26)
    const clearPerimeter = frame.pos.clone().addScaledVector(frame.right, 340).addScaledVector(outAxis, 420)

    let ctrl1
    let ctrl2
    if (def.sectorId === 'kepler' && laneActive) {
      const mirrorPos = resolveEntityWorldPos(getSiteById('kepler.mirror-orchard'), timeSec, new Vector3())
      const via = gateExit.clone().lerp(mirrorPos, 0.28).add(new Vector3(0, 320, 0))
      ctrl1 = via
      ctrl2 = via.clone().lerp(stagingPos, 0.58)
    } else if (def.sectorId === 'vesper' && laneActive) {
      const wakePos = resolveEntityWorldPos(getSiteById('vesper.glass-wake'), timeSec, new Vector3())
      const via = gateExit.clone().lerp(wakePos, 0.34).add(new Vector3(0, 260, 0))
      ctrl1 = via
      ctrl2 = via.clone().lerp(stagingPos, 0.55)
    } else {
      const mid = gateExit.clone().lerp(stagingPos, 0.5).add(def.tender.approachOffset)
      ctrl1 = gateExit.clone().lerp(mid, 0.6)
      ctrl2 = mid.clone().lerp(stagingPos, 0.6)
    }

    if (u < 0.12) {
      const p = smoothstep(0, 1, u / 0.12)
      return {
        phase: 'arrival-staging',
        phaseProgress: p,
        wantBay: false,
        pos: gate.pos.clone().lerp(gateExit, p)
      }
    }
    if (u < 0.62) {
      const p = (u - 0.12) / 0.50
      return {
        phase: 'inbound-cruise',
        phaseProgress: p,
        wantBay: false,
        pos: evalCubicBezier(gateExit, ctrl1, ctrl2, stagingPos, p)
      }
    }
    if (u < 0.84) {
      const p = smoothstep(0, 1, (u - 0.62) / 0.22)
      return {
        phase: 'final-approach',
        phaseProgress: p,
        wantBay: true,
        pos: stagingPos.clone().lerp(berthDockPos, p)
      }
    }
    if (u < 0.95) {
      const p = (u - 0.84) / 0.11
      return {
        phase: 'berth-unload',
        phaseProgress: p,
        wantBay: false,
        pos: berthDockPos.clone().lerp(serviceBerthPos, smoothstep(0, 0.35, p))
      }
    }
    const p = smoothstep(0, 1, (u - 0.95) / 0.05)
    return {
      phase: 'departing-clear',
      phaseProgress: p,
      wantBay: false,
      pos: serviceBerthPos.clone().lerp(clearPerimeter, p)
    }
  }

  /**
   * Evaluates deterministic analytical traffic actors (1 outbound courier + 1 arriving tender)
   * for `sectorIndex` at `timeSec`, reacting persistently to `worldDeltas` (including `repair-relay`)
   * and enforcing conflict-free right-of-way and bay reservations.
   */
  getActors(sectorIndex, timeSec = 0, worldDeltas = [], options = {}) {
    const def = this._resolveDef(sectorIndex)
    if (!def) return []

    const t = Number.isFinite(timeSec) ? timeSec : 0
    const relayRepaired = hasDelta(worldDeltas, 'repair-relay')
    const mirrorLaneOpen = hasDelta(worldDeltas, 'open-mirror-lane')
    const gapsPredicted = hasDelta(worldDeltas, 'predict-gaps')
    const tenderLineOpen = hasDelta(worldDeltas, 'unlock-tender-line')
    const surfaceGuideActive = hasDelta(worldDeltas, 'activate-surface-guide')

    const courierLaneActive = (def.sectorId === 'kepler' && relayRepaired) ||
      (def.sectorId === 'vesper' && gapsPredicted) ||
      (def.sectorId === 'umbra' && surfaceGuideActive)
    const tenderLaneActive = (def.sectorId === 'kepler' && mirrorLaneOpen) ||
      (def.sectorId === 'vesper' && tenderLineOpen) ||
      (def.sectorId === 'umbra' && surfaceGuideActive)

    const station = getStationById(def.stationId)
    const frame = resolveStationFrame(station, t, _trafficFrame)
    const courierGate = findGateById(def.sectorIndex, def.courier.destGateId)
    const tenderGate = findGateById(def.sectorIndex, def.tender.fromGateId)

    const playerHoldingBay = Boolean(
      options.yieldToPlayer ||
      (options.playerDocking &&
        options.playerDocking.stationId === def.stationId &&
        options.playerDocking.state !== 'idle')
    )

    // Courier & tender periods accelerate persistently once sector navigation lanes are restored.
    const courierPeriod = courierLaneActive
      ? def.courier.repairedPeriodSec
      : def.courier.basePeriodSec
    const tenderPeriod = tenderLaneActive && def.tender.repairedPeriodSec
      ? def.tender.repairedPeriodSec
      : def.tender.basePeriodSec

    const h = 0.05
    const uC = normalizedCycle(t, def.courier.phaseOffsetSec, courierPeriod)
    const uCPrev = normalizedCycle(t - h, def.courier.phaseOffsetSec, courierPeriod)
    const uCNext = normalizedCycle(t + h, def.courier.phaseOffsetSec, courierPeriod)
    const framePrev = resolveStationFrame(station, t - h, _trafficFramePrev)
    const frameNext = resolveStationFrame(station, t + h, _trafficFrameNext)

    const cNow = this._evalCourierPos(def, frame, courierGate, uC, courierLaneActive, t)
    const cPrev = this._evalCourierPos(def, framePrev, courierGate, uCPrev, courierLaneActive, t - h)
    const cNext = this._evalCourierPos(def, frameNext, courierGate, uCNext, courierLaneActive, t + h)
    const cVel = cNext.pos.clone().sub(cPrev.pos).divideScalar(2 * h)

    let courierPhase = cNow.phase
    let courierPos = cNow.pos.clone()
    let courierBayReserved = cNow.wantBay
    let courierYielding = false

    // Outbound courier yields berth corridor if player currently holds station clearance/docking.
    if (playerHoldingBay && courierBayReserved) {
      courierBayReserved = false
      courierYielding = true
      courierPhase = 'holding-yield'
      courierPos = frame.pos.clone()
        .addScaledVector(frame.approachAxis, 480)
        .addScaledVector(frame.right, -180)
        .addScaledVector(frame.up, 70)
      cVel.copy(frame.vel)
    }

    const uT = normalizedCycle(t, def.tender.phaseOffsetSec, tenderPeriod)
    const uTPrev = normalizedCycle(t - h, def.tender.phaseOffsetSec, tenderPeriod)
    const uTNext = normalizedCycle(t + h, def.tender.phaseOffsetSec, tenderPeriod)

    const tNow = this._evalTenderPos(def, frame, tenderGate, uT, tenderLaneActive, t)
    const tPrev = this._evalTenderPos(def, framePrev, tenderGate, uTPrev, tenderLaneActive, t - h)
    const tNext = this._evalTenderPos(def, frameNext, tenderGate, uTNext, tenderLaneActive, t + h)
    const tVel = tNext.pos.clone().sub(tPrev.pos).divideScalar(2 * h)

    let tenderPhase = tNow.phase
    let tenderPos = tNow.pos.clone()
    let tenderBayReserved = tNow.wantBay
    let tenderYielding = false

    // Right-of-way: arriving tender yields if player holds bay OR outbound courier holds bay!
    if (tenderBayReserved && (playerHoldingBay || courierBayReserved)) {
      tenderBayReserved = false
      tenderYielding = true
      tenderPhase = 'holding-yield'
      tenderPos = frame.pos.clone()
        .addScaledVector(frame.approachAxis, 520)
        .addScaledVector(frame.right, 190)
        .addScaledVector(frame.up, 85)
      tVel.copy(frame.vel)
    }

    // Never allow analytical spawn/position directly inside the player's ship envelope.
    if (options.shipPos) {
      const avoid = (pos, sign) => {
        const d = pos.distanceTo(options.shipPos)
        if (d < 120) {
          pos.addScaledVector(frame.right, sign * (140 - d))
        }
      }
      avoid(courierPos, -1)
      avoid(tenderPos, 1)
    }

    const courierRouteMode = def.sectorId === 'kepler'
      ? (relayRepaired ? 'restored-lane' : 'detour')
      : def.sectorId === 'vesper' && gapsPredicted
        ? 'predicted-gap'
        : def.sectorId === 'umbra' && surfaceGuideActive
          ? 'surface-uplink'
          : 'standard'

    const tenderRouteMode = def.sectorId === 'kepler' && mirrorLaneOpen
      ? 'mirror-lane'
      : def.sectorId === 'vesper' && tenderLineOpen
        ? 'tender-line'
        : def.sectorId === 'umbra' && surfaceGuideActive
          ? 'surface-guide'
          : 'standard'

    const cSpeed = cVel.length()
    const cDir = cSpeed > 0.1
      ? cVel.clone().divideScalar(cSpeed)
      : frame.approachAxis.clone()

    const tSpeed = tVel.length()
    const tDir = tSpeed > 0.1
      ? tVel.clone().divideScalar(tSpeed)
      : frame.forward.clone()

    const courierActor = Object.freeze({
      id: def.courier.id,
      name: def.courier.name,
      role: 'courier',
      sectorIndex: def.sectorIndex,
      sectorId: def.sectorId,
      stationId: def.stationId,
      destinationId: def.courier.destGateId,
      phase: courierPhase,
      phaseProgress: cNow.phaseProgress,
      cycleProgress: uC,
      pos: courierPos,
      vel: cVel,
      dir: cDir,
      speedMps: cSpeed,
      bayReserved: courierBayReserved,
      yielding: courierYielding,
      routeMode: courierRouteMode,
      relayRepaired,
      transponderActive: def.sectorId !== 'kepler' || relayRepaired,
      navLights: Object.freeze({
        port: 'red',
        starboard: 'green',
        strobe: courierYielding
          ? 'amber-hold'
          : (def.sectorId === 'kepler' && relayRepaired ? 'cyan-beacon' : 'white-double'),
        strobeOn: strobeState(t, courierYielding ? 1.2 : 1.6, 0.18),
        beacon: courierBayReserved ? 'docking' : courierYielding ? 'holding' : 'cruise',
        intensity: courierBayReserved ? 1.0 : 0.75
      })
    })

    const tenderActor = Object.freeze({
      id: def.tender.id,
      name: def.tender.name,
      role: 'tender',
      sectorIndex: def.sectorIndex,
      sectorId: def.sectorId,
      stationId: def.stationId,
      destinationId: def.stationId,
      phase: tenderPhase,
      phaseProgress: tNow.phaseProgress,
      cycleProgress: uT,
      pos: tenderPos,
      vel: tVel,
      dir: tDir,
      speedMps: tSpeed,
      bayReserved: tenderBayReserved,
      yielding: tenderYielding,
      routeMode: tenderRouteMode,
      relayRepaired,
      transponderActive: true,
      navLights: Object.freeze({
        port: 'red',
        starboard: 'green',
        strobe: tenderYielding ? 'amber-hold' : 'amber-pulse',
        strobeOn: strobeState(t + 0.4, tenderYielding ? 1.0 : 1.8, 0.22),
        beacon: tenderBayReserved ? 'approach' : tenderPhase === 'berth-unload' ? 'docked' : tenderYielding ? 'holding' : 'cruise',
        intensity: tenderBayReserved ? 1.0 : 0.7
      })
    })

    return [courierActor, tenderActor]
  }

  isBayReserved(sectorIndex, timeSec = 0, worldDeltas = [], options = {}) {
    const actors = this.getActors(sectorIndex, timeSec, worldDeltas, options)
    const holder = actors.find(a => a.bayReserved)
    return {
      reserved: Boolean(holder),
      actorId: holder ? holder.id : null,
      role: holder ? holder.role : null
    }
  }
}
