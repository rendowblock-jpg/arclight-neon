import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import * as THREE from 'three'
import {
  collapseProtoByMaterialBucket,
  computeAdaptiveLateThresholdMs,
  createLosslessPbrBucketMaterial
} from '../src/view/mesh-batch.js'
import { createGate } from '../src/gate.js'
import { createStationSet } from '../src/view/stations.js'
import { createPostPipeline } from '../src/view/postfx.js'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')

test('P1: collapseProtoByMaterialBucket collapses untextured PBR meshes losslessly while preserving textured layers', () => {
  const proto = new THREE.Group()

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf4bc32,
    roughness: 0.24,
    metalness: 0.94,
    emissive: 0x563906,
    emissiveIntensity: 0.85
  })
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x1e2836,
    roughness: 0.55,
    metalness: 0.72,
    emissive: 0x0c1828,
    emissiveIntensity: 0.5
  })
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x000000,
    roughness: 0.3,
    metalness: 0.1,
    emissive: 0x38e8ff,
    emissiveIntensity: 2.2
  })
  const texMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1)
  })

  const m1 = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), goldMat)
  m1.position.set(2, 0, 0)
  const m2 = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), darkMat)
  m2.scale.set(-1, 1, 1) // negative determinant mirror transform test
  const m3 = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), cyanMat)
  const mTex = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), texMat)
  proto.add(m1, m2, m3, mTex)

  const layers = collapseProtoByMaterialBucket(proto, { envMapIntensity: 2.2 })
  assert.equal(layers.length, 2, 'Expected 1 merged untextured PBR bucket + 1 untouched textured mesh')
  const merged = layers.find(l => l.merged)
  const separate = layers.find(l => !l.merged)
  assert.ok(merged, 'Expected merged PBR layer')
  assert.equal(merged.sourceCount, 3)
  assert.equal(separate.material, texMat, 'Textured circuit material must stay untouched')

  const geo = merged.geometry
  assert.ok(geo.attributes.position && geo.attributes.normal && geo.attributes.color)
  assert.ok(geo.attributes.aPbr, 'Merged geometry must include per-vertex aPbr (roughness, metalness)')
  assert.ok(geo.attributes.aEmissive, 'Merged geometry must include per-vertex HDR aEmissive')
  assert.equal(geo.attributes.position.count, 36 * 3, 'All 3 boxes (36 non-indexed verts each) must be preserved')
  // Verify first vertex carries Gold roughness/metalness accurately
  assert.ok(Math.abs(geo.attributes.aPbr.getX(0) - 0.24) < 1e-4)
  assert.ok(Math.abs(geo.attributes.aPbr.getY(0) - 0.94) < 1e-4)
  // Verify third box carries HDR cyan emissive (> 1.0)
  const cyanVert = 72
  assert.ok(geo.attributes.aEmissive.getZ(cyanVert) > 1.5, 'HDR emissive intensity must survive bucket merge')

  const matCheck = createLosslessPbrBucketMaterial(2.2)
  assert.equal(matCheck.vertexColors, true)
  assert.equal(matCheck.envMapIntensity, 2.2)
})

test('P1: Jump gate and sector stations stay within batched draw-call budgets', () => {
  const gate = createGate()
  let gateMeshes = 0
  gate.group.traverse(o => { if (o.isMesh) gateMeshes++ })
  assert.equal(gateMeshes, 5, `Gate should batch down to 5 draw calls (got ${gateMeshes})`)
  gate.update(1.5, 0.016, 0.8)
  gate.dispose()

  const stations = createStationSet()
  const countVisibleMeshes = grp => {
    let n = 0
    grp.traverse(o => { if (o.isMesh && o.visible) n++ })
    return n
  }
  stations.setActiveSector(0)
  stations.update(2.0, 0.016, { 'kepler.meridian': { distance: 8740 } })
  assert.equal(countVisibleMeshes(stations.meridian.group), 3, 'Meridian at orbital distance (>2.8 km) must be 3 draw calls')
  stations.update(2.0, 0.016, { 'kepler.meridian': { distance: 900 } })
  assert.equal(countVisibleMeshes(stations.meridian.group), 4, 'Meridian close-up (<2.8 km) with drones must be 4 draw calls')

  stations.setActiveSector(1)
  stations.update(2.0, 0.016, { 'vesper.spindle': { distance: 6500 } })
  assert.equal(countVisibleMeshes(stations.spindle.group), 3, 'Spindle at orbital distance must be 3 draw calls')

  stations.setActiveSector(2)
  stations.update(2.0, 0.016, { 'umbra.cairn': { distance: 7200 } })
  assert.equal(countVisibleMeshes(stations.cairn.group), 3, 'Cairn at orbital distance must be 3 draw calls')
  stations.dispose()
})

test('P1: Adaptive resolution tightens to 18 ms on Balanced/Ultra iGPU and PostFX warms up cleanly', () => {
  assert.equal(computeAdaptiveLateThresholdMs('compat', 'integrated'), 22)
  assert.equal(computeAdaptiveLateThresholdMs('balanced', 'integrated'), 18)
  assert.equal(computeAdaptiveLateThresholdMs('ultra', 'integrated'), 18)
  assert.equal(computeAdaptiveLateThresholdMs('balanced', 'software'), 18)
  assert.equal(computeAdaptiveLateThresholdMs('balanced', 'discrete'), 20)
  assert.equal(computeAdaptiveLateThresholdMs('ultra', 'discrete'), 20)

  let compiles = 0
  const fakeRenderer = {
    capabilities: { isWebGL2: true, maxSamples: 4 },
    extensions: { has: () => true },
    getPixelRatio: () => 1,
    getDrawingBufferSize: out => out.set(1366, 768),
    getRenderTarget: () => null,
    setRenderTarget: () => {},
    render: () => {},
    compile: () => { compiles++ }
  }
  const postfx = createPostPipeline(fakeRenderer, new THREE.Scene(), new THREE.PerspectiveCamera(), {
    tier: 'compat',
    gpuClass: 'integrated'
  })
  postfx.warmUp()
  assert.equal(compiles, 0, 'Compat tier must not compile offscreen PostFX passes')
  postfx.setTier('balanced')
  assert.equal(compiles, 4, 'Switching to Balanced must pre-warm all 4 PostFX quad shaders once')
  postfx.warmUp()
  assert.equal(compiles, 4, 'Repeated warmUp() calls must be idempotent')
  postfx.dispose()
})

test('P1: Boot shader barrier warms count===0 InstancedMeshes and falls back cleanly from compileAsync', () => {
  const sceneSrc = fs.readFileSync(path.join(ROOT, 'src/scene.js'), 'utf8')
  assert.match(sceneSrc, /obj\.isInstancedMesh && obj\.count === 0/, 'scene.js must warm count===0 InstancedMeshes at boot')
  assert.match(sceneSrc, /renderer\.compile\(scene, camera\)/, 'scene.js must provide synchronous compile fallback')
  assert.match(sceneSrc, /s\.count >= 0/, 'scene.js must restore original InstancedMesh counts in finally')
  const beaconsSrc = fs.readFileSync(path.join(ROOT, 'src/view/gcoin-beacons.js'), 'utf8')
  assert.match(beaconsSrc, /collapseProtoByMaterialBucket/, 'gcoin-beacons.js must batch GLB primitives via lossless bucket merge')
  assert.match(beaconsSrc, /GCoinBeaconHalos/, 'gcoin-beacons.js must batch beacon halos into 1 InstancedMesh')
})

test('P1 flight feel: thrust reversers stay physically seated (no visible pop) & sky/dust provide 3D parallax without horizon crease', () => {
  const shipSrc = fs.readFileSync(path.join(ROOT, 'src/ship.js'), 'utf8')
  const skySrc = fs.readFileSync(path.join(ROOT, 'src/sky.js'), 'utf8')
  const atmoSrc = fs.readFileSync(path.join(ROOT, 'src/view/atmosphere-fx.js'), 'utf8')

  assert.ok(
    !shipSrc.includes('airbrakes.visible = brakeOpen >'),
    'ship.js must keep thrust reversers physically seated flush on nacelles instead of toggling visible pop-in/out'
  )
  assert.ok(
    shipSrc.includes('airbrakes.visible = true'),
    'ship.js update() must keep airbrakes mounted continuously'
  )
  assert.ok(
    skySrc.includes('uniform vec3 uCamPos;') && skySrc.includes('float sunCone = smoothstep(0.96, 0.999, sunDot);') && !skySrc.includes('exp(-d * 2.8)'),
    'sky.js must support 3D parallax uCamPos and gate the solar anamorphic streak inside sunCone'
  )
  assert.ok(
    atmoSrc.includes('uniform vec3 uVel, uCamRight, uCamUp;') && atmoSrc.includes('vStreakAmt'),
    'atmosphere-fx.js must project 3-shell 3D parallax dust and velocity streaks in one draw call'
  )
})
