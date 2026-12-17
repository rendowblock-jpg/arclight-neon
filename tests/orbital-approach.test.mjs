import test from 'node:test'
import assert from 'node:assert/strict'
import { Flight, MAX } from '../src/flight.js'
import { SIM_DT } from '../src/sim/clock.js'
import { MissionBridge } from '../src/sim/mission-bridge.js'
import { PLANET_BODIES } from '../src/view/planets.js'
import { DEFAULT_ROCK_CATALOG } from '../src/world/rocks.js'

function approach(id, gap, closing) {
  const body = PLANET_BODIES.byId[id]
  const flight = new Flight()
  const bridge = new MissionBridge()
  flight.reset(body.sectorIndex)
  flight.pos.copy(body.center)
  flight.pos.z += body.orbitalFloorRadiusM + gap
  flight.vel.set(0, 0, -closing)
  flight.speed = flight.vel.length()
  let time = 0
  const sample = (tour = false, input = {}) => {
    time += SIM_DT
    return bridge.tick(SIM_DT, flight, input, DEFAULT_ROCK_CATALOG, time, tour).planet
  }
  return { body, flight, sample }
}

test('Sustained inward thrust progresses from advance warning to braking to a stable floor', () => {
  const { body, flight, sample } = approach('kepler', 3000, MAX)
  const start = sample()
  assert.equal(start.floorWarning, null)
  assert.equal(start.closureMps, MAX)
  flight.throttle = 1
  const attitude = flight.q.clone()
  const warnings = new Set()
  let previous = start
  for (let step = 0; step < 960; step++) {
    flight.tick(SIM_DT, {})
    const p = sample()
    if (p.floorWarning) warnings.add(p.floorWarning)
    assert.ok(p.clearanceM >= 0 && p.clearanceM <= previous.clearanceM + 1e-7)
    assert.ok(p.closureMps <= previous.closureMps + 1e-7)
    assert.ok(previous.closureMps - p.closureMps < 5, 'no abrupt stop')
    assert.ok(Math.abs(flight.speed - p.closureMps) < 1e-7)
    assert.ok(flight.pos.distanceTo(body.center) >= body.orbitalFloorRadiusM - 1e-7)
    assert.equal(flight.shake, 0)
    previous = p
  }
  assert.deepEqual([...warnings], ['approach', 'braking', 'limit'])
  assert.ok(previous.clearanceM < 1e-7)
  assert.equal(flight.speed, 0)
  assert.ok(flight.q.equals(attitude))
  assert.equal(start.clearanceM, 3000, 'prior snapshots must stay independent')
})

test('A fast tangent pass is untouched, while unsafe descent preserves both lateral axes', () => {
  const { flight, sample } = approach('kepler', 8, 12)
  flight.vel.set(680, -200, -12)
  const grazing = flight.vel.clone()
  assert.equal(sample().floorWarning, null)
  assert.ok(flight.vel.equals(grazing))
  flight.vel.z = -340
  const p = sample()
  assert.equal(p.floorWarning, 'braking')
  assert.ok(p.closureMps > 0 && p.closureMps < 340)
  assert.equal(flight.vel.x, 680)
  assert.equal(flight.vel.y, -200)
  assert.equal(flight.speed, flight.vel.length())
})

test('Overshoot at boost speed arrests only descent on every orbital body, including airless moons', () => {
  for (const body of PLANET_BODIES.all) {
    const { flight, sample } = approach(body.id, -17, 2200)
    // Report post-Flight.tick motion to Nacre's standalone integrator.
    flight.tickIndex = 1
    flight.vel.x = 43
    const p = sample()
    assert.equal(p.bodyId, body.id)
    assert.equal(p.clearanceM, 0)
    assert.equal(p.floorWarning, 'limit')
    assert.equal(p.closureMps, 0)
    assert.equal(p.inAtmosphere, body.hasAtmosphere)
    if (!body.hasAtmosphere) assert.equal(p.atmoIntensity, 0)
    assert.ok(Math.abs(flight.pos.distanceTo(body.center) - body.orbitalFloorRadiusM) < 1e-7)
    assert.equal(flight.vel.z, 0)
    assert.equal(flight.speed, 43)
    assert.equal(flight.shake, 0)
    flight.vel.z = 55
    flight.tickIndex++
    assert.equal(sample().floorWarning, null)
    assert.equal(flight.vel.z, 55)
  }
})

test('Drift boost held into a moon cannot create repeated rebound or shake', () => {
  const { flight, sample } = approach('tide', 2, 1650)
  flight.setAssist(false)
  const command = { boost: true }
  for (let step = 0; step < 120; step++) {
    flight.tick(SIM_DT, command)
    const p = sample(false, command)
    assert.equal(p.clearanceM, 0)
    assert.equal(p.atmoIntensity, 0)
    assert.equal(flight.speed, 0)
    assert.equal(flight.shake, 0)
  }
})

test('Jump and cinematic poses bypass orbital intervention', () => {
  for (const tour of [true, false]) {
    const { flight, sample } = approach('kepler', -4, 400)
    if (!tour) flight.jump = 0.2
    const entered = flight.pos.clone()
    assert.equal(sample(tour).floorWarning, null)
    assert.ok(flight.pos.equals(entered))
    assert.equal(flight.vel.z, -400)
  }
})
