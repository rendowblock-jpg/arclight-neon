import test from 'node:test'
import assert from 'node:assert/strict'
import { Flight } from '../src/flight.js'
import { SIM_DT } from '../src/sim/clock.js'
import { ECHO_HOLD_TICKS } from '../src/sim/echo.js'
import { MissionBridge } from '../src/sim/mission-bridge.js'
import { VoyageStore } from '../src/platform/storage.js'
import { DEFAULT_ROCK_CATALOG } from '../src/world/rocks.js'

test('Rim surface receiver requires uninterrupted Echo on the real pad and exports a single recording', async () => {
  const events = []
  const mission = new MissionBridge({ onEvent: event => events.push(event) })
  const flight = new Flight()
  flight.reset(2)
  flight.autopilotTo(mission.buildAutopilotGoal('umbra.rim', 0))
  let t = 0
  function step() {
    flight.tick(SIM_DT, {})
    t += SIM_DT
    mission.tick(SIM_DT, flight, {}, DEFAULT_ROCK_CATALOG, t)
  }
  for (let i = 0; flight.auto && i < 50 / SIM_DT; i++) step()
  assert.equal(mission.executeContextAction(flight, t)?.id, 'land-assist')
  for (let i = 0; !mission.nacre.landed && i < 65 / SIM_DT; i++) step()
  assert.equal(mission.lastNacreSnap.padId, 'rim-pad')
  assert.ok(mission.lastNacreSnap.landed)
  const progress = mission.echo.getSiteState('umbra.rim')
  for (let i = 0; i < ECHO_HOLD_TICKS; i++) step()
  assert.equal(progress.state, 'available')
  assert.match(mission.getContextAction(flight, t).label, /X to observe/)
  mission.toggleEcho()
  for (let i = 0; i < 80; i++) step()
  assert.equal(mission.lastEchoSnap.holdTicks, 80)
  mission.toggleEcho()
  mission.toggleEcho()
  for (let i = 0; i < ECHO_HOLD_TICKS - 1; i++) step()
  mission.tick(0, flight, {}, DEFAULT_ROCK_CATALOG, t)
  assert.equal(progress.state, 'available')
  step()
  assert.equal(progress.state, 'recorded')
  assert.equal(progress.bearings.length, 0)
  for (let i = 0; i < ECHO_HOLD_TICKS; i++) step()
  const recorded = events.filter(e => e.kind === 'echo-recorded')
  assert.equal(recorded.length, 1)
  const store = new VoyageStore({ protocol: 'file:' })
  const {json} = await store.exportSnapshot(mission.serializeVoyage(flight))
  const {state} = await store.importSave(json, {targetSlot: 'pilot-01', expectedRevision: 0})
  const restored = new MissionBridge()
  restored.hydrateVoyage(state, new Flight())
  assert.equal(restored.echo.getSiteState('umbra.rim').state, 'recorded')
  assert.equal(restored.echo.fileAtStation('umbra.cairn').ok, true)
  assert.equal(restored.echo.fileAtStation('umbra.cairn').alreadyFiled, true)
})
