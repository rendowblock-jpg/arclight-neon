import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import * as THREE from 'three'

import { createNacreWorld } from '../src/view/nacre-mesh.js'
import { NACRE_RADIUS, NACRE_ANCHORS, sampleNacreHeight } from '../src/world/nacre-terrain.js'
import { createPostPipeline } from '../src/view/postfx.js'

const ROOT = path.resolve(import.meta.dirname, '..')

test('Nacre CDLOD mesh tracks analytical collision tightly across full moon and pads', () => {
  const scene = new THREE.Scene()
  createNacreWorld(scene)

  let terrainMeshes = 0
  let totalTris = 0
  let worstErr = 0
  let over5m = 0
  let over8m = 0
  let rimFlatErr = 0
  let basinFlatErr = 0

  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const c = new THREE.Vector3()
  const e1 = new THREE.Vector3()
  const e2 = new THREE.Vector3()
  const triN = new THREE.Vector3()
  const cen = new THREE.Vector3()
  const unit = new THREE.Vector3()
  const rimDir = NACRE_ANCHORS['rim-pad'].unitDir
  const basinDir = NACRE_ANCHORS['shadow-basin'].unitDir

  scene.traverse(obj => {
    if (!obj.isMesh || !obj.geometry?.attributes?.aMeta || !obj.geometry?.index) return
    terrainMeshes++
    const pos = obj.geometry.attributes.position
    const idx = obj.geometry.index
    totalTris += idx.count / 3
    for (let i = 0; i < idx.count; i += 3) {
      a.fromBufferAttribute(pos, idx.getX(i))
      b.fromBufferAttribute(pos, idx.getX(i + 1))
      c.fromBufferAttribute(pos, idx.getX(i + 2))
      e1.subVectors(b, a)
      e2.subVectors(c, a)
      triN.crossVectors(e1, e2).normalize()
      cen.copy(a).add(b).add(c).multiplyScalar(1 / 3)
      const cenLen = cen.length()
      unit.copy(cen).divideScalar(cenLen)
      if (Math.abs(triN.dot(unit)) < 0.15) continue // perimeter T-junction skirt
      const trueR = NACRE_RADIUS + sampleNacreHeight(unit.x, unit.y, unit.z)
      const err = Math.abs(cenLen - trueR)
      if (err > worstErr) worstErr = err
      if (err > 5) over5m++
      if (err > 8) over8m++
      if (unit.dot(rimDir) > Math.cos(0.030) && err > rimFlatErr) rimFlatErr = err
      if (unit.dot(basinDir) > Math.cos(0.028) && err > basinFlatErr) basinFlatErr = err
    }
  })

  assert.equal(terrainMeshes, 6, 'Nacre terrain must remain exactly 6 static cube-face draw calls')
  assert.ok(totalTris <= 220000, `Nacre total triangles (${totalTris}) should stay within UHD 620 static budget`)
  assert.equal(over8m, 0, `Expected zero terrain triangles > 8 m from collision (got ${over8m})`)
  assert.ok(over5m <= 20, `Expected <= 20 triangles > 5 m from collision (got ${over5m}, previously 288)`)
  assert.ok(worstErr < 7.5, `Global worst mesh-to-physics error (${worstErr.toFixed(2)} m) must stay under 7.5 m`)
  assert.ok(rimFlatErr < 0.15, `Rim Observatory flat landing pad error (${rimFlatErr.toFixed(3)} m) must be < 0.15 m`)
  assert.ok(basinFlatErr < 0.15, `Shadow Basin flat landing pad error (${basinFlatErr.toFixed(3)} m) must be < 0.15 m`)
})

test('PostFX pipeline resizes Balanced/Ultra render targets properly after 300x150 cold reload', () => {
  let dbW = 300
  let dbH = 150
  const fakeRenderer = {
    capabilities: { isWebGL2: true, maxSamples: 4 },
    extensions: { has: () => true },
    getPixelRatio: () => 1,
    getDrawingBufferSize: out => out.set(dbW, dbH),
    getRenderTarget: () => null,
    setRenderTarget: () => {},
    render: () => {}
  }
  const fakeScene = new THREE.Scene()
  const fakeCam = new THREE.PerspectiveCamera(52, 16 / 9, 1, 1000)

  const postfx = createPostPipeline(fakeRenderer, fakeScene, fakeCam, { tier: 'balanced' })
  assert.equal(postfx.getTier(), 'balanced')
  assert.deepEqual(postfx.getSceneTargetSize(), [300, 150])

  // Simulate post-init viewport resize to 1366x768 @ 1.25 DPR (1707x960 drawing buffer)
  dbW = Math.floor(1366 * 1.25)
  dbH = Math.floor(768 * 1.25)
  postfx.resize(1366, 768, 1.25)
  assert.deepEqual(
    postfx.getSceneTargetSize(),
    [dbW, dbH],
    'Balanced sceneRT must expand from 300x150 to full viewport drawing size'
  )

  // Switching to compat must free offscreen buffers immediately
  postfx.setTier('compat')
  assert.equal(postfx.getSceneTargetSize(), null)

  // Switching to ultra must reallocate at current drawing buffer size
  postfx.setTier('ultra')
  assert.deepEqual(postfx.getSceneTargetSize(), [dbW, dbH])
  postfx.dispose()
})

test('All 11 Nano Banana PBR maps exist on disk and are wired into gameplay shaders', () => {
  const pbrAssetsSrc = fs.readFileSync(path.join(ROOT, 'src/view/pbr-assets.js'), 'utf8')
  const imports = [...pbrAssetsSrc.matchAll(/import\s+(\w+)\s+from\s+'([^']+\.webp)'/g)]
  assert.equal(imports.length, 11, 'Expected all 11 Nano Banana PBR .webp imports in pbr-assets.js')

  const srcFiles = [
    'src/sky.js',
    'src/field.js',
    'src/gate.js',
    'src/cockpit.js',
    'src/ship.js',
    'src/view/stations.js',
    'src/view/nacre-mesh.js'
  ].map(rel => fs.readFileSync(path.join(ROOT, rel), 'utf8')).join('\n')

  for (const [, key, relImport] of imports) {
    const absPath = path.resolve(ROOT, 'src/view', relImport)
    assert.ok(fs.existsSync(absPath), `Missing PBR asset on disk: ${absPath}`)
    assert.ok(srcFiles.includes(key), `PBR map "${key}" must be referenced by a gameplay view module`)
  }

  // Verify gate & cockpit specifically wire stationHull & shipSkin maps
  const gateSrc = fs.readFileSync(path.join(ROOT, 'src/gate.js'), 'utf8')
  const cockpitSrc = fs.readFileSync(path.join(ROOT, 'src/cockpit.js'), 'utf8')
  assert.match(gateSrc, /stationHullAlbedo/, 'Jump gate should wire stationHullAlbedo')
  assert.match(cockpitSrc, /shipSkinAlbedo/, 'Cockpit metal should wire shipSkinAlbedo')
})

test('Planet low-orbit shaders use quintic C2 noise and HUD declutters close waypoints', () => {
  const planetsSrc = fs.readFileSync(path.join(ROOT, 'src/view/planets.js'), 'utf8')
  const hudSrc = fs.readFileSync(path.join(ROOT, 'src/hud.js'), 'utf8')
  assert.match(planetsSrc, /f \* 6\.0 - 15\.0/, 'planets.js should use quintic C2 noise smoothing')
  assert.match(planetsSrc, /uv\.x \+ landWarp\.x/, 'Kepler low-orbit shader should warp 2K UV texels')
  assert.match(planetsSrc, /marsWarp\.x/, 'Umbra low-orbit shader should warp 2K UV texels')
  assert.match(hudSrc, /wpDist < 140/, 'HUD should hide waypoint diamond within 140 m to avoid occluding Arclight 07')
  const skySrc = fs.readFileSync(path.join(ROOT, 'src/sky.js'), 'utf8')
  const shipSrc = fs.readFileSync(path.join(ROOT, 'src/ship.js'), 'utf8')
  assert.ok(skySrc.includes("smoothstep(-0.18, 0.18, gr.z)"), "sky.js must use dual-hemisphere atan blend to eliminate +/-PI black seam line")
  assert.match(shipSrc, /arclight-airbrake-v3/, 'ship.js must use 2-stage translating target-clamshell thrust reversers & cascade vents')
  assert.match(shipSrc, /REVERSER_PLUMES/, 'ship.js must render velocity-coupled volumetric thrust-reverser spill plumes')
})
