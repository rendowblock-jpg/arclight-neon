import test from 'node:test'
import assert from 'node:assert/strict'
import { Flight, MAX } from '../src/flight.js'
import { SIM_DT } from '../src/sim/clock.js'
import { MissionBridge } from '../src/sim/mission-bridge.js'
import { EXPEDITION_DATA, resolveEntityWorldVelocity } from '../src/world/expedition.js'
import { DEFAULT_ROCK_CATALOG } from '../src/world/rocks.js'
import { getPlanetProximity } from '../src/view/planets.js'

// Use the live tick order including the planetary floor and rotating moon.
// A successful isolated guidance test does not prove the approach is flyable.
function approach(id) {
  const bridge = new MissionBridge()
  const flight = new Flight()
  const goal = bridge.buildAutopilotGoal(id, 0)
  flight.reset(goal.sectorIndex)
  flight.autopilotTo(goal)
  assert.equal(flight.nav.targetId, id)
  assert.equal(flight.nav.targetKind, goal.kind)
  let time = 0
  function step() {
    flight.tick(SIM_DT, {})
    time += SIM_DT
    bridge.tick(SIM_DT, flight, {}, DEFAULT_ROCK_CATALOG, time)
  }
  function until(condition, seconds) {
    for (let tick = 0; tick < seconds / SIM_DT && !condition(); tick++) step()
    assert.ok(condition(), id + ' did not complete maneuver within ' + seconds + ' s')
  }
  function enter(action) {
    const result = bridge.executeContextAction(flight, time)
    assert.equal(result?.id, action, id)
    assert.ok(result.ok ?? result.result?.ok, id)
    step()
  }
  until(() => !flight.auto, 50)
  assert.equal(flight.jump, 0, id)
  return { flight, bridge, enter, step, until }
}

test('All expedition objectives clear planetary floors by at least an inspection radius', () => {
  const { sites, stations } = EXPEDITION_DATA
  for (const entity of [...sites, ...stations]) {
    const p = getPlanetProximity(entity.sectorIndex, entity.pos)
    assert.ok(p.altitudeM - p.orbitalFloorM >= 180, entity.id)
  }
})

for (const { id } of EXPEDITION_DATA.stations) {
  test('Station approach, capture and release: ' + id, () => {
    const { bridge, enter, until, step } = approach(id)
    enter('dock-clearance')
    enter('dock-assist')
    until(() => bridge.docking.state === 'docked', 40)
    step()
    assert.ok(bridge.lastDockSnap.inEnvelope)
    enter('undock')
    until(() => bridge.docking.state === 'idle', 30)
  })
}

for (const [id, pad] of [['umbra.rim', 'rim-pad'], ['umbra.basin', 'shadow-basin']]) {
  test('Track rotating site, touch down and lift off: ' + id, () => {
    const { bridge, enter, until, flight } = approach(id)
    assert.ok(bridge.lastNacreSnap.aglM < 1200)
    enter('land-assist')
    assert.equal(bridge.nacre.targetPadId, pad)
    until(() => bridge.nacre.landed, 65)
    assert.equal(bridge.nacre.padId, pad)
    enter('liftoff')
    assert.equal(bridge.nacre.landed, false)
    assert.equal(bridge.nacre.padId, null)
    assert.ok(flight.speed > 0)
  })
}

for (const { id } of EXPEDITION_DATA.sites.filter(s => s.frame !== 'nacre')) {
  test('Survey route settles inside the inspection envelope: ' + id, () => {
    const { flight, bridge, until } = approach(id)
    until(() => flight.speed <= bridge.echo.inspectSpeedMps, 3)
    assert.ok(flight.pos.distanceTo(bridge.customWaypoint.pos) <= bridge.echo.inspectDistanceM)
  })
}

test('Normal thrust respects drift speed limit without deleting boost momentum', () => {
  const flight = new Flight()
  flight.setAssist(false)
  for (let i = 0; i < 600; i++) flight.tick(SIM_DT, { thrust: 1 })
  assert.ok(Math.abs(flight.speed - MAX) < 1e-6)
  assert.equal(flight.charge, 1)
  flight.vel.set(0, 0, -1000)
  flight.tick(SIM_DT, { thrust: 1 })
  assert.ok(Math.abs(flight.speed - 1000) < 1e-6)
})

test('Match velocity follows Cairn in both flight modes, even from rest', () => {
  for (const assist of [true, false]) {
    const bridge = new MissionBridge()
    const flight = new Flight()
    flight.reset(2)
    flight.setAssist(assist)
    flight.vel.set(0, 0, 0)
    const waypoint = bridge.trackEntityById('umbra.cairn')
    const command = { matchVel: true }
    for (let i = 1; i <= 240; i++) {
      flight.tick(SIM_DT, command)
      bridge.tick(SIM_DT, flight, command, DEFAULT_ROCK_CATALOG, i * SIM_DT)
    }
    const target = resolveEntityWorldVelocity(waypoint.entity, 2)
    assert.ok(target.length() > 1)
    assert.ok(flight.vel.distanceTo(target) < 0.01)
  }
})
