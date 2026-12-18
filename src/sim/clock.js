import { Vector3, Quaternion } from 'three'

export const SIM_HZ = 120
export const SIM_DT = 1 / SIM_HZ
export const MAX_FRAME_DT = 0.1
export const MAX_STEPS_PER_FRAME = 12

const lerp = (a, b, t) => a + (b - a) * t

function createPose() {
  return {
    pos: new Vector3(),
    vel: new Vector3(),
    q: new Quaternion(),
    rate: new Vector3(),
    rcs: { pitch: 0, yaw: 0, roll: 0, strafeX: 0, strafeY: 0, brake: 0 }
  }
}

// One-off captures own their vectors. The 120 Hz clock supplies a reusable
// destination so a long frame never queues a burst of clones for collection.
export function capturePose(flight, out = createPose()) {
  out.tick = flight.tickIndex ?? flight.tick
  out.sector = flight.sector
  out.targetIndex = flight.targetIndex
  out.pos.copy(flight.pos)
  out.vel.copy(flight.vel)
  out.q.copy(flight.q)
  out.rate.copy(flight.rate)
  out.throttle = flight.throttle
  out.speed = flight.speed
  out.boost = flight.boost
  out.charge = flight.charge
  out.bank = flight.bank
  out.shake = flight.shake
  out.jump = flight.jump
  out.warp = flight.warp
  out.airbrake = flight.airbrake
  out.nearestRockDist = flight.nearestRockDist
  return copyIndicators(flight, out)
}

function copyIndicators(curr, out) {
  out.auto = curr.auto
  out.assist = curr.assist
  out.depleted = curr.depleted
  out.jumps = curr.jumps
  out.rcs.pitch = curr.rcs.pitch
  out.rcs.yaw = curr.rcs.yaw
  out.rcs.roll = curr.rcs.roll
  out.rcs.strafeX = curr.rcs.strafeX
  out.rcs.strafeY = curr.rcs.strafeY
  out.rcs.brake = curr.rcs.brake
  out.nav = curr.nav
  return out
}

export function interpolatePose(prev, curr, alpha, out = createPose()) {
  const sameSector = prev && prev.sector === curr.sector && prev.jumps === curr.jumps
  const t = sameSector && Boolean(prev.jump) === Boolean(curr.jump) ? Math.max(0, Math.min(1, alpha)) : 1
  if (t === 1) return capturePose(curr, out)
  out.tick = curr.tick
  out.sector = curr.sector
  out.targetIndex = curr.targetIndex
  out.pos.lerpVectors(prev.pos, curr.pos, t)
  out.vel.lerpVectors(prev.vel, curr.vel, t)
  out.q.slerpQuaternions(prev.q, curr.q, t)
  out.rate.lerpVectors(prev.rate, curr.rate, t)
  out.throttle = lerp(prev.throttle, curr.throttle, t)
  out.speed = lerp(prev.speed, curr.speed, t)
  out.boost = lerp(prev.boost, curr.boost, t)
  out.charge = lerp(prev.charge, curr.charge, t)
  out.bank = lerp(prev.bank, curr.bank, t)
  out.shake = lerp(prev.shake, curr.shake, t)
  out.jump = lerp(prev.jump, curr.jump, t)
  out.warp = lerp(prev.warp, curr.warp, t)
  out.airbrake = lerp(prev.airbrake, curr.airbrake, t)
  out.nearestRockDist = lerp(prev.nearestRockDist, curr.nearestRockDist, t)
  return copyIndicators(curr, out)
}

/**
 * Fixed-timestep 120 Hz accumulator with capped catch-up and sub-tick interpolation.
 */
export class SimulationClock {
  constructor(flight, options = {}) {
    this.flight = flight
    this.dt = options.dt || SIM_DT
    this.maxFrameDt = options.maxFrameDt || MAX_FRAME_DT
    this.maxSteps = options.maxSteps || MAX_STEPS_PER_FRAME
    this.accumulator = 0
    this.simTime = 0
    this.totalTicks = 0
    this.droppedSeconds = 0
    this.cappedFrames = 0
    this.prev = capturePose(flight)
    this.curr = capturePose(flight)
    this.renderPose = interpolatePose(this.prev, this.curr, 1)
    this.frame = { steps: 0, alpha: 0, simTime: 0, pose: this.renderPose }
  }

  snap() {
    this.accumulator = 0
    capturePose(this.flight, this.prev)
    capturePose(this.flight, this.curr)
    interpolatePose(this.prev, this.curr, 1, this.renderPose)
  }

  // Frame and pose are borrowed until the next advance/snap.
  advance(rawFrameDt, inputProvider, onPostTick = null) {
    const safeRaw = Number.isFinite(rawFrameDt) && rawFrameDt > 0 ? rawFrameDt : 0
    if (safeRaw > this.maxFrameDt) {
      this.droppedSeconds += safeRaw - this.maxFrameDt
    }
    const clamped = Math.min(this.maxFrameDt, safeRaw)
    this.accumulator += clamped

    let steps = 0
    while (this.accumulator + 1e-9 >= this.dt && steps < this.maxSteps) {
      const input = typeof inputProvider === 'function' ? inputProvider(this.totalTicks) : inputProvider
      this.flight.tick(this.dt, input)
      this.simTime += this.dt
      if (onPostTick) onPostTick(this.dt, this.simTime, input, this.totalTicks)
      const next = this.prev
      this.prev = this.curr
      this.curr = capturePose(this.flight, next)
      this.accumulator = Math.max(0, this.accumulator - this.dt)
      this.totalTicks++
      steps++
    }

    if (steps === this.maxSteps && this.accumulator + 1e-9 >= this.dt) {
      // Drop whole ticks under a catch-up cap, preserving sub-tick phase.
      const dropped = Math.floor((this.accumulator + 1e-9) / this.dt) * this.dt
      this.droppedSeconds += dropped
      this.accumulator = Math.max(0, this.accumulator - dropped)
      this.cappedFrames++
    }

    const alpha = this.accumulator / this.dt
    interpolatePose(this.prev, this.curr, alpha, this.renderPose)
    this.frame.steps = steps
    this.frame.alpha = alpha
    this.frame.simTime = this.simTime + this.accumulator
    return this.frame
  }
}
