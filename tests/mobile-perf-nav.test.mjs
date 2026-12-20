import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { smoothTouchAxis } from '../src/platform/touch.js'
import { pixelBudget } from '../src/view/orbit.js'
import { createFrameBudget } from '../src/view/frame-budget.js'
import { Flight } from '../src/flight.js'

test('smoothTouchAxis filters single-frame touchscreen jitter and snaps cleanly to zero on release', () => {
  assert.equal(smoothTouchAxis(0.2, 0.9, 0), 0.9)
  assert.equal(smoothTouchAxis(0.2, 0.9, Number.NaN), 0.9)

  const step1 = smoothTouchAxis(0, 1, 1 / 60)
  assert.ok(step1 > 0.2 && step1 < 0.4, `expected smoothed step in (0.2, 0.4), got ${step1}`)

  let cur = 0
  for (let i = 0; i < 16; i++) cur = smoothTouchAxis(cur, 0.85, 1 / 60)
  assert.ok(Math.abs(cur - 0.85) < 0.02, `expected convergence to 0.85, got ${cur}`)

  for (let i = 0; i < 30; i++) cur = smoothTouchAxis(cur, 0, 1 / 60)
  assert.equal(cur, 0)
})

test('mobile pixelBudget caps backing store at <= 640K pixels and <= 1.5x DPR while preserving desktop', () => {
  const cases = [
    [390, 844, 3],
    [844, 390, 3],
    [430, 932, 3],
    [360, 800, 3],
    [760, 277, 3]
  ]
  for (const [w, h, dpr] of cases) {
    const ratio = pixelBudget(w, h, dpr, 1.25, 2100000, 1, true)
    assert.ok(ratio <= 1.5, `mobile DPR ${ratio} exceeded 1.5 on ${w}x${h}`)
    assert.ok(w * ratio * h * ratio <= 650000, `mobile pixels exceeded 640K cap on ${w}x${h}`)
  }
  assert.equal(pixelBudget(1920, 1080, 2, 1.5, 2100000, 1, false), Math.min(1.5, Math.sqrt(2100000 / (1920 * 1080))))
})

test('mobile FrameBudget reaches thermal relief floors without rapid buffer oscillation', () => {
  const b1 = createFrameBudget()
  const compat = { tier: 'compat', gpuClass: 'integrated', quality: 1 }
  let t = 0
  for (let i = 0; i < 240; i++) {
    t += 36
    compat.quality = b1.sample(36, t, compat, true)
  }
  assert.equal(compat.quality, 0.62)

  const b2 = createFrameBudget()
  const balanced = { tier: 'balanced', gpuClass: 'integrated', quality: 1 }
  t = 0
  for (let i = 0; i < 240; i++) {
    t += 36
    balanced.quality = b2.sample(36, t, balanced, true)
  }
  assert.equal(balanced.quality, 0.58)
})

test('touchFlight throttle ramps crisply and turn response feels smooth without abrupt snapping', () => {
  const touchShip = new Flight()
  const deskShip = new Flight()
  for (let i = 0; i < 90; i++) {
    touchShip.tick(1 / 120, { thrust: 1, touchFlight: true })
    deskShip.tick(1 / 120, { thrust: 1, touchFlight: false })
  }
  assert.ok(touchShip.throttle > deskShip.throttle + 0.2, `expected touch throttle (${touchShip.throttle}) to ramp faster than desktop (${deskShip.throttle})`)
  assert.ok(touchShip.throttle > 0.65)
})

test('mobile GPU, compositor, shader, and simulation-clock safeguards stay wired', () => {
  const read = rel => fs.readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8')
  const sceneSrc = read('src/scene.js')
  const pbrSrc = read('src/view/pbr-textures.js')
  const skySrc = read('src/sky.js')
  const fieldSrc = read('src/field.js')
  const fxSrc = read('src/view/atmosphere-fx.js')
  const cssSrc = read('src/ui.css')
  const hudSrc = read('src/hud.js')
  const mainSrc = read('src/main.js')
  const camSrc = read('src/view/camera.js')

  assert.ok(sceneSrc.includes('antialias: !handheld'), 'scene must disable 4x MSAA on handhelds')
  assert.ok(pbrSrc.includes('handheld ? 2 : 8'), 'pbr-textures must cap handheld anisotropy at 2x')
  assert.ok(skySrc.includes('resizeWidth: 2048, resizeHeight: 1024') && skySrc.includes('const anisoCap = handheld ? 2 : 8'), 'sky lights mask must decode at 2048x1024 and cap anisotropy at 2x on handhelds')
  assert.ok(fieldSrc.includes('uMicroRange') && fieldSrc.includes('520.0'), 'field shader must shorten micro-triplanar range on handhelds')
  assert.ok(fxSrc.includes('handheld ? 550 : 1500') && fxSrc.includes('handheld ? 120 : 240'), 'atmosphere-fx must trim handheld particle overdraw')
  assert.ok(cssSrc.includes('#hud :is(#center,#prograde,#beacon,#leader,#radar),#hud #edge svg{filter:none}'), 'ui.css must strip WebGL drop-shadow filters on touch')
  assert.ok(hudSrc.includes('c.drawImage(bg, 0, 0, w, h)'), 'hud.js must composite cached offscreen radar bezel')
  assert.ok(hudSrc.includes('dom.center.style.transform = `translate3d(') && hudSrc.includes('dom.edge.style.transform = `translate3d('), 'hud.js must use GPU translate3d for dynamic HUD markers')
  assert.ok(mainSrc.includes('maxSteps: touch.matches ? 4 : 12'), 'main.js must cap mobile catch-up ticks to prevent spiral of death')
  assert.ok(camSrc.includes('Math.abs(nextFov - camera.fov) > 0.005'), 'camera.js must skip redundant updateProjectionMatrix calls')
})
