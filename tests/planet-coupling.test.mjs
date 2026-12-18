import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as THREE from 'three'
import { PLANET_BODIES, computeShipBodyReflection, getPlanetProximity } from '../src/view/planets.js'
import { computeReachableAtmoHaze } from '../src/view/atmosphere-fx.js'
import { NACRE_CENTER, NACRE_RADIUS } from '../src/world/nacre-terrain.js'

test('computeShipBodyReflection smoothly shifts hull bounce to nearby moons, companions, and Nacre without snapping', () => {
  const primaryCol = new THREE.Color(0x4b87d8)
  const out = {
    direction: new THREE.Vector3(),
    angularSine: 0,
    angularCosine: 1,
    bounceColor: new THREE.Color(),
    dominantId: ''
  }

  // Skimming Iole (volcanic copper companion in Sector 0) should dominate reflection color & direction
  const iole = PLANET_BODIES.byId.iole
  const nearIole = iole.center.clone().add(new THREE.Vector3(0, iole.surfaceRadiusM + 140, 0))
  computeShipBodyReflection(0, nearIole, primaryCol, out)
  assert.equal(out.dominantId, 'iole')
  assert.ok(out.direction.y < -0.95, 'reflection disc points down toward Iole')
  assert.ok(out.angularSine > 0.78, 'angular sine reflects close-range moon disc')
  assert.ok(out.bounceColor.r > out.bounceColor.b, 'hull bounce warms to copper-orange near Iole')

  // Skimming Nacre in Sector 2 should reflect Nacre rather than distant Umbra
  const nacreBody = { id: 'nacre', center: NACRE_CENTER, surfaceRadiusM: NACRE_RADIUS }
  const nearNacre = NACRE_CENTER.clone().add(new THREE.Vector3(0, NACRE_RADIUS + 180, 0))
  computeShipBodyReflection(2, nearNacre, new THREE.Color(0xc85a3a), out, nacreBody)
  assert.equal(out.dominantId, 'nacre')
  assert.ok(out.direction.y < -0.95)
  assert.ok(out.bounceColor.b > out.bounceColor.r, 'hull bounce cools to pearlescent lunar slate over Nacre')

  // Continuous travel from Kepler to Iole must never snap or produce NaN/zero vectors
  const kepler = PLANET_BODIES.byId.kepler
  const start = kepler.center.clone().add(new THREE.Vector3(0, kepler.surfaceRadiusM + 1200, 0))
  let prevDir = null
  for (let i = 0; i <= 40; i++) {
    const p = start.clone().lerp(nearIole, i / 40)
    computeShipBodyReflection(0, p, primaryCol, out)
    const len = out.direction.length()
    assert.ok(Math.abs(len - 1) < 1e-4, 'direction always normalized')
    assert.ok(Number.isFinite(out.angularCosine) && out.angularCosine >= 0 && out.angularCosine <= 1)
    if (prevDir) {
      assert.ok(prevDir.dot(out.direction) > 0.65, `smooth reflection transition at step ${i}`)
    }
    prevDir = out.direction.clone()
  }
})

test('computeReachableAtmoHaze ramps smoothly on Vesper/Umbra/Kepler low orbit and stays 0 in deep space or airless moons', () => {
  // Vesper floor is 1400 m (atmoIntensity alone was only ~0.05!)
  const vesper = PLANET_BODIES.byId.vesper
  const vesperLowPos = vesper.center.clone().add(new THREE.Vector3(0, vesper.surfaceRadiusM + 1450, 0))
  const vLowProx = getPlanetProximity(1, vesperLowPos)
  const vLowHaze = computeReachableAtmoHaze(vLowProx)
  assert.ok(vLowHaze > 0.72, `expected strong reachable haze near Vesper floor, got ${vLowHaze}`)

  // Deep space in Sector 1 stays crystal clear (0 haze)
  const vFarProx = getPlanetProximity(1, new THREE.Vector3(0, 0, 0))
  assert.equal(computeReachableAtmoHaze(vFarProx), 0)

  // Airless moon Tide never produces atmospheric haze even right above its floor
  const tide = PLANET_BODIES.byId.tide
  const tidePos = tide.center.clone().add(new THREE.Vector3(0, tide.surfaceRadiusM + 160, 0))
  const tideProx = getPlanetProximity(0, tidePos)
  assert.equal(computeReachableAtmoHaze(tideProx), 0)
})

test('Planetary close-approach shaders include spherical cyclone swirl, limb cloud anti-smearing, and fwidth AA', () => {
  const src = fs.readFileSync(new URL('../src/view/planets.js', import.meta.url), 'utf8')
  assert.ok(src.includes('vec3 stormAxis = vec3(0.6839, 0.6930, -0.2280)'), 'Vesper cyclone uses spherical Rodrigues axis')
  assert.ok(src.includes('float eqMask = smoothstep(0.08, 0.46, 1.0 - abs(lDir.y))'), 'Vesper tapers polar equirectangular gasStreak')
  assert.ok(src.includes('float uvQuality = smoothstep(0.10, 0.44, ndv)'), 'Kepler clouds attenuate 2D equirectangular smear near limb')
  assert.ok(src.includes('float fwEdge = max(0.006, fwidth(edge) * 1.35)'), 'Rime fissures use fwidth anti-aliasing')
  assert.ok(src.includes('float fwVein = max(0.006, fwidth(veinVal) * 1.35)'), 'Companions use fwidth anti-aliasing')
  assert.ok(src.includes('float scarpW = max(0.020, fwidth(shelfHeight) * 1.45)'), 'Umbra scarps use fwidth-guarded sharp terraces')
})
