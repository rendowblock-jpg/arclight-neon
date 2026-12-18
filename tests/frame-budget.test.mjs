import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createFrameBudget } from '../src/view/frame-budget.js'

test('FrameBudget: isolated long spike never triggers adaptive resolution drop', () => {
  const budget = createFrameBudget()
  const scene = { tier: 'balanced', gpuClass: 'integrated', quality: 1 }
  let now = 0
  for (let i = 0; i < 180; i++) {
    const dt = i === 30 ? 180 : 16.6
    now += dt
    scene.quality = budget.sample(dt, now, scene, true)
  }
  assert.equal(scene.quality, 1, 'one isolated stall must not downscale quality')
})

test('FrameBudget: sustained overload steps down cleanly and respects cooldown + floor', () => {
  const budget = createFrameBudget()
  const phoneBalanced = { tier: 'balanced', gpuClass: 'integrated', quality: 1 }
  let now = 0
  let firstDropAt = -1
  let secondDropAt = -1
  for (let i = 0; i < 200; i++) {
    now += 32
    const prev = phoneBalanced.quality
    phoneBalanced.quality = budget.sample(32, now, phoneBalanced, true)
    if (phoneBalanced.quality < prev) {
      if (firstDropAt < 0) firstDropAt = now
      else if (secondDropAt < 0) secondDropAt = now
    }
  }
  assert.ok(firstDropAt >= 800, 'waits for full evaluation window before first drop')
  assert.ok(secondDropAt - firstDropAt >= 1400, 'respects 1400 ms touch cooldown between drops')
  assert.equal(phoneBalanced.quality, 0.78, 'stops at touch balanced clarity floor')

  // Desktop balanced drops to 0.66 floor
  const desktop = { tier: 'balanced', gpuClass: 'discrete', quality: 1 }
  const b2 = createFrameBudget()
  let t2 = 0
  for (let i = 0; i < 300; i++) {
    t2 += 34
    desktop.quality = b2.sample(34, t2, desktop, false)
  }
  assert.equal(desktop.quality, 0.66, 'stops at desktop balanced floor')
})

test('FrameBudget: 90 Hz and 120 Hz smooth delivery holds steady and recovers after overload', () => {
  for (const frameMs of [11.11, 8.33]) {
    const budget = createFrameBudget()
    const scene = { tier: 'balanced', gpuClass: 'integrated', quality: 0.84 }
    let now = 0
    while (now < 32000) {
      now += frameMs
      scene.quality = budget.sample(frameMs, now, scene, true)
    }
    assert.equal(scene.quality, 1, `recovers to 1.0 smoothly at ${Math.round(1000 / frameMs)} Hz`)
  }
})

test('FrameBudget: rotation/resize hold clears accumulated overload and ignores non-finite samples', () => {
  const budget = createFrameBudget()
  const scene = { tier: 'balanced', gpuClass: 'integrated', quality: 1 }
  let now = 0
  // Accumulate 700 ms of overload just shy of evaluation window
  for (let i = 0; i < 20; i++) {
    now += 35
    scene.quality = budget.sample(35, now, scene, true)
  }
  // Rotation/resize fires hold(now, 1200)
  budget.hold(now, 1200)
  for (let i = 0; i < 30; i++) {
    now += 35
    scene.quality = budget.sample(35, now, scene, true)
  }
  assert.equal(scene.quality, 1, 'hold window suppresses downscaling during rotation/resize')
  assert.equal(budget.sample(Number.NaN, now + 2000, scene, true), 1)
  assert.equal(budget.sample(-5, now + 2016, scene, true), 1)
})

test('Frame-stall hardening: stopTour resets rig + holds scale, arrival save deferred, audio noise fast', () => {
  const mainSrc = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8')
  const audioSrc = fs.readFileSync(new URL('../src/audio.js', import.meta.url), 'utf8')
  const nacreSrc = fs.readFileSync(new URL('../src/view/nacre-mesh.js', import.meta.url), 'utf8')
  assert.ok(mainSrc.includes('scene.rig?.reset?.()'), 'stopTour must snap camera rig when restoring voyage')
  assert.ok(mainSrc.includes('scheduleArrivalCheckpoint()'), 'arrival checkpoint save must defer off warp-exit frame')
  assert.ok(audioSrc.includes('sampleRate * 2'), 'audio noise buffer uses fast 2 s loop')
  assert.ok(nacreSrc.includes('structMesh.visible = !orbital'), 'Nacre orbital LOD culls sub-pixel pad structures')
  assert.ok(nacreSrc.includes('clutter.mesh.visible = clutterVisible'), 'Nacre distance-culls boulder clutter beyond orbital range')
})
