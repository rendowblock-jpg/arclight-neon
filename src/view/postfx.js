import * as THREE from 'three'

const VALID_TIERS = new Set(['compat', 'balanced', 'ultra'])

// Fullscreen clip-space triangle: 3 vertices, zero diagonal seam, minimal vertex cost.
function createFullscreenTriangle() {
  const geo = new THREE.BufferGeometry()
  geo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)
  )
  geo.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)
  )
  return geo
}

const PASS_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

// Karis-weighted bright-pass extraction (> 1.15 luminance with soft knee) to prevent
// sub-pixel specular & beacon firefly aliasing while leaving HUD/MFD text (<= 1.0) untouched.
const BRIGHT_PASS_FRAG = `
  uniform sampler2D uSource;
  uniform vec2 uTexel;
  uniform float uThreshold;
  uniform float uKnee;
  varying vec2 vUv;

  vec3 extractBright(vec3 c) {
    float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
    // Include weighted peak channel so saturated crimson/amber beacons & cyan jets bloom cleanly,
    // while white UI/MFD/hull values <= 1.0 remain strictly below the 1.15 threshold.
    float energy = max(luma, max(c.r, max(c.g, c.b)) * 0.86);
    float rq = clamp(energy - (uThreshold - uKnee), 0.0, 2.0 * uKnee);
    rq = (rq * rq) / (4.0 * uKnee + 1e-5);
    float weight = max(rq, energy - uThreshold) / max(energy, 1e-4);
    // Clamp runaway HDR spikes so a single pixel cannot blow out a mip tile.
    return min(c * max(0.0, weight), vec3(12.0));
  }

  float karisWeight(vec3 c) {
    return 1.0 / (1.0 + max(c.r, max(c.g, c.b)));
  }

  void main() {
    // 9-tap Karis-weighted box downsample across a 4x4 source footprint straight to 1/4 res.
    // Cuts bloom fragment bandwidth ~4x on Intel UHD 620 while suppressing single-pixel fireflies.
    vec2 o = uTexel;
    vec2 o2 = uTexel * 2.0;
    vec3 c0 = extractBright(texture2D(uSource, vUv).rgb);
    vec3 c1 = extractBright(texture2D(uSource, vUv + vec2(-o.x, -o.y)).rgb);
    vec3 c2 = extractBright(texture2D(uSource, vUv + vec2( o.x, -o.y)).rgb);
    vec3 c3 = extractBright(texture2D(uSource, vUv + vec2(-o.x,  o.y)).rgb);
    vec3 c4 = extractBright(texture2D(uSource, vUv + vec2( o.x,  o.y)).rgb);
    vec3 c5 = extractBright(texture2D(uSource, vUv + vec2(-o2.x, 0.0)).rgb);
    vec3 c6 = extractBright(texture2D(uSource, vUv + vec2( o2.x, 0.0)).rgb);
    vec3 c7 = extractBright(texture2D(uSource, vUv + vec2(0.0, -o2.y)).rgb);
    vec3 c8 = extractBright(texture2D(uSource, vUv + vec2(0.0,  o2.y)).rgb);

    float w0 = karisWeight(c0) * 2.0;
    float w1 = karisWeight(c1) * 1.5;
    float w2 = karisWeight(c2) * 1.5;
    float w3 = karisWeight(c3) * 1.5;
    float w4 = karisWeight(c4) * 1.5;
    float w5 = karisWeight(c5);
    float w6 = karisWeight(c6);
    float w7 = karisWeight(c7);
    float w8 = karisWeight(c8);

    vec3 sum = c0 * w0 + c1 * w1 + c2 * w2 + c3 * w3 + c4 * w4
             + c5 * w5 + c6 * w6 + c7 * w7 + c8 * w8;
    float wSum = max(w0 + w1 + w2 + w3 + w4 + w5 + w6 + w7 + w8, 1e-5);
    gl_FragColor = vec4(sum / wSum, 1.0);
  }
`

// 5-tap Dual-Kawase downsample filter.
const KAWASE_DOWN_FRAG = `
  uniform sampler2D uSource;
  uniform vec2 uHalfPixel;
  uniform float uOffset;
  varying vec2 vUv;

  void main() {
    vec2 o = uHalfPixel * uOffset;
    vec3 sum = texture2D(uSource, vUv).rgb * 4.0;
    sum += texture2D(uSource, vUv - o).rgb;
    sum += texture2D(uSource, vUv + o).rgb;
    sum += texture2D(uSource, vUv + vec2(o.x, -o.y)).rgb;
    sum += texture2D(uSource, vUv - vec2(o.x, -o.y)).rgb;
    gl_FragColor = vec4(sum * 0.125, 1.0);
  }
`

// 8-tap Dual-Kawase tent upsample + additive accumulation with finer mip level.
const KAWASE_UP_FRAG = `
  uniform sampler2D uSource;
  uniform sampler2D uBase;
  uniform vec2 uHalfPixel;
  uniform float uOffset;
  uniform float uScatter;
  varying vec2 vUv;

  void main() {
    vec2 o = uHalfPixel * uOffset;
    vec3 sum = texture2D(uSource, vUv + vec2(-o.x * 2.0, 0.0)).rgb;
    sum += texture2D(uSource, vUv + vec2(-o.x, o.y)).rgb * 2.0;
    sum += texture2D(uSource, vUv + vec2(0.0, o.y * 2.0)).rgb;
    sum += texture2D(uSource, vUv + vec2(o.x, o.y)).rgb * 2.0;
    sum += texture2D(uSource, vUv + vec2(o.x * 2.0, 0.0)).rgb;
    sum += texture2D(uSource, vUv + vec2(o.x, -o.y)).rgb * 2.0;
    sum += texture2D(uSource, vUv + vec2(0.0, -o.y * 2.0)).rgb;
    sum += texture2D(uSource, vUv + vec2(-o.x, -o.y)).rgb * 2.0;
    vec3 up = sum / 12.0;
    vec3 base = texture2D(uBase, vUv).rgb;
    gl_FragColor = vec4(base + up * uScatter, 1.0);
  }
`

// Additive bloom composite + single-pass FXAA-lite (when MSAA=0) + subtle dither + optional ultra vignette.
const COMPOSITE_FRAG = `
  uniform sampler2D uScene;
  uniform sampler2D uBloom;
  uniform vec2 uTexel;
  uniform float uFxaa;
  uniform float uBloomStrength;
  uniform float uVignette;
  varying vec2 vUv;

  vec3 sampleSceneAA(vec2 uv) {
    vec3 rgbM = texture2D(uScene, uv).rgb;
    if (uFxaa < 0.5) return rgbM;
    vec3 lumaW = vec3(0.299, 0.587, 0.114);
    vec3 rgbNW = texture2D(uScene, uv + vec2(-uTexel.x, -uTexel.y)).rgb;
    vec3 rgbNE = texture2D(uScene, uv + vec2( uTexel.x, -uTexel.y)).rgb;
    vec3 rgbSW = texture2D(uScene, uv + vec2(-uTexel.x,  uTexel.y)).rgb;
    vec3 rgbSE = texture2D(uScene, uv + vec2( uTexel.x,  uTexel.y)).rgb;
    float lumaM  = dot(rgbM,  lumaW);
    float lumaNW = dot(rgbNW, lumaW);
    float lumaNE = dot(rgbNE, lumaW);
    float lumaSW = dot(rgbSW, lumaW);
    float lumaSE = dot(rgbSE, lumaW);
    float lumaMin = min(lumaM, min(min(lumaNW, lumaNE), min(lumaSW, lumaSE)));
    float lumaMax = max(lumaM, max(max(lumaNW, lumaNE), max(lumaSW, lumaSE)));
    if (lumaMax - lumaMin < max(0.055, lumaMax * 0.125)) return rgbM;
    vec2 dir;
    dir.x = -((lumaNW + lumaNE) - (lumaSW + lumaSE));
    dir.y =  ((lumaNW + lumaSW) - (lumaNE + lumaSE));
    float dirReduce = max((lumaNW + lumaNE + lumaSW + lumaSE) * 0.03125, 0.0078125);
    float rcpDirMin = 1.0 / (min(abs(dir.x), abs(dir.y)) + dirReduce);
    dir = clamp(dir * rcpDirMin, vec2(-4.0), vec2(4.0)) * uTexel;
    vec3 rgbA = 0.5 * (texture2D(uScene, uv + dir * (1.0/3.0 - 0.5)).rgb + texture2D(uScene, uv + dir * (2.0/3.0 - 0.5)).rgb);
    vec3 rgbB = rgbA * 0.5 + 0.25 * (texture2D(uScene, uv + dir * -0.5).rgb + texture2D(uScene, uv + dir * 0.5).rgb);
    float lumaB = dot(rgbB, lumaW);
    return (lumaB < lumaMin || lumaB > lumaMax) ? rgbA : rgbB;
  }

  void main() {
    vec3 base = sampleSceneAA(vUv);
    vec3 bloom = texture2D(uBloom, vUv).rgb;
    // Soft highlight shoulder only on the additive bloom halo so extreme emitters
    // retain saturated hue instead of clipping to flat white.
    vec3 halo = bloom * uBloomStrength;
    halo = halo / (1.0 + halo * 0.22);
    vec3 col = base + halo;

    if (uVignette > 0.001) {
      vec2 p = vUv * 2.0 - 1.0;
      float r2 = dot(p, p);
      float vig = 1.0 - smoothstep(0.55, 1.85, r2) * uVignette;
      col *= vig;
    }

    // Sub-LSB dithering eliminates 8-bit dark-space banding.
    float dither = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    col += (dither - 0.5) / 255.0;

    gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
  }
`

/**
 * Zero-dependency WebGL2 Selective Half-Res Dual-Kawase HDR Bloom pipeline.
 * - 'compat'  : Direct renderer.render(scene, camera) with zero extra render targets (Intel UHD 620 60fps default).
 * - 'balanced': Half-res 2-level selective HDR bloom (> 1.15 luminance).
 * - 'ultra'   : Full 3-level Dual-Kawase selective HDR bloom + subtle lens micro-vignette.
 */
export function classifyGpuRenderer(rawRenderer = '') {
  const s = String(rawRenderer || '')
  if (/SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(s)) return 'software'
  if (/Intel.*(?:UHD|HD|Iris|Graphics)|Mali-|Adreno|Apple.*GPU|PowerVR|Vega [3689]|Radeon\(TM\) Graphics/i.test(s)) return 'integrated'
  return 'discrete'
}

export function createPostPipeline(renderer, scene, camera, options = {}) {
  let tier = VALID_TIERS.has(options.tier) ? options.tier : 'compat'
  const gpuClass = options.gpuClass === 'software' || options.gpuClass === 'integrated' ? options.gpuClass : 'discrete'
  let curW = 1
  let curH = 1
  let disposed = false

  // Shared fullscreen pass infrastructure (zero per-frame allocations).
  const quadGeo = createFullscreenTriangle()
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const quadScene = new THREE.Scene()

  const brightMat = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uSource: { value: null },
      uTexel: { value: new THREE.Vector2(1, 1) },
      uThreshold: { value: 1.15 },
      uKnee: { value: 0.25 }
    },
    vertexShader: PASS_VERT,
    fragmentShader: BRIGHT_PASS_FRAG
  })

  const downMat = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uSource: { value: null },
      uHalfPixel: { value: new THREE.Vector2(1, 1) },
      uOffset: { value: 1.0 }
    },
    vertexShader: PASS_VERT,
    fragmentShader: KAWASE_DOWN_FRAG
  })

  const upMat = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uSource: { value: null },
      uBase: { value: null },
      uHalfPixel: { value: new THREE.Vector2(1, 1) },
      uOffset: { value: 1.0 },
      uScatter: { value: 0.72 }
    },
    vertexShader: PASS_VERT,
    fragmentShader: KAWASE_UP_FRAG
  })

  const compositeMat = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uScene: { value: null },
      uBloom: { value: null },
      uTexel: { value: new THREE.Vector2(1, 1) },
      uFxaa: { value: 0.0 },
      uBloomStrength: { value: 0.44 },
      uVignette: { value: 0.0 }
    },
    vertexShader: PASS_VERT,
    fragmentShader: COMPOSITE_FRAG
  })

  const quadMesh = new THREE.Mesh(quadGeo, compositeMat)
  quadMesh.frustumCulled = false
  quadScene.add(quadMesh)

  let sceneRT = null
  const downMips = [null, null, null]
  const upMips = [null, null]
  let allocatedSamples = 0

  const _dbSize = new THREE.Vector2()
  const lastSceneStats = { calls: 0, triangles: 0 }

  function resolveSamples() {
    if (!renderer || !renderer.capabilities || !renderer.capabilities.isWebGL2) return 0
    if (gpuClass === 'software') return 0
    const maxS = renderer.capabilities.maxSamples || 0
    if (maxS <= 0) return 0
    if (gpuClass === 'integrated') {
      return tier === 'ultra' ? Math.min(2, maxS) : 0
    }
    return tier === 'ultra' ? Math.min(4, maxS) : Math.min(2, maxS)
  }

  function resolveRTType() {
    if (!renderer || !renderer.capabilities) return THREE.HalfFloatType
    if (renderer.capabilities.isWebGL2) {
      const ext = renderer.extensions
      if (ext && typeof ext.has === "function") {
        if (ext.has("EXT_color_buffer_float") || ext.has("EXT_color_buffer_half_float")) {
          return THREE.HalfFloatType
        }
        return THREE.UnsignedByteType
      }
      return THREE.HalfFloatType
    }
    return THREE.UnsignedByteType
  }

  function disposeTargets() {
    if (sceneRT) {
      sceneRT.dispose()
      sceneRT = null
    }
    for (let i = 0; i < downMips.length; i++) {
      if (downMips[i]) {
        downMips[i].dispose()
        downMips[i] = null
      }
    }
    for (let i = 0; i < upMips.length; i++) {
      if (upMips[i]) {
        upMips[i].dispose()
        upMips[i] = null
      }
    }
    allocatedSamples = 0
  }

  function makeRT(w, h, depthBuffer, samples = 0, isSceneTarget = false) {
    const rt = new THREE.WebGLRenderTarget(Math.max(2, w), Math.max(2, h), {
      type: resolveRTType(),
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer,
      stencilBuffer: false,
      samples
    })
    rt.texture.generateMipmaps = false
    if (isSceneTarget) {
      // Preserve identical tone-mapping and sRGB calibration to compat direct rendering
      // while keeping RGBA16F float headroom > 1.15 for HDR selective emitters.
      rt.texture.colorSpace = THREE.SRGBColorSpace
      rt.isXRRenderTarget = true
    }
    return rt
  }

  function ensureTargets(w, h) {
    if (tier === 'compat') return
    const targetW = Math.max(2, w | 0)
    const targetH = Math.max(2, h | 0)
    const desiredSamples = resolveSamples()
    const needUltraMips = tier === 'ultra'

    // Quarter-res starting Dual-Kawase pyramid (1/4 -> 1/8 -> 1/16) cuts bloom fill-rate ~4x
    // while giving Ultra an even wider 1/16 atmospheric bloom veil.
    const qtrW = Math.max(2, targetW >> 2)
    const qtrH = Math.max(2, targetH >> 2)
    const octW = Math.max(2, qtrW >> 1)
    const octH = Math.max(2, qtrH >> 1)
    const hexW = Math.max(2, octW >> 1)
    const hexH = Math.max(2, octH >> 1)

    if (!sceneRT || allocatedSamples !== desiredSamples) {
      disposeTargets()
      sceneRT = makeRT(targetW, targetH, true, desiredSamples, true)
      downMips[0] = makeRT(qtrW, qtrH, false)
      downMips[1] = makeRT(octW, octH, false)
      downMips[2] = needUltraMips ? makeRT(hexW, hexH, false) : null
      upMips[0] = makeRT(qtrW, qtrH, false)
      upMips[1] = needUltraMips ? makeRT(octW, octH, false) : null
      allocatedSamples = desiredSamples
      curW = targetW
      curH = targetH
      return
    }

    if (needUltraMips && (!downMips[2] || !upMips[1])) {
      if (!downMips[2]) downMips[2] = makeRT(hexW, hexH, false)
      if (!upMips[1]) upMips[1] = makeRT(octW, octH, false)
    } else if (!needUltraMips && (downMips[2] || upMips[1])) {
      if (downMips[2]) { downMips[2].dispose(); downMips[2] = null }
      if (upMips[1]) { upMips[1].dispose(); upMips[1] = null }
    }

    if (sceneRT.width !== targetW || sceneRT.height !== targetH) {
      sceneRT.setSize(targetW, targetH)
      downMips[0].setSize(qtrW, qtrH)
      downMips[1].setSize(octW, octH)
      if (downMips[2]) downMips[2].setSize(hexW, hexH)
      upMips[0].setSize(qtrW, qtrH)
      if (upMips[1]) upMips[1].setSize(octW, octH)
      curW = targetW
      curH = targetH
    }
  }

  function resize(width, height, pixelRatio) {
    if (disposed) return
    const dpr = Number.isFinite(pixelRatio)
      ? pixelRatio
      : (renderer && typeof renderer.getPixelRatio === 'function' ? renderer.getPixelRatio() : 1)
    const w = Math.max(2, Math.floor((width || curW) * dpr))
    const h = Math.max(2, Math.floor((height || curH) * dpr))
    // Compare against the allocation before recording the new drawing size.
    if (tier !== 'compat') ensureTargets(w, h)
    curW = w
    curH = h
  }

  function setTier(nextTier) {
    if (disposed) return
    const normalized = VALID_TIERS.has(nextTier) ? nextTier : 'compat'
    if (normalized === tier) return
    tier = normalized
    if (tier === 'compat') {
      // Free all offscreen buffers immediately on compat tier for UHD 620 VRAM discipline.
      disposeTargets()
    } else {
      if (renderer && typeof renderer.getDrawingBufferSize === 'function') {
        renderer.getDrawingBufferSize(_dbSize)
        if (_dbSize.x > 1 && _dbSize.y > 1) {
          curW = _dbSize.x | 0
          curH = _dbSize.y | 0
        }
      }
      ensureTargets(curW, curH)
      warmUp()
    }
  }

  function getTier() {
    return tier
  }

  let shadersWarmed = false
  function warmUp() {
    if (disposed || shadersWarmed || !renderer || typeof renderer.compile !== 'function') return
    if (tier === 'compat') return
    if (!sceneRT) ensureTargets(curW, curH)
    if (!sceneRT || !downMips[0] || !upMips[0]) return
    const prevMat = quadMesh.material
    try {
      brightMat.uniforms.uSource.value = sceneRT.texture
      downMat.uniforms.uSource.value = downMips[0].texture
      upMat.uniforms.uSource.value = downMips[1] ? downMips[1].texture : downMips[0].texture
      upMat.uniforms.uBase.value = downMips[0].texture
      compositeMat.uniforms.uScene.value = sceneRT.texture
      compositeMat.uniforms.uBloom.value = upMips[0].texture
      const mats = [brightMat, downMat, upMat, compositeMat]
      for (let i = 0; i < mats.length; i++) {
        quadMesh.material = mats[i]
        renderer.compile(quadScene, quadCam)
      }
      shadersWarmed = true
    } catch {
      // Headless mock renderer without GL compile support.
    } finally {
      quadMesh.material = prevMat
    }
  }

  function runPass(material, target) {
    quadMesh.material = material
    renderer.setRenderTarget(target)
    renderer.render(quadScene, quadCam)
  }

  function render() {
    if (disposed || !renderer) return

    // Compatibility tier: zero offscreen render-target overhead.
    if (tier === 'compat') {
      renderer.setRenderTarget(null)
      renderer.render(scene, camera)
      lastSceneStats.calls = renderer.info.render.calls
      lastSceneStats.triangles = renderer.info.render.triangles
      return
    }

    // Keep offscreen buffers synced with live drawing buffer dimensions without allocations.
    if (typeof renderer.getDrawingBufferSize === 'function') {
      renderer.getDrawingBufferSize(_dbSize)
      if (_dbSize.x > 1 && _dbSize.y > 1 && (_dbSize.x !== curW || _dbSize.y !== curH || !sceneRT)) {
        ensureTargets(_dbSize.x, _dbSize.y)
      }
    } else if (!sceneRT) {
      ensureTargets(curW, curH)
    }

    const prevAutoClear = renderer.autoClear

    // 1. Primary 3D HDR scene render into RGBA16F sceneRT.
    renderer.setRenderTarget(sceneRT)
    renderer.autoClear = true
    renderer.render(scene, camera)
    lastSceneStats.calls = renderer.info.render.calls
    lastSceneStats.triangles = renderer.info.render.triangles

    renderer.autoClear = false

    // 2. Karis-weighted bright-pass extraction -> 1/2 resolution (downMips[0]).
    brightMat.uniforms.uSource.value = sceneRT.texture
    brightMat.uniforms.uTexel.value.set(1 / sceneRT.width, 1 / sceneRT.height)
    runPass(brightMat, downMips[0])

    // 3. Dual-Kawase downsample level 1 -> 1/4 resolution (downMips[1]).
    downMat.uniforms.uSource.value = downMips[0].texture
    downMat.uniforms.uHalfPixel.value.set(0.5 / downMips[0].width, 0.5 / downMips[0].height)
    downMat.uniforms.uOffset.value = 1.0
    runPass(downMat, downMips[1])

    if (tier === 'ultra') {
      // 4. Dual-Kawase downsample level 2 -> 1/8 resolution (downMips[2]).
      downMat.uniforms.uSource.value = downMips[1].texture
      downMat.uniforms.uHalfPixel.value.set(0.5 / downMips[1].width, 0.5 / downMips[1].height)
      downMat.uniforms.uOffset.value = 1.15
      runPass(downMat, downMips[2])

      // 5. Dual-Kawase upsample 1/8 + 1/4 -> 1/4 (upMips[1]).
      upMat.uniforms.uSource.value = downMips[2].texture
      upMat.uniforms.uBase.value = downMips[1].texture
      upMat.uniforms.uHalfPixel.value.set(0.5 / downMips[2].width, 0.5 / downMips[2].height)
      upMat.uniforms.uOffset.value = 1.1
      upMat.uniforms.uScatter.value = 0.78
      runPass(upMat, upMips[1])

      // 6. Dual-Kawase upsample 1/4 + 1/2 -> 1/2 (upMips[0]).
      upMat.uniforms.uSource.value = upMips[1].texture
      upMat.uniforms.uBase.value = downMips[0].texture
      upMat.uniforms.uHalfPixel.value.set(0.5 / upMips[1].width, 0.5 / upMips[1].height)
      upMat.uniforms.uOffset.value = 1.0
      upMat.uniforms.uScatter.value = 0.72
      runPass(upMat, upMips[0])

      compositeMat.uniforms.uBloomStrength.value = 0.46
      compositeMat.uniforms.uVignette.value = 0.14
    } else {
      // Balanced tier: 2-level half-res selective HDR bloom, crisp zero-vignette output.
      upMat.uniforms.uSource.value = downMips[1].texture
      upMat.uniforms.uBase.value = downMips[0].texture
      upMat.uniforms.uHalfPixel.value.set(0.5 / downMips[1].width, 0.5 / downMips[1].height)
      upMat.uniforms.uOffset.value = 1.0
      upMat.uniforms.uScatter.value = 0.68
      runPass(upMat, upMips[0])

      compositeMat.uniforms.uBloomStrength.value = 0.38
      compositeMat.uniforms.uVignette.value = 0.0
    }

    // 7. Final additive composite -> default framebuffer.
    compositeMat.uniforms.uScene.value = sceneRT.texture
    compositeMat.uniforms.uBloom.value = upMips[0].texture
    compositeMat.uniforms.uTexel.value.set(1 / Math.max(1, sceneRT.width), 1 / Math.max(1, sceneRT.height))
    compositeMat.uniforms.uFxaa.value = allocatedSamples === 0 ? 1.0 : 0.0
    runPass(compositeMat, null)

    renderer.autoClear = prevAutoClear
  }

  function dispose() {
    if (disposed) return
    disposed = true
    disposeTargets()
    quadGeo.dispose()
    brightMat.dispose()
    downMat.dispose()
    upMat.dispose()
    compositeMat.dispose()
  }

  // Initialize if starting in non-compat tier.
  if (tier !== 'compat' && renderer && typeof renderer.getDrawingBufferSize === 'function') {
    renderer.getDrawingBufferSize(_dbSize)
    if (_dbSize.x > 1 && _dbSize.y > 1) ensureTargets(_dbSize.x, _dbSize.y)
  }

  return {
    setTier,
    getTier,
    getSceneTargetSize: () => sceneRT ? [sceneRT.width, sceneRT.height] : null,
    getBloomChainSizes: () => !downMips[0] ? null : {
      down: downMips.filter(Boolean).map(rt => [rt.width, rt.height]),
      up: upMips.filter(Boolean).map(rt => [rt.width, rt.height])
    },
    getAllocatedSamples: () => allocatedSamples,
    getGpuClass: () => gpuClass,
    getLastSceneStats: () => lastSceneStats,
    warmUp,
    resize,
    render,
    dispose
  }
}
