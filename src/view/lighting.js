import * as THREE from 'three'

// Authoritative per-sector celestial lighting calibration.
// Preserves Kepler Reach's crisp sunrise contrast and sapphire planetshine while
// providing distinct golden ring-light in Vesper Drift and stark crimson relief in Umbra Expanse.
const SECTOR_PRESETS = {
  kepler: {
    id: 'kepler',
    sunDir: [-0.351, 0.085, -1],
    keyDir: [-0.85, 0.56, -0.72],
    backDir: [0.72, 0.26, 0.63],
    keyColor: 0xffe2be,
    keyIntensity: 3.12,
    backColor: 0x8ccfff,
    backIntensity: 0.84,
    hemiSky: 0xbcdcff,
    hemiGround: 0x3b5d85,
    hemiIntensity: 0.84,
    planetBounce: 0x2473c2,
    envZenith: 0x091628,
    envHorizon: 0x1e5ca6,
    envPlanet: 0x2888e8,
    envCloud: 0x9fd2ff,
    envSun: 0xfff0d6,
    envRing: 0x000000,
    envRingStrength: 0.0,
    envPlanetDir: [-0.63, -0.68, -0.38],
    envIntensity: 0.80
  },
  vesper: {
    id: 'vesper',
    sunDir: [0.61, 0.21, -1],
    keyDir: [0.85, 0.56, -0.72],
    backDir: [-0.74, 0.22, 0.64],
    keyColor: 0xffdca7,
    keyIntensity: 3.05,
    backColor: 0xffc67d,
    backIntensity: 0.92,
    hemiSky: 0xbfc6dc,
    hemiGround: 0x6b5038,
    hemiIntensity: 0.80,
    planetBounce: 0xd98a3c,
    envZenith: 0x101322,
    envHorizon: 0x82552b,
    envPlanet: 0xd98a3c,
    envCloud: 0xffdfa8,
    envSun: 0xffe7b8,
    envRing: 0xffd292,
    envRingStrength: 0.95,
    envPlanetDir: [-0.42, 0.125, -0.95],
    envIntensity: 0.74
  },
  umbra: {
    id: 'umbra',
    sunDir: [-0.59, -0.044, -1],
    keyDir: [-0.85, 0.48, -0.72],
    backDir: [0.76, -0.18, 0.62],
    keyColor: 0xffc1aa,
    keyIntensity: 2.95,
    backColor: 0xd96457,
    backIntensity: 0.72,
    hemiSky: 0xcab0e8,
    hemiGround: 0x6e3139,
    hemiIntensity: 0.70,
    planetBounce: 0xb84038,
    envZenith: 0x181024,
    envHorizon: 0x5c232a,
    envPlanet: 0xb84038,
    envCloud: 0xd97d6a,
    envSun: 0xffcbb0,
    envRing: 0x000000,
    envRingStrength: 0.0,
    envPlanetDir: [0.62, -0.49, -0.73],
    envIntensity: 0.68
  }
}

const SECTOR_ORDER = ['kepler', 'vesper', 'umbra']

function createProceduralEnvBuilder(renderer) {
  let gl = null
  try {
    gl = renderer && typeof renderer.getContext === 'function' ? renderer.getContext() : null
  } catch {
    gl = null
  }
  if (!gl) return null

  const pmrem = new THREE.PMREMGenerator(renderer)
  pmrem.compileEquirectangularShader()

  const envScene = new THREE.Scene()
  const uniforms = {
    uSunDir: { value: new THREE.Vector3(-0.35, 0.08, -0.93).normalize() },
    uPlanetDir: { value: new THREE.Vector3(-0.63, -0.68, -0.38).normalize() },
    uZenith: { value: new THREE.Color(0x091628) },
    uHorizon: { value: new THREE.Color(0x1e5ca6) },
    uPlanet: { value: new THREE.Color(0x2888e8) },
    uCloud: { value: new THREE.Color(0x9fd2ff) },
    uSun: { value: new THREE.Color(0xfff0d6) },
    uRing: { value: new THREE.Color(0xffd292) },
    uRingStrength: { value: 0.0 }
  }

  const domeGeo = new THREE.SphereGeometry(40, 24, 16)
  const domeMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    toneMapped: false,
    uniforms,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uSunDir, uPlanetDir;
      uniform vec3 uZenith, uHorizon, uPlanet, uCloud, uSun, uRing;
      uniform float uRingStrength;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float up = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
        // Deep zenith gradient blended with soft atmospheric scatter band.
        vec3 col = mix(uHorizon * 0.45, uZenith, smoothstep(0.35, 0.95, up));

        // Broad directional planet-bounce hemisphere with limb airglow & cloud scatter.
        float pDot = dot(d, uPlanetDir);
        float planetDisc = smoothstep(-0.12, 0.58, pDot);
        float planetRim = exp(-abs(pDot - 0.18) * 6.5);
        float cloudBand = 0.5 + 0.5 * sin(d.y * 14.0 + d.x * 5.0);
        vec3 bounce = mix(uPlanet, uCloud, cloudBand * 0.32) * (0.62 + 0.38 * planetDisc);
        col += bounce * planetDisc * 1.24;
        col += mix(uPlanet, uCloud, 0.55) * planetRim * 0.48;

        // Vesper ice-ring specular ribbon across the sky hemisphere.
        if (uRingStrength > 0.01) {
          vec3 ringNormal = normalize(vec3(-0.32, 0.90, 0.52));
          float ringPlane = exp(-abs(dot(d, ringNormal)) * 18.0);
          float ringMod = 0.72 + 0.28 * sin(dot(d, uSunDir) * 18.0);
          col += uRing * ringPlane * ringMod * uRingStrength * 0.85;
        }

        // Crisp solar specular lobe for metallic hull, titanium collar, solar wing & canopy glint.
        float sDot = max(0.0, dot(d, uSunDir));
        col += uSun * (pow(sDot, 64.0) * 5.10 + pow(sDot, 8.0) * 0.36);

        gl_FragColor = vec4(col, 1.0);
      }
    `
  })
  const dome = new THREE.Mesh(domeGeo, domeMat)
  envScene.add(dome)

  const cache = new Map()

  function getEnvTexture(preset, sunDirVec) {
    let target = cache.get(preset.id)
    if (!target) {
      uniforms.uSunDir.value.copy(sunDirVec).normalize()
      uniforms.uPlanetDir.value.fromArray(preset.envPlanetDir).normalize()
      uniforms.uZenith.value.setHex(preset.envZenith)
      uniforms.uHorizon.value.setHex(preset.envHorizon)
      uniforms.uPlanet.value.setHex(preset.envPlanet)
      uniforms.uCloud.value.setHex(preset.envCloud)
      uniforms.uSun.value.setHex(preset.envSun)
      uniforms.uRing.value.setHex(preset.envRing)
      uniforms.uRingStrength.value = preset.envRingStrength
      target = pmrem.fromScene(envScene, 0.04)
      cache.set(preset.id, target)
    }
    return target.texture
  }

  function dispose() {
    for (const rt of cache.values()) rt.dispose()
    cache.clear()
    domeGeo.dispose()
    domeMat.dispose()
    pmrem.dispose()
  }

  return { getEnvTexture, dispose }
}

/**
 * Authoritative Per-Sector Celestial Light Rig + procedural planet-bounce PMREM IBL.
 * Calibrates ACES Filmic tone mapping without washing out Kepler's sunrise.
 */
export function createLightingRig(scene, renderer) {
  if (renderer) {
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.08
    renderer.outputColorSpace = THREE.SRGBColorSpace
  }

  const key = new THREE.DirectionalLight(0xffe2be, 3.12)
  key.name = 'Celestial Sun Key'
  key.position.set(-0.85, 0.56, -0.72)

  const back = new THREE.DirectionalLight(0x8ccfff, 0.84)
  back.name = 'Planet Bounce Backfill'
  back.position.set(0.72, 0.26, 0.63)

  const hemi = new THREE.HemisphereLight(0xbcdcff, 0x3b5d85, 0.84)
  hemi.name = 'Orbital Hemisphere'

  scene.add(key, back, hemi)

  const envBuilder = createProceduralEnvBuilder(renderer)

  // Zero-allocation live rig state.
  let activePreset = SECTOR_PRESETS.kepler
  let eclipseFactor = 0
  let baseKeyIntensity = activePreset.keyIntensity
  let baseBackIntensity = activePreset.backIntensity
  let baseHemiIntensity = activePreset.hemiIntensity
  let baseEnvIntensity = activePreset.envIntensity

  const sunDir = new THREE.Vector3(-0.351, 0.085, -1).normalize()
  const keyDir = new THREE.Vector3(-0.85, 0.56, -0.72).normalize()
  const planetBounceColor = new THREE.Color(activePreset.planetBounce)

  function applyIntensities() {
    const e = eclipseFactor
    // Keep minimal silhouette readability even in deep Shadow Basin umbra.
    key.intensity = baseKeyIntensity * (1 - 0.94 * e)
    back.intensity = baseBackIntensity * (1 - 0.64 * e)
    hemi.intensity = baseHemiIntensity * (1 - 0.58 * e)
    if ('environmentIntensity' in scene) {
      scene.environmentIntensity = baseEnvIntensity * (1 - 0.60 * e)
    }
  }

  function resolvePreset(sectorObj) {
    if (typeof sectorObj === 'number') {
      const id = SECTOR_ORDER[sectorObj] || 'kepler'
      return { preset: SECTOR_PRESETS[id], celestial: null }
    }
    if (typeof sectorObj === 'string') {
      return { preset: SECTOR_PRESETS[sectorObj] || SECTOR_PRESETS.kepler, celestial: null }
    }
    const id = sectorObj && sectorObj.id ? sectorObj.id : SECTOR_ORDER[sectorObj?.index || 0] || 'kepler'
    return {
      preset: SECTOR_PRESETS[id] || SECTOR_PRESETS.kepler,
      celestial: sectorObj && sectorObj.celestial ? sectorObj.celestial : null
    }
  }

  function setSector(sectorObj) {
    const { preset, celestial } = resolvePreset(sectorObj)
    activePreset = preset

    const cKeyDir = celestial?.keyDir || preset.keyDir
    const cSunDir = celestial?.sunDir || preset.sunDir
    key.position.set(cKeyDir[0], cKeyDir[1], cKeyDir[2])
    keyDir.set(cKeyDir[0], cKeyDir[1], cKeyDir[2]).normalize()
    sunDir.set(cSunDir[0], cSunDir[1], cSunDir[2]).normalize()

    back.position.set(preset.backDir[0], preset.backDir[1], preset.backDir[2])

    key.color.set(celestial?.keyColor ?? preset.keyColor)
    back.color.set(preset.backColor)
    hemi.color.set(celestial?.hemiSky ?? preset.hemiSky)
    hemi.groundColor.set(celestial?.hemiGround ?? preset.hemiGround)
    planetBounceColor.set(celestial?.planetBounce ?? preset.planetBounce)

    baseKeyIntensity = preset.keyIntensity
    baseBackIntensity = preset.backIntensity
    baseHemiIntensity = preset.hemiIntensity
    baseEnvIntensity = preset.envIntensity

    if (envBuilder) {
      scene.environment = envBuilder.getEnvTexture(preset, sunDir)
    }

    applyIntensities()
  }

  function setEclipse(factor01 = 0) {
    const clamped = factor01 < 0 ? 0 : factor01 > 1 ? 1 : factor01
    if (clamped === eclipseFactor) return
    eclipseFactor = clamped
    applyIntensities()
  }

  function getState() {
    return {
      sectorId: activePreset.id,
      sunDir,
      keyDir,
      keyColor: key.color,
      planetBounceColor,
      eclipse: eclipseFactor
    }
  }

  let warmedUp = false
  function warmUp() {
    if (warmedUp || !envBuilder) return
    warmedUp = true
    const currentId = activePreset.id
    for (const id of SECTOR_ORDER) {
      setSector(SECTOR_PRESETS[id])
    }
    setSector(SECTOR_PRESETS[currentId] || SECTOR_PRESETS.kepler)
  }

  function dispose() {
    scene.remove(key, back, hemi)
    if (envBuilder) {
      scene.environment = null
      envBuilder.dispose()
    }
  }

  // Initialize cleanly for Kepler Reach on creation.
  setSector(SECTOR_PRESETS.kepler)

  return {
    key,
    back,
    hemi,
    setSector,
    setEclipse,
    warmUp,
    getState,
    dispose
  }
}
