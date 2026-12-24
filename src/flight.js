import { Vector3 as V, Quaternion as Q, Matrix4, MathUtils } from 'three'
import { getCraft } from './world/fleet.js'
import { WORLD_GRAPH } from './world/graph.js'
import { DEFAULT_ROCK_CATALOG, createRockCatalog } from './world/rocks.js'
import { findEarliestContact } from './sim/contacts.js'
import { computeNavSolution } from './sim/nav.js'

export { WORLD_GRAPH } from './world/graph.js'
export { SIM_HZ, SIM_DT } from './sim/clock.js'
export const worlds = WORLD_GRAPH.worlds
export const routes = WORLD_GRAPH.routes
export const stops = WORLD_GRAPH.stops

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
export const damp = (x, y, s, dt) => MathUtils.damp(x, y, s, dt)

const X = new V(1, 0, 0)
const Y = new V(0, 1, 0)
const Z = new V(0, 0, 1)
const zero = new V()
const fwd = new V()
const right = new V()
const up = new V()
const target = new V()
const desiredVel = new V()
const tmp = new V()
const tmp2 = new V()
const segEnd = new V()
const rot = new Q()
const invQ = new Q()
const look = new Matrix4()
const sign = x => (x < 0 ? -1 : 1)

export const MAX = 680
export const BOOST = 1650
export const DURATION = 2.65
const RCS_MAX = 140
const DECOUPLED_THRUST_ACCEL = 320
const DECOUPLED_BOOST_ACCEL = 780
const DECOUPLED_RCS_ACCEL = 95
const CONTACT_SKIN = 0.002
const MAX_SUB_CONTACTS = 4

export function distanceText(m) {
  return m >= 1000 ? (m / 1000).toFixed(m > 99999 ? 1 : 2) + ' km' : Math.round(m) + ' m'
}

export class Flight {
  constructor(cue = () => {}, options = {}) {
    this.cue = typeof cue === 'function' ? cue : () => {}
    this.onEvent = typeof options.onEvent === 'function' ? options.onEvent : null
    this.craft = getCraft(options.craftId)
    this.graph = options.graph || WORLD_GRAPH
    this.rockCatalog = options.rockCatalog || (options.graph ? createRockCatalog(this.graph) : DEFAULT_ROCK_CATALOG)
    this.runId = options.runId || 'voyage-1'
    this.tickIndex = 0
    this.eventSeq = 0
    this.contactBudgetExhausted = 0
    this.pos = new V()
    this.vel = new V()
    this.q = new Q()
    this.rate = new V()
    this.rcs = { pitch: 0, yaw: 0, roll: 0, strafeX: 0, strafeY: 0, brake: 0 }
    this.jumps = 0
    this.assist = true
    this.reset(0)
  }

  emit(kind, subjectId = null, payload = null) {
    this.eventSeq++
    if (this.onEvent) {
      this.onEvent({
        runId: this.runId,
        tick: this.tickIndex,
        seq: this.eventSeq,
        kind,
        subjectId,
        version: 1,
        payload
      })
    }
    this.cue(kind)
  }

  reset(sector = this.sector) {
    const safeSector = sector >= 0 && sector < this.graph.sectors.length ? sector : 0
    this.sector = safeSector
    const spawn = this.graph.sectors[safeSector].safeSpawn
    this.pos.copy(spawn)
    this.vel.set(0, 0, 0)
    this.q.identity()
    this.rate.set(0, 0, 0)
    this.throttle = this.speed = this.boost = this.bank = this.shake = this.airbrake = 0
    this.charge = 1
    this.depleted = this.auto = this.close = false
    this.stage = null
    this.autoGoal = null
    this.blockedReason = null
    this.jump = 0
    this.targetIndex = 0
    this.warp = 0
    this.nearestRockDist = 9999
    this.lastImpact = null
    this.rcs.pitch = this.rcs.yaw = this.rcs.roll = this.rcs.strafeX = this.rcs.strafeY = this.rcs.brake = 0
    this.nav = computeNavSolution(this, this.graph)
  }

  cloneState() {
    return {
      sector: this.sector,
      pos: this.pos.toArray(),
      vel: this.vel.toArray(),
      q: this.q.toArray(),
      rate: this.rate.toArray(),
      throttle: this.throttle,
      speed: this.speed,
      boost: this.boost,
      charge: this.charge,
      bank: this.bank,
      shake: this.shake,
      airbrake: this.airbrake,
      depleted: this.depleted,
      auto: this.auto,
      assist: this.assist,
      close: this.close,
      stage: this.stage ? this.stage.toArray() : null,
      autoGoal: this.autoGoal ? { ...this.autoGoal, pos: this.autoGoal.pos.toArray() } : null,
      blockedReason: this.blockedReason,
      jump: this.jump,
      targetIndex: this.targetIndex,
      warp: this.warp,
      jumps: this.jumps,
      tickIndex: this.tickIndex
    }
  }

  restoreState(saved) {
    this.sector = saved.sector
    this.pos.fromArray(saved.pos)
    this.vel.fromArray(saved.vel)
    this.q.fromArray(saved.q).normalize()
    this.rate.fromArray(saved.rate)
    this.throttle = saved.throttle
    this.speed = saved.speed
    this.boost = saved.boost
    this.charge = saved.charge
    this.bank = saved.bank
    this.shake = saved.shake
    this.airbrake = saved.airbrake || 0
    this.depleted = saved.depleted
    this.auto = saved.auto
    this.assist = saved.assist !== false
    this.close = saved.close
    this.stage = saved.stage ? new V().fromArray(saved.stage) : null
    this.autoGoal = saved.autoGoal ? { ...saved.autoGoal, pos: new V().fromArray(saved.autoGoal.pos) } : null
    this.blockedReason = saved.blockedReason || null
    this.jump = saved.jump
    this.targetIndex = saved.targetIndex
    this.warp = saved.warp
    this.jumps = saved.jumps
    this.tickIndex = saved.tickIndex ?? this.tickIndex
    this.nav = computeNavSolution(this, this.graph)
  }

  get gates() { return this.graph.routes[this.sector] }
  get gate() { return this.gates[this.targetIndex] }
  get distance() { return this.pos.distanceTo(this.gate.pos) }
  get sectorInfo() { return this.graph.sectors[this.sector] }

  dest(i = this.targetIndex) {
    return this.graph.resolveDestination(this.sector, i)
  }

  setAssist(on) {
    const next = Boolean(on)
    if (this.assist === next) return
    this.assist = next
    this.nav = computeNavSolution(this, this.graph)
  }

  select(i) {
    if (this.jump) return
    if (i < 0 || i >= this.gates.length) return
    this.targetIndex = i
    this.close = false
    this.stage = null
    this.autoGoal = null
    this.blockedReason = null
    this.emit('select', this.gate.id)
    if (this.auto) this.autopilot(true)
    this.nav = computeNavSolution(this, this.graph)
  }

  autopilot(on, options = {}) {
    if (this.jump) return
    this.auto = Boolean(on)
    this.stage = null
    this.autoGoal = null
    this.blockedReason = null
    if (this.auto) {
      // Recover an approach point if nearly tangent to the ring or already within its rim.
      const g = this.gate
      const offset = tmp.subVectors(this.pos, g.pos)
      const perpendicular = offset.dot(g.axis)
      if (Math.abs(perpendicular) < Math.min(2200, offset.length() * 0.52)) {
        this.stage = g.pos.clone().addScaledVector(g.axis, sign(perpendicular) * 1800)
      }
    }
    if (!options?.silent) {
      this.emit(this.auto ? 'engage' : 'disengage', this.gate.id)
    }
    this.nav = computeNavSolution(this, this.graph)
  }

  /**
   * Obstacle-aware autopilot to any arbitrary 3D sector destination (station berth staging,
   * Echo anomaly survey perimeter, Nacre orbital entry point, or scenic orbital overlook).
   */
  autopilotTo(goal, options = {}) {
    if (this.jump || !goal || !goal.pos) return
    const p = goal.pos instanceof V ? goal.pos.clone() : new V().fromArray(goal.pos)
    this.auto = true
    this.stage = null
    this.blockedReason = null
    this.autoGoal = {
      id: goal.id || 'waypoint',
      name: goal.name || 'Waypoint',
      kind: goal.kind || 'waypoint',
      pos: p,
      stopDistM: Math.max(80, goal.stopDistM ?? 420)
    }
    if (!options?.silent) {
      this.emit('engage', this.autoGoal.id)
    }
    this.nav = computeNavSolution(this, this.graph)
  }

  _avoidanceBias(goalPos, dirUnit) {
    const sectorRocks = this.rockCatalog.forSector(this.sector)
    const distToGoal = this.pos.distanceTo(goalPos)
    const lookDist = Math.min(1800, Math.max(0, distToGoal - 260))
    if (lookDist < 80) return null
    segEnd.copy(this.pos).addScaledVector(dirUnit, lookDist)
    const candidates = sectorRocks.querySegment(this.pos, segEnd, 180)
    let closestT = Infinity
    let blocker = null
    for (let i = 0; i < candidates.length; i++) {
      const rock = candidates[i]
      tmp.subVectors(rock.pos, this.pos)
      const proj = tmp.dot(dirUnit)
      if (proj <= 0 || proj >= lookDist) continue
      const perpSq = tmp.lengthSq() - proj * proj
      const clearance = rock.collisionRadius + 38
      if (perpSq < clearance * clearance && proj < closestT) {
        closestT = proj
        blocker = rock
      }
    }
    if (!blocker) return null
    tmp.subVectors(this.pos, blocker.pos)
    // Project radial offset orthogonal to dirUnit for smooth lateral steering around the hazard.
    tmp.addScaledVector(dirUnit, -tmp.dot(dirUnit))
    if (tmp.lengthSq() < 1e-4) tmp.set(0, 1, 0)
    else tmp.normalize()
    const urgency = clamp(1 - closestT / lookDist, 0.2, 1)
    return tmp2.copy(dirUnit).addScaledVector(tmp, 0.65 * urgency).normalize()
  }

  tick(dt, keys = {}) {
    this.tickIndex++
    if (this.jump) {
      this.bank = damp(this.bank, 0, 5, dt)
      this.shake = damp(this.shake, 0, 7, dt)
      this.airbrake = damp(this.airbrake, 0, 7, dt)
      const before = this.jump
      this.jump += dt
      this.warp = Math.sin(Math.PI * clamp(this.jump / DURATION))
      if (before < DURATION * 0.5 && this.jump >= DURATION * 0.5) {
        const time = this.jump
        const next = this.dest()
        const savedAssist = this.assist
        this.reset(next)
        this.assist = savedAssist
        this.jump = time
        this.warp = 1
        this.jumps++
        this.emit('arrive', this.graph.sectors[next].id)
      }
      if (this.jump >= DURATION) this.jump = this.warp = 0
      this.nav = computeNavSolution(this, this.graph)
      return
    }

    const {
      yaw = 0,
      pitch = 0,
      roll = 0,
      thrust = 0,
      strafeX = 0,
      strafeY = 0,
      boost = false,
      brake = false,
      matchVel = false,
      thrusterTier = 0
    } = keys

    const craft = this.craft
    const manualActive = Boolean(yaw || pitch || roll || thrust || strafeX || strafeY || boost || brake || matchVel)
    if (this.auto && manualActive) this.autopilot(false)

    this.shake = damp(this.shake, 0, 5, dt)
    this.airbrake = damp(this.airbrake, brake ? 1 : 0, 10, dt)

    if (this.auto) {
      if (this.autoGoal) {
        const goalDist = this.pos.distanceTo(this.autoGoal.pos)
        if (goalDist <= this.autoGoal.stopDistM) {
          const arrived = this.autoGoal
          this.auto = false
          this.autoGoal = null
          this.throttle = 0
          this.emit('arrive-waypoint', arrived.id, { name: arrived.name, kind: arrived.kind })
          this.nav = computeNavSolution(this, this.graph)
        } else {
          target.subVectors(this.autoGoal.pos, this.pos).normalize()
          const avoided = this._avoidanceBias(this.autoGoal.pos, target)
          if (avoided) target.copy(avoided)
          rot.setFromRotationMatrix(look.lookAt(zero, target, Y))
          const alignment = clamp((fwd.set(0, 0, -1).applyQuaternion(this.q).dot(target) - 0.45) / 0.55)
          invQ.copy(this.q).invert()
          const turn = tmp.copy(target).applyQuaternion(invQ).x
          this.q.rotateTowards(rot, 1.65 * dt)
          this.rate.set(0, 0, 0)
          this.bank = damp(this.bank, -turn * 0.47, 4, dt)
          const decelFactor = clamp((goalDist - this.autoGoal.stopDistM) / 1450, 0.12, 1)
          this.throttle = alignment * decelFactor
          this.rcs.pitch = this.rcs.yaw = this.rcs.roll = this.rcs.strafeX = this.rcs.strafeY = this.rcs.brake = 0
        }
      } else if (this.distance < 0.001) {
        this.jump = 0.001
        this.auto = false
        this.emit('jump', this.gate.id)
        this.nav = computeNavSolution(this, this.graph)
        return
      } else {
        if (this.stage && this.pos.distanceTo(this.stage) < 240) this.stage = null
        const goal = this.stage || this.gate.pos
        target.subVectors(goal, this.pos).normalize()
        const avoided = this._avoidanceBias(goal, target)
        if (avoided) target.copy(avoided)

        rot.setFromRotationMatrix(look.lookAt(zero, target, Y))
        const alignment = clamp((fwd.set(0, 0, -1).applyQuaternion(this.q).dot(target) - 0.55) / 0.45)
        invQ.copy(this.q).invert()
        const turn = tmp.copy(target).applyQuaternion(invQ).x
        this.q.rotateTowards(rot, 1.5 * dt)
        this.rate.set(0, 0, 0)
        this.bank = damp(this.bank, -turn * 0.47, 4, dt)
        this.throttle = alignment * (this.stage ? 0.68 : 1)
        this.rcs.pitch = this.rcs.yaw = this.rcs.roll = this.rcs.strafeX = this.rcs.strafeY = this.rcs.brake = 0
      }
    } else {
      // Counter-thrust on thumb release shortens coast past a small target.
      // Integrate at the fixed physics rate, independent of display refresh.
      const response = keys.touchFlight ? 8.8 : 7
      const arrest = keys.touchFlight ? 15.8 : 7
      this.rate.x = damp(this.rate.x, pitch * 1.05 * craft.turn, (pitch ? response : arrest) * craft.turn, dt)
      this.rate.y = damp(this.rate.y, -yaw * 1.18 * craft.turn, (yaw ? response : arrest) * craft.turn, dt)
      this.rate.z = damp(this.rate.z, roll * 1.55 * craft.turn, (roll ? response+1 : arrest+1) * craft.turn, dt)
      this.q
        .multiply(rot.setFromAxisAngle(X, this.rate.x * dt))
        .multiply(rot.setFromAxisAngle(Y, this.rate.y * dt))
        .multiply(rot.setFromAxisAngle(Z, this.rate.z * dt))
        .normalize()
      this.bank = damp(this.bank, this.rate.y * 0.43, 5, dt)
      const throttleRate = keys.touchFlight ? 0.92 : 0.58
      this.throttle = clamp(this.throttle + thrust * dt * throttleRate * craft.acceleration, -0.32, 1)
      this.rcs.pitch = pitch
      this.rcs.yaw = yaw
      this.rcs.roll = roll
      this.rcs.strafeX = strafeX
      this.rcs.strafeY = strafeY
      this.rcs.brake = brake || matchVel ? 1 : 0
    }

    const braking = Boolean(brake || matchVel)
    if (braking) this.throttle = 0
    if (!boost && this.charge > 0.15) this.depleted = false
    const firing = Boolean(boost && !this.depleted && !braking)
    const tTier = Math.max(0, Math.min(3, Number(thrusterTier) || 0))
    const effBoostMax = BOOST * (this.auto ? 1 : craft.boost) * (1 + tTier * 0.06)
    const drainRate = -0.216 * (1 - tTier * 0.08)
    const regenRate = 0.1 * (1 + tTier * 0.16) * (this.auto ? 1 : (craft.boostRecharge || 1))
    this.charge = clamp(this.charge + dt * (firing ? drainRate : regenRate))
    if (this.charge === 0) this.depleted = true
    this.boost = damp(this.boost, +firing, braking ? 10 : 4.5, dt)

    fwd.set(0, 0, -1).applyQuaternion(this.q)
    right.set(1, 0, 0).applyQuaternion(this.q)
    up.set(0, 1, 0).applyQuaternion(this.q)

    if (this.assist || this.auto) {
      const desiredSpeed = MathUtils.lerp(this.throttle * MAX, effBoostMax, this.boost)
      desiredVel.copy(fwd).multiplyScalar(desiredSpeed)
      if (!this.auto && (strafeX || strafeY)) {
        desiredVel.addScaledVector(right, strafeX * RCS_MAX * craft.lateral)
        desiredVel.addScaledVector(up, strafeY * RCS_MAX * craft.lateral)
      }
      const trackRate = braking ? 6 : this.auto ? 4 : (keys.touchFlight ? 3.15 : 2.7) * craft.acceleration
      this.vel.lerp(desiredVel, 1 - Math.exp(-dt * trackRate))
      if (!matchVel && !desiredSpeed && !strafeX && !strafeY && this.vel.lengthSq() < 0.1) {
        this.vel.set(0, 0, 0)
      }
    } else {
      // Decoupled Newtonian drift: velocity preserves momentum unless thrusters or retro-brakes fire.
      if (braking) {
        this.vel.multiplyScalar(Math.exp(-dt * 6))
        if (!matchVel && this.vel.lengthSq() < 0.1) this.vel.set(0, 0, 0)
      } else {
        const coastingSpeed = this.vel.length()
        if (this.throttle) this.vel.addScaledVector(fwd, this.throttle * DECOUPLED_THRUST_ACCEL * craft.acceleration * dt)
        if (this.boost > 0.01) this.vel.addScaledVector(fwd, this.boost * DECOUPLED_BOOST_ACCEL * craft.acceleration * dt)
        if (strafeX) this.vel.addScaledVector(right, strafeX * DECOUPLED_RCS_ACCEL * craft.lateral * dt)
        if (strafeY) this.vel.addScaledVector(up, strafeY * DECOUPLED_RCS_ACCEL * craft.lateral * dt)
        // Preserve momentum after boost without letting normal thrust add more speed.
        const speedLimit = Math.max(coastingSpeed, MathUtils.lerp(MAX, effBoostMax, this.boost))
        const curLen = this.vel.length()
        if (curLen > speedLimit) this.vel.multiplyScalar(speedLimit / curLen)
      }
    }

    this.speed = this.vel.length()

    // Emit proximity approach cue chronologically before any rim/rock/gate contact in this tick.
    if (this.distance < 2600 && !this.close) {
      this.close = true
      this.emit('approach', this.gate.id)
    }

    // Authoritative continuous swept motion & contact resolution (rocks + gate apertures + gate rims).
    const sectorRocks = this.rockCatalog.forSector(this.sector)
    let remaining = dt
    let nearestDist = 9999

    for (let iter = 0; iter < MAX_SUB_CONTACTS && remaining > 1e-7; iter++) {
      segEnd.copy(this.pos).addScaledVector(this.vel, remaining)
      const candidates = sectorRocks.querySegment(this.pos, segEnd, 140)
      for (let i = 0; i < candidates.length; i++) {
        const d = this.pos.distanceTo(candidates[i].pos) - candidates[i].r
        if (d < nearestDist) nearestDist = d
      }
      const contact = findEarliestContact(this.pos, segEnd, candidates, this.gates)

      if (!contact) {
        this.pos.copy(segEnd)
        remaining = 0
        break
      }

      if (contact.kind === 'gate-jump') {
        this.pos.lerpVectors(this.pos, segEnd, contact.t)
        this.targetIndex = contact.gateIndex
        this.jump = 0.001
        this.auto = false
        this.emit('jump', contact.id)
        this.nav = computeNavSolution(this, this.graph)
        return
      }

      if (contact.kind === 'rock') {
        const { rock, normal, radius } = contact
        this.pos.copy(rock.pos).addScaledVector(normal, radius + CONTACT_SKIN)
        const into = normal.dot(this.vel)
        if (into < 0) {
          this.vel.reflect(normal).multiplyScalar(0.42)
        }
        this.speed = this.vel.length()
        if (this.auto) {
          const tangent = tmp.copy(normal).cross(this.gate.axis)
          if (tangent.lengthSq() < 1e-5) tangent.set(0, 1, 0)
          this.stage = this.pos.clone().addScaledVector(tangent.normalize(), radius * 2 + 130)
        }
        if (this.shake < 0.2) this.emit('alert', contact.id)
        this.shake = 0.66
        this.boost = 0
        this.throttle = 0
        this.lastImpact = { kind: 'rock', id: contact.id, tick: this.tickIndex }
        remaining = contact.overlap ? 0 : remaining * Math.max(0, 1 - contact.t)
        if (iter === MAX_SUB_CONTACTS - 1 && remaining > 1e-5) {
          this.contactBudgetExhausted++
        }
        continue
      }

      if (contact.kind === 'gate-rim') {
        const g = this.gates[contact.gateIndex]
        const curAxial = tmp.subVectors(this.pos, g.pos).dot(g.axis)
        this.pos.lerpVectors(this.pos, segEnd, contact.t)
        const hitAxial = tmp.subVectors(this.pos, g.pos).dot(g.axis)
        this.pos.addScaledVector(g.axis, contact.sideSign * g.scale * 18 - hitAxial)
        if (g.axis.dot(this.vel) * contact.sideSign < 0 || Math.abs(curAxial) < g.scale * 16) {
          this.vel.reflect(g.axis).multiplyScalar(0.2)
        }
        this.speed = this.vel.length()
        this.throttle = 0
        this.boost = 0
        this.depleted = true
        this.shake = 1
        this.lastImpact = { kind: 'gate-rim', id: contact.id, tick: this.tickIndex }
        this.emit('alert', contact.id)
        if (this.auto) this.autopilot(true)
        remaining = 0
        break
      }
    }

    this.nearestRockDist = nearestDist

    if (this.distance < 2600 && !this.close) {
      this.close = true
      this.emit('approach', this.gate.id)
    }
    if (this.distance > 3100) this.close = false
    this.nav = computeNavSolution(this, this.graph)
  }
}
