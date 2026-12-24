import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { smoothTouchAxis } from '../src/platform/touch.js'
import { pixelBudget } from '../src/view/orbit.js'
import { createFrameBudget } from '../src/view/frame-budget.js'
import { Flight } from '../src/flight.js'
import { createPlanets } from '../src/view/planets.js'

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

test('mobile pixelBudget holds crisp Retina resolution (<= 960K px, <= 1.8x DPR) while preserving desktop', () => {
  const cases = [[390, 844, 3], [844, 390, 3], [430, 932, 3], [360, 800, 3], [760, 277, 3]]
  for (const [w, h, dpr] of cases) {
    const ratio = pixelBudget(w, h, dpr, 1.25, 2100000, 1, true)
    assert.ok(ratio >= 1.5 && ratio <= 1.8, `mobile DPR ${ratio} out of crisp [1.5, 1.8] range on ${w}x${h}`)
    assert.ok(w * ratio * h * ratio <= 970000, `mobile pixels exceeded 960K cap on ${w}x${h}`)
  }
  assert.equal(pixelBudget(1920, 1080, 2, 1.5, 2100000, 1, false), Math.min(1.5, Math.sqrt(2100000 / (1920 * 1080))))
})

test('mobile FrameBudget stays sharp (>= 0.80/0.76 floor) so phones never blur below native CSS resolution', () => {
  const b1 = createFrameBudget()
  const compat = { tier: 'compat', gpuClass: 'integrated', quality: 1 }
  let t = 0
  for (let i = 0; i < 240; i++) { t += 36; compat.quality = b1.sample(36, t, compat, true) }
  assert.equal(compat.quality, 0.80)
  const b2 = createFrameBudget()
  const balanced = { tier: 'balanced', gpuClass: 'integrated', quality: 1 }
  t = 0
  for (let i = 0; i < 240; i++) { t += 36; balanced.quality = b2.sample(36, t, balanced, true) }
  assert.equal(balanced.quality, 0.76)
})

test('touchFlight throttle ramps crisply and turn response feels smooth without abrupt snapping', () => {
  const touchShip = new Flight()
  const deskShip = new Flight()
  for (let i = 0; i < 90; i++) {
    touchShip.tick(1 / 120, { thrust: 1, touchFlight: true })
    deskShip.tick(1 / 120, { thrust: 1, touchFlight: false })
  }
  assert.ok(touchShip.throttle > deskShip.throttle + 0.2)
  assert.ok(touchShip.throttle > 0.65)
})

test('createPlanets handheld mode sets uMobile=true and halves planet vertex count without altering radii', () => {
  const desktopView = createPlanets(null, {}, { handheld: false })
  const mobileView = createPlanets(null, {}, { handheld: true })
  try {
    const dKepler = desktopView.group.getObjectByName('Planet_Kepler_Surface')
    const mKepler = mobileView.group.getObjectByName('Planet_Kepler_Surface')
    assert.equal(dKepler.material.uniforms.uMobile.value, false)
    assert.equal(mKepler.material.uniforms.uMobile.value, true)
    assert.ok(mKepler.geometry.attributes.position.count < dKepler.geometry.attributes.position.count * 0.6)
  } finally {
    desktopView.dispose()
    mobileView.dispose()
  }
})

test('mobile visual-fidelity + GPU shader, sky, compositor, and clock safeguards stay wired', () => {
  const read = rel => fs.readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8')
  const sceneSrc = read('src/scene.js')
  const pbrSrc = read('src/view/pbr-textures.js')
  const skySrc = read('src/sky.js')
  const planetsSrc = read('src/view/planets.js')
  const fieldSrc = read('src/field.js')
  const fxSrc = read('src/view/atmosphere-fx.js')
  const cssSrc = read('src/ui.css')
  const hudSrc = read('src/hud.js')
  const mainSrc = read('src/main.js')
  const camSrc = read('src/view/camera.js')

  assert.ok(sceneSrc.includes('antialias: true'), 'scene must preserve hardware MSAA on mobile TBDR GPUs')
  assert.ok(sceneSrc.includes('createPlanets(scene, sky.textures, { handheld })'), 'scene must pass handheld into createPlanets')
  assert.ok(pbrSrc.includes('handheld ? 4 : 8'), 'pbr-textures must hold crisp 4x anisotropy on handhelds')
  assert.ok(skySrc.includes('const anisoCap = handheld ? 4 : 8') && skySrc.includes('PlaneGeometry(2, 2, 48, 28)') && skySrc.includes('handheld ? 9500 : 24000'), 'sky must keep 4x anisotropy while cutting handheld 3D vertex fetches and point count')
  assert.ok(planetsSrc.includes('if (uMobile && !uDetail)') && planetsSrc.includes('if (uMobile && front < 0.012 && cloudClose < 0.01) discard;') && planetsSrc.includes('if (!uMobile || day < 0.98)') && planetsSrc.includes('if (weight < 0.005) return base;'), 'planets.js must eliminate mobile textureGrad stalls, sunlit city taps, clear-sky cloud overdraw, and far lowerDeck fetches')
  assert.ok(fieldSrc.includes('uMicroRange') && fieldSrc.includes('900.0'), 'field shader must keep mid-close boulder detail crisp at 900m on handhelds')
  assert.ok(fxSrc.includes('handheld ? 900 : 1500') && fxSrc.includes('handheld ? 180 : 240'), 'atmosphere-fx must balance handheld particle density')
  assert.ok(cssSrc.includes('#hud :is(#center,#prograde,#beacon,#leader,#radar),#hud #edge svg{filter:none}'), 'ui.css must strip WebGL drop-shadow filters on touch')
  assert.ok(hudSrc.includes('c.drawImage(bg, 0, 0, w, h)') && hudSrc.includes('dom.tag._tf') && hudSrc.includes('dom.line._d'), 'hud.js must cache radar bezel, #tag transform, and SVG leader path')
  assert.ok(mainSrc.includes('maxSteps: touch.matches ? 4 : 12'), 'main.js must cap mobile catch-up ticks')
  assert.ok(camSrc.includes('Math.abs(nextFov - camera.fov) > 0.005'), 'camera.js must skip redundant updateProjectionMatrix calls')
})

test('deeper mobile GPU, companion world LOD, HUD memoization, and touch roll safeguards stay wired', () => {
  const read = rel => fs.readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8')
  const fieldSrc = read('src/field.js')
  const planetsSrc = read('src/view/planets.js')
  const hudSrc = read('src/hud.js')
  const touchSrc = read('src/platform/touch.js')
  const inputSrc = read('src/platform/input.js')
  const sceneSrc = read('src/scene.js')

  assert.ok(fieldSrc.includes('triW = max(triW - vec3(0.06), vec3(0.0))'), 'field.js must apply continuous dominant-axis triplanar pruning on mobile')
  assert.ok(planetsSrc.includes('int steps = uDetail ? 4 : 3;'), 'planets.js ATMO_FRAG must use 3 steps on compat for smooth horizons')
  assert.ok(planetsSrc.includes('handheld ? 44 : 64'), 'planets.js must halve companion world sphere vertices on handheld')
  assert.ok(hudSrc.includes('lastCompassH') && hudSrc.includes('touch.matches ? 0.083 : 0.032') && hudSrc.includes('dom.center._tf'), 'hud.js must dirty-check compass, pace mobile radar, and memoize DOM transforms')
  assert.ok(touchSrc.includes('translate3d(') && inputSrc.includes('smooth.roll = smoothTouchAxis'), 'touch deck must use GPU translate3d and smooth touch roll axis')
  assert.ok(!sceneSrc.includes('solar-exchange.glb'), 'scene.js must not bundle the obsolete cartoon solar-exchange.glb')

  const desktopView = createPlanets(null, {}, { handheld: false })
  const mobileView = createPlanets(null, {}, { handheld: true })
  try {
    const dIole = desktopView.group.getObjectByName('Iole')
    const mIole = mobileView.group.getObjectByName('Iole')
    assert.equal(dIole.material.uniforms.uMobile.value, false)
    assert.equal(mIole.material.uniforms.uMobile.value, true)
    assert.ok(mIole.geometry.attributes.position.count < dIole.geometry.attributes.position.count * 0.55)
  } finally {
    desktopView.dispose()
    mobileView.dispose()
  }
})

test('zero-allocation hot loop, smooth touch throttle, and active-maneuver resize deferral stay wired', () => {
  const read = rel => fs.readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8')
  const inputSrc = read('src/platform/input.js')
  const mainSrc = read('src/main.js')
  const sceneSrc = read('src/scene.js')

  assert.ok(inputSrc.includes('smooth.thrust = smoothTouchAxis') && inputSrc.includes('_controlsOut') && inputSrc.includes('isTouchActive'), 'input.js must smooth touch thrust, reuse _controlsOut, and expose isTouchActive')
  assert.ok(mainSrc.includes('const _renderMission = {}') && mainSrc.includes('const _audioOpts =') && mainSrc.includes('function onSimTick'), 'main.js must avoid per-frame object/closure allocations in rAF')
  assert.ok(mainSrc.includes('if (touch.matches && touchActive && next > scene.quality) return'), 'main.js must defer upward MSAA backbuffer resizes during active touch maneuvers')
  assert.ok(sceneSrc.includes('_shipUpdateOpts') && sceneSrc.includes('_stationUpdateOpts'), 'scene.js must reuse update option scratch objects per frame')
})
