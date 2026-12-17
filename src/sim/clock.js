import { Vector3, Quaternion } from 'three'

export const SIM_HZ = 120
export const SIM_DT = 1 / SIM_HZ
export const MAX_FRAME_DT = 0.1
export const MAX_STEPS_PER_FRAME = 12

const lerp = (a, b, t) => a + (b - a) * t

export function capturePose(flight) {
  return {
    tick: flight.tickIndex,
    sector: flight.sector,
    targetIndex: flight.targetIndex,
    pos: flight.pos.clone(),
    vel: flight.vel.clone(),
    q: flight.q.clone(),
    rate: flight.rate.clone(),
    throttle: flight.throttle,
    speed: flight.speed,
    boost: flight.boost,
    charge: flight.charge,
    bank: flight.bank,
    shake: flight.shake,
    jump: flight.jump,
    warp: flight.warp,
    airbrake: flight.airbrake,
    auto: flight.auto,
    assist: flight.assist,
    jumps: flight.jumps,
    nearestRockDist: flight.nearestRockDist,
    rcs: { ...flight.rcs },
    nav: flight.nav
  }
}

export function interpolatePose(prev, curr, alpha, out) {
  const sameSector = prev && prev.sector === curr.sector && prev.jumps === curr.jumps
  const t = sameSector && Boolean(prev.jump) === Boolean(curr.jump) ? Math.max(0, Math.min(1, alpha)) : 1
  if (!out) {
    out = {
      pos: new Vector3(),
      vel: new Vector3(),
      q: new Quaternion(),
      rate: new Vector3(),
      rcs: { pitch: 0, yaw: 0, roll: 0, strafeX: 0, strafeY: 0, brake: 0 }
    }
  }
  out.tick = curr.tick
  out.sector = curr.sector
  out.targetIndex = curr.targetIndex
  if (sameSector) {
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
  } else {
    out.pos.copy(curr.pos)
    out.vel.copy(curr.vel)
    out.q.copy(curr.q)
    out.rate.copy(curr.rate)
    out.throttle = curr.throttle
    out.speed = curr.speed
    out.boost = curr.boost
    out.charge = curr.charge
    out.bank = curr.bank
    out.shake = curr.shake
    out.jump = curr.jump
    out.warp = curr.warp
    out.airbrake = curr.airbrake
    out.nearestRockDist = curr.nearestRockDist
  }
  out.auto = curr.auto
  out.assist = curr.assist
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
  }

  snap() {
    this.accumulator = 0
    this.prev = capturePose(this.flight)
    this.curr = capturePose(this.flight)
    interpolatePose(this.prev, this.curr, 1, this.renderPose)
  }

  advance(rawFrameDt, inputProvider, onPostTick = null) {
    const safeRaw = Number.isFinite(rawFrameDt) && rawFrameDt > 0 ? rawFrameDt : 0
    if (safeRaw > this.maxFrameDt) {
      this.droppedSeconds += safeRaw - this.maxFrameDt
    }
    const clamped = Math.min(this.maxFrameDt, safeRaw)
    this.accumulator += clamped

    let steps = 0
    while (this.accumulator + 1e-9 >= this.dt && steps < this.maxSteps) {
      this.prev = this.curr
      const input = typeof inputProvider === 'function' ? inputProvider(this.totalTicks) : inputProvider
      this.flight.tick(this.dt, input)
      this.simTime += this.dt
      if (onPostTick) onPostTick(this.dt, this.simTime, input, this.totalTicks)
      this.curr = capturePose(this.flight)
      this.accumulator = Math.max(0, this.accumulator - this.dt)
      this.totalTicks++
      steps++
    }

    if (steps === this.maxSteps && this.accumulator > this.dt) {
      this.droppedSeconds += this.accumulator - this.dt
      this.accumulator = 0
      this.cappedFrames++
    }

    const alpha = this.accumulator / this.dt
    interpolatePose(this.prev, this.curr, alpha, this.renderPose)
    return {
      steps,
      alpha,
      simTime: this.simTime + this.accumulator,
      pose: this.renderPose
    }
  }
}
