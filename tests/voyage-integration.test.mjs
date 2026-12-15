import test from 'node:test'
import assert from 'node:assert/strict'
import { Matrix4, Vector3 } from 'three'
import { Flight } from '../src/flight.js'
import { SIM_DT } from '../src/sim/clock.js'
import { ECHO_HOLD_TICKS } from '../src/sim/echo.js'
import { MissionBridge } from '../src/sim/mission-bridge.js'
import { VoyageStore } from '../src/platform/storage.js'
import { DEFAULT_ROCK_CATALOG } from '../src/world/rocks.js'
import { getSiteById, getStationForSector, resolveStationFrame } from '../src/world/expedition.js'

const slot = 'pilot-01'
const fileStore = () => new VoyageStore({ protocol: 'file:' })

test('Echo progress survives live export, checkpoint, import into a fresh session and recovery', async () => {
  const f = new Flight()
  const mission = new MissionBridge()
  const relay = getSiteById('kepler.silent-relay')
  const store = fileStore()
  let revision = 0
  const verify = async stage => {
    const live = mission.serializeVoyage(f)
    const { json } = await store.exportSnapshot(live)
    const saved = await store.save(slot, live, { expectedRevision: revision++ })
    assert.equal(saved.revision, revision)
    assert.equal((await store.exportSave(slot)).sha256, saved.sha256)
    const next = fileStore()
    const imported = await next.importSave(json, { targetSlot: slot, expectedRevision: 0 })
    const restored = await next.recover(slot)
    assert.deepEqual(restored.state, imported.state)
    const bridge = new MissionBridge()
    bridge.hydrateVoyage(restored.state, new Flight())
    const progress = bridge.echo.getSiteState(relay.id)
    assert.equal(progress.state, stage)
    assert.deepEqual(bridge.echo.receipts, mission.echo.receipts)
    assert.deepEqual(bridge.echo.worldDeltas, mission.echo.worldDeltas)
    assert.deepEqual(bridge.echo.ribbon, mission.echo.ribbon)
    assert.equal(progress.inspection.arcRad, mission.echo.getSiteState(relay.id).inspection.arcRad)
    if (stage !== 'one_bearing') assert.ok(progress.fix.point.distanceTo(relay.pos) < 0.01)
  }
  mission.echo.toggle()
  const tick = () => mission.echo.tick(SIM_DT, f, DEFAULT_ROCK_CATALOG, ++f.tickIndex * SIM_DT)
  for (const [origin, stage] of [[[0, 0, 0], 'one_bearing'], [[1700, 300, 680], 'located']]) {
    f.pos.set(...origin)
    f.q.setFromRotationMatrix(new Matrix4().lookAt(f.pos, relay.pos, new Vector3(0, 1, 0)))
    for (let i = 0; i < ECHO_HOLD_TICKS; i++) tick()
    await verify(stage)
  }
  f.vel.set(0, 0, 8)
  for (let i = 0; i <= 120; i++) {
    const a = i / 120 * 50 * Math.PI / 180
    f.pos.set(relay.pos.x + Math.cos(a) * 120, relay.pos.y, relay.pos.z + Math.sin(a) * 120)
    tick()
    if (i === 60) await verify('located')
  }
  await verify('recorded')
  assert.equal(mission.echo.fileAtStation('kepler.meridian').ok, true)
  await verify('filed')
})

test('Recovery reenters at the safe spawn or rotating berth and never trusts imported coordinates', async () => {
  const flight = new Flight()
  flight.reset(2)
  flight.select(1)
  flight.tickIndex = 7600
  flight.charge = 0.75
  flight.jumps = 8
  flight.assist = false
  const mission = new MissionBridge()
  const store = fileStore()
  const state = mission.serializeVoyage(flight)
  state.vessel.pos = [9999999, 0, 0]
  const { json } = await store.exportSnapshot(state)
  const receiver = fileStore()
  await receiver.importSave(json, { targetSlot: slot })
  const f = new Flight()
  const m = new MissionBridge()
  m.hydrateVoyage((await receiver.recover(slot)).state, f)
  assert.deepEqual(f.pos, flight.sectorInfo.safeSpawn)
  for (const k of ['sector', 'charge', 'assist', 'tickIndex', 'jumps', 'targetIndex']) assert.equal(f[k], flight[k])
  const station = getStationForSector(2)
  mission.docking.stationId = station.id
  mission.docking.state = 'docked'
  await store.save(slot, mission.serializeVoyage(flight), { expectedRevision: 0 })
  const time = flight.tickIndex * SIM_DT
  m.hydrateVoyage((await store.recover(slot)).state, f, time)
  assert.equal(m.docking.state, 'docked')
  assert.deepEqual(f.pos, resolveStationFrame(station, time).pos)
  assert.equal(m.executeContextAction(f, time).id, 'undock')
  await assert.rejects(receiver.importSave(json.replace('0.75', '0.74')), { code: 'CHECKSUM_MISMATCH' })
  assert.equal((await receiver.recover(slot)).state.vessel.charge, 0.75)
})
