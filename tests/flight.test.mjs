import test from 'node:test'
import assert from 'node:assert/strict'
import { Quaternion, Vector3 } from 'three'
import { Flight, worlds, stops, MAX, BOOST, DURATION } from '../src/flight.js'

const forward = new Vector3(0, 0, -1)
const up = new Vector3(0, 1, 0)

function pilot() {
  const events = []
  return { f: new Flight(event => events.push(event)), events }
}

function run(f, seconds, input = {}, hz = 60) {
  for (let i = 0; i < Math.round(seconds * hz); i++) f.tick(1 / hz, input)
}

function reachGate(f, hz = 60) {
  for (let i = 0; !f.jump && i < 30 * hz; i++) f.tick(1 / hz)
  assert.ok(f.jump > 0, 'expected to enter the gate within 30 simulated seconds')
}

function approach(f, gate, radius, depth, direction) {
  f.pos.copy(gate.pos).addScaledVector(up, radius * gate.scale).addScaledVector(gate.axis, depth)
  const heading = direction.clone().normalize()
  f.q.setFromUnitVectors(forward, heading)
  f.vel.copy(heading).multiplyScalar(BOOST)
  f.boost = 1
}

// Every directed route is flown in real simulation steps, including the
// opening approach, sector switch at peak warp and return to manual flight.
for (const [sector, from] of worlds.entries()) {
  for (const index of stops.keys()) {
    const next = (sector + 1 + index) % worlds.length
    test(`autopilot flies ${from.name} → ${worlds[next].name}`, () => {
      const { f, events } = pilot()
      const hz = [20, 60, 144][sector]
      f.reset(sector)
      f.select(index)
      assert.equal(f.dest(), next)
      f.autopilot(true)
      reachGate(f, hz)
      assert.equal(f.sector, sector)
      assert.equal(f.auto, false)
      assert.deepEqual(events, ['select', 'engage', 'approach', 'jump'])

      // Switching targets, trying to steer or re-engaging cannot redirect a jump.
      f.select(1 - index)
      f.autopilot(true)
      assert.equal(f.targetIndex, index)
      assert.equal(f.auto, false)
      run(f, DURATION * .45, { thrust: 1, yaw: 1 }, hz)
      assert.equal(f.sector, sector)
      assert.ok(f.warp > .95)
      run(f, DURATION * .1, {}, hz)
      assert.equal(f.sector, next)
      assert.equal(f.jumps, 1)
      run(f, DURATION * .5, {}, hz)
      assert.equal(f.jump, 0)
      assert.equal(f.warp, 0)
      assert.equal(f.speed, 0)
      assert.equal(f.pos.length(), 0)
      assert.equal(f.targetIndex, 0)
      assert.deepEqual(events.slice(4), ['arrive'])
    })
  }
}

test('autopilot recovers from a nearly tangent approach on both sides', () => {
  for (const side of [-1, 1]) {
    const { f, events } = pilot()
    f.pos.copy(f.gate.pos).addScaledVector(up, 4500).addScaledVector(f.gate.axis, 20 * side)
    f.autopilot(true)
    assert.ok(f.stage)
    reachGate(f)
    assert.equal(f.stage, null)
    assert.equal(events.includes('alert'), false)
  }
})

test('engaging at rest in the exact gate center starts a single transit', () => {
  const { f, events } = pilot()
  f.select(1)
  f.pos.copy(f.gate.pos)
  f.autopilot(true)
  f.tick(1 / 60)
  assert.ok(f.jump > 0)
  run(f, DURATION + .5)
  assert.equal(f.sector, 2)
  assert.equal(f.jumps, 1)
  assert.deepEqual(events.slice(-2), ['jump', 'arrive'])
})

test('approach cue only repeats after leaving the gate vicinity', () => {
  const { f, events } = pilot()
  for (const distance of [2500, 2650, 2550, 2700, 2400, 3400, 2500]) {
    f.pos.copy(f.gate.pos).addScaledVector(f.gate.axis, distance)
    f.tick(1 / 60)
  }
  assert.deepEqual(events, ['approach', 'approach'])
})

test('selecting another gate mid-flight redirects the autopilot', () => {
  const { f } = pilot()
  f.autopilot(true)
  run(f, 3)
  assert.ok(f.speed > .9 * MAX)
  f.select(1)
  assert.equal(f.auto, true)
  reachGate(f)
  assert.equal(f.targetIndex, 1)
  run(f, DURATION + .1)
  assert.equal(f.sector, 2)
})

test('each manual control cancels autopilot exactly once', () => {
  for (const control of ['yaw', 'pitch', 'roll', 'thrust', 'boost', 'brake']) {
    const { f, events } = pilot()
    f.autopilot(true)
    run(f, .1, { [control]: 1 })
    assert.equal(f.auto, false, control)
    assert.deepEqual(events, ['engage', 'disengage'], control)
  }
})

test('pitch, yaw and roll operate in local coordinates and settle on release', () => {
  const f = new Flight()
  for (const [axis, reference, component] of [
    ['pitch', forward, 'y'], ['yaw', forward, 'x'], ['roll', new Vector3(1, 0, 0), 'y']
  ]) {
    f.reset()
    run(f, .6, { [axis]: 1 })
    assert.ok(reference.clone().applyQuaternion(f.q)[component] > .3, axis)
    run(f, 2)
    assert.ok(f.rate.length() < .00001, axis)
  }
  run(f, 30, { pitch: .7, yaw: -.8, roll: 1 })
  assert.ok(Math.abs(f.q.length() - 1) < 1e-10)
  assert.equal(f.pos.length(), 0)
})

test('throttle holds at cruise, supports slower reverse, and brakes to rest', () => {
  const f = new Flight()
  run(f, 2, { thrust: 1 })
  run(f, 2)
  assert.equal(f.throttle, 1)
  assert.ok(f.speed > MAX * .99 && f.speed <= MAX)
  assert.ok(f.pos.z < 0)
  run(f, 2, { brake: true })
  assert.equal(f.throttle, 0)
  assert.equal(f.speed, 0)
  run(f, 3, { thrust: -1 })
  assert.ok(f.vel.z > 0 && f.speed < MAX / 2)
})

test('boost depletes, requires release to rearm and yields to braking', () => {
  const f = new Flight()
  run(f, 3, { boost: true })
  assert.ok(f.speed > .99 * BOOST && f.speed <= BOOST)
  run(f, 4, { boost: true })
  assert.ok(f.depleted && f.charge > .15 && f.speed < MAX)
  run(f, .1)
  assert.equal(f.depleted, false)
  run(f, .5, { boost: true })
  assert.ok(f.boost > .8)
  run(f, 2, { brake: true, boost: true, thrust: 1 })
  assert.ok(f.speed < .1)
  assert.equal(f.throttle, 0)
  run(f, 12)
  assert.equal(f.charge, 1)
})

test('high-speed manual traversal uses the actual gate, including from behind', () => {
  for (const [i, gate] of stops.entries()) {
    for (const side of [-1, 1]) {
      const { f, events } = pilot()
      f.select(1 - i)
      approach(f, gate, 50, side * 25, gate.axis.clone().multiplyScalar(-side))
      f.tick(.05, { boost: true })
      assert.equal(events.at(-1), 'jump')
      assert.equal(f.targetIndex, i)
      run(f, DURATION + .1)
      assert.equal(f.sector, i + 1)
    }
  }
})

test('a grazing boost is judged at the plane crossing, not the frame endpoint', () => {
  for (const gate of stops) {
    const { f, events } = pilot()
    // At 20 Hz this crosses at radius 71.5–71.6, then reaches 77–78.
    approach(f, gate, 70, 4, up.clone().multiplyScalar(4).sub(gate.axis))
    f.tick(.05, { boost: true })
    assert.equal(events.at(-1), 'jump')
    assert.equal(f.shake, 0)
  }
})

test('striking a rim reflects and damps velocity, flying outside clears it', () => {
  for (const gate of stops) {
    for (const side of [-1, 1]) {
      const { f, events } = pilot()
      const heading = gate.axis.clone().multiplyScalar(-side)
      approach(f, gate, 87, side * 18 * gate.scale, heading)
      f.tick(.05, { boost: true })
      assert.equal(events.at(-1), 'alert')
      assert.equal(f.jump, 0)
      assert.ok(f.vel.dot(heading) < 0 && f.vel.length() < BOOST / 2)
      assert.ok(f.shake > 0)
      assert.equal(f.boost, 0)
      f.reset()
      events.length = 0
      approach(f, gate, 110, side * 25, heading)
      f.tick(.05, { boost: true })
      assert.equal(f.jump, 0)
      assert.equal(events.includes('alert'), false)
    }
  }
})

test('reset restores flight controls in the current sector and preserves completed trips', () => {
  const f = new Flight()
  f.autopilot(true)
  reachGate(f)
  run(f, DURATION + .1)
  f.select(1)
  run(f, 1, { boost: true, pitch: 1, roll: 1, yaw: 1, thrust: 1 })
  f.reset()
  assert.equal(f.sector, 1)
  assert.equal(f.jumps, 1)
  assert.equal(f.charge, 1)
  assert.ok(f.q.equals(new Quaternion()))
  for (const vector of [f.pos, f.rate, f.vel]) assert.equal(vector.length(), 0)
  for (const key of ['targetIndex', 'speed', 'throttle', 'boost', 'bank', 'shake', 'jump', 'warp'])
    assert.equal(f[key], 0, key)
  for (const key of ['depleted', 'auto', 'close']) assert.equal(f[key], false, key)
})

test('reset during entry cancels pending transit without counting an arrival', () => {
  const { f, events } = pilot()
  f.autopilot(true)
  reachGate(f)
  run(f, DURATION * .25)
  f.reset()
  run(f, DURATION + .1)
  assert.equal(f.sector, 0)
  assert.equal(f.jumps, 0)
  assert.equal(f.warp, 0)
  assert.equal(events.includes('arrive'), false)
})
