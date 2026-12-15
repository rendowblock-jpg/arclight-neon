import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { Flight } from '../src/flight.js'
import { MissionBridge } from '../src/sim/mission-bridge.js'
import { DEFAULT_ROCK_CATALOG } from '../src/world/rocks.js'
import { SIM_DT } from '../src/sim/clock.js'
import { getStationForSector } from '../src/world/expedition.js'

test('Integrated MissionBridge: tracks entities, runs Echo + Docking + Traffic + Nacre + Save round-trip cleanly', () => {
  const events = []
  const bridge = new MissionBridge({ onEvent: e => events.push(e.kind) })
  const f = new Flight()

  // Activate Echo and track Silent Relay
  assert.equal(bridge.toggleEcho(), true)
  const wp = bridge.trackEntityById('kepler.silent-relay', 0)
  assert.equal(wp.id, 'kepler.silent-relay')
  assert.equal(wp.sectorIndex, 0)

  // Tick bridge in Kepler
  const snap0 = bridge.tick(SIM_DT, f, {}, DEFAULT_ROCK_CATALOG, 0, false)
  assert.equal(snap0.echo.active, true)
  assert.ok(Array.isArray(snap0.traffic) && snap0.traffic.length === 2)
  assert.equal(snap0.nacre.active, false)

  // Render adapter produces valid echo-fx and holomap shapes
  const echoFx = bridge.toEchoRenderSnapshot({ pos: f.pos, sector: f.sector }, 0)
  assert.equal(echoFx.active, true)
  assert.ok(Array.isArray(echoFx.bearings))
  const holo = bridge.toHolomapSnapshot({ pos: f.pos, vel: f.vel, sector: f.sector, nav: f.nav }, 0)
  assert.equal(holo.ship.sector, 0)
  assert.ok(holo.echo.sites['kepler.silent-relay'])

  // Context action appears when approaching Meridian Station
  f.pos.copy(getStationForSector(0).pos).add(new Vector3(0, 0, 600))
  const snapNear = bridge.tick(SIM_DT, f, {}, DEFAULT_ROCK_CATALOG, 1, false)
  assert.equal(snapNear.contextAction?.id, 'dock-clearance')
  const exec = bridge.executeContextAction(f, 1)
  assert.equal(exec.id, 'dock-clearance')
  assert.equal(bridge.docking.state, 'cleared')

  // Save/hydrate voyage preserves structure cleanly
  const saved = bridge.serializeVoyage(f)
  assert.equal(saved.format, 'arclight.voyage')
  assert.equal(saved.schema, 1)
  const bridge2 = new MissionBridge()
  bridge2.hydrateVoyage(saved)
  assert.deepEqual(bridge2.echo.receipts, bridge.echo.receipts)

  // Isolated tour mode never mutates echo state or grants context actions
  const tourSnap = bridge.tick(SIM_DT, f, {}, DEFAULT_ROCK_CATALOG, 2, true)
  assert.equal(tourSnap.contextAction, null)
})

test('Universal Point-to-Point Autopilot flies cleanly to Meridian Station staging point & builds Nacre entry goal', () => {
  const arrived = []
  const f = new Flight(() => {}, {
    onEvent: e => { if (e.kind === 'arrive-waypoint') arrived.push(e) }
  })
  const bridge = new MissionBridge()
  const goal = bridge.buildAutopilotGoal('kepler.meridian', 0)
  assert.ok(goal && goal.kind === 'station' && goal.sectorIndex === 0)
  f.autopilotTo(goal)
  assert.equal(f.auto, true)

  for (let i = 0; i < 4000 && f.auto; i++) {
    f.tick(SIM_DT, {})
    bridge.tick(SIM_DT, f, {}, DEFAULT_ROCK_CATALOG, i * SIM_DT, false)
  }
  assert.equal(f.auto, false, 'Autopilot should arrive and disengage cleanly')
  assert.equal(arrived.length, 1, 'arrive-waypoint event should fire once')
  assert.ok(f.pos.distanceTo(goal.pos) <= goal.stopDistM + 20, 'Ship should settle right at Meridian staging point')

  const padGoal = bridge.buildAutopilotGoal('rim-pad', 0)
  assert.ok(padGoal && padGoal.kind === 'pad' && padGoal.sectorIndex === 2)
})
