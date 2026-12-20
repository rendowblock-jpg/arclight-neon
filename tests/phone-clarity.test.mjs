import { createFrameBudget } from '../src/view/frame-budget.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as THREE from 'three'
import { createPostPipeline } from '../src/view/postfx.js'
import { createLightingRig } from '../src/view/lighting.js'
import { createSolarExchange } from '../src/view/stations.js'
import { pixelBudget } from '../src/view/orbit.js'

test('Phone clarity: PostFX guards mobile float FBO extensions and enables FXAA-lite at MSAA=0', () => {
  const postSrc = fs.readFileSync(new URL('../src/view/postfx.js', import.meta.url), 'utf8')
  assert.ok(postSrc.includes('EXT_color_buffer_float'), 'must check EXT_color_buffer_float on WebGL2')
  assert.ok(postSrc.includes('EXT_color_buffer_half_float'), 'must check EXT_color_buffer_half_float on WebGL2')
  assert.ok(postSrc.includes('sampleSceneAA'), 'must include single-pass FXAA-lite in composite shader')

  const mockRenderer = {
    capabilities: { isWebGL2: true, maxSamples: 0 },
    extensions: { has: () => false },
    getDrawingBufferSize: out => out.set(844, 390),
    getPixelRatio: () => 2,
    getRenderTarget: () => null,
    setRenderTarget: () => {},
    render: () => {},
    info: { render: { calls: 0, triangles: 0 } }
  }
  const pipe = createPostPipeline(mockRenderer, new THREE.Scene(), new THREE.PerspectiveCamera(), {
    tier: 'balanced',
    gpuClass: 'integrated'
  })
  assert.equal(pipe.getAllocatedSamples(), 0)
  pipe.dispose()
})

test('Umbra/Vesper hitch fix: lighting rig exposes idempotent warmUp() called behind scene boot barrier', () => {
  const scene = new THREE.Scene()
  const rig = createLightingRig(scene, null)
  assert.equal(typeof rig.warmUp, 'function')
  rig.warmUp()
  rig.warmUp()
  rig.dispose()
  const sceneSrc = fs.readFileSync(new URL('../src/scene.js', import.meta.url), 'utf8')
  assert.ok(sceneSrc.includes('lighting.warmUp?.()'), 'scene.js must warm up sector PMREMs behind boot barrier')
})

test('Blender Solar Exchange Mk.II: valid GLB asset exists and createSolarExchange preserves 2-mesh draw budget', () => {
  const glb = fs.readFileSync(new URL('../assets/models/solar-exchange.glb', import.meta.url))
  assert.equal(glb.subarray(0, 4).toString('ascii'), 'glTF', 'solar-exchange.glb must have valid glTF binary magic')
  assert.ok(glb.byteLength > 20000, 'solar-exchange.glb must be non-empty forged geometry')
  const ex = createSolarExchange(null)
  assert.equal(ex.group.children.length, 2, 'Solar Exchange must stay strictly 2 draw calls')
  assert.equal(typeof ex.update, 'function')
  assert.equal(typeof ex.isHeroLoaded, 'function')
})

test('Phone smoothness: adaptive scaler uses higher touch clarity floor, grace window and rAF-coalesced resize', () => {
  const mainSrc = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8')
  assert.ok(mainSrc.includes('holdAdaptiveScale'), 'must hold adaptive downscale during resize/visibility/arrival')
  const budget = createFrameBudget()
  const phone = { tier:'compat', gpuClass:'integrated', quality:1 }
  for (let i=1; i<=300; i++) phone.quality = budget.sample(34, 34*i, phone, true)
  assert.equal(phone.quality, 0.62, 'preserve touch compat thermal relief floor')
  assert.ok(mainSrc.includes('resizeRaf'), 'resize handler must coalesce into single rAF')
})

test('boot barrier pre-uploads sector GPU buffers/textures via offscreen warm render', () => {
  const sceneSrc = fs.readFileSync(new URL('../src/scene.js', import.meta.url), 'utf8')
  assert.ok(sceneSrc.includes('WebGLRenderTarget(16, 16'), 'boot barrier must warm-render hidden sector geometry/textures to 16x16 RT')
  assert.ok(sceneSrc.includes('warmRT.dispose()'), 'boot warm render target must be disposed immediately')
})

test('standard portrait and landscape phones hold thermally sustainable ~1.4x pixel budget', () => {
  const portraitRatio = pixelBudget(390, 844, 3, 1.25, 2100000, 1, true)
  const landscapeRatio = pixelBudget(844, 390, 3, 1.25, 2100000, 1, true)
  assert.ok(portraitRatio >= 1.3 && portraitRatio <= 1.5, `expected portrait DPR in [1.3, 1.5], got ${portraitRatio}`)
  assert.ok(landscapeRatio >= 1.3 && landscapeRatio <= 1.5, `expected landscape DPR in [1.3, 1.5], got ${landscapeRatio}`)
  assert.ok(390 * portraitRatio * 844 * portraitRatio <= 650000, 'portrait drawing buffer must stay within 640K pixel budget')
})
