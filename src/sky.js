import * as T from 'three'
import { randStream } from './world/rng.js'
export { randStream }
import { getPBRTexturesSync } from './view/pbr-textures.js'
import jwstFallbackUrl from '../assets/pbr/jwst-nebula.webp'
import clouds from '../assets/clouds.webp'
import earth from '../assets/2k_earth_daymap.jpg'
import cities from '../assets/lights.webp'
import moon from '../assets/2k_moon.jpg'
import giant from '../assets/2k_saturn.jpg'
import iron from '../assets/2k_mars.jpg'

// Authoritative per-sector solar directions matching lighting.js & planets.js.
const SECTOR_SUN_DIRS = [
  new T.Vector3(-0.351, 0.085, -1).normalize(), // 0: Kepler Reach
  new T.Vector3(0.61, 0.21, -1).normalize(),    // 1: Vesper Drift
  new T.Vector3(-0.59, -0.044, -1).normalize()  // 2: Umbra Expanse
]

const SKY_VERTEX_SHADER = `
uniform highp sampler3D uLattice;
uniform vec3 uCamPos;
uniform int sector;
varying vec3 vDust;
varying vec3 vDir;
void main() {
  // Reconstruct camera-rotation-only world ray so the deep-space skybox sits at true infinity.
  vDir = vec3(position.xy / vec2(projectionMatrix[0][0], projectionMatrix[1][1]), -1.0) * mat3(viewMatrix);
  vec3 r = normalize(vDir);
  // The stellar plate stays at infinity. Integrate two banks of interstellar
  // extinction and a finer, backlit front in sector coordinates. No UV scroll.
  vec3 origin = uCamPos / 6100.0 + vec3(15.7, 4.1, 9.6) * float(sector);
  vec3 farP = origin + r * 4.9;
  vec3 nearP = origin + r * 1.28;
  float bank = textureLod(uLattice, farP / 64.0, 0.).r;
  float billow = textureLod(uLattice, (farP * 3.23 + bank * 2.6) / 64.0, 0.).r;
  float curl = textureLod(uLattice, (farP * 6.3 + billow * 1.7) / 64.0, 0.).r;
  float front = textureLod(uLattice, (nearP * 1.8) / 64.0, 0.).r;
  float dustLane = textureLod(uLattice, (nearP * 7.9 + front * 2.1) / 64.0, 0.).r;
  float density = bank * .54 + billow * .31 + curl * .15;
  float veil = smoothstep(.39,.76,density);
  float edge = 1.0 - smoothstep(.0,.105,abs(density-.58));
  float extinction = smoothstep(.42,.76,front*.69+dustLane*.31);
  vDust = vec3(veil, edge * curl, extinction);
  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`

// Pure deep-space Milky Way galactic dust dome + photographic solar corona & horizontal anamorphic streak.
// Zero painted skybox planets/moons â€” real 3D worlds in planets.js naturally occlude the sky via depth buffer.
const SKY_FRAGMENT_SHADER = `
uniform sampler2D stars;
uniform vec3 sun;
uniform float time;
uniform int sector;
varying vec3 vDust;
varying vec3 vDir;

const float PI = 3.14159265359;

vec2 latlon(vec3 n) {
  return vec2(0.5 + atan(n.x, -n.z) / (2.0 * PI), 0.5 + asin(clamp(n.y, -1.0, 1.0)) / PI);
}

// Smooth continuous trigonometric filament modulation (zero blocky grid artifacts).
float cosmicFilament(vec3 r) {
  float a = sin(r.x * 7.3 + r.y * 5.1 - r.z * 6.4);
  float b = cos(r.y * 11.7 - r.z * 9.2 + r.x * 4.8);
  float c = sin((r.x + r.z) * 17.5 - r.y * 13.3);
  return 0.5 + 0.24 * a + 0.16 * b + 0.10 * c;
}

void main() {
  vec3 r = normalize(vDir);

  // Tilt celestial ray onto a ~26 deg diagonal galactic plane so the JWST Milky Way molecular
  // dust lanes arc dramatically across the sky behind Kepler, Vesper, and Umbra.
  const float GAL_COS = 0.898794; // cos(26 deg)
  const float GAL_SIN = 0.438371; // sin(26 deg)
  const float PIT_COS = 0.996195; // cos(5 deg)
  const float PIT_SIN = 0.087156; // sin(5 deg)
  vec3 gr0 = vec3(r.x * GAL_COS + r.y * GAL_SIN, -r.x * GAL_SIN + r.y * GAL_COS, r.z);
  vec3 gr = vec3(gr0.x, gr0.y * PIT_COS - gr0.z * PIT_SIN, gr0.y * PIT_SIN + gr0.z * PIT_COS);

  float lonShift = sector == 1 ? 0.34 : (sector == 2 ? 0.66 : 0.04);
  float lat = clamp(0.5 + asin(clamp(gr.y, -1.0, 1.0)) / PI, 0.002, 0.998);
  // Dual-hemisphere continuous atan sampling with single-tap fast path outside the seam band.
  vec3 dustRaw;
  if (gr.z > 0.18) {
    float u2 = atan(-gr.x, gr.z) / (2.0 * PI) + lonShift;
    dustRaw = texture2D(stars, vec2(u2, lat)).rgb;
  } else if (gr.z < -0.18) {
    float u1 = 0.5 + atan(gr.x, -gr.z) / (2.0 * PI) + lonShift;
    dustRaw = texture2D(stars, vec2(u1, lat)).rgb;
  } else {
    float u1 = 0.5 + atan(gr.x, -gr.z) / (2.0 * PI) + lonShift;
    float u2 = atan(-gr.x, gr.z) / (2.0 * PI) + lonShift;
    vec3 dustA = texture2D(stars, vec2(u1, lat)).rgb;
    vec3 dustB = texture2D(stars, vec2(u2, lat)).rgb;
    dustRaw = mix(dustA, dustB, smoothstep(-0.18, 0.18, gr.z));
  }
  vec3 dust = pow(max(dustRaw, vec3(0.0)), vec3(1.15)) * 1.08;
  float dustLuma = dot(dust, vec3(0.2126, 0.7152, 0.0722));
  float fil = cosmicFilament(gr);
  float filMod = 0.94 + 0.12 * fil;

  // Per-sector astronomical color grading preserving pitch-black deep-space contrast so ships & planets pop.
  vec3 bg;
  vec3 sunTint;
  if (sector == 1) {
    // Vesper Drift: warm golden-bronze interstellar dust & sunlit amber starlight.
    vec3 graded = mix(dust * vec3(0.76, 0.54, 0.36), vec3(dustLuma) * vec3(1.00, 0.90, 0.74), 0.14);
    bg = graded * filMod + vec3(0.0014, 0.0009, 0.0007);
    sunTint = vec3(1.0, 0.78, 0.46);
  } else if (sector == 2) {
    // Umbra Expanse: moody crimson-violet deep-space dust & amethyst nebula undertones.
    vec3 graded = mix(dust * vec3(0.78, 0.38, 0.62), vec3(dustLuma) * vec3(0.96, 0.78, 0.92), 0.14);
    bg = graded * filMod + vec3(0.0018, 0.0006, 0.0022);
    sunTint = vec3(1.0, 0.74, 0.52);
  } else {
    // Kepler Reach: deep cobalt-sapphire outer Milky Way with warm golden galactic core preserved.
    vec3 graded = mix(
      dust * vec3(0.48, 0.58, 0.80),
      dust * vec3(0.72, 0.66, 0.58),
      smoothstep(0.03, 0.18, dustLuma) * 0.42
    );
    bg = graded * filMod + vec3(0.0005, 0.0011, 0.0026);
    sunTint = vec3(1.0, 0.80, 0.50);
  }

  // Ultra-subtle galactic plane atmospheric lift aligned to the 26 deg tilted equator.
  float bandAxis = gr.y * 2.8 + 0.20 * sin(gr.x * 2.4 + float(sector));
  float band = exp(-(bandAxis * bandAxis));
  vec3 bandTint = sector == 1
    ? vec3(0.0052, 0.0031, 0.0016)
    : (sector == 2 ? vec3(0.0064, 0.0018, 0.0070) : vec3(0.0014, 0.0040, 0.0096));
  float veil = vDust.x;
  float edgeLight = vDust.y;
  float extinction = vDust.z;
  vec3 veilTint = sector == 1
    ? vec3(0.016, 0.010, 0.006)
    : (sector == 2 ? vec3(0.018, 0.006, 0.020) : vec3(0.005, 0.012, 0.024));

  bg *= 0.68;
  bg += bandTint * band * (0.70 + 0.30 * fil);
  bg += veilTint * (veil * (0.88 + 0.94 * band) + edgeLight * 0.53);
  bg *= 1.0 - extinction * .74;
  bg += veilTint.bgr * (.08 * extinction);

  // Crisp solar photosphere + warm golden corona + angularly-gated anamorphic lens streak (zero frozen horizon line in open space).
  vec3 dx = mat3(viewMatrix) * (r - sun);
  float d = length(r - sun);
  float sunDot = dot(r, sun);
  float visibility = smoothstep(-0.10, 0.10, sunDot);
  float sunCone = smoothstep(0.96, 0.999, sunDot);

  vec3 corona = sunTint * (0.038 / (0.042 + d) * exp(-d * 3.0) + 0.56 * exp(-d * 12.0));
  float photosphere = 1.0 - smoothstep(0.0085, 0.0175, d);
  corona += vec3(1.0, 0.93, 0.80) * (1.35 * exp(-d * 42.0) + 0.65 * exp(-d * 18.0) + 4.8 * photosphere);

  // Delicate horizontal anamorphic optical streak strictly gated to the forward solar cone.
  float streakH = exp(-abs(dx.y) * 145.0) * exp(-d * 24.0) * sunCone;
  float streakCore = exp(-abs(dx.y) * 320.0) * exp(-d * 22.0) * sunCone;
  corona += vec3(1.0, 0.72, 0.40) * streakH * 0.22;
  corona += vec3(0.52, 0.72, 1.0) * streakCore * 0.12;

  // Ultra-subtle optical shimmer on inner corona.
  float shimmer = 0.96 + 0.04 * sin(time * 0.7 + atan(dx.y, dx.x + 1e-5) * 6.0);
  vec3 col = bg + corona * visibility * shimmer;

  gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>

  // Selective HDR photosphere core kick (> 1.15) for balanced/ultra Dual-Kawase bloom while clamping cleanly in compat.
  gl_FragColor.rgb += vec3(0.55, 0.46, 0.34) * (1.0 - smoothstep(0.010, 0.019, d)) * visibility;

  // Interleaved gradient noise sub-LSB dither eliminates 8-bit dark-space banding completely.
  float hash = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  gl_FragColor.rgb += (hash - 0.5) / 255.0;
}
`

const STARS_VERTEX_SHADER = `
attribute vec3 light;
uniform vec3 sun;
uniform vec3 uCamPos;
uniform float scale;
uniform float time;
varying vec3 vColor;
varying float vCoreExp;
varying float vHaloAmp;

void main() {
  // Distant stars keep their bearings even after a long sector crossing.
  vec3 starDir = position;
  vec3 p = mat3(viewMatrix) * starDir;
  gl_Position = projectionMatrix * vec4(p, 1.0);
  gl_Position.z = gl_Position.w;

  // Clip stars cleanly behind the camera with zero point size for ANGLE/D3D11 safety.
  if (p.z > 0.0) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vCoreExp = 19.0;
    vHaloAmp = 0.0;
    vColor = vec3(0.0);
    return;
  }

  float mag = max(light.x, 1e-4);
  float spec = clamp(light.y, 0.0, 1.0);
  float lum = light.z;

  // Harvard spectral color ramp: O/B sapphire-white -> A/F crisp white -> G solar gold -> K/M amber.
  vec3 colOB = vec3(0.56, 0.77, 1.00);
  vec3 colAF = vec3(0.94, 0.96, 1.00);
  vec3 colG  = vec3(1.00, 0.90, 0.72);
  vec3 colM  = vec3(1.00, 0.66, 0.42);
  vec3 starCol = mix(colOB, colAF, smoothstep(0.0, 0.30, spec));
  starCol = mix(starCol, colG, smoothstep(0.30, 0.68, spec));
  starCol = mix(starCol, colM, smoothstep(0.68, 1.00, spec));

  // Subtle deterministic scintillation (gentle, non-strobing, slightly more visible on bright stars).
  float phase = dot(position, vec3(71.3, 113.7, 53.1));
  float twinkle = 1.0 - (0.06 + 0.10 * mag) * (0.5 + 0.5 * sin(time * (1.35 + 2.4 * lum) + phase));

  // Fade stars gently inside the blinding solar photosphere glare.
  float sunGlareFade = smoothstep(0.018, 0.13, length(position - sun));

  float p2 = mag * mag;
  float p4 = p2 * p2;
  float brightTail = p4 * p4 * p4;
  gl_PointSize = clamp((1.45 + mag * 2.0 + brightTail * 6.0) * scale, 1.35, 12.0);
  vCoreExp = 19.0 + p4 * mag * 185.0;
  vHaloAmp = 0.22 * p4;
  vColor = starCol * (0.26 + mag * 0.96) * (0.44 + 0.68 * lum) * twinkle * sunGlareFade;
}
`

const STARS_FRAGMENT_SHADER = `
varying vec3 vColor;
varying float vCoreExp;
varying float vHaloAmp;

void main() {
  vec2 st = gl_PointCoord - 0.5;
  float r2 = dot(st, st);
  if (r2 > 0.25) discard;

  float edge = 1.0 - smoothstep(0.144, 0.25, r2);
  float halo = vHaloAmp > 0.001 ? vHaloAmp * exp(-sqrt(r2) * 6.2) : 0.0;
  float k = (exp(-r2 * vCoreExp) + halo) * edge;

  gl_FragColor = vec4(vColor * k, 1.0);
}
`

// Both shaders consume only the red channel. Decode the 8K city mask
// directly at phone scale when possible, avoiding a full-size DOM image.
// Keep the bitmap alive for WebGL context restoration until disposal.
async function loadWorldMap(loader, spec, handheld) {
  if (spec.key === 'lights' && handheld && typeof createImageBitmap === 'function') {
    try {
      const res = await fetch(spec.src)
      if (!res.ok) throw new Error('City mask unavailable')
      const bitmap = await createImageBitmap(await res.blob(), {
        resizeWidth: 2048, resizeHeight: 1024, resizeQuality: 'high',
        imageOrientation: 'flipY', colorSpaceConversion: 'none'
      })
      const tex = new T.Texture(bitmap)
      tex.flipY = false
      tex.needsUpdate = true
      return tex
    } catch {
      // Older WebKit and restrictive file viewers still have the image loader.
    }
  }
  return loader.loadAsync(spec.src)
}

export async function createSky(scene, renderer = null, handheld = false) {
  const loader = new T.TextureLoader()
  const loaded = {}
  const anisoCap = handheld ? 4 : 8
  const maxAniso = renderer?.capabilities?.getMaxAnisotropy
    ? Math.min(anisoCap, Math.max(1, renderer.capabilities.getMaxAnisotropy()))
    : 2

  const pbrNebula = getPBRTexturesSync().jwstNebula
  const useSharedNebula = Boolean(pbrNebula && !pbrNebula.isDataTexture)

  const textureSpecs = [
    { key: 'weather', src: clouds, colorSpace: T.NoColorSpace, wrapT: T.RepeatWrapping },
    { key: 'terrain', src: earth, colorSpace: T.SRGBColorSpace, wrapT: T.ClampToEdgeWrapping },
    { key: 'lights', src: cities, colorSpace: T.NoColorSpace, wrapT: T.ClampToEdgeWrapping },
    { key: 'rock', src: moon, colorSpace: T.SRGBColorSpace, wrapT: T.ClampToEdgeWrapping },
    { key: 'saturn', src: giant, colorSpace: T.SRGBColorSpace, wrapT: T.ClampToEdgeWrapping },
    { key: 'mars', src: iron, colorSpace: T.SRGBColorSpace, wrapT: T.RepeatWrapping }
  ]
  if (!useSharedNebula) {
    textureSpecs.unshift({ key: 'stars', src: jwstFallbackUrl, colorSpace: T.SRGBColorSpace, wrapT: T.ClampToEdgeWrapping })
  }

  await Promise.all(textureSpecs.map(async spec => {
    const tex = await loadWorldMap(loader, spec, handheld)
    if (spec.key === 'weather' || spec.key === 'lights') tex.format = T.RedFormat
    tex.wrapS = T.RepeatWrapping
    tex.wrapT = spec.wrapT
    tex.colorSpace = spec.colorSpace
    tex.minFilter = T.LinearMipmapLinearFilter
    tex.anisotropy = maxAniso
    loaded[spec.key] = tex
  }))

  const skyUniforms = {
    stars: { value: useSharedNebula ? pbrNebula : loaded.stars },
    sun: { value: SECTOR_SUN_DIRS[0].clone() },
    uCamPos: { value: new T.Vector3() },
    uLattice: { value: null },
    time: { value: 0 },
    sector: { value: 0 }
  }

  // Evaluate the low-frequency volume at fixed cost (48x28 on handheld cuts 3D vertex texture fetches
  // 7.6x with zero visual change; photographic sky, stars and sun remain at full device resolution).
  const bgGeo = handheld ? new T.PlaneGeometry(2, 2, 48, 28) : new T.PlaneGeometry(2, 2, 136, 76)
  const bgMat = new T.ShaderMaterial({
    uniforms: skyUniforms,
    vertexShader: SKY_VERTEX_SHADER,
    fragmentShader: SKY_FRAGMENT_SHADER,
    depthWrite: false,
    depthTest: true
  })
  const bg = new T.Mesh(bgGeo, bgMat)
  bg.name = 'DeepSpaceSkyBackdrop'
  bg.frustumCulled = false
  // Depth one, drawn after opaque surfaces so hidden sky pixels are rejected.
  bg.renderOrder = 800
  scene.add(bg)

  // Spectral stars on the celestial sphere (9,500 on handheld preserves crisp bright/medium stars
  // while cutting mobile TBDR additive GL_POINTS tile binning 2.5x).
  const STAR_COUNT = handheld ? 9500 : 24000
  const random = randStream(42)
  const coords = new Float32Array(STAR_COUNT * 3)
  const brightness = new Float32Array(STAR_COUNT * 3)
  for (let i = 0; i < STAR_COUNT; i++) {
    const y = random() * 2 - 1
    const theta = random() * Math.PI * 2
    const s = Math.sqrt(Math.max(0, 1 - y * y))
    const i3 = i * 3
    coords[i3] = Math.cos(theta) * s
    coords[i3 + 1] = y
    coords[i3 + 2] = Math.sin(theta) * s
    brightness[i3] = Math.pow(random(), 6)
    brightness[i3 + 1] = random()
    brightness[i3 + 2] = random()
  }

  const starGeo = new T.BufferGeometry()
  starGeo.setAttribute('position', new T.BufferAttribute(coords, 3))
  starGeo.setAttribute('light', new T.BufferAttribute(brightness, 3))

  const starUniforms = {
    sun: skyUniforms.sun,
    uCamPos: skyUniforms.uCamPos,
    scale: { value: 1 },
    time: skyUniforms.time
  }

  const starMat = new T.ShaderMaterial({
    uniforms: starUniforms,
    depthTest: true,
    depthWrite: false,
    toneMapped: false,
    blending: T.AdditiveBlending,
    vertexShader: STARS_VERTEX_SHADER,
    fragmentShader: STARS_FRAGMENT_SHADER
  })

  const points = new T.Points(starGeo, starMat)
  points.name = 'SpectralStarfield'
  points.renderOrder = 801
  points.frustumCulled = false
  scene.add(points)

  // Backward-compatible update function: sky(sector, time, height, hideMoon = false)
  // Zero per-frame allocations.
  const updateSky = (sector, time, height, _hideMoon = false, camPos = null) => {
    const safeSector = sector === 1 ? 1 : sector === 2 ? 2 : 0
    skyUniforms.sector.value = safeSector
    skyUniforms.time.value = time
    starUniforms.scale.value = Math.min(2.1, Math.max(0.95, (height || 768) / 800))
    skyUniforms.sun.value.copy(SECTOR_SUN_DIRS[safeSector])
    if (camPos) skyUniforms.uCamPos.value.copy(camPos)
  }

  // Expose already-loaded planet textures for zero-duplicate-download sharing with src/view/planets.js.
  updateSky.textures = Object.freeze({
    weather: loaded.weather,
    terrain: loaded.terrain,
    lights: loaded.lights,
    rock: loaded.rock,
    saturn: loaded.saturn,
    mars: loaded.mars
  })

  updateSky.setLattice = volume => { skyUniforms.uLattice.value = volume }
  updateSky.update = updateSky

  updateSky.dispose = () => {
    scene.remove(bg, points)
    bgGeo.dispose()
    bgMat.dispose()
    starGeo.dispose()
    starMat.dispose()
    for (const key in loaded) {
      loaded[key].dispose()
      loaded[key].image?.close?.()
    }
  }

  return updateSky
}
