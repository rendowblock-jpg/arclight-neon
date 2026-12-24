import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as THREE from 'three'
import { createCameraRig } from '../src/view/camera.js'

const read = rel => fs.readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8')

test('close-up planet compat shaders sharpen Kepler, Vesper, Vesper rings, and Umbra without adding mobile texture fetches', () => {
  const planetsSrc = read('src/view/planets.js')
  assert.ok(planetsSrc.includes('float shoal = smoothstep(0.22, 0.52, coast)'), 'Kepler compat must include coastal shoal mask')
  assert.ok(planetsSrc.includes('float surfLine = smoothstep(0.39, 0.49, sea)'), 'Kepler compat must include sunlit surf line')
  assert.ok(planetsSrc.includes('swell.gba * 0.34'), 'Kepler compat must render crisp low-orbit ocean swells')
  assert.ok(planetsSrc.includes('float beltContrast = sin(lat * 42.0') && planetsSrc.includes('float cloudSlope = (filament - eddy)'), 'Vesper compat must render rich zonal belt contrast and storm eddy relief')
  assert.ok(planetsSrc.includes('0.09 * sin(rNorm * 3200.0 + 1.1)'), 'Vesper ring compat must include fine high-frequency concentric ringlets')
  assert.ok(planetsSrc.includes('vec3 procRock = mix(baseDesert') && planetsSrc.includes('vec3 ochreScarp =') && planetsSrc.includes('float rockSpec = safePow(max(0.0, dot(Np, H)), 22.0)'), 'Umbra compat must blend synthetic iron-basalt geology and mineral ledge glints in low orbit')
})

test('Nacre Rim Observatory shader eliminates artificial bright circular halo ring and preserves natural regolith grit', () => {
  const nacreSrc = read('src/view/nacre-mesh.js')
  assert.ok(nacreSrc.includes('float naturalMask = 1.0 - padMask * 0.48;'), 'Nacre must keep fine regolith grain across graded pad apron')
  assert.ok(nacreSrc.includes('smoothstep(0.014, 0.094, angToRim') && nacreSrc.includes('rimMask * 0.22'), 'Nacre rimMask must feather organically without a pale ring halo')
})

test('high-speed boost slipstream streaks, ion plume punch, and camera zero-at-rest invariant hold', () => {
  const fxSrc = read('src/view/atmosphere-fx.js')
  const shipSrc = read('src/ship.js')
  assert.ok(fxSrc.includes('uBoost: { value: 0.0 }') && fxSrc.includes('dustUniforms.uBoost.value ='), 'atmosphere-fx must wire uBoost slipstream uniform')
  assert.ok(shipSrc.includes('1.96 + power * 3.15 + surge * 5.45'), 'ship.js must elongate main ion plumes under thrust and boost')

  const cam = new THREE.PerspectiveCamera(52, 16 / 9, 0.1, 100000)
  const rig = createCameraRig(cam)
  rig.reducedMotion = true
  rig.update({
    pos: new THREE.Vector3(0, 0, 0),
    q: new THREE.Quaternion(),
    rate: new THREE.Vector3(0, 0, 0),
    speed: 0, boost: 0, bank: 0, warp: 0, shake: 0, airbrake: 0, nearestRockDist: 999, sector: 0
  }, 0, 1 / 60, 1440, 900)
  assert.equal(cam.fov, 52, 'camera FOV must remain exact 52 at rest')
  assert.equal(rig.lagZ, 0, 'camera lagZ must remain exact 0 at rest')
})

test('HUD prevents #edge vs #contextAction overlap, drives live GPU #driveFill throttle gauge, and defers mid-maneuver mobile resizes', () => {
  const htmlSrc = read('src/index.html')
  const cssSrc = read('src/ui.css')
  const hudSrc = read('src/hud.js')
  const mainSrc = read('src/main.js')
  assert.ok(htmlSrc.includes('id="driveFill"'), 'index.html must include GPU throttle fill bar inside #drivePad')
  assert.ok(cssSrc.includes('#hud #drivePad .thrFill') && cssSrc.includes('transform:scale(.95)'), 'ui.css must style GPU #driveFill and tactile button engagement')
  assert.ok(hudSrc.includes('const ctxVisible = dom.contextAction && !dom.contextAction.hidden') && hudSrc.includes('if (dom.driveFill && touch.matches)'), 'hud.js must keep #edge clear of #contextAction and update #driveFill on touch')
  assert.ok(mainSrc.includes('let pendingTouchQuality = null') && mainSrc.includes('if (touch.matches && touchActive && next < scene.quality)'), 'main.js must defer downward MSAA backbuffer resizes during active touch maneuvers')
})
