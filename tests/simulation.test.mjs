import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { Flight, MAX } from '../src/flight.js'
import { SimulationClock, SIM_HZ, SIM_DT } from '../src/sim/clock.js'
import { compileRouteGraph, DEFAULT_SECTOR_DEFS } from '../src/world/graph.js'

test('B03: 120 Hz fixed-timestep clock replays identically across 20, 30, 60, 90, 120, and 144 Hz', () => {
  const durationSec = 4
  const commandForTick = tick => ({
    thrust: 1,
    yaw: tick < SIM_HZ ? 0.32 : 0,
    pitch: tick >= SIM_HZ && tick < 2 * SIM_HZ ? 0.15 : 0,
    boost: tick >= 2 * SIM_HZ && tick < 3 * SIM_HZ
  })

  function replayAt(renderHz) {
    const events = []
    const f = new Flight(() => {}, { onEvent: e => events.push(`${e.tick}:${e.seq}:${e.kind}`) })
    const clock = new SimulationClock(f)
    const frameDt = 1 / renderHz
    const frames = Math.round(durationSec * renderHz)
    for (let i = 0; i < frames; i++) {
      clock.advance(frameDt, commandForTick)
    }
    return { ticks: clock.totalTicks, pos: f.pos.toArray(), q: f.q.toArray(), speed: f.speed, events }
  }

  const ref = replayAt(120)
  assert.equal(ref.ticks, durationSec * SIM_HZ)
  for (const hz of [20, 30, 60, 90, 144]) {
    const run = replayAt(hz)
    assert.equal(run.ticks, ref.ticks, `tick count mismatch at ${hz} Hz`)
    assert.deepEqual(run.events, ref.events, `event stream diverged at ${hz} Hz`)
    for (let k = 0; k < 3; k++) {
      assert.ok(Math.abs(run.pos[k] - ref.pos[k]) < 1e-9, `pos[${k}] diverged at ${hz} Hz: ${run.pos[k]} vs ${ref.pos[k]}`)
    }
    for (let k = 0; k < 4; k++) {
      assert.ok(Math.abs(run.q[k] - ref.q[k]) < 1e-9, `q[${k}] diverged at ${hz} Hz`)
    }
  }
})

test('B03: SimulationClock caps catch-up on long pauses and reports dropped time cleanly', () => {
  const f = new Flight()
  const clock = new SimulationClock(f)
  const res = clock.advance(5.0, { thrust: 1 })
  assert.ok(res.steps <= 12)
  assert.ok(clock.droppedSeconds >= 4.89)
  assert.ok(f.pos.toArray().every(Number.isFinite))
})

test('B04: cloneState/restoreState isolates a multi-jump tour without mutating prior voyage', () => {
  const f = new Flight()
  f.reset(0)
  for (let i = 0; i < 120; i++) f.tick(SIM_DT, { thrust: 1, yaw: 0.4 })
  f.setAssist(false)
  const saved = f.cloneState()

  // Simulate an isolated tour mutating sector, position, jumps, and autopilot
  f.reset(2)
  f.jumps += 3
  f.autopilot(true)
  for (let i = 0; i < 60; i++) f.tick(SIM_DT)

  f.restoreState(saved)
  assert.equal(f.sector, 0)
  assert.equal(f.jumps, 0)
  assert.equal(f.assist, false)
  assert.deepEqual(f.pos.toArray(), saved.pos)
  assert.deepEqual(f.vel.toArray(), saved.vel)
})

test('B05: compiled route graph validates errors and supports adding a 4th sector via data only', () => {
  // Invalid graphs must fail validation
  assert.throws(() => compileRouteGraph([]), /at least one sector/)
  assert.throws(() => compileRouteGraph([
    { id: 'a', gates: [{ id: 'g1', to: 'a', pos: [0, 0, -500], yaw: 0, scale: 10 }] }
  ]), /cannot target its own sector/)
  assert.throws(() => compileRouteGraph([
    { id: 'a', gates: [{ id: 'g1', to: 'missing', pos: [0, 0, -500], yaw: 0, scale: 10 }] }
  ]), /unknown destination/)
  assert.throws(() => compileRouteGraph([
    { id: 'a', gates: [{ id: 'g1', to: 'b', pos: [0, 0, -500], yaw: 0, scale: 10 }] },
    { id: 'b', gates: [{ id: 'g2', to: 'a', pos: [0, 0, -500], yaw: 0, scale: 10 }] },
    { id: 'orphan', gates: [{ id: 'g3', to: 'a', pos: [0, 0, -500], yaw: 0, scale: 10 }] }
  ]), /Unreachable sectors/)

  // Add a 4th sector ("solaris") purely via data
  const fourSectors = [
    ...DEFAULT_SECTOR_DEFS.map(s => s.id === 'kepler'
      ? { ...s, gates: [...s.gates, { id: 'k-s', to: 'solaris', pos: [0, 0, -2400], yaw: 0, scale: 10 }] }
      : s),
    {
      id: 'solaris',
      name: 'Solaris Crown',
      gate: 'Solaris',
      type: 'Starforge',
      color: '#ffdf7a',
      code: 'SC–04',
      gates: [{ id: 's-k', to: 'kepler', pos: [0, 0, -2400], yaw: 0, scale: 10 }]
    }
  ]
  const graph = compileRouteGraph(fourSectors)
  const f = new Flight(() => {}, { graph })
  f.select(2) // k-s gate to solaris
  assert.equal(f.dest(), 3)
  f.autopilot(true)
  for (let i = 0; i < 20 * SIM_HZ && f.sector !== 3; i++) f.tick(SIM_DT)
  assert.equal(f.sector, 3)
  assert.equal(f.sectorInfo.id, 'solaris')
})

test('B06: 6-DOF decoupled drift preserves velocity vector during 90-deg turn, RCS translates, and manual cancels autopilot', () => {
  const f = new Flight()
  // Build forward velocity along -Z
  for (let i = 0; i < 2 * SIM_HZ; i++) f.tick(SIM_DT, { thrust: 1 })
  assert.ok(f.vel.z < -MAX * 0.5)

  // Engage decoupled drift, release thrust, and yaw hard right for 1 second
  f.setAssist(false)
  f.throttle = 0
  const velBefore = f.vel.clone()
  for (let i = 0; i < SIM_HZ; i++) f.tick(SIM_DT, { yaw: 1 })
  assert.ok(f.vel.distanceTo(velBefore) < 1e-5, 'decoupled mode must preserve momentum vector during pure rotation')
  const nose = new Vector3(0, 0, -1).applyQuaternion(f.q)
  assert.ok(Math.abs(nose.x) > 0.5, 'ship nose rotated significantly away from velocity vector')

  // RCS strafe & vertical translate in coupled mode
  f.reset(0)
  for (let i = 0; i < SIM_HZ; i++) f.tick(SIM_DT, { strafeX: 1, strafeY: 1 })
  assert.ok(f.pos.x > 20 && f.pos.y > 20, `expected RCS lateral/vertical displacement, got ${f.pos.toArray()}`)

  // Every new manual channel cancels autopilot on the very next tick
  for (const key of ['strafeX', 'strafeY', 'matchVel']) {
    const events = []
    const fp = new Flight(e => events.push(e))
    fp.autopilot(true)
    fp.tick(SIM_DT, { [key]: 1 })
    assert.equal(fp.auto, false, `${key} must cancel autopilot immediately`)
    assert.deepEqual(events, ['engage', 'disengage'])
  }
})

test('B06: obstacle-aware autopilot steers cleanly around a rock placed directly on its approach line', () => {
  const singleGateGraph = compileRouteGraph([
    {
      id: 'kepler',
      name: 'Kepler Reach',
      gates: [{ id: 'k-v', to: 'vesper', pos: [0, 0, -3000], yaw: 0, scale: 10 }]
    },
    {
      id: 'vesper',
      name: 'Vesper Drift',
      gates: [{ id: 'v-k', to: 'kepler', pos: [0, 0, -3000], yaw: 0, scale: 10 }]
    }
  ])
  const blocker = { id: 'kepler.rock.blocker', index: 0, pos: new Vector3(0, 0, -1200), r: 60, collisionRadius: 73, spin: 0, angles: [0, 0, 0] }
  const customCatalog = {
    forSector: () => ({
      rocks: [blocker],
      querySegment: () => [blocker]
    })
  }
  const alerts = []
  const f = new Flight(e => { if (e === 'alert') alerts.push(e) }, { graph: singleGateGraph, rockCatalog: customCatalog })
  f.autopilot(true)
  for (let i = 0; i < 20 * SIM_HZ && !f.jump; i++) f.tick(SIM_DT)
  assert.ok(f.jump > 0, 'autopilot should reach gate after avoiding rock')
  assert.equal(alerts.length, 0, 'obstacle-aware autopilot should avoid hitting the blocking rock')
})
