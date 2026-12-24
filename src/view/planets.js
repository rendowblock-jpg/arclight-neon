import * as THREE from 'three'

// ---------------------------------------------------------------------------
// Authoritative Physical 3D Planet & Moon Data Table
// Shared across rendering, flight/orbital-floor physics, HUD telemetry, and atmosphere.
// NOTE: Umbra's landable moon Nacre is authored separately in src/world/nacre-terrain.js
//       and rendered by src/view/nacre-mesh.js at (-4200, 1450, -9600).
// ---------------------------------------------------------------------------

function makeDir(x, y, z) {
  return Object.freeze(new THREE.Vector3(x, y, z).normalize())
}

function makeCenter(dir, distanceM) {
  return Object.freeze(dir.clone().multiplyScalar(distanceM))
}

const KEPLER_DIR = makeDir(-0.63, -0.68, -0.38)
const TIDE_DIR = makeDir(-0.124, 0.175, -1.0)
const VESPER_DIR = makeDir(-0.42, 0.125, -0.95)
const RIME_DIR = makeDir(0.54, -0.185, -1.0)
const UMBRA_DIR = makeDir(0.62, -0.49, -0.73)

const VESPER_RING_AXIS = makeDir(-0.32, 0.90, 0.52)

const KEPLER_BODY = Object.freeze({
  id: 'kepler',
  name: 'Kepler',
  kind: 'planet',
  sectorIndex: 0,
  sectorId: 'kepler',
  direction: KEPLER_DIR,
  distanceM: 30770,
  center: makeCenter(KEPLER_DIR, 30770),
  surfaceRadiusM: 26000,
  cloudRadiusM: 26240,
  atmosphereRadiusM: 27400,
  orbitalFloorM: 950,
  orbitalFloorRadiusM: 26950,
  hasAtmosphere: true,
  atmosphereHeightM: 1400,
  atmosphereColor: 0x3ba8ff,
  sunDir: makeDir(0.09, 0.41, -0.91),
  skySunDir: makeDir(-0.351, 0.085, -1.0),
  rings: null
})

const TIDE_BODY = Object.freeze({
  id: 'tide',
  name: 'Tide',
  kind: 'moon',
  sectorIndex: 0,
  sectorId: 'kepler',
  direction: TIDE_DIR,
  distanceM: 20200,
  center: makeCenter(TIDE_DIR, 20200),
  surfaceRadiusM: 950,
  cloudRadiusM: null,
  atmosphereRadiusM: 950,
  orbitalFloorM: 140,
  orbitalFloorRadiusM: 1090,
  hasAtmosphere: false,
  atmosphereHeightM: 0,
  atmosphereColor: 0x000000,
  sunDir: makeDir(-0.93, 0.12, -0.23),
  skySunDir: makeDir(-0.351, 0.085, -1.0),
  rings: null
})

const VESPER_BODY = Object.freeze({
  id: 'vesper',
  name: 'Vesper',
  kind: 'planet',
  sectorIndex: 1,
  sectorId: 'vesper',
  direction: VESPER_DIR,
  distanceM: 60280,
  center: makeCenter(VESPER_DIR, 60280),
  surfaceRadiusM: 22000,
  cloudRadiusM: null,
  atmosphereRadiusM: 23200,
  orbitalFloorM: 1400,
  orbitalFloorRadiusM: 23400,
  hasAtmosphere: true,
  atmosphereHeightM: 1200,
  atmosphereColor: 0xf79b42,
  sunDir: makeDir(0.86, 0.38, 0.055),
  skySunDir: makeDir(0.61, 0.21, -1.0),
  rings: Object.freeze({
    innerRadiusM: 23500,
    outerRadiusM: 44500,
    halfThicknessM: 480,
    normal: VESPER_RING_AXIS,
    cassiniInnerRatio: 1.48,
    cassiniOuterRatio: 1.545,
    cassiniInnerM: 22000 * 1.48,
    cassiniOuterM: 22000 * 1.545
  })
})

const RIME_BODY = Object.freeze({
  id: 'rime',
  name: 'Rime',
  kind: 'moon',
  sectorIndex: 1,
  sectorId: 'vesper',
  direction: RIME_DIR,
  distanceM: 22140,
  center: makeCenter(RIME_DIR, 22140),
  surfaceRadiusM: 1400,
  cloudRadiusM: null,
  atmosphereRadiusM: 1400,
  orbitalFloorM: 160,
  orbitalFloorRadiusM: 1560,
  hasAtmosphere: false,
  atmosphereHeightM: 0,
  atmosphereColor: 0x000000,
  sunDir: makeDir(-0.84, 0.22, -0.49),
  skySunDir: makeDir(0.61, 0.21, -1.0),
  rings: null
})

const UMBRA_BODY = Object.freeze({
  id: 'umbra',
  name: 'Umbra',
  kind: 'planet',
  sectorIndex: 2,
  sectorId: 'umbra',
  direction: UMBRA_DIR,
  distanceM: 36930,
  center: makeCenter(UMBRA_DIR, 36930),
  surfaceRadiusM: 24000,
  cloudRadiusM: null,
  atmosphereRadiusM: 25250,
  orbitalFloorM: 900,
  orbitalFloorRadiusM: 24900,
  hasAtmosphere: true,
  atmosphereHeightM: 1250,
  atmosphereColor: 0xe64528,
  sunDir: makeDir(-0.96, 0.29, -0.30),
  skySunDir: makeDir(-0.59, -0.044, -1.0),
  rings: null
})

// Small volcanic worlds sit off the outbound lanes. Their centres and
// orbital floors are shared with the flight computer, including boost stops.
function companion(id, name, parent, xyz, radius, tint, air) {
  const center = Object.freeze(new THREE.Vector3(...xyz))
  return Object.freeze({
    id, name, kind:'planet', sectorIndex:parent.sectorIndex, sectorId:parent.sectorId,
    center, distanceM:center.length(), direction:makeDir(...xyz),
    surfaceRadiusM:radius, cloudRadiusM:null, atmosphereRadiusM:radius+155,
    orbitalFloorM:105, orbitalFloorRadiusM:radius+105, hasAtmosphere:true,
    atmosphereHeightM:155, atmosphereColor:air, tint,
    sunDir:makeDir(parent.skySunDir.x-.08*xyz[0]/radius, parent.skySunDir.y+.28, .15),
    skySunDir:parent.skySunDir, rings:null
  })
}
const IOLE = companion('iole','Iole',KEPLER_BODY,[3500,846,-5240],630,0xf59455,0xff783a)
const LYRA = companion('lyra','Lyra',VESPER_BODY,[3100,1320,-6240],856,0x68dbfb,0x13bfff)
const OROS = companion('oros','Oros',UMBRA_BODY,[-3340,-570,-4610],590,0xbd97ec,0xd38fff)
const SECTOR_0_BODIES = Object.freeze([KEPLER_BODY, TIDE_BODY, IOLE])
const SECTOR_1_BODIES = Object.freeze([VESPER_BODY, RIME_BODY, LYRA])
const SECTOR_2_BODIES = Object.freeze([UMBRA_BODY, OROS])

export const PLANET_BODIES = Object.freeze({
  0: SECTOR_0_BODIES,
  1: SECTOR_1_BODIES,
  2: SECTOR_2_BODIES,
  kepler: SECTOR_0_BODIES,
  vesper: SECTOR_1_BODIES,
  umbra: SECTOR_2_BODIES,
  all: Object.freeze([KEPLER_BODY, TIDE_BODY, VESPER_BODY, RIME_BODY, UMBRA_BODY, IOLE, LYRA, OROS]),
  byId: Object.freeze({
    kepler: KEPLER_BODY,
    tide: TIDE_BODY,
    vesper: VESPER_BODY,
    rime: RIME_BODY,
    umbra: UMBRA_BODY, iole: IOLE, lyra: LYRA, oros: OROS
  })
})

function clamp01(x) {
  return x < 0 ? 0 : x > 1 ? 1 : x
}

function smoothstep(e0, e1, x) {
  const t = clamp01((x - e0) / (e1 - e0))
  return t * t * (3 - 2 * t)
}

function resolveSectorBodies(sectorIndex) {
  if (typeof sectorIndex === 'number') {
    return PLANET_BODIES[sectorIndex] || SECTOR_0_BODIES
  }
  if (typeof sectorIndex === 'string') {
    return PLANET_BODIES[sectorIndex] || SECTOR_0_BODIES
  }
  if (sectorIndex && typeof sectorIndex.index === 'number') {
    return PLANET_BODIES[sectorIndex.index] || SECTOR_0_BODIES
  }
  return SECTOR_0_BODIES
}

function resolveSectorIndex(sectorIndex) {
  if (typeof sectorIndex === 'number') return sectorIndex === 1 ? 1 : sectorIndex === 2 ? 2 : 0
  if (sectorIndex === 'vesper') return 1
  if (sectorIndex === 'umbra') return 2
  if (sectorIndex && typeof sectorIndex.index === 'number') {
    return sectorIndex.index === 1 ? 1 : sectorIndex.index === 2 ? 2 : 0
  }
  return 0
}

/**
 * Analytic Vesper ring radial optical density matching GLSL vesperRingDensity() 1:1.
 * @param {number} rNorm - Radial distance divided by Vesper's surface radius (22000 m).
 */
export function sampleVesperRingDensity(rNorm) {
  if (rNorm <= 1.068 || rNorm >= 2.023) return 0
  const wave =
    Math.sin(rNorm * 74.0) * 0.07 +
    Math.sin(rNorm * 346.0) * 0.068 +
    Math.sin(rNorm * 890.0) * 0.042
  let rings = 0.56 + wave + 0.16 * Math.sin(rNorm * 29.0) + 0.13 * Math.sin(rNorm * 15.0)
  // Cassini Division (crisp navigable gap around 1.48..1.545 R).
  const cassini = smoothstep(1.472, 1.486, rNorm) * (1 - smoothstep(1.539, 1.553, rNorm))
  rings *= 1 - 0.945 * cassini
  // Encke Gap inside the outer A-ring.
  const encke = smoothstep(1.742, 1.748, rNorm) * (1 - smoothstep(1.758, 1.765, rNorm))
  rings *= 1 - 0.82 * encke
  // Subtle optical density step between dense B-ring, medium A-ring, and gossamer inner C-ring.
  if (rNorm > 1.66) rings *= 0.42
  if (rNorm < 1.20) rings *= 0.36
  // Delicate outer F-ring filament.
  const fDist = (rNorm - 1.935) / 0.016
  const fRing = Math.exp(-(fDist * fDist)) * 0.44
  const env = smoothstep(1.068, 1.155, rNorm) * (1 - smoothstep(1.88, 2.015, rNorm))
  return clamp01(rings * env + fRing)
}

/**
 * Computes exact 3D proximity to the nearest planet/moon and Vesper's 3D ring plane.
 * Pass optional preallocated `out` object (with `normalOut: Vector3`) for zero per-frame allocations.
 */
export function getPlanetProximity(sectorIndex, shipPos, out = null) {
  const bodies = resolveSectorBodies(sectorIndex)
  let px = 0, py = 0, pz = 0
  if (shipPos) {
    if (Array.isArray(shipPos)) {
      px = shipPos[0] || 0
      py = shipPos[1] || 0
      pz = shipPos[2] || 0
    } else {
      px = shipPos.x || 0
      py = shipPos.y || 0
      pz = shipPos.z || 0
    }
  }

  let bestBody = bodies[0]
  let bestAlt = Infinity
  let bestDx = 0, bestDy = 1, bestDz = 0
  let bestDist = 1

  let inRingPlane = false
  let ringDensity = 0

  for (let i = 0; i < bodies.length; i++) {
    const body = bodies[i]
    const dx = px - body.center.x
    const dy = py - body.center.y
    const dz = pz - body.center.z
    const distSq = dx * dx + dy * dy + dz * dz
    const dist = Math.sqrt(distSq)
    const alt = dist - body.surfaceRadiusM

    if (alt < bestAlt) {
      bestAlt = alt
      bestBody = body
      bestDx = dx
      bestDy = dy
      bestDz = dz
      bestDist = dist
    }

    if (body.rings) {
      const rn = body.rings.normal
      const planeSigned = dx * rn.x + dy * rn.y + dz * rn.z
      const planeH = Math.abs(planeSigned)
      if (planeH < body.rings.halfThicknessM) {
        const rPlane = Math.sqrt(Math.max(0, distSq - planeSigned * planeSigned))
        if (rPlane >= body.rings.innerRadiusM && rPlane <= body.rings.outerRadiusM) {
          const radialDensity = sampleVesperRingDensity(rPlane / body.surfaceRadiusM)
          const verticalFade = 1 - smoothstep(body.rings.halfThicknessM * 0.18, body.rings.halfThicknessM, planeH)
          const dVal = radialDensity * verticalFade
          inRingPlane = true
          if (dVal > ringDensity) ringDensity = dVal
        }
      }
    }
  }

  const atmoReach = bestBody.hasAtmosphere ? bestBody.atmosphereHeightM * 1.35 : 0
  // Keep orbital stations (e.g. Meridian at 1.84 km above Kepler) clear of red thermal-lift warnings
  // while still raising subtle exosphere drag and enforcing thermal lift approaching the orbital floor.
  const thermalReach = bestBody.hasAtmosphere ? Math.min(atmoReach, (bestBody.orbitalFloorM || 950) + 650) : 0
  const inAtmosphere = bestBody.hasAtmosphere && bestAlt < thermalReach
  let atmoIntensity = 0
  if (bestBody.hasAtmosphere && bestAlt < atmoReach && atmoReach > 1) {
    const t = clamp01(1 - bestAlt / atmoReach)
    atmoIntensity = t * t * (3 - 2 * t)
  }

  const target = out || {
    bodyId: '',
    name: '',
    altitudeM: 0,
    surfaceRadiusM: 0,
    orbitalFloorM: 0,
    inAtmosphere: false,
    atmoIntensity: 0,
    inRingPlane: false,
    ringDensity: 0,
    normalOut: new THREE.Vector3()
  }

  if (!target.normalOut) target.normalOut = new THREE.Vector3()
  if (bestDist > 1e-4) {
    target.normalOut.set(bestDx / bestDist, bestDy / bestDist, bestDz / bestDist)
  } else {
    target.normalOut.set(0, 1, 0)
  }

  target.bodyId = bestBody.id
  target.name = bestBody.name
  target.altitudeM = bestAlt
  target.surfaceRadiusM = bestBody.surfaceRadiusM
  target.orbitalFloorM = bestBody.orbitalFloorM
  target.hasAtmosphere = Boolean(bestBody.hasAtmosphere)
  target.atmosphereColor = bestBody.atmosphereColor || 0
  target.inAtmosphere = inAtmosphere
  target.atmoIntensity = atmoIntensity
  target.inRingPlane = inRingPlane
  target.ringDensity = ringDensity

  return target
}

const BODY_BOUNCE_COLORS = Object.freeze({
  tide: new THREE.Color(0x88a8cc),
  iole: new THREE.Color(0xe68852),
  rime: new THREE.Color(0x8fd4f6),
  lyra: new THREE.Color(0x66c6f6),
  oros: new THREE.Color(0xb690de),
  nacre: new THREE.Color(0x98b2cc)
})

const _reflDirScratch = new THREE.Vector3()
const _reflColScratch = new THREE.Color()

/**
 * Computes a smooth, apparent-solid-angle weighted closest-body reflection state
 * for the player ship hull and canopy across all bodies in the sector (planets,
 * moons, volcanic companions, and optionally Nacre in Sector 2). Zero allocations.
 */
export function computeShipBodyReflection(sectorIndex, shipPos, primaryBounceColor, out = null, extraBody = null) {
  const bodies = resolveSectorBodies(sectorIndex)
  const target = out || {
    direction: new THREE.Vector3(0, -1, 0),
    angularSine: 0,
    angularCosine: 1,
    bounceColor: new THREE.Color(0x6ea8e0),
    dominantId: ''
  }

  let sumW = 0
  let dirX = 0, dirY = 0, dirZ = 0
  let colR = 0, colG = 0, colB = 0
  let bestSin = -1
  let bestDx = 0, bestDy = -1, bestDz = 0
  let bestId = bodies[0]?.id || ''
  let weightedSin = 0

  const totalCount = extraBody ? bodies.length + 1 : bodies.length
  for (let i = 0; i < totalCount; i++) {
    const body = i < bodies.length ? bodies[i] : extraBody
    if (!body || !body.center) continue
    const dx = body.center.x - shipPos.x
    const dy = body.center.y - shipPos.y
    const dz = body.center.z - shipPos.z
    const dist = Math.max(1, Math.hypot(dx, dy, dz))
    const invD = 1 / dist
    const ux = dx * invD
    const uy = dy * invD
    const uz = dz * invD
    const sinA = Math.min(0.995, (body.surfaceRadiusM || 1) * invD)
    // Solid-angle x near-surface proximity dominance keeps open-space transitions
    // C-infinity smooth while letting any closely skimmed moon or companion own
    // the hull & canopy bounce when flying low above its crust.
    const solidAngle = sinA * sinA
    const altM = Math.max(0, dist - (body.surfaceRadiusM || 0))
    const nearSurface = 1 / (0.08 + altM / 1800)
    const w = solidAngle * solidAngle * nearSurface + 1e-9

    if (sinA > bestSin) {
      bestSin = sinA
      bestDx = ux; bestDy = uy; bestDz = uz
      bestId = body.id || ''
    }

    const bodyCol = BODY_BOUNCE_COLORS[body.id] || primaryBounceColor || _reflColScratch.setHex(body.atmosphereColor || 0x6ea8e0)
    sumW += w
    dirX += ux * w
    dirY += uy * w
    dirZ += uz * w
    colR += bodyCol.r * w
    colG += bodyCol.g * w
    colB += bodyCol.b * w
    weightedSin += sinA * w
  }

  if (sumW > 0) {
    const invW = 1 / sumW
    _reflDirScratch.set(dirX * invW, dirY * invW, dirZ * invW)
    const dirLen = _reflDirScratch.length()
    if (dirLen > 0.15) {
      target.direction.copy(_reflDirScratch).multiplyScalar(1 / dirLen)
    } else {
      target.direction.set(bestDx, bestDy, bestDz)
    }
    const sinBlend = Math.min(0.995, Math.max(bestSin * 0.65, weightedSin * invW))
    target.angularSine = sinBlend
    target.angularCosine = Math.sqrt(Math.max(0, 1 - sinBlend * sinBlend))
    target.bounceColor.setRGB(colR * invW, colG * invW, colB * invW)
    target.dominantId = bestId
  }
  return target
}

// ---------------------------------------------------------------------------
// Shared Seam-Free Geometry & GLSL Procedural Math Chunks
// ---------------------------------------------------------------------------

/**
 * Creates a SphereGeometry with horizontally flipped U (`u = 1 - u`) while preserving
 * Three.js's duplicated longitude seam vertices so equirectangular planetary textures
 * align identically to latlon(t) with ZERO atan mipmap seam line.
 */
function createPlanetSphereGeometry(radius, widthSegs, heightSegs) {
  const geo = new THREE.SphereGeometry(radius, widthSegs, heightSegs)
  const uv = geo.getAttribute('uv')
  for (let i = 0; i < uv.count; i++) {
    uv.setX(i, 1 - uv.getX(i))
  }
  uv.needsUpdate = true
  return geo
}

// Actual rims break the lunar silhouette. Evaluate the height gradient on
// the unit sphere so normals agree at both poles and along the UV seam.
// A disjoint ejecta field keeps all relief below 4% of the clearance floor.
function moonRelief(body, phase, strength, handheld = false) {
  const geo = createPlanetSphereGeometry(body.surfaceRadiusM, handheld ? 64 : 112, handheld ? 42 : 72)
  const { position, normal } = geo.attributes
  const n = new THREE.Vector3(), slope = new THREE.Vector3()
  const impacts = []
  for (let k = 0; k < 112; k++) {
    const y = (k + .5) / 56 - 1
    const a = k * 2.39996323 + phase
    const r = Math.sqrt(1 - y*y)
    const radius = .046 + .085 * Math.pow(.5 + .5 * Math.sin(k*53.14), 3)
    impacts.push({ axis:new THREE.Vector3(r*Math.cos(a),y,r*Math.sin(a)), inv:2/(radius*radius), radius })
  }
  for (let i=0; i<position.count; i++) {
    n.fromBufferAttribute(position,i).normalize()
    let height = 0
    slope.set(0,0,0)
    for (const {axis,inv,radius} of impacts) {
      const x = (1-n.dot(axis))*inv
      if (x >= 2.25) continue
      const wall = 1-x
      const bed = Math.max(0,wall)
      const rim = Math.exp(-7*wall*wall)
      const gain = radius * strength
      height += gain * (.028 * rim - .088 * bed*bed)
      slope.addScaledVector(axis, gain * inv * (.392 * wall * rim + .176 * bed))
    }
    const r = body.surfaceRadiusM * (1+height)
    position.setXYZ(i,n.x*r,n.y*r,n.z*r)
    slope.addScaledVector(n,1+height-slope.dot(n)).normalize()
    normal.setXYZ(i,slope.x,slope.y,slope.z)
  }
  return geo
}

// Exact world->local orientation aligning flipped-U SphereGeometry to guide/kepler.png & guide/umbra.png.
const KEPLER_ORIENT_Q = new THREE.Quaternion()
  .setFromAxisAngle(new THREE.Vector3(0, 0, 1), 0.083)
  .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -(1.79 - Math.PI * 0.5)))

// Exact world->local orientation aligning flipped-U SphereGeometry to latlon(n) for moons.
const MOON_ORIENT_Q = new THREE.Quaternion()
  .setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI * 0.5)

// Exact orientation aligning Vesper's local +Y polar axis to VESPER_RING_AXIS.
const VESPER_SPHERE_Q = new THREE.Quaternion()
  .setFromUnitVectors(new THREE.Vector3(0, 1, 0), VESPER_RING_AXIS)

// Exact orientation aligning RingGeometry (XY plane, +Z normal) to VESPER_RING_AXIS.
const VESPER_RING_Q = new THREE.Quaternion()
  .setFromUnitVectors(new THREE.Vector3(0, 0, 1), VESPER_RING_AXIS)

// Shared D3D11/ANGLE NaN-safe GLSL math, smooth multi-octave 3D noise, ridged fBm,
// smooth spherical Voronoi craters, and Mikkelsen dFdx/dFdy surface-gradient bump mapping.
const GLSL_NOISE_AND_BUMP = `
const float PI = 3.14159265359;

float safePow(float x, float e) {
  return x > 1e-4 ? pow(x, e) : 0.0;
}

float hash31(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}

vec3 hash33(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}

// A filtered, repeating 3D lattice. The same noise is attached to the local
// surface at every orbit, with hardware mip filtering at grazing angles.
uniform highp sampler3D uLattice;
uniform bool uDetail;
uniform bool uMobile;
float noise3(vec3 p) {
  if (uMobile && !uDetail) {
    // Avoid slow explicit-gradient textureGrad(sampler3D, dFdx, dFdy) on mobile TBDR GPUs.
    return texture(uLattice, (p + 0.5) / 64.0).r;
  }
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  // Measure the footprint before the quintic warp. Otherwise its flat
  // endpoints select the sharpest mip even at the grazing horizon.
  return textureGrad(uLattice, (i + f + 0.5) / 64.0, dFdx(p) / 64.0, dFdy(p) / 64.0).r;
}

// One hardware-filtered lookup supplies height plus its local-space slope.
// Unlike dFdx(height), the slope is continuous across screen-space quads.
uniform mat4 modelMatrix;
vec4 reliefSample(vec3 p) {
  vec4 sampleData = texture(uLattice, (p + 0.5) / 64.0);
  return vec4(sampleData.r, sampleData.gba * 2.0 - 1.0);
}

vec3 reliefNormal(vec3 N, vec3 slope, float facing) {
  // All bodies have a rigid transform. Remove the radial component before
  // perturbation so the result cannot flip or collapse at steep ridges.
  vec3 g = mat3(modelMatrix) * slope;
  g -= N * dot(g,N);
  vec3 normal = N - g * smoothstep(0.04, 0.30, facing);
  return normal / max(length(normal), 0.0001);
}

vec3 sunHalf(vec3 L, vec3 V) {
  vec3 H = L + V;
  return H / max(length(H), 0.0001);
}

// Orthogonal octave rotation matrix eliminates axis-aligned lattice bias.
const mat3 OCT_ROT = mat3(
   0.80,  0.60,  0.00,
  -0.60,  0.80,  0.00,
   0.00,  0.00,  1.00
) * mat3(
   1.00,  0.00,  0.00,
   0.00,  0.80,  0.60,
   0.00, -0.60,  0.80
);

float fbm3(vec3 p) {
  float first = noise3(p);
  if (!uDetail) return first;
  float sum = 0.57 * first;
  vec3 p1 = OCT_ROT * p * 2.07 + vec3(13.1, 7.7, 19.3);
  sum += 0.285 * noise3(p1);

  vec3 p2 = OCT_ROT * p1 * 2.07 + vec3(13.1, 7.7, 19.3);
  return sum + 0.1425 * noise3(p2);
}

float ridged3(vec3 p) {
  float n0 = 1.0 - abs(noise3(p) * 2.0 - 1.0);
  if (!uDetail) return 0.17 + n0 * 0.55;


  float sum = 0.0;
  float amp = 0.52;
  float weight = 1.0;
  for (int i = 0; i < 3; i++) {
    float n = 1.0 - abs(noise3(p) * 2.0 - 1.0);
    n = n * n * weight;
    weight = clamp(n * 1.6, 0.25, 1.0);
    sum += n * amp;
    p = OCT_ROT * p * 2.18 + vec3(5.3, 11.7, 3.9);
    amp *= 0.48;
  }
  return sum;
}

// Smooth circular 3D jittered Voronoi crater profile (bowl depression + subtle uplifted rim).
float microCraterField(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  float bestD = 2.0;
  for (int z = -1; z <= 1; z++) {
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec3 g = vec3(float(x), float(y), float(z));
        vec3 rnd = hash33(i + g);
        vec3 diff = g + (0.18 + 0.64 * rnd) - f;
        float d = length(diff);
        if (d < bestD) bestD = d;
      }
    }
  }
  // Smooth circular impact profile: depressed bowl for r < 0.46, subtle raised lip around 0.52.
  float bowl = -(1.0 - smoothstep(0.04, 0.46, bestD)) * 0.72;
  float rimAxis = (bestD - 0.48) / 0.11;
  float rim = exp(-(rimAxis * rimAxis)) * 0.24;
  return bowl + rim;
}

// Mikkelsen (2010) tangent-free screen-space surface-gradient normal perturbation with NaN/spike guards.
vec3 perturbNormal(vec3 N, vec3 pos, float h, float strength) {
  vec3 dpdx = dFdx(pos);
  vec3 dpdy = dFdy(pos);
  float dhdx = dFdx(h);
  float dhdy = dFdy(h);
  vec3 r1 = cross(dpdy, N);
  vec3 r2 = cross(N, dpdx);
  float det = dot(dpdx, r1);
  float absDet = max(abs(det), 1e-6);
  vec3 surfGrad = sign(det) * (dhdx * r1 + dhdy * r2) / absDet;
  float gLen = length(surfGrad);
  if (gLen > 3.5) surfGrad *= 3.5 / gLen;
  // Suppress sub-pixel ridges on the limb where neighbouring fragments
  // sample hundreds of metres apart and derivative quads alias.
  vec3 ray = cameraPosition-pos;
  float facing = dot(N,ray)/max(length(ray),.0001);
  return normalize(N - surfGrad * strength * smoothstep(.04,.34,facing));
}
`

const GLSL_VESPER_RING_DENSITY = `
float vesperRingDensity(float rNorm) {
  float wave = sin(rNorm * 74.0) * 0.07 + sin(rNorm * 346.0) * 0.068 + sin(rNorm * 890.0) * 0.042;
  float rings = 0.56 + wave + 0.16 * sin(rNorm * 29.0) + 0.13 * sin(rNorm * 15.0);
  // Crisp Cassini Division gap (1.48..1.545 R).
  float cassini = smoothstep(1.472, 1.486, rNorm) * (1.0 - smoothstep(1.539, 1.553, rNorm));
  rings *= (1.0 - 0.945 * cassini);
  // Encke Gap inside outer A-ring.
  float encke = smoothstep(1.742, 1.748, rNorm) * (1.0 - smoothstep(1.758, 1.765, rNorm));
  rings *= (1.0 - 0.82 * encke);
  if (rNorm > 1.66) rings *= 0.42;
  if (rNorm < 1.20) rings *= 0.36;
  // Delicate outer F-ring filament.
  float fAxis = (rNorm - 1.935) / 0.016;
  float fRing = exp(-(fAxis * fAxis)) * 0.44;
  float env = smoothstep(1.068, 1.155, rNorm) * (1.0 - smoothstep(1.88, 2.015, rNorm));
  return clamp(rings * env + fRing, 0.0, 1.0);
}

// Both the ammonia cloud tops and the lower belts see the same ring gaps.
// Position and ring radii are in equatorial planet radii.
float ringTransmission(vec3 positionR, vec3 sun, vec3 axis) {
  float denom = dot(sun,axis);
  if (abs(denom) <= 0.005) return 1.0;
  float k = -dot(positionR,axis) / denom;
  if (k <= 0.0) return 1.0;
  float hit = length(positionR + k * sun);
  return (hit > 1.068 && hit < 2.023) ? 1.0 - 0.84 * vesperRingDensity(hit) : 1.0;
}
`

// ---------------------------------------------------------------------------
// Shared Analytic Rayleigh + Mie BackSide Outer Atmosphere Shell Shader
// Works seamlessly from deep space AND when flying inside the upper atmosphere!
// ---------------------------------------------------------------------------

const ATMO_VERT = `
varying vec3 vWorldPos;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`

const ATMO_FRAG = `
uniform vec3 uCenter;
uniform vec3 uSunDir;
uniform vec3 uSkySunDir;
uniform vec3 uRayleighColor;
uniform vec3 uHorizonColor;
uniform vec3 uSunsetColor;
uniform float uSurfRadius;
uniform float uAtmoRadius;
uniform float uScaleHeight;
uniform float uIntensity;
uniform float uMieStrength;
uniform float uNightAirglow;
uniform bool uDetail;

varying vec3 vWorldPos;

float safePow(float x, float e) {
  return x > 1e-4 ? pow(x, e) : 0.0;
}

void main() {
  vec3 O = cameraPosition - uCenter;
  vec3 toBack = vWorldPos - cameraPosition;
  float distBack = length(toBack);
  vec3 D = toBack / max(distBack, 1e-4);

  // Exact ray-sphere entry/exit along outer atmosphere shell (continuous when inside or outside!).
  float b = dot(O, D);
  float c = dot(O, O) - uAtmoRadius * uAtmoRadius;
  float disc = max(0.0, b * b - c);
  float sq = sqrt(disc);
  float tStart = max(0.0, -b - sq);
  float tEnd = max(tStart, -b + sq);
  float segLen = tEnd - tStart;
  if (segLen < 1.0) discard;

  float atmoThick = max(uAtmoRadius - uSurfRadius, 1.0);

  // Analytic optical depth integration (3 samples on Compat/mobile for smooth horizon bands, 4 on Ultra).
  int steps = uDetail ? 4 : 3;
  float stepLen = segLen / float(steps);
  float optRayleigh = 0.0;
  float optInner = 0.0;
  float optSunset = 0.0;
  float sunAccum = 0.0;

  for (int i = 0; i < 4; i++) {
    if (i >= steps) break;
    float t = tStart + (float(i) + 0.5) * stepLen;
    vec3 p = O + D * t;
    float rLen = length(p);
    float alt = max(0.0, rLen - uSurfRadius);
    float altNorm = clamp(alt / atmoThick, 0.0, 1.0);
    float edgeFade = 1.0 - altNorm;

    // Exponential atmospheric density profile with crisp inner horizon concentration.
    float dOuter = exp(-altNorm * uScaleHeight) * edgeFade;
    float dInner = exp(-altNorm * (uScaleHeight * 3.4)) * edgeFade;

    vec3 pNorm = p / max(rLen, 1.0);
    float sunDot = dot(pNorm, uSunDir);
    float dayLit = smoothstep(-0.36, 0.42, sunDot);
    float termAxis = (sunDot + 0.03) / 0.28;
    float termBand = exp(-(termAxis * termAxis));

    float sampleWeight = stepLen / atmoThick;
    optRayleigh += dOuter * (uNightAirglow + (1.0 - uNightAirglow) * dayLit) * sampleWeight;
    optInner += dInner * (uNightAirglow * 0.85 + (1.0 - uNightAirglow * 0.85) * dayLit) * sampleWeight;
    optSunset += dOuter * termBand * sampleWeight;
    sunAccum += dOuter * dayLit * sampleWeight;
  }

  // Soft exponential transmittance prevents harsh white clipping while preserving rich electric hue.
  float rayleighT = 1.0 - exp(-optRayleigh * 0.38);
  float innerT = 1.0 - exp(-optInner * 0.82);
  float sunsetT = 1.0 - exp(-optSunset * 0.42);

  // Tightly focused forward-scattered Mie sunrise glow peaking directly beneath the visible sky sun!
  float cosSun = dot(D, uSkySunDir);
  float mieCore = safePow(max(cosSun, 0.0), 16.0) * 0.85 + safePow(max(cosSun, 0.0), 48.0) * 1.10;
  float miePhase = mieCore * uMieStrength * 0.64;

  // Blend smoothly toward sunrise gold right under the sun (prevents red+blue=magenta mixing on blue limbs).
  float sunAlign = clamp(miePhase * (0.45 + 0.55 * clamp(sunAccum, 0.0, 1.0)), 0.0, 0.85);
  vec3 scatterBase = mix(uRayleighColor, uSunsetColor, sunAlign * 0.65);
  vec3 col = scatterBase * rayleighT * 0.96;
  col += mix(uHorizonColor, uSunsetColor, sunAlign * 0.45) * innerT * 0.74;
  col += uSunsetColor * (sunsetT * 0.16 * mieCore + rayleighT * miePhase * 0.58);
  col *= uIntensity;

  gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
}
`

function createAtmosphereShellMesh(config, handheld = false) {
  const wSegs = handheld ? Math.max(32, Math.round(config.widthSegs * 0.65)) : config.widthSegs
  const hSegs = handheld ? Math.max(22, Math.round(config.heightSegs * 0.65)) : config.heightSegs
  const geo = new THREE.SphereGeometry(config.atmoRadius, wSegs, hSegs)
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    toneMapped: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uCenter: { value: config.center.clone() },
      uSunDir: { value: config.sunDir.clone() },
      uSkySunDir: { value: config.skySunDir.clone() },
      uRayleighColor: { value: new THREE.Color(config.rayleighColor) },
      uHorizonColor: { value: new THREE.Color(config.horizonColor) },
      uSunsetColor: { value: new THREE.Color(config.sunsetColor) },
      uSurfRadius: { value: config.surfRadius },
      uAtmoRadius: { value: config.atmoRadius },
      uScaleHeight: { value: config.scaleHeight },
      uIntensity: { value: config.intensity },
      uMieStrength: { value: config.mieStrength },
      uNightAirglow: { value: config.nightAirglow }
    },
    vertexShader: ATMO_VERT,
    fragmentShader: ATMO_FRAG
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.name = config.name
  mesh.position.copy(config.center)
  mesh.renderOrder = 2
  return { mesh, geo, mat }
}

// ---------------------------------------------------------------------------
// SECTOR 0 â€” KEPLER (Surface Sphere + Elevated Cloud Deck + Atmosphere) & TIDE
// ---------------------------------------------------------------------------

const PLANET_BASE_VERT = `
varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vLocalDir;

void main() {
  vUv = uv;
  vLocalDir = normalize(position);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`

// Use one weather coordinate frame for the elevated shell and its shadow.
// The two flows turn an integer number of times around the globe, avoiding
// a discontinuity at longitude zero. The ground itself stays in body space.
const KEPLER_WEATHER = `
vec2 cloudFront(vec2 uv) {
  return uv * vec2(2.0,1.6) + vec2(0.07 + uTime * 0.000094, 0.015);
}
vec2 cloudWisps(vec2 front) {
  return front * vec2(2.5,2.6) + vec2(0.633 - uTime * 0.00011,0.35 + uTime * 0.00004);
}
vec2 sunOffset(vec3 dir, float light) {
  vec3 east = vec3(-dir.z,0.0,dir.x);
  float longitudeScale = max(length(east),0.08);
  east /= longitudeScale;
  vec3 north = cross(east,dir);
  // Positive intersection of the sun ray with the 240 m cloud shell,
  // in units of planet radii. Curvature limits the offset at sunset.
  const float h = 240.0 / 26000.0;
  const float rise = h * (2.0 + h);
  float mu = max(light,0.0);
  float travel = rise / (sqrt(mu * mu + rise) + mu);
  vec2 arc = vec2(dot(east,uSunLocalDir),dot(north,uSunLocalDir));
  return arc * (travel / PI) * vec2(1.0 / longitudeScale,1.6);
}
`

const KEPLER_SURFACE_FRAG = `
uniform sampler2D uTerrain;
uniform sampler2D uLights;
uniform sampler2D uWeather;
uniform vec3 uCenter;
uniform vec3 uSunDir;
uniform vec3 uSunLocalDir;
uniform vec3 uSkySunDir;
uniform float uTime;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vLocalDir;

${GLSL_NOISE_AND_BUMP}
${KEPLER_WEATHER}

// Let the measured city mask control the distribution. Resolve individual
// night lights near the camera without a per-pixel Voronoi neighbourhood.
float organicCityClusters(vec3 dir, float mask, float approach) {
  float metro = noise3(dir * 520.0);
  float district = noise3(dir * 1380.0 + vec3(metro * 1.6));
  float gridA = noise3(dir * 4200.0 + vec3(2.1, 5.7, 1.3));
  float gridB = noise3(dir * 8600.0 - vec3(4.3, 1.9, 6.2));
  float arteries = 1.0 - smoothstep(0.0, 0.055, abs(district - 0.50));
  float hubs = smoothstep(0.56, 0.86, metro) * smoothstep(0.42, 0.78, district);
  float pinpoints = smoothstep(0.68, 0.90, gridA) * 0.65 + smoothstep(0.70, 0.93, gridB) * 1.35;
  float fineCity = 0.04 + hubs * 0.42 + arteries * arteries * 0.78 + pinpoints * (0.45 + 1.45 * mask);
  return safePow(mask, mix(1.0, 1.35, approach)) * mix(0.78, fineCity * 1.45, approach);
}

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 lDir = normalize(vLocalDir);
  vec3 toCam = cameraPosition - vWorldPos;
  float camDist = length(toCam);
  vec3 V = toCam / max(camDist, 1e-4);

  // Keep the separate, moving cloud shell and its shadow at low cost on
  // integrated GPUs. Filter local relief in surface space, including at night.
  if (!uDetail) {
    vec2 st = vUv;
    float camAltC = max(0.0, length(cameraPosition - uCenter) - 26000.0);
    float nearGround = 1.0 - smoothstep(1150.0, 9200.0, camDist);
    float lowOrbitC = (1.0 - smoothstep(1050.0, 9200.0, camAltC)) * nearGround;
    vec4 hills = reliefSample(lDir * 330.0);
    float ridge = hills.r;
    vec4 facets = (!uMobile || nearGround > 0.01) ? reliefSample(OCT_ROT * lDir * 1180.0 + ridge * 0.64) : vec4(noise3(OCT_ROT * lDir * 1180.0 + ridge * 0.64), 0.0, 0.0, 0.0);
    float fine = facets.r;
    // The same filtered 6 m signal supplies rock detail and city lights (gated to low orbit on mobile).
    vec4 parcels = (!uMobile || nearGround > 0.01) ? reliefSample(lDir * 4220.0 + fine * 0.9) : vec4(0.5, 0.0, 0.0, 0.0);
    float blocks = parcels.r;
    // Organic 3D-warped terrain lookup (crisp 1-tap on mobile cuts 4 texture fetches/px; 5-tap on desktop).
    float macro = noise3(lDir * 68.0);
    float midCoast = uMobile ? clamp(hills.r * 0.62 + facets.r * 0.38, 0.0, 1.0) : noise3(OCT_ROT * lDir * 175.0 + vec3(macro * 1.4));
    vec2 shoreWarp = vec2(macro - 0.5, midCoast - 0.5) * 0.0034 + vec2(ridge - 0.5, 0.5 - midCoast) * 0.0009;
    vec2 loc = vec2(st.x + shoreWarp.x, clamp(st.y + shoreWarp.y, 0.004, 0.996));
    vec3 bC = texture2D(uTerrain, loc).rgb;
    vec3 base = bC;
    if (!uMobile) {
      vec2 tx = vec2(0.00062, 0.00124);
      vec3 b1 = texture2D(uTerrain, loc + vec2( tx.x,  tx.y)).rgb;
      vec3 b2 = texture2D(uTerrain, loc + vec2(-tx.x,  tx.y)).rgb;
      vec3 b3 = texture2D(uTerrain, loc + vec2( tx.x, -tx.y)).rgb;
      vec3 b4 = texture2D(uTerrain, loc + vec2(-tx.x, -tx.y)).rgb;
      base = bC * 0.36 + (b1 + b2 + b3 + b4) * 0.16;
    }
    float seaRaw = smoothstep(0.001, 0.048, base.b - base.r) * (1.0 - smoothstep(0.008, 0.042, base.r));
    float coastPerturb = (midCoast - 0.5) * 0.34 + (ridge - 0.5) * 0.18;
    float coast = seaRaw + coastPerturb + (fine - 0.5) * 0.14 * nearGround + (blocks - 0.5) * 0.06 * nearGround;
    float sea = smoothstep(0.18 + 0.25 * nearGround, 0.82 - 0.25 * nearGround, coast);
    float shoal = smoothstep(0.22, 0.52, coast) * (1.0 - smoothstep(0.56, 0.88, coast)) * nearGround;
    float surfLine = smoothstep(0.39, 0.49, sea) * (1.0 - smoothstep(0.51, 0.64, sea)) * nearGround;
    float limb = clamp(1.0 - dot(N, V), 0.0, 1.0);
    float light = dot(N, uSunDir);
    float day = smoothstep(-0.09, 0.24, light);
    vec2 shadowUv = cloudFront(st) + sunOffset(lDir,light);
    float cover = texture2D(uWeather,shadowUv).r;
    float cirrus = (!uMobile || cover >= 0.015) ? texture2D(uWeather,cloudWisps(shadowUv)).r : 0.0;
    float cloudCover = smoothstep(0.03,0.91,cover * (0.91 + 0.39 * cirrus) + 0.19 * cirrus);

    // Inverted ridges form interconnected highlands. Blend toward the map
    // offshore and away from the camera so coastlines retain their shape.
    float crag = 1.0 - abs(2.0 * midCoast - 1.0);
    float peaks = smoothstep(0.54,0.88,crag * 0.56 + ridge * 0.44);
    float rock = ridge * 0.50 + fine * 0.28 + blocks * 0.22;
    vec3 ground = hills.gba * (0.68 + 0.55 * peaks)
                + (facets.gba * OCT_ROT) * 0.58 + parcels.gba * 0.28;
    vec4 swell = (!uMobile || (sea > 0.02 && nearGround > 0.01)) ? reliefSample(lDir * 1640.0 + vec3(0.09,-0.04,0.06) * uTime) : vec4(0.5, 0.0, 0.0, 0.0);
    vec3 slope = reliefNormal(N, mix(ground * 1.18, swell.gba * 0.34, sea) * nearGround, 1.0 - limb);
    float lush = smoothstep(0.0,0.065,base.g - base.r * 0.72);
    float frost = smoothstep(0.59,0.85,abs(lDir.y) + 0.16 * peaks - 0.14 * fine);
    vec3 land = base * vec3(0.66,0.80,0.84);
    vec3 canopy = mix(vec3(0.094,0.084,0.064),vec3(0.020,0.076,0.040),lush) * (0.76 + 0.48 * rock);
    vec3 highlands = mix(vec3(0.105,0.092,0.086),vec3(0.68,0.80,0.88),frost) * (0.78 + 0.44 * fine);
    land = mix(land, mix(canopy,highlands,peaks), nearGround * (0.42 + 0.40 * peaks));
    land = mix(land, vec3(0.24, 0.21, 0.16) * (0.82 + 0.36 * blocks), shoal * (1.0 - sea) * 0.55);
    land *= 0.42 + 1.18 * rock;
    float shelf = 4.0 * sea * (1.0 - sea);
    float reef = smoothstep(0.35,0.57,coast) * (1.0 - smoothstep(0.57,0.94,coast));
    float waterFres = safePow(1.0 - clamp(dot(slope, V), 0.0, 1.0), 4.0);
    vec3 ocean = vec3(0.002,0.028,0.118) * (0.78 + 0.24 * swell.r + 0.18 * macro)
               + vec3(0.014,0.215,0.215) * max(reef, shoal * 0.82) * (0.32 + 0.76 * nearGround)
               + vec3(0.26,0.34,0.36) * max(shelf * (0.04 + 0.48 * nearGround * blocks), surfLine * (0.28 + 0.56 * fine))
               + vec3(0.058,0.195,0.40) * waterFres * (0.35 + 0.65 * day) * (0.42 + 0.58 * lowOrbitC);
    vec3 color = mix(land, ocean, sea);
    float ndhWater = max(0.0, dot(slope, sunHalf(uSunDir, V)));
    float glint = (safePow(ndhWater, 148.0) * 1.46 + safePow(ndhWater, 20.0) * 0.22) * sea;
    float termBand = (light - 0.06) / 0.14;
    float termGlow = exp(-(termBand * termBand)) * smoothstep(-0.04, 0.14, light);
    color = (color * (0.34 + 3.04 * max(dot(slope,uSunDir),0.0)) + glint) * (0.022 + 0.98 * day) * (1.0 - 0.68 * cloudCover);
    color += vec3(0.24,0.112,0.062) * termGlow * max(dot(slope,uSunDir), 0.0) * (1.0 - 0.58 * cloudCover) * 0.56;
    // Skip nocturnal city-mask & 9400x 3D noise completely on sunlit hemisphere (day >= 0.98).
    if (!uMobile || day < 0.98) {
      float cities = texture2D(uLights, loc).r * (1.0 - smoothstep(0.42, 0.72, sea));
      // Cool sapphire skylight on the twilight/night foothills gives crisp geological relief between towns.
      float dusk = nearGround * (1.0 - day) * smoothstep(-0.55, 0.08, light);
      color += vec3(0.018,0.044,0.095) * dusk * (0.20 + max(0.0, dot(slope,uSunDir)))
             * (0.45 + fine) * (1.0 - 0.58 * sea);
      // Crisp orbital-satellite city micro-clusters & fine rectilinear block pinpoints (zero wavy contour lines!).
      float metroCluster = smoothstep(0.42, 0.82, fine * 0.55 + blocks * 0.45);
      float pinA = smoothstep(0.66, 0.88, blocks);
      float pinB = (!uMobile || lowOrbitC > 0.01) ? smoothstep(0.62, 0.86, noise3(OCT_ROT * lDir * 9400.0 + vec3(blocks * 2.6))) : pinA;
      float gridRoad = (1.0 - smoothstep(0.0, 0.09, abs(fract(dot(lDir, vec3(1420.0, 680.0, -940.0)) + fine * 0.35) - 0.5)))
                     * (1.0 - smoothstep(0.0, 0.09, abs(fract(dot(lDir, vec3(-860.0, 1340.0, 1080.0)) + ridge * 0.30) - 0.5)));
      float points = mix(smoothstep(0.58, 0.80, blocks), (pinA * 0.72 + pinB * 1.38) * (0.35 + 0.65 * metroCluster) + gridRoad * 1.15, lowOrbitC);
      vec3 lamps = mix(vec3(1.48,0.82,0.38), vec3(0.76,0.92,1.0),
                       nearGround * smoothstep(0.52,0.82,fine));
      float cityBaseGlow = mix(0.22, 0.025, lowOrbitC);
      float cityMaskPow = safePow(cities, mix(1.85, 1.38, lowOrbitC));
      color += lamps * cityMaskPow * (cityBaseGlow + points * mix(2.0, 2.75, lowOrbitC)) * (1.0 - day);
    }
    // Altitude-coupled Rayleigh aerial perspective: sunlit azure by day, deep sapphire airglow by night!
    float pathOptical = 1.0 - exp(-camDist * 0.000115);
    float aerialHaze = pathOptical * (0.30 + 0.70 * lowOrbitC) * mix(0.32, 0.58, day);
    float limbHaze = (0.20 + 0.80 * day) * (0.032 + 0.76 * limb * limb * limb);
    vec3 daySky = mix(vec3(0.056,0.34,0.88), vec3(0.16,0.48,0.92), lowOrbitC * 0.55);
    daySky = mix(daySky, vec3(0.72,0.38,0.26), termGlow * 0.34);
    vec3 nightSky = vec3(0.016, 0.052, 0.135);
    vec3 skyCol = mix(nightSky, daySky, day);
    color = mix(color, skyCol, clamp(limbHaze + aerialHaze * (1.0 - limbHaze), 0.0, 0.90));
    color += vec3(0.28,0.70,1.0) * safePow(limb, 10.5) * (0.42 + 0.62 * day);
    gl_FragColor = vec4(color,1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }

  // True camera altitude + fragment distance LOD (zero horizon moire, razor-sharp below 9 km altitude!).
  float camAlt = max(0.0, length(cameraPosition - uCenter) - 26000.0);
  float closeFactor = 1.0 - smoothstep(2200.0, 26000.0, camDist);
  float altLow = 1.0 - smoothstep(1100.0, 9000.0, camAlt);
  float lowOrbit = altLow * (1.0 - smoothstep(1200.0, 13000.0, camDist));
  float ultraClose = (1.0 - smoothstep(950.0, 5200.0, camAlt)) * (1.0 - smoothstep(950.0, 6200.0, camDist));

  // Keep the albedo, coasts and cities anchored to procedural topography.
  vec2 uv = vUv;
  vec2 landWarpMacro = vec2(
    fbm3(lDir * 105.0) - 0.5,
    fbm3(lDir * 105.0 + vec3(11.3, 4.7, 8.9)) - 0.5
  );
  vec2 landWarpFine = vec2(
    fbm3(lDir * 290.0 + vec3(3.1, 7.4, 2.2)) - 0.5,
    fbm3(lDir * 290.0 + vec3(15.7, 1.9, 6.4)) - 0.5
  );
  vec2 landWarp = (landWarpMacro * 0.72 + landWarpFine * 0.28) * (0.0031 * lowOrbit + 0.0011 * ultraClose);
  vec2 uvLand = vec2(uv.x + landWarp.x, clamp(uv.y + landWarp.y, 0.004, 0.996));
  vec3 landTex = texture2D(uTerrain, uvLand).rgb;

  // Accurate linear-space ocean vs continent mask with fractal coastline sharpening at low orbit!
  float seaRed = 1.0 - smoothstep(0.009, 0.029, landTex.r);
  float seaBlueDom = smoothstep(0.004, 0.026, landTex.b - landTex.r);
  float seaRaw = clamp(seaRed * seaBlueDom, 0.0, 1.0);

  // Multi-octave 3D fractal coastline perturbation eliminates blurry 2K shore edges below 9 km!
  float coastNoiseA = fbm3(lDir * 175.0) - 0.5;
  float coastNoiseB = fbm3(lDir * 640.0 + vec3(3.7, 8.1, 2.3)) - 0.5;
  float coastWarp = (coastNoiseA * 0.44 + coastNoiseB * 0.24 * (0.4 + 0.6 * ultraClose)) * lowOrbit;
  float edgeHalf = mix(0.42, 0.11, lowOrbit);
  float sea = smoothstep(0.5 - edgeHalf, 0.5 + edgeHalf, seaRaw + coastWarp);
  float shoalBand = smoothstep(0.18, 0.54, seaRaw + coastWarp * 0.65) * (1.0 - smoothstep(0.58, 0.94, seaRaw + coastWarp * 0.45));
  float surfLine = smoothstep(0.36, 0.50, sea) * (1.0 - smoothstep(0.50, 0.68, sea)) * lowOrbit;

  // Physically offset cloud-shadow projection cast from the 240 m elevated cloud deck onto surface.
  vec2 cloudUv = cloudFront(uv);
  vec2 shUv = cloudUv + sunOffset(lDir,dot(lDir,uSunLocalDir));
  float cSh1 = texture2D(uWeather, shUv).r;
  float cSh2 = texture2D(uWeather, cloudWisps(shUv)).r;
  float cloudShadow = clamp(cSh1 * (0.89 + 0.37 * cSh2) + cSh2 * 0.19, 0.0, 1.0);
  float cAbove = clamp(texture2D(uWeather, cloudUv).r * 1.15, 0.0, 1.0);

  // Multi-scale physical-meter procedural heightfield (true meters -> physically accurate dFdx/dFdy slopes on R=26000 m!).
  vec3 waveCoord1 = lDir * 420.0 + vec3(uTime * 0.06, -uTime * 0.04, uTime * 0.05);
  vec3 waveCoord2 = lDir * 1150.0 + vec3(-uTime * 0.11, uTime * 0.08, -uTime * 0.09);
  vec3 waveCoord3 = lDir * 2100.0 + vec3(uTime * 0.17, uTime * 0.12, -uTime * 0.14);
  float oceanWave = fbm3(waveCoord1) * 0.58 + noise3(waveCoord2) * 0.30 + noise3(waveCoord3) * 0.12 * ultraClose;
  float oceanHeightM = oceanWave * (1.5 + 3.6 * lowOrbit + 1.6 * ultraClose);

  // Sharp multi-octave continental mountain chains, rocky crags, watershed valleys & biome grain.
  float ridgeMacro = ridged3(lDir * 115.0);
  float ridgeMid = ridged3(lDir * 390.0 + vec3(ridgeMacro * 0.85));
  float ridgeFine = ridged3(lDir * 980.0);
  float canopyGrain = fbm3(lDir * 1850.0);
  float inland = smoothstep(0.0, 0.42, 1.0 - seaRaw);
  float landHeightM =
      ridgeMacro * (30.0 + 64.0 * lowOrbit) * (0.45 + 0.55 * inland)
    + ridgeMid * (10.0 + 26.0 * lowOrbit)
    + ridgeFine * (7.2 * lowOrbit + 3.8 * ultraClose)
    + canopyGrain * (2.2 * ultraClose);

  float surfHeightM = mix(landHeightM, oceanHeightM, sea);
  vec3 Np = perturbNormal(N, vWorldPos, surfHeightM, 0.64);

  // Rich oceanic sapphire + turquoise reef shelf + crisp fractal surf foam at low orbit.
  vec3 deepOcean = vec3(0.0035, 0.026, 0.098);
  vec3 shoalWater = vec3(0.008, 0.088, 0.154);
  vec3 oceanCol = mix(deepOcean, shoalWater, clamp(shoalBand * 0.92, 0.0, 1.0));
  oceanCol *= (0.88 + 0.24 * oceanWave);
  oceanCol = mix(oceanCol, vec3(0.42, 0.64, 0.72), surfLine * (0.45 + 0.55 * canopyGrain) * 0.52);

  // Crisp biome-aware continental micro-albedo synthesis (eliminates 2K texture softness below 9 km!).
  float lushness = clamp((landTex.g - landTex.r * 0.82) * 6.0, 0.0, 1.0);
  float aridness = clamp((landTex.r - landTex.g * 0.92) * 4.5, 0.0, 1.0);
  vec3 baseLand = landTex * vec3(0.56, 0.70, 0.76);
  vec3 forestDeep = vec3(0.028, 0.088, 0.044) * (0.72 + 0.56 * canopyGrain);
  vec3 graniteCrag = vec3(0.24, 0.21, 0.18) * (0.68 + 0.64 * ridgeFine);
  vec3 sandShore = vec3(0.38, 0.33, 0.24) * (0.82 + 0.36 * canopyGrain);
  vec3 alpineSnow = vec3(0.68, 0.75, 0.82) * (0.88 + 0.24 * ridgeFine);

  float mountainMask = smoothstep(0.36, 0.82, ridgeMacro * 0.68 + ridgeMid * 0.32) * (0.35 + 0.65 * inland);
  float peakSnow = smoothstep(0.64, 0.88, ridgeMacro * 0.72 + ridgeMid * 0.28 + abs(N.y) * 0.18) * inland;
  float beachBand = (1.0 - smoothstep(0.0, 0.22, 1.0 - sea)) * (1.0 - sea);

  vec3 procLand = mix(baseLand * (0.68 + 0.64 * ridgeMid), forestDeep, lushness * 0.58 * (1.0 - mountainMask));
  procLand = mix(procLand, graniteCrag, mountainMask * (0.55 + 0.30 * aridness));
  procLand = mix(procLand, sandShore, beachBand * 0.62);
  procLand = mix(procLand, alpineSnow, peakSnow * 0.58);
  // Subtle micro-valley ambient occlusion between ridges.
  float landAO = 0.72 + 0.28 * smoothstep(0.08, 0.58, ridgeMacro * 0.6 + ridgeMid * 0.4);
  vec3 landMicro = mix(
    baseLand * (0.74 + 0.48 * ridgeMacro),
    procLand * landAO,
    clamp(0.24 + 0.76 * lowOrbit, 0.0, 1.0)
  );
  vec3 albedo = mix(landMicro, oceanCol, sea);

  // Sunrise terminator & direct solar illumination (stronger relief shading on landmass slopes!).
  float ndlGeom = dot(N, uSunDir);
  float ndlBump = max(0.0, dot(Np, uSunDir));
  float day = smoothstep(-0.09, 0.24, ndlGeom);
  float reliefWeight = mix(0.62, 0.88, lowOrbit * (1.0 - sea));
  float sunLight = mix(ndlGeom > 0.0 ? ndlGeom : 0.0, ndlBump, reliefWeight) * smoothstep(-0.06, 0.14, ndlGeom);
  float shadowAtten = 1.0 - cloudShadow * 0.60 * smoothstep(0.0, 0.22, ndlGeom);

  // Clean sunlit ivory-gold solar tint near sunrise terminator.
  float termAxis = (ndlGeom - 0.03) / 0.15;
  float termGlow = exp(-(termAxis * termAxis));
  vec3 sunColor = mix(vec3(1.0, 0.98, 0.96), vec3(1.0, 0.78, 0.56), termGlow * 0.38);

  // Shimmering dual-lobe ocean specular sun-glint (crisp waves up close + iconic orbital glint).
  vec3 H = sunHalf(uSunDir, V);
  float ndh = max(0.0, dot(Np, H));
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float fresnelWater = 0.03 + 0.97 * safePow(1.0 - max(0.0, dot(Np, V)), 5.0);
  float specSharp = safePow(ndh, mix(46.0, 135.0, closeFactor)) * 1.55;
  float specBroad = safePow(ndh, 16.0) * 0.34;
  vec3 oceanGlint = mix(vec3(0.62, 0.88, 1.0), vec3(1.0, 0.84, 0.62), termGlow * 0.45)
                  * (specSharp + specBroad) * (0.35 + 0.65 * fresnelWater)
                  * sea * shadowAtten * smoothstep(-0.04, 0.18, ndlGeom);

  // Ambient orbital fill & earthshine.
  vec3 ambient = mix(vec3(0.004, 0.011, 0.030), vec3(0.042, 0.108, 0.215), day);
  vec3 lit = albedo * (sunColor * (0.28 + 2.65 * sunLight) * shadowAtten * day + ambient) + oceanGlint;

  // Photorealistic golden nocturnal city lights (8K lights.webp warped organically + smooth circular clusters).
  vec2 cityWarp = vec2(fbm3(lDir * 420.0) - 0.5, fbm3(lDir * 420.0 + vec3(7.1, 3.3, 5.9)) - 0.5) * 0.00055 * closeFactor;
  float nightTex = texture2D(uLights, uv + cityWarp).r;
  float cityMask = smoothstep(0.12, 0.91, nightTex) * nightTex * (1.0 - smoothstep(0.42, 0.72, sea));
  float cityEnergy = organicCityClusters(lDir, cityMask, closeFactor) * (1.0 - 0.72 * cAbove) * (1.0 - day);
  vec3 cityColor = mix(vec3(1.75, 0.78, 0.22), vec3(2.40, 1.62, 0.84), clamp(cityEnergy * 0.55, 0.0, 1.0));
  lit += cityColor * cityEnergy * mix(1.12, 0.63, lowOrbit);

  // Polar emerald-cyan twilight aurora ribbon along high-latitude night limb.
  float lat = abs(N.y);
  float auroraBand = smoothstep(0.64, 0.82, lat) * (1.0 - smoothstep(0.85, 0.96, lat));
  float curtain = 0.5 + 0.5 * sin(uv.x * 48.0 + uTime * 0.22 + sin(uv.x * 19.0 - uTime * 0.08) * 2.2);
  float curtainFine = 0.5 + 0.5 * sin(uv.x * 112.0 - uTime * 0.34);
  float auroraMask = 0.25 * auroraBand * (curtain * curtain * 0.75 + curtainFine * 0.25) * (1.0 - day);
  lit += vec3(0.05, 0.88, 0.66) * auroraMask * 0.55 * exp(-ndv * 2.2);

  // Pure luminous Rayleigh sapphire-cyan aerial perspective & horizon blend (zero magenta fringe!).
  float scatter = safePow(1.0 - ndv, 2.5);
  float limbEdge = exp(-ndv * 8.8);
  float sunViewCos = max(0.0, dot(-V, uSkySunDir));
  float mieRim = safePow(sunViewCos, 16.0) * 0.65;
  vec3 atmoDay = vec3(0.032, 0.26, 0.72) * scatter * (0.34 + 0.96 * day);
  lit += atmoDay;
  float aerial = (1.0 - exp(-camDist * 0.000051)) * (0.08 + 0.51 * day);
  lit = mix(lit, vec3(0.05, 0.20, 0.51), aerial);
  vec3 horizonHaze = mix(vec3(0.06, 0.44, 0.98), vec3(0.32, 0.80, 1.0), 0.42 + 0.58 * day);
  horizonHaze = mix(horizonHaze, vec3(1.0, 0.86, 0.64), clamp(mieRim * 0.65, 0.0, 0.75));
  lit = mix(lit, horizonHaze, limbEdge * (0.42 + 0.46 * day));

  gl_FragColor = vec4(max(lit, vec3(0.0)), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

const KEPLER_CLOUDS_FRAG = `
uniform sampler2D uWeather;
uniform vec3 uCenter;
uniform vec3 uSunDir;
uniform vec3 uSunLocalDir;
uniform float uTime;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vLocalDir;

${GLSL_NOISE_AND_BUMP}
${KEPLER_WEATHER}

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 lDir = normalize(vLocalDir);
  vec3 toCam = cameraPosition - vWorldPos;
  float camDist = length(toCam);
  vec3 V = toCam / max(camDist, 1e-4);
  float ndv = clamp(dot(N, V), 0.0, 1.0);

  float camAlt = max(0.0, length(cameraPosition - uCenter) - 26240.0);
  float closeFactor = 1.0 - smoothstep(1800.0, 24000.0, camDist);
  float cloudClose = (1.0 - smoothstep(700.0, 6000.0, camAlt)) * (1.0 - smoothstep(900.0, 7500.0, camDist));

  // Drifting multi-octave 4K cloud deck + domain-warped cumulus micro-billows below 6 km!
  vec2 st = cloudFront(vUv);

  if (!uDetail) {
    // Attenuate high-frequency 2D equirectangular cloud noise at grazing limb and
    // high latitude so isotropic 3D bills keep cumulus breakup crisp to the horizon.
    float front = texture2D(uWeather, st).r;
    if (uMobile && front < 0.012 && cloudClose < 0.01) discard;
    float uvQuality = smoothstep(0.10, 0.44, ndv) * smoothstep(0.08, 0.40, 1.0 - abs(lDir.y));
    float wispsTex = texture2D(uWeather, cloudWisps(st)).r;
    float curlsTex = (!uMobile || cloudClose > 0.01) ? texture2D(uWeather, st * vec2(11.0,14.0)
                         + vec2(0.32,0.61 + uTime * 0.00018)).r : wispsTex;
    vec4 crown = (!uMobile || cloudClose > 0.01) ? reliefSample(OCT_ROT * lDir * 189.0 + vec3(uTime*.012,0.,0.)) : vec4(wispsTex, 0.0, 0.0, 0.0);
    float billow = crown.r;
    vec4 veil = (!uMobile || cloudClose > 0.01) ? reliefSample(lDir * 772.0 + billow * 1.7) : vec4(curlsTex, 0.0, 0.0, 0.0);
    float tuft = veil.r;
    float wisps = mix(billow * 0.85, wispsTex, uvQuality);
    float curls = mix(tuft * 0.72 + billow * 0.28, curlsTex, uvQuality);
    float density = front * (0.91 + 0.39 * wisps) + 0.18 * wisps;
    density += cloudClose * (billow*.42+tuft*.31-.36) * smoothstep(.015,.2,density);
    density *= 1.0 + cloudClose * (curls - 0.30) * mix(0.46, 0.86, uvQuality);
    float light = dot(N, uSunDir);
    float relief = (front - texture2D(uWeather, st + sunOffset(lDir,light) * 0.24).r) * (0.45 + 0.55 * uvQuality);
    relief += cloudClose * ((billow-.5)*.52 + (tuft-.5)*.40 + (wisps - 0.28) * 0.24 * uvQuality + (curls - 0.28) * 0.28 * uvQuality);
    vec3 crest = reliefNormal(N, (crown.gba * OCT_ROT + veil.gba * 0.70) * cloudClose, ndv);
    float day = smoothstep(-0.055,0.30,light);
    float termC = (light - 0.02) / 0.16;
    float termGlowC = exp(-(termC * termC));
    vec3 lit = mix(vec3(0.15,0.28,0.52),vec3(1.10,1.12,1.16),smoothstep(-0.24,0.30,relief));
    lit *= 0.42 + 1.22 * max(0.0,dot(crest,uSunDir));
    float rim = smoothstep(0.04,0.52,density) * (1.0 - smoothstep(0.52,0.91,density));
    lit += vec3(1.0,0.90,0.74) * rim * (0.20 * cloudClose + safePow(-dot(V,uSunDir), 7.0) * 1.04);
    lit += vec3(0.98,0.64,0.38) * termGlowC * (0.42 + 0.58 * max(0.0, relief)) * 0.30;
    float cloudPath = 1.0 - exp(-camDist * 0.000072);
    lit = mix(lit,vec3(0.16,0.48,0.94),clamp(0.58*(1.0-ndv)*(1.0-ndv) + cloudPath * 0.34, 0.0, 0.85));
    vec3 moonlit = vec3(0.016,0.038,0.080) * (1.0 + cloudClose * clamp(relief * 2.6,-0.5,0.74));
    float loCloud = mix(0.018, 0.058, cloudClose);
    float hiCloud = mix(0.87, 0.80, cloudClose);
    gl_FragColor = vec4(mix(moonlit,lit,day),
      smoothstep(loCloud,hiCloud,density) * smoothstep(0.0,0.15,ndv) * 0.96);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }
  float billow = fbm3(lDir * 320.0 + vec3(uTime * 0.012, 0.0, -uTime * 0.009));
  float wispMid = fbm3(lDir * 980.0 - vec3(billow * 1.4, uTime * 0.018, uTime * 0.014));
  float wispFine = fbm3(lDir * 2450.0 + vec3(wispMid * 1.6));

  vec2 uvWarp = vec2(billow - 0.5, wispMid - 0.5) * 0.0038 * cloudClose;
  float uvQualityD = smoothstep(0.10, 0.44, ndv) * smoothstep(0.08, 0.40, 1.0 - abs(lDir.y));
  float cBase = texture2D(uWeather, st + uvWarp).r;
  float cFineTex = texture2D(uWeather, cloudWisps(st + uvWarp)).r;
  float cFine = mix(billow * 0.62 + wispMid * 0.38, cFineTex, uvQualityD);
  float cRaw = clamp(cBase * (0.89 + 0.37 * cFine) + cFine * 0.19, 0.0, 1.0);

  // Carve razor-sharp billowing cauliflower cumulus edges below 6 km altitude!
  float cumulusField = billow * 0.52 + wispMid * 0.32 + wispFine * 0.16;
  float eroded = cRaw * mix(1.0, 0.72 + 0.54 * billow + 0.16 * wispMid, closeFactor * 0.75)
               + (cumulusField - 0.52) * 0.52 * cloudClose;
  float loEdge = mix(0.027, 0.085, cloudClose);
  float hiEdge = mix(0.88, 0.80, cloudClose);
  float density = smoothstep(loEdge, hiEdge, eroded);
  // Translucent cirrus connects isolated puffs into much larger weather fronts.
  density = max(density, (0.12 + 0.17 * wispMid) * smoothstep(0.025, 0.43, cBase + cFine * 0.22));
  if (density < 0.015) discard;

  // Sculpted volumetric cloud-top micro-normals (physical meters) + directional sun-tap relief!
  float cloudHeightM = (density * 24.0 + cumulusField * 30.0 + wispFine * 7.5) * cloudClose;
  vec3 Nc = perturbNormal(N, vWorldPos, cloudHeightM, 0.85);

  vec2 sunTap = sunOffset(lDir,dot(lDir,uSunLocalDir)) * 0.24;
  float cSun = texture2D(uWeather, st + uvWarp + sunTap).r;
  float relief = clamp((cBase - cSun) * 2.2 + (cumulusField - 0.5) * (0.45 + 0.65 * cloudClose), -0.40, 0.75);

  float ndlGeom = dot(N, uSunDir);
  float ndlCloud = mix(max(0.0, ndlGeom), max(0.0, dot(Nc, uSunDir)), 0.55 * cloudClose);
  float day = smoothstep(-0.04, 0.28, ndlGeom);
  float termAxis = (ndlGeom - 0.02) / 0.15;
  float termGlow = exp(-(termAxis * termAxis));

  // Luminous silver-white cumulus crests, cool shaded undersides & subtle sunrise terminator rims.
  vec3 cloudShade = mix(vec3(0.26, 0.38, 0.58), vec3(0.88, 0.97, 1.08), smoothstep(-0.25, 0.55, relief));
  vec3 dayTop = cloudShade * (0.80 + 0.34 * smoothstep(0.05, 0.95, density) + 0.26 * relief);
  vec3 sunsetTint = vec3(0.96, 0.74, 0.52) * termGlow * (0.50 + 0.50 * max(0.0, relief));
  vec3 nightCloud = vec3(0.016, 0.036, 0.072) * (0.65 + 0.35 * density);

  vec3 col = mix(nightCloud, dayTop * (0.41 + 1.08 * ndlCloud), day) + sunsetTint * 0.10;
  // Crisp sapphire-cyan atmospheric scatter tint at grazing horizon angles.
  col = mix(col, vec3(0.20, 0.66, 1.0) * (0.24 + 0.76 * day), exp(-ndv * 7.2) * 0.62);

  // Soft horizon feathering eliminates hard geometric cloud-shell edge.
  float path = 1.0 - exp(-camDist * 0.000075);
  col = mix(col, vec3(0.095, 0.31, 0.68) * (0.28 + 0.72 * day), path * 0.58);
  float alpha = clamp(density * smoothstep(0.0, 0.15, ndv) * 0.95, 0.0, 0.96);

  gl_FragColor = vec4(max(col, vec3(0.0)), alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

const TIDE_MOON_FRAG = `
uniform sampler2D uRock;
uniform vec3 uSunDir;
uniform vec3 uPlanetBounceDir;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vLocalDir;

${GLSL_NOISE_AND_BUMP}

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 lDir = normalize(vLocalDir);
  vec3 toCam = cameraPosition - vWorldPos;
  float camDist = length(toCam);
  vec3 V = toCam / max(camDist, 1e-4);

  float closeFactor = 1.0 - smoothstep(500.0, 9500.0, camDist);

  vec3 rockTex = texture2D(uRock, vUv).rgb;

  // Fast Compat path avoids 54-iteration 3D Voronoi crater loops per pixel on UHD 620.
  if (!uDetail) {
    vec4 slab = reliefSample(lDir * 44.0);
    vec4 bed = reliefSample(lDir * 135.0);
    vec4 grit = (!uMobile || closeFactor > 0.01) ? reliefSample(OCT_ROT * lDir * 468.0 + bed.r) : vec4(bed.r, 0.0, 0.0, 0.0);
    vec4 fines = (!uMobile || closeFactor > 0.01) ? reliefSample(lDir * 1350.0 + grit.r * 1.8) : vec4(slab.r, 0.0, 0.0, 0.0);
    float h = slab.r * .32 + bed.r * .31 + grit.r * .21 + fines.r * .16;
    vec3 gradient = slab.gba * .64 + bed.gba * .53 + grit.gba * OCT_ROT * .42 + fines.gba * .33;
    vec3 Np = reliefNormal(N,gradient*closeFactor,dot(N,V));
    float ejecta = smoothstep(.58,.83,slab.r * .72 + fines.r * .28);
    vec3 albedo = rockTex * vec3(.79,.78,.77) * (.31 + 1.08*h + .19*ejecta);
    float horizonVis = smoothstep(-0.08, 0.12, dot(N, uSunDir));
    float ndl = max(0.0, dot(Np, uSunDir)) * horizonVis;
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float powder = safePow(ndl, 0.66) * (0.90 + 0.24 * (1.0 - ndv));
    float bounce = smoothstep(-0.32, 0.85, dot(Np, uPlanetBounceDir));
    vec3 nightFill = vec3(0.042, 0.082, 0.142) * (0.35 + 0.95 * bounce) + vec3(0.014, 0.020, 0.030);
    vec3 lit = albedo * (vec3(1.0, 0.95, 0.88) * powder * 2.15 + nightFill);
    lit += vec3(0.26, 0.44, 0.62) * safePow(1.0 - ndv, 4.6) * ndl * 0.65;
    gl_FragColor = vec4(max(lit, vec3(0.0)), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }

  // Continuous triplanar-free 3D lunar micro-craters & dusty regolith grit (razor-sharp up close).
  float cratersMacro = microCraterField(lDir * 22.0);
  float cratersMicro = microCraterField(lDir * 72.0);
  float regolith = fbm3(lDir * 145.0);
  float heightField = cratersMacro * 0.52 + cratersMicro * 0.26 * (0.30 + 0.70 * closeFactor) + regolith * 0.22;

  vec3 Np = perturbNormal(N, vWorldPos, heightField, 0.30 + 0.44 * closeFactor);

  // Albedo modulation from craters (slightly darker basalt crater floors, brighter ejecta rims).
  vec3 albedo = rockTex * vec3(0.96, 0.93, 0.89) * (0.82 + 0.34 * regolith + 0.20 * cratersMacro);

  // Airless lunar terminator with powdery Oren-Nayar backscatter.
  float horizonVis = smoothstep(-0.08, 0.12, dot(N, uSunDir));
  float ndl = max(0.0, dot(Np, uSunDir)) * horizonVis;
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float powder = safePow(ndl, 0.66) * (0.90 + 0.24 * (1.0 - ndv));

  // Cool sapphire earthshine from Kepler illuminating Tide's night hemisphere (prevents flat black shadow cutout).
  float bounce = smoothstep(-0.32, 0.85, dot(Np, uPlanetBounceDir));
  vec3 nightFill = vec3(0.042, 0.082, 0.142) * (0.35 + 0.95 * bounce) + vec3(0.014, 0.020, 0.030);

  vec3 lit = albedo * (vec3(1.0, 0.95, 0.88) * powder * 2.15 + nightFill);
  // Crisp grazing sunlit dust rim.
  lit += vec3(0.26, 0.44, 0.62) * safePow(1.0 - ndv, 4.6) * ndl * 0.65;

  gl_FragColor = vec4(max(lit, vec3(0.0)), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

// ---------------------------------------------------------------------------
// SECTOR 1 â€” VESPER (Gas Giant + 3D Fly-Through Rings + Atmosphere) & RIME
// ---------------------------------------------------------------------------

const VESPER_SURFACE_FRAG = `
uniform sampler2D uSaturn;
uniform sampler2D uWeather;
uniform vec3 uSunDir;
uniform vec3 uRingAxis;
uniform float uTime;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vLocalDir;

${GLSL_NOISE_AND_BUMP}
${GLSL_VESPER_RING_DENSITY}

// Convective cells entrained in the east-west jets. Scale in the axial
// frame rather than UV space so the fronts cross the date line intact.
vec3 lowerDeck(vec3 base, vec3 p, float dist) {
  float weight = 1.0 - smoothstep(2600.,15800.,dist);
  if (weight < 0.005) return base;
  // A long-lived northern anticyclonic oval. Rotate the unit-sphere flow around
  // the storm axis via Rodrigues rotation so zonal jet bands stay coherent
  // outside the eye without radial spoke shearing.
  vec2 oval = vec2(dot(p,vec3(.3162,0.,.9487))*6.7, (p.y-.693)*15.);
  float radius = dot(oval,oval);
  float storm = (1.-smoothstep(.08,2.35,radius)) * smoothstep(0.,.44,p.x);
  float spin = storm * 1.38 * smoothstep(0.0, 0.20, radius + 0.08);
  vec3 stormAxis = vec3(0.6839, 0.6930, -0.2280);
  float cS = cos(spin), sS = sin(spin);
  vec3 pFlow = p * cS + cross(stormAxis, p) * sS + stormAxis * dot(stormAxis, p) * (1.0 - cS);
  vec3 q = pFlow * vec3(28.,96.,28.) + vec3(.004,0.,-.008)*uTime;
  vec4 jet = reliefSample(q);
  vec3 swirled = q * 3.5 + vec3(jet.r*2.4,jet.r*1.15,-jet.r*2.4);
  vec4 cell = reliefSample(swirled);
  vec4 wake = reliefSample(OCT_ROT * (swirled * 3.0) + vec3(1.8,-.75,.8)*cell.r);
  float lace = noise3(pFlow*1650. + (wake.r+cell.r)*1.6);
  float ridge = 1.-abs(2.*(.63*cell.r+.37*wake.r)-1.);
  float cloud = .48*jet.r+.28*cell.r+.16*wake.r+.08*lace;
  vec3 N = normalize(vWorldNormal);
  vec3 eye = cameraPosition - vWorldPos;
  vec3 gradient = (jet.gba*.62 + cell.gba*.50 + wake.gba*OCT_ROT*.36)*vec3(.50,1.34,.50);
  vec3 normal = reliefNormal(N,gradient,dot(N,eye)/max(length(eye),.0001));
  float shading = clamp(1.+dot(normal-N,uSunDir)*1.24,.45,1.50);
  vec3 amber = base * mix(vec3(.44,.24,.18),vec3(1.22,1.19,1.24),smoothstep(.24,.68,cloud));
  amber += vec3(.22,.155,.102) * smoothstep(.42,.80,cloud+.11*ridge);
  float eyeWall = 1. - smoothstep(.06,.38,abs(radius - .68 + (cloud-.5)*.34));
  float collar = smoothstep(.55, 1.55, radius) * (1. - smoothstep(1.55, 2.30, radius));
  amber *= mix(vec3(1.),vec3(.88,.50,.32),storm * 0.85);
  amber *= 1.0 - 0.14 * collar * smoothstep(0.,.44,p.x);
  amber += vec3(.34,.24,.155)*eyeWall*storm;
  return mix(base,amber*shading,weight);
}

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 lDir = normalize(vLocalDir);
  vec3 toCam = cameraPosition - vWorldPos;
  float camDist = length(toCam);
  vec3 V = toCam / max(camDist, 1e-4);
  float ndv = clamp(dot(N, V), 0.0, 1.0);

  float closeFactor = 1.0 - smoothstep(3000.0, 38000.0, camDist);

  // Vesper sphere's local +Y IS the ring/polar axis, so vUv.y is true axial latitude!
  float lat = vUv.y;

  // Differential zonal jet-stream wind shearing tapered cleanly toward poles
  // so equirectangular maps never pinch into radial polar streaks.
  float eqMask = smoothstep(0.08, 0.46, 1.0 - abs(lDir.y));
  float jetShear = (sin(lat * 26.0) * 0.012 + cos(lat * 11.0) * 0.007) * eqMask;
  float windDrift = uTime * (0.00018 + 0.00024 * cos((lat - 0.5) * PI));

  if (!uDetail) {
    float eddy = noise3(vec3(lDir.x * 10.0, lDir.y * 44.0, lDir.z * 10.0) + vec3(windDrift * 14.0, 0.0, -windDrift * 10.0));
    float filament = noise3(OCT_ROT * vec3(lDir.x * 26.0, lDir.y * 112.0, lDir.z * 26.0) + vec3(eddy * 1.9, 0.0, -eddy * 1.4));
    vec2 guv = vec2(vUv.x + windDrift + jetShear + (eddy - 0.5) * 0.024 * eqMask + (filament - 0.5) * 0.007 * eqMask, clamp(lat + (eddy - 0.5) * 0.010, 0.004, 0.996));
    vec3 atmTex = texture2D(uSaturn, guv).rgb;
    float gasStreakTex = (!uMobile || eqMask >= 0.04) ? texture2D(uWeather, vec2(guv.x * 2.0, guv.y * 5.2)).r : eddy * 0.65;
    float gasStreak = mix(eddy * 0.65, gasStreakTex, eqMask);
    float plume = smoothstep(0.56, 0.88, filament * 0.62 + gasStreak * 0.38) * eqMask;
    float beltContrast = sin(lat * 42.0 + (eddy - 0.5) * 2.8) * 0.5 + 0.5;
    vec3 deepBelt = vec3(0.46, 0.22, 0.11);
    vec3 ivoryCrest = vec3(0.94, 0.72, 0.46);
    vec3 bandTint = mix(deepBelt, ivoryCrest, smoothstep(0.18, 0.86, beltContrast * 0.58 + eddy * 0.42));
    vec3 bands = atmTex * mix(vec3(0.74, 0.48, 0.30), bandTint, 0.28 + 0.34 * closeFactor) * (0.78 + 0.42 * eddy)
               + vec3(0.11, 0.068, 0.032) * gasStreak * (0.62 + 0.72 * filament)
               + vec3(0.19, 0.135, 0.078) * plume * (0.42 + 0.58 * closeFactor);
    bands = lowerDeck(bands,lDir,camDist);
    float ringShadow = ringTransmission(N,uSunDir,uRingAxis);
    float ndlGeom = dot(N, uSunDir);
    float cloudSlope = (filament - eddy) * (0.14 + 0.24 * closeFactor);
    float ndl = clamp(ndlGeom + cloudSlope * smoothstep(-0.15, 0.35, ndlGeom), -1.0, 1.0);
    float litDay = safePow(max(0.0, ndl * 0.85 + 0.15), 1.30);
    float softTerm = smoothstep(-0.22, 0.24, ndlGeom);
    float ringGlow = (1.0 - smoothstep(0.12, 0.58, abs(lDir.y))) * (1.0 - ringShadow * 0.4);
    vec3 lit = bands * (0.034 + 1.86 * litDay * ringShadow * softTerm) + vec3(0.024, 0.014, 0.009) * (0.7 + 0.78 * ringGlow);
    float limb = exp(-ndv * 4.8);
    float forwardGlow = safePow(-dot(V,uSunDir), 8.0);
    float vPath = (1.0 - exp(-camDist * 0.000048)) * closeFactor * (0.20 + 0.80 * softTerm);
    lit = mix(lit, vec3(0.84, 0.49, 0.20), vPath * 0.34);
    lit += vec3(1.34, 0.72, 0.26) * limb * (0.18 + 0.86 * softTerm) * (1.06 + forwardGlow);
    gl_FragColor = vec4(max(lit, vec3(0.0)), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }

  // Domain-warped 3D turbulent eddies & Kelvin-Helmholtz cloud filaments (zero blurry close-up pixels!).
  vec3 bandPos = vec3(lDir.x * 8.0, lDir.y * 38.0, lDir.z * 8.0) + vec3(windDrift * 14.0, 0.0, -windDrift * 10.0);
  float warpA = fbm3(bandPos);
  float warpB = fbm3(bandPos * 2.4 + vec3(warpA * 2.2, warpA * 0.6, -warpA * 1.8));
  float fineFilaments = fbm3(vec3(lDir.x * 26.0, lDir.y * 120.0, lDir.z * 26.0) + vec3(warpB * 3.1, 0.0, warpA * 2.5));

  vec2 guv = vec2(vUv.x + windDrift + jetShear + (warpA - 0.5) * 0.025 * eqMask, clamp(lat + (warpB - 0.5) * 0.014, 0.004, 0.996));
  vec3 atmTex = texture2D(uSaturn, guv).rgb;
  float gasStreakTex = texture2D(uWeather, vec2(guv.x * 2.0, guv.y * 5.2)).r;
  float gasStreak = mix(fineFilaments * 0.68, gasStreakTex, eqMask);

  // Subtle convective cloud-deck relief near terminator & up close.
  float stormH = warpB * 0.55 + fineFilaments * 0.45;
  vec3 Np = perturbNormal(N, vWorldPos, stormH, 0.08 + 0.22 * closeFactor);

  // Rich mahogany-ochre / golden-butterscotch / warm cream gas bands matching guide/vesper.png!
  vec3 bands = atmTex * vec3(0.68, 0.44, 0.28) * (0.84 + 0.32 * fineFilaments)
             + vec3(0.075, 0.045, 0.022) * gasStreak * (0.65 + 0.70 * warpB);

  bands = lowerDeck(bands,lDir,camDist);
  // Analytic ring-on-planet shadow projection (lets golden sunlight slice through Cassini & Encke gaps!).
  float ringShadow = ringTransmission(N,uSunDir,uRingAxis);
  float ndl = dot(Np, uSunDir);
  float litDay = safePow(max(0.0, ndl * 0.85 + 0.15), 1.35);
  float softTerm = smoothstep(-0.22, 0.24, dot(N, uSunDir));

  vec3 nightAmbient = vec3(0.014, 0.008, 0.006);
  vec3 lit = bands * (0.032 + 1.68 * litDay * ringShadow * softTerm) + nightAmbient;

  // Luminous golden-amber atmospheric Mie limb glow uniting sphere with outer golden shell (phase-weighted).
  float limb = exp(-ndv * 5.6);
  lit += vec3(1.15, 0.58, 0.18) * limb * (0.14 + 0.86 * softTerm) * 0.96;

  gl_FragColor = vec4(max(lit, vec3(0.0)), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

const VESPER_RING_VERT = `
varying vec3 vLocalPos;
varying vec3 vWorldPos;

void main() {
  vLocalPos = position;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`

const VESPER_RING_FRAG = `
uniform vec3 uCenter;
uniform vec3 uSunDir;
uniform vec3 uSkySunDir;
uniform vec3 uRingAxis;
uniform float uPlanetRadius;
uniform float uTime;

varying vec3 vLocalPos;
varying vec3 vWorldPos;

${GLSL_NOISE_AND_BUMP}
${GLSL_VESPER_RING_DENSITY}

void main() {
  // Exact radial distance in Vesper radii from interpolated 3D ring plane coordinates.
  float rWorld = length(vLocalPos.xy);
  float rNorm = rWorld / uPlanetRadius;
  if (rNorm <= 1.068 || rNorm >= 2.023) discard;

  float baseDensity = vesperRingDensity(rNorm);
  if (baseDensity < 0.006) discard;

  vec3 toFrag = vWorldPos - cameraPosition;
  float camDist = length(toFrag);
  vec3 viewDir = toFrag / max(camDist, 1e-4);
  float closeFactor = 1.0 - smoothstep(2500.0, 26000.0, camDist);

  // Keplerian azimuthal orbital swirl + sparkling ice-crystal micro-glints when flying close!
  float microBands;
  float iceClumps;
  float iceSparkle = 0.0;
  if (!uDetail) {
    microBands = 0.78 + 0.15 * sin(rNorm * 1450.0) + 0.09 * sin(rNorm * 3200.0 + 1.1);
    iceClumps = 0.5 + 0.5 * sin(rNorm * 210.0 + (vLocalPos.x - vLocalPos.y) * 0.0004 + uTime * 0.04);
    if (closeFactor > 0.04) {
      float sp = noise3(vec3(vLocalPos.x, vLocalPos.y, rWorld) * 0.0045 + vec3(uTime * 0.05));
      iceSparkle = safePow(sp, 7.5) * closeFactor * 3.1;
    }
  } else {
    float theta = atan(vLocalPos.y, vLocalPos.x + 1e-5);
    float keplerOmega = 0.018 / safePow(rNorm, 1.5);
    float swirlAngle = theta + uTime * keplerOmega;
    vec3 ringCoord = vec3(cos(swirlAngle) * rNorm * 14.0, sin(swirlAngle) * rNorm * 14.0, rNorm * 42.0);
    microBands = 0.84 + 0.16 * sin(rNorm * 1650.0 + noise3(ringCoord) * 2.5);
    iceClumps = fbm3(ringCoord * 2.2);
    if (closeFactor > 0.01) {
      iceSparkle = safePow(noise3(vec3(cos(swirlAngle * 3.0), sin(swirlAngle * 3.0), rNorm * 8.0) * 85.0), 10.0)
                 * closeFactor * 2.6;
    }
  }

  float alpha = clamp(baseDensity * mix(1.0, microBands * (0.76 + 0.44 * iceClumps), 0.55 + 0.45 * closeFactor), 0.0, 0.94);

  // Analytic planet-on-ring eclipse shadow (Vesper's sphere casting curved umbra across rings).
  vec3 relP = (vWorldPos - uCenter) / uPlanetRadius;
  float proj = dot(relP, uSunDir);
  float umbra = 1.0;
  float penumbraRim = 0.0;
  if (proj < 0.0) {
    float perp = length(relP - uSunDir * proj);
    umbra = smoothstep(0.955, 1.045, perp);
    float penumbraAxis = (perp - 1.0) / 0.055;
    penumbraRim = exp(-(penumbraAxis * penumbraAxis)) * 0.45;
  }

  // Rich warm champagne-gold / toasted-amber linear ice palette (preserves golden chroma through ACES!).
  vec3 colC = vec3(0.36, 0.23, 0.15);
  vec3 colB = vec3(0.84, 0.54, 0.26);
  vec3 colA = vec3(0.66, 0.41, 0.20);
  vec3 ringAlbedo = mix(colC, colB, smoothstep(1.14, 1.24, rNorm));
  ringAlbedo = mix(ringAlbedo, colA, smoothstep(1.50, 1.56, rNorm));
  ringAlbedo *= (0.84 + 0.24 * sin(rNorm * 92.0) * 0.5 + 0.18 * iceClumps);

  // Forward-scattered golden backlit glow when viewing rings toward the sun (fast integer powers).
  float forwardDot = max(0.0, dot(viewDir, uSkySunDir));
  float f2 = forwardDot * forwardDot;
  float f4 = f2 * f2;
  float forwardScatter = f4 * forwardDot * 0.62 + (f4 * f4) * (f4 * f4) * 0.52;
  float bd = max(0.0, -dot(viewDir, uSunDir));
  float backScatter = 0.18 * bd * bd * bd;

  vec3 sunLit = ringAlbedo * (0.045 + (1.02 + forwardScatter + backScatter) * umbra)
              + vec3(0.95, 0.42, 0.14) * penumbraRim * ringAlbedo
              + vec3(1.0, 0.84, 0.58) * iceSparkle * umbra;

  // Softly feather grazing knife-edge fade right inside Â±90 m of the geometric ring plane so fly-through feels volumetric.
  float camPlaneDist = abs(dot(cameraPosition - uCenter, uRingAxis));
  float grazingFade = smoothstep(0.008, 0.085, abs(dot(viewDir, uRingAxis)) + clamp(camPlaneDist / 450.0, 0.0, 1.0));
  alpha *= (0.28 + 0.72 * grazingFade);

  gl_FragColor = vec4(max(sunLit, vec3(0.0)), alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

const RIME_MOON_FRAG = `
uniform sampler2D uRock;
uniform vec3 uSunDir;
uniform vec3 uPlanetBounceDir;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vLocalDir;

${GLSL_NOISE_AND_BUMP}

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 lDir = normalize(vLocalDir);
  vec3 toCam = cameraPosition - vWorldPos;
  float camDist = length(toCam);
  vec3 V = toCam / max(camDist, 1e-4);
  float ndv = clamp(dot(N, V), 0.0, 1.0);

  float closeFactor = 1.0 - smoothstep(600.0, 11000.0, camDist);

  vec3 rockTex = texture2D(uRock, vUv).rgb;

  // Fast Compat path preserves Rime's glacial frost & cyan fissures without 54-iteration Voronoi loops.
  if (!uDetail) {
    float warp = noise3(lDir * 4.5);
    vec4 plate = reliefSample(lDir * 10.5 + warp);
    vec4 grain = reliefSample(lDir * 115.0);
    vec4 ice = reliefSample(OCT_ROT * lDir * 415.0 + grain.r);
    vec4 snow = reliefSample(lDir * 1620.0 + ice.r);
    float edge = plate.r - .5 + (grain.r - .5) * .018;
    float fwEdge = max(0.006, fwidth(edge) * 1.35);
    float edgeAA = clamp(0.042 / fwEdge, 0.0, 1.0);
    float fissure = (1.0 - smoothstep(.002, .032 + fwEdge, abs(edge))) * edgeAA;
    float ridges = (1.0 - smoothstep(.010, .056 + fwEdge, abs(edge))) * (0.25 + 0.75 * edgeAA);
    vec3 facets = grain.gba * .57 + ice.gba * OCT_ROT * .46 + snow.gba * .29;
    facets += plate.gba * (smoothstep(-.01,.01,edge) - .5) * ridges * 2.4;
    vec3 Np = reliefNormal(N,facets*closeFactor,ndv);
    vec3 crust = rockTex * vec3(0.62, 0.79, 0.97) * (.54 + .53*grain.r + .21*ice.r + .25*snow.r);
    vec3 albedo = mix(crust,vec3(.025,.21,.34),fissure*.78);
    float horizonVis = smoothstep(-0.08, 0.14, dot(N, uSunDir));
    float ndl = max(0.0, dot(Np, uSunDir)) * horizonVis;
    vec3 H = sunHalf(uSunDir, V);
    float specFrost = safePow(max(0.0, dot(Np, H)), 42.0) * (0.45 + 0.55 * (1.0 - fissure)) * horizonVis * smoothstep(0.04, 0.24, ndv);
    float vesperBounce = smoothstep(-0.30, 0.88, dot(Np, uPlanetBounceDir));
    vec3 planetFill = vec3(0.092, 0.068, 0.044) * (0.34 + 0.92 * vesperBounce) + vec3(0.016, 0.024, 0.036);
    vec3 lit = albedo * (vec3(1.0, 0.95, 0.88) * safePow(ndl, 0.68) * 1.85 + planetFill)
             + vec3(0.76, 0.92, 1.0) * specFrost * 0.48
             + vec3(0.46, 0.72, 0.90) * safePow(1.0 - ndv, 4.4) * (0.08 + 0.92 * horizonVis) * 0.45;
    gl_FragColor = vec4(max(lit, vec3(0.0)), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }

  // Photorealistic Europa/Enceladus tectonic ice lineae + frosted impact craters (zero fake neon night glow!).
  float warp = fbm3(lDir * 4.5);
  float plateMask = smoothstep(0.32, 0.74, fbm3(lDir * 2.8 + vec3(3.2, 1.7, 8.4)));
  float crackA = 1.0 - abs(noise3(lDir * 9.5 + vec3(warp * 1.1)) * 2.0 - 1.0);
  float crackB = 1.0 - abs(noise3(lDir * 23.0 - vec3(warp * 1.4)) * 2.0 - 1.0);
  float fissure = clamp((safePow(crackA, 26.0) * 1.15 + safePow(crackB, 30.0) * 0.85) * (0.35 + 0.65 * plateMask), 0.0, 1.0);
  float craters = microCraterField(lDir * 24.0) * 0.44 + microCraterField(lDir * 78.0) * 0.22 * closeFactor;
  float frostGrain = fbm3(lDir * 150.0);

  float heightField = craters - fissure * 0.42 + frostGrain * 0.16;
  vec3 Np = perturbNormal(N, vWorldPos, heightField, 0.28 + 0.46 * closeFactor);

  // Glacial frost-ivory crust with delicate cyan-mineral tectonic stress trenches (strictly lit by sun & planetshine).
  vec3 frostCrust = rockTex * vec3(0.86, 0.92, 0.98) * (0.86 + 0.28 * frostGrain);
  vec3 cryoTrench = vec3(0.24, 0.56, 0.76);
  vec3 albedo = mix(frostCrust, cryoTrench, fissure * 0.72);

  float horizonVis = smoothstep(-0.08, 0.14, dot(N, uSunDir));
  float ndl = max(0.0, dot(Np, uSunDir)) * horizonVis;

  // Crystalline ice specular sheen on sunlit frost facets.
  vec3 H = sunHalf(uSunDir, V);
  float specFrost = safePow(max(0.0, dot(Np, H)), 42.0) * (0.45 + 0.55 * (1.0 - fissure)) * horizonVis;

  // Warm honey-gold ring & planetshine bounce from Vesper on Rime's shadowed hemisphere.
  float vesperBounce = smoothstep(-0.30, 0.88, dot(Np, uPlanetBounceDir));
  vec3 planetFill = vec3(0.092, 0.068, 0.044) * (0.34 + 0.92 * vesperBounce) + vec3(0.016, 0.024, 0.036);

  vec3 lit = albedo * (vec3(1.0, 0.95, 0.88) * safePow(ndl, 0.68) * 1.85 + planetFill)
           + vec3(0.76, 0.92, 1.0) * specFrost * 0.48;

  // Crisp icy grazing rim scatter on sunlit limb.
  lit += vec3(0.46, 0.72, 0.90) * safePow(1.0 - ndv, 4.4) * (0.08 + 0.92 * horizonVis) * 0.45;

  gl_FragColor = vec4(max(lit, vec3(0.0)), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

// ---------------------------------------------------------------------------
// SECTOR 2 â€” UMBRA (Iron Desert World + Crimson Dust-Scatter Atmosphere)
// ---------------------------------------------------------------------------

const UMBRA_SURFACE_FRAG = `
uniform sampler2D uMars;
uniform sampler2D uWeather;
uniform vec3 uCenter;
uniform vec3 uSunDir;
uniform float uTime;

varying vec2 vUv;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vLocalDir;

${GLSL_NOISE_AND_BUMP}

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 lDir = normalize(vLocalDir);
  vec3 toCam = cameraPosition - vWorldPos;
  float camDist = length(toCam);
  vec3 V = toCam / max(camDist, 1e-4);
  float ndv = clamp(dot(N, V), 0.0, 1.0);

  // Altitude + distance-aware low-orbit geology blend (razor-sharp iron canyons & mesas below 9 km!).
  float camAlt = max(0.0, length(cameraPosition - uCenter) - 24000.0);
  float closeFactor = 1.0 - smoothstep(2400.0, 28000.0, camDist);
  float lowOrbit = (1.0 - smoothstep(1100.0, 9500.0, camAlt)) * (1.0 - smoothstep(1200.0, 17500.0, camDist));
  float ultraClose = (1.0 - smoothstep(950.0, 5000.0, camAlt)) * (1.0 - smoothstep(950.0, 6200.0, camDist));

  // Seam-free Mars/Umbra UV framing (strictly clamped V prevents any polar wrap stripe across the disk!).
  vec2 baseUv = vUv;

  // Fast Compat path cuts Umbra fragment ALU ~3.5x on Intel UHD 620 while preserving canyons, dust veil & limb.
  if (!uDetail) {
    vec4 fault = reliefSample(lDir * 28.0);
    vec4 terrace = reliefSample(lDir * 145.0 + fault.r * 1.5);
    float cMacro = fault.r;
    float cFine = terrace.r;
    vec2 marsUv = vec2(baseUv.x + (cFine - 0.5) * 0.0012 * lowOrbit, clamp(baseUv.y, 0.004, 0.996));
    vec3 marsTex = texture2D(uMars, marsUv).rgb;
    // Broad mesas break into terraces, iron gullies and wind-combed sand.
    // The same filtered gradients steer rock lighting and the sediment masks.
    float canyons = 1.0 - abs(cMacro * 2.0 - 1.0);
    vec4 rock = (!uMobile || lowOrbit > 0.01) ? reliefSample(OCT_ROT * lDir * 830.0 + cFine * 2.4) : vec4(0.5, 0.0, 0.0, 0.0);
    float strata = rock.r;
    float shelfHeight = canyons * 0.55 + cFine * 0.45 + (strata - 0.5) * 0.094;
    float scarpW = max(0.020, fwidth(shelfHeight) * 1.45);
    float scarp = smoothstep(0.37 - scarpW, 0.41 + scarpW, shelfHeight)
                + smoothstep(0.55 - scarpW, 0.59 + scarpW, shelfHeight);
    float ledge = 1.0 - smoothstep(0.012, 0.068 + scarpW, min(abs(shelfHeight - .39), abs(shelfHeight - .57)));
    float gullyW = max(0.018, fwidth(strata) * 1.4);
    float gully = 1.0 - smoothstep(0.0, 0.095 + gullyW, abs(strata - 0.5));
    vec4 grit = (!uMobile || ultraClose > 0.01) ? reliefSample(OCT_ROT * lDir * vec3(1570.,2960.,1570.) + strata * 1.35) : vec4(0.5, 0.0, 0.0, 0.0);
    vec3 ramp = fault.gba * (0.5 - smoothstep(0.35,0.65,cMacro)) + terrace.gba * 0.72;
    ramp *= 0.70 + 1.04 * ledge;
    ramp += (rock.gba * 0.54 + grit.gba * 0.36 * ultraClose) * OCT_ROT;
    vec3 Np = reliefNormal(N, ramp * (0.26 + 1.18 * lowOrbit), ndv);
    float dustVa = 0.18 + 0.64 * abs(fract(baseUv.y * 1.45 + 0.12 - uTime * 0.00003) * 2.0 - 1.0);
    float veil = texture2D(uWeather, vec2(baseUv.x * 2.0 + uTime * 0.00008, dustVa)).r;
    float veilSoft = smoothstep(0.30, 0.90, veil * (0.76 + 0.42 * cMacro));
    float trenchAO = 1.0 - smoothstep(0.12, 0.46, shelfHeight);
    vec3 baseDesert = marsTex * vec3(0.64, 0.24, 0.14) * (0.60 + 0.58 * canyons) * (0.76 + 0.44 * cFine);
    // Synthetic low-orbit Martian geology (iron-basalt bedrock, ochre canyon scarps & wind-combed rust dunes) overrides 2K texel blur.
    float strataRib = 0.5 + 0.5 * sin(shelfHeight * 24.0 + strata * 5.2);
    vec3 basaltBed = vec3(0.095, 0.036, 0.030) * (0.72 + 0.56 * strata);
    vec3 ochreScarp = vec3(0.64, 0.27, 0.13) * (0.74 + 0.48 * strataRib);
    vec3 rustDune = vec3(0.74, 0.35, 0.18) * (0.80 + 0.40 * grit.r);
    float wallMask = clamp(ledge * 0.72 + (1.0 - gully) * 0.28 * smoothstep(0.30, 0.72, cFine), 0.0, 1.0);
    vec3 procRock = mix(baseDesert * (0.74 + 0.52 * strataRib), ochreScarp, wallMask * 0.64);
    procRock = mix(procRock, basaltBed, clamp(trenchAO * 0.76 + gully * 0.32, 0.0, 0.86));
    procRock = mix(procRock, rustDune, smoothstep(0.56, 0.86, shelfHeight) * (1.0 - wallMask * 0.55) * 0.48);
    vec3 desertCol = mix(baseDesert, procRock, lowOrbit * 0.78);
    desertCol *= 1.0 + lowOrbit * ((scarp - 1.0) * 0.26 + (strata - 0.5) * 0.46 - gully * 0.22
                                 + (grit.r - 0.5) * 0.54 * ultraClose);
    desertCol = mix(desertCol, vec3(.036,.020,.026), lowOrbit * trenchAO * 0.74);
    desertCol += vec3(0.125,0.068,0.034) * lowOrbit * (smoothstep(0.60,0.78,shelfHeight) + ledge * 0.56);
    float dustShelter = 0.52 + 0.48 * (1.0 - trenchAO);
    vec3 albedo = desertCol + vec3(0.42, 0.18, 0.10) * veilSoft * mix(0.34, 0.10, lowOrbit) * dustShelter;
    float ndlGeom = dot(N, uSunDir);
    float ndlBump = max(0.0, dot(Np, uSunDir));
    float sunFactor = safePow(smoothstep(-0.30, 0.92, ndlGeom), 1.32);
    float reliefLit = mix(max(0.0, ndlGeom), ndlBump, mix(0.62, 0.95, lowOrbit)) * smoothstep(-0.22, 0.22, ndlGeom);
    float canyonShade = 1.0 - lowOrbit * trenchAO * 0.32;
    float scarpRim = lowOrbit * ledge * ndlBump * smoothstep(-0.10, 0.20, ndlGeom) * smoothstep(0.04, 0.26, ndv);
    vec3 H = sunHalf(uSunDir, V);
    float rockSpec = safePow(max(0.0, dot(Np, H)), 22.0) * wallMask * lowOrbit * smoothstep(-0.08, 0.24, ndlGeom);
    // Subtle deep-caldera geothermal ember veins glowing inside shadowed iron-basalt trenches.
    float riftCrack = smoothstep(0.62, 0.90, trenchAO) * (1.0 - smoothstep(0.0, 0.085, abs(strata - 0.50)));
    float emberPulse = 0.72 + 0.28 * sin(uTime * 0.65 + cMacro * 14.0 + cFine * 8.0);
    float nightRift = 1.0 - smoothstep(-0.18, 0.34, ndlGeom);
    vec3 magmaEmber = vec3(1.15, 0.26, 0.06) * riftCrack * emberPulse * (0.22 + 0.78 * nightRift) * (0.30 + 0.70 * lowOrbit);
    vec3 lit = albedo * canyonShade * (0.028 + 1.68 * mix(sunFactor, reliefLit, mix(0.52, 0.90, lowOrbit)))
             + vec3(0.36, 0.165, 0.082) * scarpRim
             + vec3(0.54, 0.28, 0.16) * rockSpec * 0.28
             + magmaEmber
             + vec3(0.013, 0.0055, 0.024);
    float uPath = (1.0 - exp(-camDist * 0.000092)) * (0.26 + 0.74 * lowOrbit);
    float limb = exp(-ndv * 4.8);
    float dayLimb = smoothstep(-0.34, 0.42, ndlGeom);
    vec3 dustAir = mix(vec3(0.18, 0.055, 0.075), vec3(0.74, 0.25, 0.12), dayLimb);
    lit = mix(lit, dustAir, uPath * (0.20 + 0.30 * veilSoft));
    lit += vec3(0.98, 0.32, 0.13) * limb * (0.22 + 0.78 * dayLimb) * 0.90;
    gl_FragColor = vec4(max(lit, vec3(0.0)), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }

  vec2 marsWarp = lowOrbit > 0.01 ? vec2(
    fbm3(lDir * 145.0) - 0.5,
    fbm3(lDir * 145.0 + vec3(6.3, 9.1, 2.7)) - 0.5
  ) * (0.0018 * lowOrbit) : vec2(0.0);
  vec2 marsUv = vec2(baseUv.x + marsWarp.x, clamp(baseUv.y + marsWarp.y, 0.004, 0.996));
  vec3 marsTex = texture2D(uMars, marsUv).rgb;

  // Multi-scale Martian geology: Valles-Marineris rifts, smooth terraced mesa benches, jagged rock crags & dunes!
  vec3 warpV = vec3(fbm3(lDir * 14.0), fbm3(lDir * 14.0 + vec3(5.2, 2.7, 9.1)), fbm3(lDir * 14.0 - vec3(3.8, 7.4, 1.9)));
  float canyons = ridged3(lDir * 26.0 + warpV * 1.65);
  float escarpments = ridged3(lDir * 120.0 + warpV * 2.0);
  float rockCrags = lowOrbit > 0.01 ? ridged3(lDir * 360.0 + vec3(escarpments * 0.9)) : escarpments;
  float windRipples = ultraClose > 0.01 ? fbm3(lDir * 920.0 + vec3(warpV.x * 2.2, warpV.y * 0.8, warpV.z * 2.2)) : 0.5;

  // Smooth continuous sedimentary mesa terracing (floor-free analytic stairstep: x - sin(2*PI*x)/(2*PI)).
  float benchPhase = canyons * 4.5 + fbm3(lDir * 42.0) * 1.3;
  float mesaTerrace = (benchPhase - sin(benchPhase * 2.0 * PI) * 0.13) * 0.22;
  float strataBands = 0.5 + 0.5 * sin(benchPhase * 2.0 * PI * 1.8 + escarpments * 3.0);

  // Balanced physical-meter terrain heightfield -> silky-smooth razor-crisp cliff slopes (zero 2x2 dFdx/dFdy quad noise!).
  float terrainHeightM =
      mesaTerrace * (54.0 + 74.0 * lowOrbit)
    + escarpments * (12.0 + 25.0 * lowOrbit)
    + rockCrags * (6.8 * lowOrbit + 3.6 * ultraClose)
    + windRipples * (1.8 * ultraClose);

  vec3 Np = perturbNormal(N, vWorldPos, terrainHeightM, 1.0);

  // Drifting dual-layer translucent iron-dust storm veil (mid-latitude band ONLY â€” zero polar cap wrap seam!).
  float dustVa = 0.18 + 0.64 * abs(fract(baseUv.y * 1.45 + 0.12 - uTime * 0.00003) * 2.0 - 1.0);
  float dustVb = 0.18 + 0.64 * abs(fract(baseUv.y * 2.75 + 0.48 + uTime * 0.00004) * 2.0 - 1.0);
  vec2 dustUvA = vec2(baseUv.x * 2.0 + uTime * 0.00008, dustVa);
  vec2 dustUvB = vec2(baseUv.x * 4.0 - uTime * 0.00012, dustVb);
  float veil = texture2D(uWeather, dustUvA).r * 0.62 + texture2D(uWeather, dustUvB).r * 0.38;
  float dustWisp = fbm3(lDir * 36.0 + vec3(uTime * 0.006, 0.0, -uTime * 0.005));
  float veilSoft = smoothstep(0.28, 0.90, veil * (0.68 + 0.56 * dustWisp));

  // Rich burnt terracotta / stratified sandstone mesa / dark iron-basalt canyon micro-albedo!
  vec3 baseDesert = marsTex * vec3(0.62, 0.24, 0.14);
  vec3 basaltBedrock = vec3(0.11, 0.038, 0.028) * (0.72 + 0.56 * rockCrags);
  vec3 ochreStrata = vec3(0.66, 0.28, 0.14) * (0.75 + 0.50 * strataBands);
  vec3 rustSand = vec3(0.76, 0.36, 0.19) * (0.82 + 0.36 * windRipples);

  float canyonWall = smoothstep(0.26, 0.78, escarpments * 0.65 + rockCrags * 0.35);
  float deepTrench = 1.0 - smoothstep(0.10, 0.48, canyons);
  vec3 procRock = mix(baseDesert * (0.72 + 0.56 * strataBands), ochreStrata, canyonWall * 0.58);
  procRock = mix(procRock, basaltBedrock, clamp(deepTrench * 0.72 + (1.0 - rockCrags) * 0.24, 0.0, 0.82));
  procRock = mix(procRock, rustSand, smoothstep(0.58, 0.92, canyons) * (1.0 - canyonWall * 0.5) * 0.42);

  // Subtle ambient occlusion inside fractured canyon walls & stratified ledges.
  float canyonAO = 0.64 + 0.36 * smoothstep(0.06, 0.55, canyons * 0.55 + escarpments * 0.45);
  vec3 desertCol = mix(
    baseDesert * (0.74 + 0.38 * canyons) * mix(0.66, 1.0, smoothstep(0.18, 0.75, canyons)),
    procRock * canyonAO,
    clamp(0.20 + 0.80 * lowOrbit, 0.0, 1.0)
  );
  vec3 dustVeilCol = vec3(0.42, 0.18, 0.10) * veilSoft * mix(0.40, 0.22, lowOrbit);
  vec3 albedo = desertCol + dustVeilCol;

  // Dramatic left-facing sunlight + crisp iron-canyon terminator relief & moody shaded right hemisphere.
  float ndlGeom = dot(N, uSunDir);
  float ndlBump = max(0.0, dot(Np, uSunDir));
  float sunFactor = safePow(smoothstep(-0.30, 0.92, ndlGeom), 1.32);
  float reliefLit = mix(max(0.0, ndlGeom), ndlBump, mix(0.60, 0.92, lowOrbit)) * smoothstep(-0.22, 0.22, ndlGeom);

  vec3 nightPlum = vec3(0.011, 0.0045, 0.020);
  vec3 lit = albedo * (0.032 + 1.52 * mix(sunFactor, reliefLit, mix(0.46, 0.84, lowOrbit))) + nightPlum;

  // Subtle mineral dust specular glint on exposed sunlit basalt ledges at low orbit.
  vec3 H = sunHalf(uSunDir, V);
  float rockSpec = safePow(max(0.0, dot(Np, H)), 24.0) * canyonWall * lowOrbit * smoothstep(-0.08, 0.24, ndlGeom);
  lit += vec3(0.55, 0.28, 0.16) * rockSpec * 0.26;

  // Warm burnt-vermilion dust-scatter limb glow uniting surface with outer dust shell.
  float limb = exp(-ndv * 5.2);
  float dayLimb = smoothstep(-0.34, 0.42, ndlGeom);
  lit += vec3(0.92, 0.28, 0.11) * limb * (0.24 + 0.76 * dayLimb) * 0.84;

  gl_FragColor = vec4(max(lit, vec3(0.0)), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

// ---------------------------------------------------------------------------
// Internal 1x1 Fallback Texture Builder (only if caller omits sharedTextures)
// ---------------------------------------------------------------------------

function createFallbackTexture(r, g, b, isSRGB = false) {
  const data = new Uint8Array([r, g, b, 255])
  const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = isSRGB ? THREE.SRGBColorSpace : THREE.NoColorSpace
  tex.needsUpdate = true
  return tex
}

// ---------------------------------------------------------------------------
// Main Factory: createPlanets(scene, sharedTextures)
// ---------------------------------------------------------------------------

export function createPlanets(scene, sharedTextures = {}, options = {}) {
  const handheld = Boolean(options.handheld)
  // Keep the deterministic sky noise in R. GBA hold signed central
  // differences across the periodic volume so every mip filters gradients
  // and heights together. One shared 64³ RGBA8 volume is 1.14 MiB with mips.
  const voxels = new Uint8Array(64 ** 3 * 4)
  let seed = 0x2c713bad
  for (let i = 0; i < voxels.length; i += 4) {
    seed ^= seed << 13
    seed ^= seed >>> 17
    seed ^= seed << 5
    voxels[i] = seed >>> 24
  }
  for (let i = 0; i < voxels.length; i += 4) {
    for (let axis = 0, stride = 4; axis < 3; axis++, stride *= 64) {
      const mask = 63 * stride
      const base = i & ~mask
      const prev = voxels[base | ((i - stride) & mask)]
      const next = voxels[base | ((i + stride) & mask)]
      voxels[i + axis + 1] = (256 + next - prev) >> 1
    }
  }
  const lattice = new THREE.Data3DTexture(voxels, 64, 64, 64)
  lattice.format = THREE.RGBAFormat
  lattice.wrapS = lattice.wrapT = lattice.wrapR = THREE.RepeatWrapping
  lattice.magFilter = THREE.LinearFilter
  lattice.minFilter = THREE.LinearMipmapLinearFilter
  lattice.generateMipmaps = true
  lattice.needsUpdate = true
  const ownedFallbacks = [lattice]
  const getTex = (key, r, g, b, isSRGB = false) => {
    if (sharedTextures && sharedTextures[key]) return sharedTextures[key]
    const fb = createFallbackTexture(r, g, b, isSRGB)
    ownedFallbacks.push(fb)
    return fb
  }

  const texWeather = getTex('weather', 96, 96, 96, false)
  const texTerrain = getTex('terrain', 34, 78, 128, true)
  const texLights = getTex('lights', 0, 0, 0, false)
  const texRock = getTex('rock', 148, 146, 144, true)
  const texSaturn = getTex('saturn', 210, 186, 152, true)
  const texMars = getTex('mars', 180, 96, 72, true)

  const group = new THREE.Group()
  group.name = 'Physical3DPlanets'

  const detail = { value: false }
  const mobile = { value: handheld }
  const geometries = []
  const materials = []
  const timedUniforms = []

  // Helper for tracking disposables cleanly.
  const track = (geo, mat) => {
    if (geo) geometries.push(geo)
    if (mat) {
      if (mat.fragmentShader.includes('uLattice')) mat.uniforms.uLattice = { value: lattice }
      mat.uniforms.uDetail = detail
      mat.uniforms.uMobile = mobile
      materials.push(mat)
    }
  }

  // =========================================================================
  // SECTOR 0: KEPLER REACH (4 draw calls: Kepler surface, clouds, atmo + Tide)
  // =========================================================================
  const keplerGroup = new THREE.Group()
  keplerGroup.name = 'Sector0_KeplerPlanets'

  // Precompute Kepler sun vector in Kepler's rotated local sphere space (for exact cloud-shadow parallax).
  const keplerSunLocal = KEPLER_BODY.sunDir.clone().applyQuaternion(KEPLER_ORIENT_Q.clone().invert()).normalize()

  // 1. Kepler Surface Sphere (R = 26000)
  const keplerGeo = createPlanetSphereGeometry(KEPLER_BODY.surfaceRadiusM, handheld ? 64 : 96, handheld ? 44 : 64)
  const keplerMat = new THREE.ShaderMaterial({
    uniforms: {
      uTerrain: { value: texTerrain },
      uLights: { value: texLights },
      uWeather: { value: texWeather },
      uCenter: { value: KEPLER_BODY.center.clone() },
      uSunDir: { value: KEPLER_BODY.sunDir.clone() },
      uSunLocalDir: { value: keplerSunLocal },
      uSkySunDir: { value: KEPLER_BODY.skySunDir.clone() },
      uTime: { value: 0 }
    },
    vertexShader: PLANET_BASE_VERT,
    fragmentShader: KEPLER_SURFACE_FRAG
  })
  track(keplerGeo, keplerMat)
  timedUniforms.push(keplerMat.uniforms.uTime)

  const keplerMesh = new THREE.Mesh(keplerGeo, keplerMat)
  keplerMesh.name = 'Planet_Kepler_Surface'
  keplerMesh.position.copy(KEPLER_BODY.center)
  keplerMesh.quaternion.copy(KEPLER_ORIENT_Q)
  keplerMesh.renderOrder = 0
  keplerGroup.add(keplerMesh)

  // 2. Kepler Elevated Volumetric Cloud Deck (R = 26240, floats 240 m above surface with parallax!)
  const keplerCloudGeo = createPlanetSphereGeometry(KEPLER_BODY.cloudRadiusM, handheld ? 56 : 80, handheld ? 40 : 56)
  const keplerCloudMat = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: true,
    depthWrite: false,
    uniforms: {
      uWeather: { value: texWeather },
      uCenter: { value: KEPLER_BODY.center.clone() },
      uSunDir: { value: KEPLER_BODY.sunDir.clone() },
      uSunLocalDir: { value: keplerSunLocal.clone() },
      uTime: { value: 0 }
    },
    vertexShader: PLANET_BASE_VERT,
    fragmentShader: KEPLER_CLOUDS_FRAG
  })
  track(keplerCloudGeo, keplerCloudMat)
  timedUniforms.push(keplerCloudMat.uniforms.uTime)

  const keplerCloudMesh = new THREE.Mesh(keplerCloudGeo, keplerCloudMat)
  keplerCloudMesh.name = 'Planet_Kepler_Clouds'
  keplerCloudMesh.position.copy(KEPLER_BODY.center)
  keplerCloudMesh.quaternion.copy(KEPLER_ORIENT_Q)
  keplerCloudMesh.renderOrder = 1
  keplerGroup.add(keplerCloudMesh)

  // 3. Kepler Rayleigh + Mie Outer Atmosphere Shell (R = 27400, BackSide additive)
  const keplerAtmo = createAtmosphereShellMesh({
    name: 'Planet_Kepler_Atmosphere',
    center: KEPLER_BODY.center,
    surfRadius: KEPLER_BODY.surfaceRadiusM,
    atmoRadius: KEPLER_BODY.atmosphereRadiusM,
    widthSegs: 72,
    heightSegs: 48,
    sunDir: KEPLER_BODY.sunDir,
    skySunDir: KEPLER_BODY.skySunDir,
    rayleighColor: 0x0b5eff,
    horizonColor: 0x4ad2ff,
    sunsetColor: 0xffe4b8,
    scaleHeight: 3.1,
    intensity: 1.08,
    mieStrength: 0.78,
    nightAirglow: 0.20
  }, handheld)
  track(keplerAtmo.geo, keplerAtmo.mat)
  keplerGroup.add(keplerAtmo.mesh)

  // 4. Tide (Kepler's Moon, R = 950 m)
  const tideBounceDir = KEPLER_BODY.center.clone().sub(TIDE_BODY.center).normalize()
  const tideGeo = moonRelief(TIDE_BODY,0,1,handheld)
  const tideMat = new THREE.ShaderMaterial({
    uniforms: {
      uRock: { value: texRock },
      uSunDir: { value: TIDE_BODY.sunDir.clone() },
      uPlanetBounceDir: { value: tideBounceDir }
    },
    vertexShader: PLANET_BASE_VERT,
    fragmentShader: TIDE_MOON_FRAG
  })
  track(tideGeo, tideMat)

  const tideMesh = new THREE.Mesh(tideGeo, tideMat)
  tideMesh.name = 'Moon_Tide'
  tideMesh.position.copy(TIDE_BODY.center)
  tideMesh.quaternion.copy(MOON_ORIENT_Q)
  tideMesh.renderOrder = 0
  keplerGroup.add(tideMesh)

  group.add(keplerGroup)

  // =========================================================================
  // SECTOR 1: VESPER DRIFT (4 draw calls: Vesper sphere, 3D rings, atmo + Rime)
  // =========================================================================
  const vesperGroup = new THREE.Group()
  vesperGroup.name = 'Sector1_VesperPlanets'
  vesperGroup.visible = false

  // 1. Vesper Gas Giant Surface Sphere (R = 22000)
  const vesperGeo = createPlanetSphereGeometry(VESPER_BODY.surfaceRadiusM, handheld ? 64 : 96, handheld ? 44 : 64)
  const vesperMat = new THREE.ShaderMaterial({
    uniforms: {
      uSaturn: { value: texSaturn },
      uWeather: { value: texWeather },
      uSunDir: { value: VESPER_BODY.sunDir.clone() },
      uRingAxis: { value: VESPER_RING_AXIS.clone() },
      uTime: { value: 0 }
    },
    vertexShader: PLANET_BASE_VERT,
    fragmentShader: VESPER_SURFACE_FRAG
  })
  track(vesperGeo, vesperMat)
  timedUniforms.push(vesperMat.uniforms.uTime)

  const vesperMesh = new THREE.Mesh(vesperGeo, vesperMat)
  vesperMesh.name = 'Planet_Vesper_Surface'
  vesperMesh.position.copy(VESPER_BODY.center)
  vesperMesh.quaternion.copy(VESPER_SPHERE_Q)
  vesperMesh.renderOrder = 0
  vesperGroup.add(vesperMesh)

  // 2. Vesper Real 3D Physical Ring System (inner 23500 m .. outer 44500 m, DoubleSide)
  const ringGeo = new THREE.RingGeometry(
    VESPER_BODY.rings.innerRadiusM,
    VESPER_BODY.rings.outerRadiusM,
    128,
    4
  )
  const ringMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    uniforms: {
      uCenter: { value: VESPER_BODY.center.clone() },
      uSunDir: { value: VESPER_BODY.sunDir.clone() },
      uSkySunDir: { value: VESPER_BODY.skySunDir.clone() },
      uRingAxis: { value: VESPER_RING_AXIS.clone() },
      uPlanetRadius: { value: VESPER_BODY.surfaceRadiusM },
      uTime: { value: 0 }
    },
    vertexShader: VESPER_RING_VERT,
    fragmentShader: VESPER_RING_FRAG
  })
  track(ringGeo, ringMat)
  timedUniforms.push(ringMat.uniforms.uTime)

  const ringMesh = new THREE.Mesh(ringGeo, ringMat)
  ringMesh.name = 'Planet_Vesper_Rings'
  ringMesh.position.copy(VESPER_BODY.center)
  ringMesh.quaternion.copy(VESPER_RING_Q)
  ringMesh.renderOrder = 1
  vesperGroup.add(ringMesh)

  // 3. Vesper Outer Golden Mie Atmosphere Shell (R = 23200, BackSide additive)
  const vesperAtmo = createAtmosphereShellMesh({
    name: 'Planet_Vesper_Atmosphere',
    center: VESPER_BODY.center,
    surfRadius: VESPER_BODY.surfaceRadiusM,
    atmoRadius: VESPER_BODY.atmosphereRadiusM,
    widthSegs: 64,
    heightSegs: 48,
    sunDir: VESPER_BODY.sunDir,
    skySunDir: VESPER_BODY.skySunDir,
    rayleighColor: 0xea7e24,
    horizonColor: 0xffca7a,
    sunsetColor: 0xffae52,
    scaleHeight: 3.0,
    intensity: 0.96,
    mieStrength: 0.68,
    nightAirglow: 0.065
  }, handheld)
  track(vesperAtmo.geo, vesperAtmo.mat)
  vesperGroup.add(vesperAtmo.mesh)

  // 4. Rime (Vesper's Cryovolcanic Icy Moon, R = 1400 m)
  const rimeBounceDir = VESPER_BODY.center.clone().sub(RIME_BODY.center).normalize()
  const rimeGeo = moonRelief(RIME_BODY,2.2,.48,handheld)
  const rimeMat = new THREE.ShaderMaterial({
    uniforms: {
      uRock: { value: texRock },
      uSunDir: { value: RIME_BODY.sunDir.clone() },
      uPlanetBounceDir: { value: rimeBounceDir }
    },
    vertexShader: PLANET_BASE_VERT,
    fragmentShader: RIME_MOON_FRAG
  })
  track(rimeGeo, rimeMat)

  const rimeMesh = new THREE.Mesh(rimeGeo, rimeMat)
  rimeMesh.name = 'Moon_Rime'
  rimeMesh.position.copy(RIME_BODY.center)
  rimeMesh.quaternion.copy(MOON_ORIENT_Q)
  rimeMesh.renderOrder = 0
  vesperGroup.add(rimeMesh)

  group.add(vesperGroup)

  // =========================================================================
  // SECTOR 2: UMBRA EXPANSE (2 draw calls: Umbra surface + crimson atmo)
  // NOTE: Nacre is rendered separately by src/view/nacre-mesh.js!
  // =========================================================================
  const umbraGroup = new THREE.Group()
  umbraGroup.name = 'Sector2_UmbraPlanets'
  umbraGroup.visible = false

  // 1. Umbra Iron Desert Surface Sphere (R = 24000)
  const umbraGeo = createPlanetSphereGeometry(UMBRA_BODY.surfaceRadiusM, handheld ? 64 : 96, handheld ? 44 : 64)
  const umbraMat = new THREE.ShaderMaterial({
    uniforms: {
      uMars: { value: texMars },
      uWeather: { value: texWeather },
      uCenter: { value: UMBRA_BODY.center.clone() },
      uSunDir: { value: UMBRA_BODY.sunDir.clone() },
      uTime: { value: 0 }
    },
    vertexShader: PLANET_BASE_VERT,
    fragmentShader: UMBRA_SURFACE_FRAG
  })
  track(umbraGeo, umbraMat)
  timedUniforms.push(umbraMat.uniforms.uTime)

  const umbraMesh = new THREE.Mesh(umbraGeo, umbraMat)
  umbraMesh.name = 'Planet_Umbra_Surface'
  umbraMesh.position.copy(UMBRA_BODY.center)
  umbraMesh.quaternion.copy(KEPLER_ORIENT_Q)
  umbraMesh.renderOrder = 0
  umbraGroup.add(umbraMesh)

  // 2. Umbra Crimson Dust-Scatter Outer Atmosphere Shell (R = 25250, BackSide additive)
  const umbraAtmo = createAtmosphereShellMesh({
    name: 'Planet_Umbra_Atmosphere',
    center: UMBRA_BODY.center,
    surfRadius: UMBRA_BODY.surfaceRadiusM,
    atmoRadius: UMBRA_BODY.atmosphereRadiusM,
    widthSegs: 64,
    heightSegs: 48,
    sunDir: UMBRA_BODY.sunDir,
    skySunDir: UMBRA_BODY.skySunDir,
    rayleighColor: 0xd93a18,
    horizonColor: 0xff8b52,
    sunsetColor: 0xff6230,
    scaleHeight: 3.1,
    intensity: 0.92,
    mieStrength: 0.70,
    nightAirglow: 0.14
  }, handheld)
  track(umbraAtmo.geo, umbraAtmo.mat)
  umbraGroup.add(umbraAtmo.mesh)

  group.add(umbraGroup)

  if (scene) {
    scene.add(group)
  }

  // A separate curved deck supplies true parallax over the lower jets and
  // desert canyons. Cull it entirely outside low orbit on all quality tiers.
  const weatherDecks = []
  function addWeather(body,parent,elevation,giant) {
    const geo = createPlanetSphereGeometry(body.surfaceRadiusM+elevation, handheld ? 64 : 96, handheld ? 44 : 64)
    const mat = new THREE.ShaderMaterial({
      transparent:true, depthWrite:false,
      uniforms:{
        uSun:{value:body.sunDir}, uTime:{value:0}, uFade:{value:0},
        uRingAxis:{value:VESPER_RING_AXIS}, uGas:{value:giant}, uHue:{value:new THREE.Color(giant ? 0xffebcb : 0xffae79)}
      },
      vertexShader:PLANET_BASE_VERT,
      fragmentShader:`
        ${GLSL_NOISE_AND_BUMP}
        ${GLSL_VESPER_RING_DENSITY}
        varying vec3 vLocalDir,vWorldNormal,vWorldPos;
        uniform vec3 uRingAxis;
        uniform float uTime,uFade;
        uniform bool uGas;
        uniform vec3 uHue,uSun;
        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 eye = cameraPosition-vWorldPos;
          float mu = dot(N,eye/max(length(eye),.0001));
          float light = dot(N,uSun);
          vec3 p = normalize(vLocalDir);
          vec3 q = p * (uGas ? vec3(51.,149.,51.) : vec3(38.,71.,46.));
          q += vec3(.019,0.,-.032)*uTime;
          vec4 swell = reliefSample(q);
          vec4 curl = reliefSample(OCT_ROT*q*3.32+swell.r*2.46);
          float vapor = noise3(q*11.1+curl.r*2.24+vec3(-.042,.008,.023)*uTime);
          float d = swell.r*.48+curl.r*.33+vapor*.19;
          float opacity = smoothstep(.43,.76,d)*uFade*smoothstep(.05,.42,mu);
          vec3 normal = reliefNormal(N,swell.gba*.65 + curl.gba*OCT_ROT*.57,mu);
          float day = smoothstep(-.18,.23,light);
          float sun = uGas ? ringTransmission(N*(1.+425./22000.),uSun,uRingAxis) : 1.;
          vec3 color = uHue * (.034+day*(.21+1.24*sun*max(0.,dot(normal,uSun))));
          gl_FragColor = vec4(color,opacity*(uGas ? .74 : .39));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `
    })
    track(geo,mat)
    timedUniforms.push(mat.uniforms.uTime)
    const mesh = new THREE.Mesh(geo,mat)
    mesh.name = body.name+'_weather'
    mesh.visible = false
    mesh.renderOrder = 1
    parent.add(mesh)
    weatherDecks.push({mesh,body})
  }
  addWeather(VESPER_BODY,vesperMesh,425,true)
  addWeather(UMBRA_BODY,umbraMesh,248,false)
  const sectorGroups = [keplerGroup, vesperGroup, umbraGroup]
  // One visible draw. Share orbital imagery and add an animated, thin
  // haze layer with shadowed relief and a lit atmospheric limb.
  for (const body of [IOLE, LYRA, OROS]) {
    const geo = createPlanetSphereGeometry(body.surfaceRadiusM, handheld ? 44 : 64, handheld ? 28 : 40)
    const mat = new THREE.ShaderMaterial({
      uniforms:{
        crust:{value:texMars}, weather:{value:texWeather},
        sun:{value:body.sunDir}, tint:{value:new THREE.Color(body.tint)},
        air:{value:new THREE.Color(body.atmosphereColor)}, clock:{value:0},
        uMobile: mobile
      },
      vertexShader:PLANET_BASE_VERT,
      fragmentShader:`
        varying vec2 vUv;
        varying vec3 vWorldNormal, vWorldPos, vLocalDir;
        ${GLSL_NOISE_AND_BUMP}
        uniform sampler2D crust, weather;
        uniform vec3 sun,tint,air;
        uniform float clock;
        void main(){
          vec3 N = vWorldNormal/max(length(vWorldNormal),.0001);
          vec3 V = cameraPosition-vWorldPos;
          V /= max(length(V),.0001);
          float mu = clamp(dot(V,N),0.,1.);
          float light = dot(sun,N);
          vec2 uv = vUv;
          float basin = texture2D(crust,uv).r;
          vec3 p = normalize(vLocalDir);
          vec4 plate = reliefSample(OCT_ROT * p * 18.);
          float fault = plate.r;
          vec4 fold = reliefSample(p*52.+fault*1.7);
          float proximity = 1.-smoothstep(260.,2600.,length(cameraPosition-vWorldPos));
          vec4 grain = reliefSample(OCT_ROT*p*195.+fold.r*.5);
          vec4 grit = (!uMobile || proximity > 0.01) ? reliefSample(p*940.+grain.r*1.4) : vec4(grain.r, 0.0, 0.0, 0.0);
          float detail = grain.r * .52 + grit.r * .48;
          float ridges = 1.-abs(2.*fold.r-1.);
          vec3 gradient = (plate.gba*.67 + grain.gba*.54) * OCT_ROT;
          gradient += fold.gba * (1.-2.*smoothstep(.38,.62,fold.r))*.65 + grit.gba*.41;
          vec3 slope = reliefNormal(N,gradient*(.23+proximity*.82),mu);
          float eqTaper = smoothstep(0.08, 0.40, 1.0 - abs(p.y));
          vec2 wind = uv+vec2(clock*.00062+fault*.022*eqTaper,sin(p.y*7.5+fault*2.2)*.014);
          float scatter = mix(fault * 0.72, texture2D(weather,wind).r, eqTaper);
          float latBand = 0.5 + 0.5 * sin(p.y * 8.5 + fault * 2.4);
          float cloud = smoothstep(.28,.86,scatter*0.78 + latBand*0.24 - fault*0.10);
          float shade = mix(0.35, texture2D(weather,wind+vec2(.006,.003)).r, eqTaper);
          vec3 canyonDark = tint * vec3(.16,.14,.22) + vec3(.008,.010,.022);
          vec3 ridgeBright = mix(tint, vec3(.96,.90,.84), .18);
          vec3 surface = mix(canyonDark, ridgeBright, smoothstep(.18,.80,basin*.68 + fault*.34 + ridges*.18));
          // Narrow mineral bands anti-aliased via fwidth so distant limbs never sparkle.
          float veinVal = fold.r - .49 + (detail - .5) * .17;
          float fwVein = max(0.006, fwidth(veinVal) * 1.35);
          float vein = (1. - smoothstep(.006, .034 + fwVein, abs(veinVal))) * clamp(0.045 / fwVein, 0.0, 1.0);
          surface *= (.29 + .35*ridges + .54*detail) * (1.-.46*shade);
          surface = mix(surface,canyonDark,proximity*vein*.56);
          vec3 cloudHue = mix(vec3(.92,.89,.86), mix(air, vec3(1.0), .62), .30);
          vec3 albedo = mix(surface, cloudHue, cloud*.42);
          float day = smoothstep(-.08,.34,light);
          float rim = 1.-mu;
          float litNdl = max(0., mix(dot(slope,sun), light, cloud*.72));
          vec3 col = albedo*(.014+day*(.14+litNdl*1.24))+vec3(.002,.004,.010);
          // Iole’s iron fissures smoulder on its dark side only.
          float ember = smoothstep(.7,.95,tint.r) * (1.-day) * vein * smoothstep(.35,.82,detail);
          col += vec3(.58,.095,.014)*ember;
          col += air*(.036+day*.98)*rim*rim*rim;
          col += mix(air,vec3(.82,.92,1.),.48)*day*(1.-smoothstep(0.,.11,mu))*.88;
          gl_FragColor=vec4(col,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `
    })
    timedUniforms.push(mat.uniforms.clock)
    track(geo,mat)
    const globe = new THREE.Mesh(geo,mat)
    globe.position.copy(body.center)
    globe.name = body.name
    globe.rotation.set(.24,1.8*body.sectorIndex,.4-body.sectorIndex*.54)
    sectorGroups[body.sectorIndex].add(globe)
  }
  let activeSector = 0

  function setSector(sectorIndex) {
    const idx = resolveSectorIndex(sectorIndex)
    activeSector = idx
    for (let i = 0; i < sectorGroups.length; i++) {
      sectorGroups[i].visible = i === idx
    }
  }

  function update(time = 0, _dt = 0, pose = null, _lightState = null) {
    if (pose && pose.sector !== undefined && pose.sector !== activeSector) {
      setSector(pose.sector)
    }
    if (pose?.pos) {
      for (let i=0; i<weatherDecks.length; i++) {
        const {mesh,body} = weatherDecks[i]
        const altitude = pose.pos.distanceTo(body.center)-body.surfaceRadiusM
        mesh.visible = body.sectorIndex === activeSector && altitude < 9400
        if (mesh.visible) mesh.material.uniforms.uFade.value = 1-THREE.MathUtils.smoothstep(altitude,2200,9400)
      }
    }
    for (let i = 0; i < timedUniforms.length; i++) {
      timedUniforms[i].value = time
    }
  }

  function getProximity(sectorIndex, shipPos, out = null) {
    return getPlanetProximity(sectorIndex, shipPos, out)
  }

  function dispose() {
    if (scene) scene.remove(group)
    for (let i = 0; i < geometries.length; i++) geometries[i].dispose()
    for (let i = 0; i < materials.length; i++) materials[i].dispose()
    for (let i = 0; i < ownedFallbacks.length; i++) ownedFallbacks[i].dispose()
    geometries.length = 0
    materials.length = 0
    ownedFallbacks.length = 0
    timedUniforms.length = 0
  }

  // Default to Sector 0 (Kepler Reach).
  setSector(0)

  return {
    group,
    lattice,
    setSector,
    update,
    setDetail(enabled) { detail.value = enabled },
    getProximity,
    dispose
  }
}
