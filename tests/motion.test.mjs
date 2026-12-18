import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera } from 'three'
import { Flight } from '../src/flight.js'
import { SimulationClock, SIM_DT, capturePose } from '../src/sim/clock.js'
import { createCameraRig } from '../src/view/camera.js'

const handheld = { handheld: true }
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} vs ${expected}`)

test('Clock alternates owned buffers and presents a continuous half step without touching flight', () => {
  const flight = new Flight()
  const clock = new SimulationClock(flight)
  const independent = capturePose(flight)
  const { curr, prev, renderPose } = clock
  const originalPos = flight.pos.clone()
  const result = clock.advance(SIM_DT * 1.5, { strafeX: 1 }, () => { flight.depleted = true })
  assert.equal(clock.prev, curr)
  assert.equal(clock.curr, prev)
  assert.equal(result.pose, renderPose)
  assert.equal(result.pose.depleted, true)
  assert.equal(result.pose.rcs.strafeX, 1)
  assert.equal(clock.prev.rcs.strafeX, 0)
  assert.equal(independent.rcs.strafeX, 0)
  near(result.alpha, .5)
  near(result.pose.pos.distanceTo(originalPos), flight.pos.distanceTo(originalPos) / 2)
  assert.notEqual(result.pose.q, flight.q)
  assert.notEqual(result.pose.pos, flight.pos)
  assert.notEqual(result.pose.rcs, flight.rcs)
  clock.advance(SIM_DT, {})
  assert.equal(clock.curr, curr)
  assert.equal(clock.prev, prev)
  assert.equal(clock.prev.rcs.strafeX, 1)
  assert.equal(clock.curr.rcs.strafeX, 0)
  flight.reset(1)
  clock.snap()
  assert.equal(clock.curr, curr)
  assert.equal(clock.prev, prev)
  assert.equal(renderPose.sector, 1)
  assert.ok(renderPose.pos.equals(flight.pos))
  assert.ok(independent.pos.equals(originalPos))
})

test('A capped frame preserves fractional tick phase and accounts for every dropped tick', () => {
  const clock = new SimulationClock(new Flight(), { maxSteps: 2 })
  const frame = clock.advance(SIM_DT * 5.75, {})
  assert.equal(frame.steps, 2)
  near(frame.alpha, .75)
  near(clock.droppedSeconds, 3 * SIM_DT)
  const next = clock.advance(.25 * SIM_DT, {})
  assert.equal(next.steps, 1)
  near(next.alpha, 0)
  near(next.simTime + clock.droppedSeconds, 6 * SIM_DT)
})

function flyRamp(steps) {
  const camera = new PerspectiveCamera(52, 844 / 390)
  const rig = createCameraRig(camera)
  const pose = capturePose(new Flight())
  rig.update(pose, 0, 0, 844, 390, handheld)
  let time = 0
  for (const dt of steps) {
    time += dt
    pose.rate.set(.75 * time, -.9 * time, 0)
    pose.boost = .8 * time
    rig.update(pose, time, dt, 844, 390, handheld)
  }
  return { camera, rig, pose, time }
}

test('Chase, cockpit and lens follow the same turn and boost ramp at uneven frame rates', () => {
  const fixed = hz => Array(hz).fill(1 / hz)
  const reference = flyRamp(fixed(120))
  assert.ok(reference.rig.lagX > 1)
  assert.ok(reference.camera.fov > 55)
  const irregular = Array(10).fill([1, 3, 2, 6]).flat().map(n => n * SIM_DT)
  for (const steps of [fixed(20), fixed(30), fixed(60), fixed(90), fixed(144), irregular]) {
    const { camera, rig } = flyRamp(steps)
    for (const axis of ['lagX', 'lagY', 'lagZ', 'headX', 'headY', 'headZ', 'headYaw', 'headPitch']) {
      near(rig[axis], reference.rig[axis])
    }
    near(camera.fov, reference.camera.fov)
  }
})

test('Real turn reversals, boost and braking stay close to the 120 Hz camera under missed frames', () => {
  const commands = tick => ({
    yaw: tick < 120 ? .8 : tick < 220 ? -.74 : 0,
    pitch: tick < 130 ? .65 : 0,
    boost: tick >= 30 && tick < 153,
    thrust: tick < 180,
    brake: tick >= 200 && tick < 280
  })
  function trace(ticksPerFrame) {
    const camera = new PerspectiveCamera(52, 844 / 390)
    const rig = createCameraRig(camera)
    const clock = new SimulationClock(new Flight())
    rig.update(clock.renderPose, 0, 0, 844, 390, handheld)
    const samples = []
    for (let i = 0; i < 40; i++) {
      for (const ticks of ticksPerFrame) {
        const dt = ticks * SIM_DT
        const { pose, simTime } = clock.advance(dt, commands)
        rig.update(pose, simTime, dt, 844, 390, handheld)
      }
      samples.push({ x: rig.lagX, z: rig.lagZ, fov: camera.fov })
    }
    return samples
  }
  const reference = trace(Array(12).fill(1))
  const irregular = trace([1, 3, 2, 6])
  for (let i = 0; i < reference.length; i++) {
    assert.ok(Math.abs(reference[i].x - irregular[i].x) < .02, 'lateral drift exceeds 2 cm')
    assert.ok(Math.abs(reference[i].z - irregular[i].z) < .06, 'fore-aft drift exceeds 6 cm')
    assert.ok(Math.abs(reference[i].fov - irregular[i].fov) < .1, 'lens drift exceeds 0.1 degree')
  }
})

test('Zero-time resumes hold inertia, rotation reframes immediately, and reduced motion clears offsets', () => {
  const { rig, pose, camera, time } = flyRamp(Array(15).fill(1 / 60))
  const position = camera.position.clone()
  const rotation = camera.quaternion.clone()
  const fov = camera.fov
  rig.update(pose, time, 0, 844, 390, handheld)
  assert.ok(camera.position.equals(position))
  assert.ok(camera.quaternion.equals(rotation))
  near(camera.fov, fov)
  camera.aspect = 390 / 844
  const { portrait } = rig.update(pose, time, 0, 390, 844, handheld)
  near(camera.fov, fov + portrait * 38)
  rig.reducedMotion = true
  rig.update(pose, time, SIM_DT, 390, 844, handheld)
  near(camera.fov, 52 + portrait * 38)
  near(rig.headYaw, 0)
  near(rig.lagZ, 0)
})

test('Spawning and a gate origin change produce no false acceleration kick', () => {
  const camera = new PerspectiveCamera(52, 844 / 390)
  const rig = createCameraRig(camera)
  const pose = capturePose(new Flight())
  pose.speed = 680
  pose.warp = 1
  rig.update(pose, 0, SIM_DT, 844, 390, handheld)
  near(rig.accelKick, 0)
  pose.sector++
  pose.speed = 0
  rig.update(pose, SIM_DT, SIM_DT, 844, 390, handheld)
  near(rig.accelKick, 0)
  pose.speed = 3
  rig.update(pose, 2 * SIM_DT, SIM_DT, 844, 390, handheld)
  assert.ok(rig.accelKick > 0)
})
