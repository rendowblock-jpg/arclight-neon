import * as T from 'three'
import { ImprovedNoise } from 'three/examples/jsm/math/ImprovedNoise.js'
import { randStream } from './world/rng.js'
import { DEFAULT_ROCK_CATALOG } from './world/rocks.js'
import { clamp } from './flight.js'
import { getPBRTexturesSync } from './view/pbr-textures.js'

const _tempObj = new T.Object3D()
const _shipFwd = new T.Vector3()

// Authoritative fallback sector lighting presets synced to src/view/lighting.js
// so 2-argument field(pose, time) calls match sector lighting 1:1.
const SECTOR_LIGHT_DEFAULTS = [
  {
    sunDir: new T.Vector3(-0.85, 0.56, -0.72).normalize(),
    sunColor: new T.Color(0xffe2be),
    bounceDir: new T.Vector3(0.62, -0.58, 0.45).normalize(),
    bounceColor: new T.Color(0x3a94eb),
    zenithColor: new T.Color(0x1b3556),
    voidColor: new T.Color(0x040913)
  },
  {
    sunDir: new T.Vector3(0.85, 0.56, -0.72).normalize(),
    sunColor: new T.Color(0xffdca7),
    bounceDir: new T.Vector3(-0.74, 0.22, 0.64).normalize(),
    bounceColor: new T.Color(0xe69848),
    zenithColor: new T.Color(0x282738),
    voidColor: new T.Color(0x08070d)
  },
  {
    sunDir: new T.Vector3(-0.85, 0.48, -0.72).normalize(),
    sunColor: new T.Color(0xffc1aa),
    bounceDir: new T.Vector3(0.76, -0.18, 0.62).normalize(),
    bounceColor: new T.Color(0xc9483e),
    zenithColor: new T.Color(0x271936),
    voidColor: new T.Color(0x09050b)
  }
]

/**
 * Welds a non-indexed Three.js IcosahedronGeometry into a seamless indexed unit icosphere
 * so vertex displacement and dyadic subdivision produce watertight geology.
 */
function buildWeldedIcosphereData(detail) {
  const raw = new T.IcosahedronGeometry(1, detail)
  const rawPos = raw.getAttribute('position')
  const map = new Map()
  const verts = []
  const indices = []

  for (let i = 0; i < rawPos.count; i++) {
    const x = rawPos.getX(i)
    const y = rawPos.getY(i)
    const z = rawPos.getZ(i)
    const key = `${Math.round(x * 1e4)},${Math.round(y * 1e4)},${Math.round(z * 1e4)}`
    let idx = map.get(key)
    if (idx === undefined) {
      idx = verts.length / 3
      const len = Math.hypot(x, y, z) || 1
      verts.push(x / len, y / len, z / len)
      map.set(key, idx)
    }
    indices.push(idx)
  }

  raw.dispose()
  const vertCount = verts.length / 3
  return {
    verts: new Float32Array(verts),
    indices: new Uint16Array(indices),
    vertCount,
    parentVertCount: vertCount,
    parentA: null,
    parentB: null
  }
}

/**
 * Exact 1:4 dyadic spherical midpoint subdivision.
 * Preserves all parent vertices at indices [0 .. parentVertCount - 1] and records exact
 * parent edge endpoints (parentA, parentB) for every midpoint vertex so vertex-shader
 * geomorphing makes every LOD handoff 100% geometrically identical (zero pop).
 */
function subdivideDyadicSphere(parent) {
  const parentVertCount = parent.vertCount
  const verts = Array.from(parent.verts)
  const parentA = new Array(parentVertCount)
  const parentB = new Array(parentVertCount)
  for (let i = 0; i < parentVertCount; i++) {
    parentA[i] = i
    parentB[i] = i
  }

  const edgeMid = new Map()
  const getMid = (a, b) => {
    const lo = a < b ? a : b
    const hi = a < b ? b : a
    const key = lo * 65536 + hi
    let m = edgeMid.get(key)
    if (m === undefined) {
      m = verts.length / 3
      const mx = verts[lo * 3] + verts[hi * 3]
      const my = verts[lo * 3 + 1] + verts[hi * 3 + 1]
      const mz = verts[lo * 3 + 2] + verts[hi * 3 + 2]
      const len = Math.hypot(mx, my, mz) || 1
      verts.push(mx / len, my / len, mz / len)
      parentA.push(lo)
      parentB.push(hi)
      edgeMid.set(key, m)
    }
    return m
  }

  const pIdx = parent.indices
  const indices = new Uint16Array(pIdx.length * 4)
  let out = 0
  for (let i = 0; i < pIdx.length; i += 3) {
    const a = pIdx[i]
    const b = pIdx[i + 1]
    const c = pIdx[i + 2]
    const ab = getMid(a, b)
    const bc = getMid(b, c)
    const ca = getMid(c, a)
    indices[out++] = a;  indices[out++] = ab; indices[out++] = ca
    indices[out++] = ab; indices[out++] = b;  indices[out++] = bc
    indices[out++] = ca; indices[out++] = bc; indices[out++] = c
    indices[out++] = ab; indices[out++] = bc; indices[out++] = ca
  }

  return {
    verts: new Float32Array(verts),
    indices,
    vertCount: verts.length / 3,
    parentVertCount,
    parentA: new Int32Array(parentA),
    parentB: new Int32Array(parentB)
  }
}

// Shared 4-tier strictly nested dyadic unit icosphere pyramid:
// LOD 0: 180 tris (92 v) -> LOD 1: 720 tris (362 v) -> LOD 2: 2,880 tris (1,442 v) -> LOD 3: 11,520 tris (5,762 v)
let _dyadicPyramid = null
function getDyadicSpherePyramid() {
  if (!_dyadicPyramid) {
    const l0 = buildWeldedIcosphereData(2)
    const l1 = subdivideDyadicSphere(l0)
    const l2 = subdivideDyadicSphere(l1)
    const l3 = subdivideDyadicSphere(l2)
    _dyadicPyramid = [l0, l1, l2, l3]
  }
  return _dyadicPyramid
}

// Scale-invariant apparent-radius LOD transitions & guaranteed-exact geomorph bands.
// Every switch boundary (inDist..outDist) lies strictly outside morphEnd of the finer tier
// and strictly inside morphStart of the coarser tier, so switching tiers changes zero pixels.
export const ASTEROID_LOD_SPECS = Object.freeze([
  Object.freeze({ level: 0, detail: 2,  inDist: Infinity, outDist: Infinity, morphStart: 1e6,   morphEnd: 2e6 }),
  Object.freeze({ level: 1, detail: 5,  inDist: 195,      outDist: 215,      morphStart: 118.0, morphEnd: 188.0 }),
  Object.freeze({ level: 2, detail: 11, inDist: 96,       outDist: 106,      morphStart: 56.0,  morphEnd: 92.0 }),
  Object.freeze({ level: 3, detail: 23, inDist: 46,       outDist: 52,       morphStart: 26.0,  morphEnd: 44.0 })
])

function generateCraterList(rng, count, minRad, maxRad) {
  const craters = []
  let attempts = 0
  while (craters.length < count && attempts < 160) {
    attempts++
    const u = rng() * 2 - 1
    const phi = rng() * Math.PI * 2
    const s = Math.sqrt(Math.max(0, 1 - u * u))
    const dx = Math.cos(phi) * s
    const dy = u
    const dz = Math.sin(phi) * s
    const t = craters.length / Math.max(1, count - 1)
    const rad = maxRad - t * (maxRad - minRad) * (0.65 + 0.35 * rng())
    let overlaps = false
    for (let i = 0; i < craters.length; i++) {
      const c = craters[i]
      const dot = Math.max(-1, Math.min(1, dx * c.dx + dy * c.dy + dz * c.dz))
      const ang = Math.acos(dot)
      if (ang < (rad + c.rad) * 0.74) {
        overlaps = true
        break
      }
    }
    if (overlaps && attempts < 120) continue
    craters.push({
      dx,
      dy,
      dz,
      rad,
      depth: rad * (0.42 + 0.14 * rng()),
      rim: rad * (0.12 + 0.06 * rng())
    })
  }
  return craters
}

function generateCleavagePlanes(rng, count) {
  const planes = []
  for (let i = 0; i < count; i++) {
    const u = rng() * 2 - 1
    const phi = rng() * Math.PI * 2
    const s = Math.sqrt(Math.max(0, 1 - u * u))
    planes.push({
      nx: Math.cos(phi) * s,
      ny: u,
      nz: Math.sin(phi) * s,
      cut: 0.54 + rng() * 0.26,
      strength: 0.17 + rng() * 0.13
    })
  }
  return planes
}

/**
 * Sculpts a strictly nested 4-LOD dyadic geomorphing pyramid for one asteroid archetype:
 * - Single geological evaluation on the 5,762-vertex hero mesh (LOD 3, 11,520 tris)
 * - Shared exact `refMaxR` normalization across all 4 LODs (zero scale jump across distance)
 * - Shared high-resolution vertex normals inherited down to LOD 2/1/0 (consistent shading)
 * - Exact midpoint geomorph deltas (`aMorphPos`, `aMorphNorm`, `aMorphCol`) so LOD swaps are mathematically invisible
 */
export function buildAsteroidLodPyramid(archetypeIndex) {
  const pyramid = getDyadicSpherePyramid()
  const heroLvl = pyramid[pyramid.length - 1]
  const noise = new ImprovedNoise()
  const rng = randStream(4091 + archetypeIndex * 1307)

  const configs = [
    // Archetype 0: 7 sculpted craters, bold angular cleavage planes & tectonic strata
    { craters: 7, minCrater: 0.17, maxCrater: 0.42, planes: 7, stretch: [1.16, 0.82, 0.98], medFreq: 0.032 },
    // Archetype 1: 4 sculpted craters, fractured iron/silicate monolith profile
    { craters: 4, minCrater: 0.24, maxCrater: 0.42, planes: 5, stretch: [1.18, 0.78, 0.94], medFreq: 0.024 },
    // Archetype 2: 3 craters, angular shattered basalt profile
    { craters: 3, minCrater: 0.28, maxCrater: 0.43, planes: 4, stretch: [1.08, 0.86, 1.12], medFreq: 0.014 }
  ]
  const cfg = configs[archetypeIndex] || configs[2]

  const craters = generateCraterList(rng, cfg.craters, cfg.minCrater, cfg.maxCrater)
  const planes = generateCleavagePlanes(rng, cfg.planes)
  const ox = 29.4 * archetypeIndex + 7.13
  const oy = 17.8 * archetypeIndex + 18.63
  const oz = 41.2 * archetypeIndex + 3.41

  const strataAxis = new T.Vector3(
    (rng() - 0.5) * 1.4,
    0.7 + rng() * 0.6,
    (rng() - 0.5) * 1.4
  ).normalize()

  const n3 = (x, y, z, f) => noise.noise(ox + x * f, oy + y * f, oz + z * f)

  const count = heroLvl.vertCount
  const unitVerts = heroLvl.verts
  const rawX = new Float32Array(count)
  const rawY = new Float32Array(count)
  const rawZ = new Float32Array(count)
  const vertColors = new Float32Array(count * 3)

  let maxR = 0.001

  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    const ux = unitVerts[i3]
    const uy = unitVerts[i3 + 1]
    const uz = unitVerts[i3 + 2]

    // 1. Macro fractured boulder silhouette + stepped tectonic strata (crisp geological massing, zero lumpy blobs)
    const macro = n3(ux, uy, uz, 1.12)
    const ridge1 = 1.0 - Math.abs(n3(ux + 3.1, uy - 1.7, uz + 2.4, 2.15))
    const ridge2 = 1.0 - Math.abs(n3(ux - 2.3, uy + 4.2, uz - 1.1, 3.85))
    const ridged = ridge1 * ridge1 * 0.15 + ridge2 * ridge2 * 0.048

    const strataCoord = (ux * strataAxis.x + uy * strataAxis.y + uz * strataAxis.z) * 7.6 + macro * 1.9
    const strataShelf = Math.tanh(Math.sin(strataCoord) * 2.1) * 0.019

    const rupture = Math.abs(n3(ux + 0.8, uy - 0.4, uz, 5.1))
    const medRock = n3(ux, uy, uz, 3.4) * cfg.medFreq
      - 0.064 * Math.exp(-rupture * 14) + 0.022 * n3(ux, uy, uz, 8.8)

    let r = 0.96 + macro * 0.145 + (ridged - 0.085) + strataShelf + medRock

    // 2. Crisp beveled angular fracture cleavage planes (authentic Rosetta 67P / Bennu shattered rock facets)
    let cleaveMask = 0
    for (let p = 0; p < planes.length; p++) {
      const pl = planes[p]
      const d = ux * pl.nx + uy * pl.ny + uz * pl.nz
      if (d > pl.cut) {
        const t = clamp((d - pl.cut) / Math.max(0.14, 1.0 - pl.cut), 0, 1)
        const bevel = Math.pow(t, 1.38)
        r -= bevel * pl.strength * 0.92
        cleaveMask = Math.max(cleaveMask, clamp(t * 1.25, 0, 1))
      }
    }

    // 3. Concave bowl-shaped impact craters with organically eroded raised ejecta rims
    let craterBowlMask = 0
    let craterRimMask = 0
    let craterDepthAO = 0
    for (let c = 0; c < craters.length; c++) {
      const cr = craters[c]
      const dot = Math.max(-1, Math.min(1, ux * cr.dx + uy * cr.dy + uz * cr.dz))
      const ang = Math.acos(dot)
      if (ang < cr.rad * 1.65) {
        const q = ang / cr.rad
        const rimWarp = 0.88 + 0.22 * Math.abs(n3(ux, uy, uz, 3.6))
        if (q < 1.0) {
          const wall = 1.0 - q * q
          const bowl = Math.pow(wall, 1.85)
          const floorFlatten = Math.min(bowl, 0.80)
          r -= cr.depth * floorFlatten
          craterBowlMask = Math.max(craterBowlMask, clamp(wall * 1.30, 0, 1))
          craterDepthAO = Math.max(craterDepthAO, clamp(floorFlatten * 1.12, 0, 1))
        }
        const rimProfile = Math.exp(-Math.pow((q - 1.06) / 0.27, 2)) * rimWarp
        r += cr.rim * rimProfile
        craterRimMask = Math.max(craterRimMask, rimProfile)
      }
    }

    // 4. Subtle non-ellipsoidal bend + triaxial stretch for natural planetesimal silhouettes
    const bendX = Math.sin(uy * 2.2 + archetypeIndex * 1.7) * 0.058
    const bendZ = Math.cos(ux * 1.9 - archetypeIndex * 1.1) * 0.045
    const vx = (ux * cfg.stretch[0] + bendX) * r
    const vy = (uy * cfg.stretch[1]) * r
    const vz = (uz * cfg.stretch[2] + bendZ) * r

    rawX[i] = vx
    rawY[i] = vy
    rawZ[i] = vz

    const dist = Math.hypot(vx, vy, vz)
    if (dist > maxR) maxR = dist

    // 5. Bake crevice ambient occlusion & geological masks into vertex color (R=aAO, G=dust, B=cleave/ridge)
    const cavityValley = clamp(0.62 - ridge1 * 0.50 - macro * 0.24, 0, 1)
    const ao = clamp(
      0.94 - 0.50 * Math.exp(-rupture * 12) - craterDepthAO * 0.62 - cavityValley * 0.26 + craterRimMask * 0.18 + ridge2 * 0.06,
      0.24,
      1.0
    )
    const dustMask = clamp(
      craterBowlMask * 0.85 + cavityValley * 0.40 - cleaveMask * 0.48 - craterRimMask * 0.22,
      0,
      1
    )
    const veinExpose = clamp(
      cleaveMask * 0.78 + craterRimMask * 0.52 + ridge1 * ridge1 * 0.35 - craterBowlMask * 0.55,
      0,
      1
    )

    vertColors[i3] = ao
    vertColors[i3 + 1] = dustMask
    vertColors[i3 + 2] = veinExpose
  }

  // Normalize ALL LOD tiers by the hero mesh's single authoritative refMaxR (tight 1.03 hull matching ROCK_RADIUS_FACTOR 1.05).
  const normScale = 1.03 / maxR
  const heroPos = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    heroPos[i3] = rawX[i] * normScale
    heroPos[i3 + 1] = rawY[i] * normScale
    heroPos[i3 + 2] = rawZ[i] * normScale
  }

  // Compute smooth watertight high-res vertex normals on the hero mesh and share them across every nested LOD tier.
  const tmpHero = new T.BufferGeometry()
  tmpHero.setIndex(new T.BufferAttribute(heroLvl.indices, 1))
  tmpHero.setAttribute('position', new T.BufferAttribute(heroPos, 3))
  tmpHero.computeVertexNormals()
  const heroNormals = new Float32Array(tmpHero.getAttribute('normal').array)
  tmpHero.dispose()

  return pyramid.map((lvl, lodIdx) => {
    const vCount = lvl.vertCount
    const posArr = heroPos.slice(0, vCount * 3)
    const normArr = heroNormals.slice(0, vCount * 3)
    const colArr = vertColors.slice(0, vCount * 3)
    const morphPos = new Float32Array(vCount * 3)
    const morphNorm = new Float32Array(vCount * 3)
    const morphCol = new Float32Array(vCount * 3)

    if (lodIdx > 0) {
      const startMid = lvl.parentVertCount
      const pA = lvl.parentA
      const pB = lvl.parentB
      for (let i = startMid; i < vCount; i++) {
        const a3 = pA[i] * 3
        const b3 = pB[i] * 3
        const i3 = i * 3

        // Exact linear midpoint of parent edge -> morph=1 matches LOD(k-1) bit-for-bit!
        morphPos[i3]     = 0.5 * (posArr[a3]     + posArr[b3])     - posArr[i3]
        morphPos[i3 + 1] = 0.5 * (posArr[a3 + 1] + posArr[b3 + 1]) - posArr[i3 + 1]
        morphPos[i3 + 2] = 0.5 * (posArr[a3 + 2] + posArr[b3 + 2]) - posArr[i3 + 2]

        let nx = normArr[a3]     + normArr[b3]
        let ny = normArr[a3 + 1] + normArr[b3 + 1]
        let nz = normArr[a3 + 2] + normArr[b3 + 2]
        const nLen = Math.hypot(nx, ny, nz)
        if (nLen > 1e-5) {
          nx /= nLen; ny /= nLen; nz /= nLen
        } else {
          nx = normArr[i3]; ny = normArr[i3 + 1]; nz = normArr[i3 + 2]
        }
        morphNorm[i3]     = nx - normArr[i3]
        morphNorm[i3 + 1] = ny - normArr[i3 + 1]
        morphNorm[i3 + 2] = nz - normArr[i3 + 2]

        morphCol[i3]     = 0.5 * (colArr[a3]     + colArr[b3])     - colArr[i3]
        morphCol[i3 + 1] = 0.5 * (colArr[a3 + 1] + colArr[b3 + 1]) - colArr[i3 + 1]
        morphCol[i3 + 2] = 0.5 * (colArr[a3 + 2] + colArr[b3 + 2]) - colArr[i3 + 2]
      }
    }

    const geo = new T.BufferGeometry()
    geo.setIndex(new T.BufferAttribute(lvl.indices.slice(), 1))
    geo.setAttribute('position', new T.BufferAttribute(posArr, 3))
    geo.setAttribute('normal', new T.BufferAttribute(normArr, 3))
    geo.setAttribute('color', new T.BufferAttribute(colArr, 3))
    geo.setAttribute('aMorphPos', new T.BufferAttribute(morphPos, 3))
    geo.setAttribute('aMorphNorm', new T.BufferAttribute(morphNorm, 3))
    geo.setAttribute('aMorphCol', new T.BufferAttribute(morphCol, 3))
    geo.computeBoundingSphere()
    geo.userData.refMaxR = maxR
    geo.userData.lodLevel = lodIdx
    return geo
  })
}

function createAsteroidMaterial(handheld = false) {
  const pbr = getPBRTexturesSync()
  return new T.ShaderMaterial({
    vertexColors: true,
    uniforms: {
      uScanOrigin: { value: new T.Vector3() },
      uScanRadius: { value: 0 },
      uEchoBlend: { value: 0 },
      uMicroRange: { value: handheld ? 900.0 : 1650.0 },
      uMobile: { value: Boolean(handheld) },
      uSector: { value: 0 },
      uRockAlbedo: { value: pbr.asteroidRockAlbedo },
      uRockNrm: { value: pbr.asteroidRockNrm },
      uSunDir: { value: SECTOR_LIGHT_DEFAULTS[0].sunDir.clone() },
      uSunColor: { value: SECTOR_LIGHT_DEFAULTS[0].sunColor.clone() },
      uBounceDir: { value: SECTOR_LIGHT_DEFAULTS[0].bounceDir.clone() },
      uBounceColor: { value: SECTOR_LIGHT_DEFAULTS[0].bounceColor.clone() },
      uZenithColor: { value: SECTOR_LIGHT_DEFAULTS[0].zenithColor.clone() },
      uVoidColor: { value: SECTOR_LIGHT_DEFAULTS[0].voidColor.clone() },
      uEclipse: { value: 0 },
      uHeadlightPos: { value: new T.Vector3() },
      uHeadlightDir: { value: new T.Vector3(0, 0, -1) },
      uHeadlightIntensity: { value: 0 },
      uShipPos: { value: new T.Vector3() },
      uEngineGlow: { value: 0 }
    },
    vertexShader: `
      attribute vec2 aRockMeta;
      attribute vec2 aMorphRange;
      attribute vec3 aMorphPos;
      attribute vec3 aMorphNorm;
      attribute vec3 aMorphCol;

      varying vec3 vLocalPos;
      varying vec3 vLocalNormal;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vGeo;
      varying vec2 vMeta;
      varying float vCamDist;
      varying float vCenterDist;
      varying vec3 vRotX;
      varying vec3 vRotY;
      varying vec3 vRotZ;

      void main() {
        vMeta = aRockMeta;
        float rockRadius = max(aRockMeta.x, 3.0);

        // Compute continuous geomorph factor from asteroid center distance so every vertex
        // on the same boulder morphs coherently and matches CPU LOD selection 1:1.
        vec3 instCenter = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        float centerDist = length(cameraPosition - instCenter);
        float centerRelDist = centerDist / rockRadius;
        float morph = smoothstep(aMorphRange.x, aMorphRange.y, centerRelDist);

        vec3 morphedPos = position + aMorphPos * morph;
        vec3 morphedNorm = normalize(normal + aMorphNorm * morph);
        vec3 morphedCol = color + aMorphCol * morph;

        vLocalPos = morphedPos;
        vLocalNormal = morphedNorm;
        vGeo = morphedCol;
        vCenterDist = centerDist;

        vec4 instPos = instanceMatrix * vec4(morphedPos, 1.0);
        vec4 worldPos = modelMatrix * instPos;
        vWorldPos = worldPos.xyz;

        // Pure orthonormal rotation basis from asteroid local space -> world space
        mat3 worldInst = mat3(modelMatrix) * mat3(instanceMatrix);
        vRotX = normalize(worldInst[0]);
        vRotY = normalize(worldInst[1]);
        vRotZ = normalize(worldInst[2]);
        vWorldNormal = normalize(vRotX * morphedNorm.x + vRotY * morphedNorm.y + vRotZ * morphedNorm.z);

        vec4 mvPos = viewMatrix * worldPos;
        vCamDist = length(mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform int uSector;
      uniform sampler2D uRockAlbedo;
      uniform sampler2D uRockNrm;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uBounceDir;
      uniform vec3 uBounceColor;
      uniform vec3 uZenithColor;
      uniform vec3 uVoidColor;
      uniform float uEclipse;
      uniform vec3 uHeadlightPos;
      uniform vec3 uHeadlightDir;
      uniform float uHeadlightIntensity;
      uniform vec3 uShipPos;
      uniform float uEngineGlow;
      uniform float uScanRadius;
      uniform vec3 uScanOrigin;
      uniform float uEchoBlend;
      uniform float uMicroRange;
      uniform bool uMobile;

      varying vec3 vLocalPos;
      varying vec3 vLocalNormal;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vGeo;
      varying vec2 vMeta;
      varying float vCamDist;
      varying float vCenterDist;
      varying vec3 vRotX;
      varying vec3 vRotY;
      varying vec3 vRotZ;

      // 37-degree orthonormal UV rotation between macro & micro triplanar scales -> zero grid repetition
      const mat2 MICRO_ROT = mat2(0.80, 0.60, -0.60, 0.80);
      const mat2 MICRO_ROT_T = mat2(0.80, -0.60, 0.60, 0.80);

      // Unpack Nano Banana packed (Nx, Ny, CavityAO) into OpenGL tangent-space normal + cavity AO.
      // Note: Scharr gy was baked in +row (-v) direction, so negate ny to align cleanly with +v.
      vec4 sampleRockNrm(vec2 uv) {
        vec3 raw = texture2D(uRockNrm, uv).rgb;
        vec2 nxy = raw.rg * 2.0 - 1.0;
        nxy.y = -nxy.y;
        float nz = sqrt(max(0.05, 1.0 - clamp(dot(nxy, nxy), 0.0, 0.95)));
        return vec4(nxy, nz, raw.b);
      }

      // D3D11 NaN-safe GGX microfacet specular term
      float ggxSpec(vec3 N, vec3 V, vec3 L, float rough) {
        vec3 Hraw = V + L;
        float hLen = length(Hraw);
        if (hLen < 1e-4) return 0.0;
        vec3 H = Hraw / hLen;
        float ndh = max(dot(N, H), 0.0);
        float ndl = max(dot(N, L), 0.0);
        float ndv = max(dot(N, V), 1e-3);
        float a = max(rough * rough, 0.04);
        float a2 = a * a;
        float denom = ndh * ndh * (a2 - 1.0) + 1.0;
        float D = a2 / (3.14159265 * max(denom * denom, 1e-4));
        float k = (rough + 1.0) * (rough + 1.0) * 0.125;
        float G = (ndl / max(ndl * (1.0 - k) + k, 1e-4)) * (ndv / max(ndv * (1.0 - k) + k, 1e-4));
        return D * G / max(4.0 * ndl * ndv, 1e-3);
      }

      void main() {
        vec3 baseN = normalize(vWorldNormal);
        vec3 LN = normalize(vLocalNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);

        float rockRadius = max(vMeta.x, 3.0);
        float rockSeed = vMeta.y;
        float ao = vGeo.r;
        float dustMask = vGeo.g;
        float cleaveExpose = vGeo.b;

        // World-meter rigid object-space coords (floor at 24 m so small boulders keep full fracture facets)
        float texRadius = max(rockRadius, 24.0);
        float relDist = vCenterDist / rockRadius;
        vec3 meterPos = vLocalPos * texRadius + vec3(rockSeed * 53.7, rockSeed * 31.3, rockSeed * 79.1);
        vec3 triW = pow(max(abs(LN), vec3(1e-4)), vec3(4.0));
        triW /= max(triW.x + triW.y + triW.z, 1e-4);
        // Continuous dominant-axis triplanar pruning on handheld cuts 45-65% of rock texture taps with zero seam.
        if (uMobile) {
          triW = max(triW - vec3(0.06), vec3(0.0));
          triW /= max(triW.x + triW.y + triW.z, 1e-4);
        }

        // Scale-invariant apparent-size shader LOD: keeps 100 m rocks sharp out to >7.5 km while
        // skipping normal taps on tiny <10 px background specks, with brightness-neutral micro blending.
        const float MACRO_SCALE = 1.0 / 54.0;
        const float MICRO_SCALE = 1.0 / 10.5;
        float bumpFade = 1.0 - smoothstep(75.0, 165.0, relDist);
        float microVis = (1.0 - smoothstep(min(260.0, uMicroRange * 0.45), uMicroRange, vCamDist)) * bumpFade;
        // Dedicated 150 m - 900 m intermediate-range relief boost keeps mid-field boulders
        // crisp with fractured strata and sunlit cleavage contrast (0 added draw calls).
        float midBand = smoothstep(85.0, 210.0, vCamDist) * (1.0 - smoothstep(680.0, 1420.0, vCamDist));
        float macroBumpGain = mix(1.30, 1.66, smoothstep(4.5, 44.0, relDist)) + midBand * 0.24;

        // Gentle low-frequency geological mottling breaks any large-boulder macro pattern at zero texture cost
        vec3 mp = vLocalPos * 2.4 + vec3(rockSeed * 9.3, rockSeed * 5.7, rockSeed * 13.1);
        float geoMottle = 0.78 + 0.22 * sin(mp.x + cos(mp.y * 1.3 + mp.z * 0.9))
                        + 0.14 * cos(mp.z * 1.7 - sin(mp.x * 1.1 - mp.y * 1.4));
        geoMottle = clamp(geoMottle, 0.56, 1.24);

        vec2 uvX = meterPos.zy * MACRO_SCALE;
        vec2 uvY = meterPos.xz * MACRO_SCALE;
        vec2 uvZ = meterPos.xy * MACRO_SCALE;

        vec3 albMacro = vec3(0.0);
        if (triW.x > 0.001) albMacro += texture2D(uRockAlbedo, uvX).rgb * triW.x;
        if (triW.y > 0.001) albMacro += texture2D(uRockAlbedo, uvY).rgb * triW.y;
        if (triW.z > 0.001) albMacro += texture2D(uRockAlbedo, uvZ).rgb * triW.z;

        vec3 rockTex = albMacro;
        // Exact measured mean of baked Scharr cavity map (0.7155) -> 0.00% luminance shift across distance!
        float texAO = 0.7155;
        vec3 N = baseN;

        if (bumpFade > 0.01) {
          vec4 nrmMX = triW.x > 0.001 ? sampleRockNrm(uvX) : vec4(0.0, 0.0, 1.0, 0.7155);
          vec4 nrmMY = triW.y > 0.001 ? sampleRockNrm(uvY) : vec4(0.0, 0.0, 1.0, 0.7155);
          vec4 nrmMZ = triW.z > 0.001 ? sampleRockNrm(uvZ) : vec4(0.0, 0.0, 1.0, 0.7155);
          float aoMacro = nrmMX.w * triW.x + nrmMY.w * triW.y + nrmMZ.w * triW.z;

          vec2 nXY_X = nrmMX.xy * macroBumpGain;
          vec2 nXY_Y = nrmMY.xy * macroBumpGain;
          vec2 nXY_Z = nrmMZ.xy * macroBumpGain;
          texAO = mix(0.7155, aoMacro, bumpFade);

          if (microVis > 0.01) {
            vec2 muvX = MICRO_ROT * (meterPos.zy * MICRO_SCALE) + vec2(0.37, 0.71);
            vec2 muvY = MICRO_ROT * (meterPos.xz * MICRO_SCALE) + vec2(0.61, 0.23);
            vec2 muvZ = MICRO_ROT * (meterPos.xy * MICRO_SCALE) + vec2(0.19, 0.83);

            vec3 albMicro = vec3(0.0);
            if (triW.x > 0.001) albMicro += texture2D(uRockAlbedo, muvX).rgb * triW.x;
            if (triW.y > 0.001) albMicro += texture2D(uRockAlbedo, muvY).rgb * triW.y;
            if (triW.z > 0.001) albMicro += texture2D(uRockAlbedo, muvZ).rgb * triW.z;

            vec4 nrmFX = triW.x > 0.001 ? sampleRockNrm(muvX) : vec4(0.0, 0.0, 1.0, 0.7155);
            vec4 nrmFY = triW.y > 0.001 ? sampleRockNrm(muvY) : vec4(0.0, 0.0, 1.0, 0.7155);
            vec4 nrmFZ = triW.z > 0.001 ? sampleRockNrm(muvZ) : vec4(0.0, 0.0, 1.0, 0.7155);
            float aoMicro = nrmFX.w * triW.x + nrmFY.w * triW.y + nrmFZ.w * triW.z;

            // Brightness-neutral micro albedo & cavity modulation calibrated to exact 0.084 / 0.7155 means
            vec3 microDetail = clamp(albMicro / 0.084, vec3(0.52), vec3(1.72));
            rockTex = albMacro * mix(vec3(1.0), microDetail, microVis * 0.34);
            float microCavity = clamp(1.0 + (aoMicro - 0.7155) * 0.62, 0.64, 1.22);
            texAO = mix(texAO, clamp(aoMacro * microCavity, 0.22, 1.0), microVis);

            float microBump = 0.58 * microVis;
            nXY_X += (MICRO_ROT_T * nrmFX.xy) * microBump;
            nXY_Y += (MICRO_ROT_T * nrmFY.xy) * microBump;
            nXY_Z += (MICRO_ROT_T * nrmFZ.xy) * microBump;
          }

          // Exact Whiteout triplanar normal blending in object space -> rotate into world space
          vec3 tX = vec3(nXY_X + LN.zy, abs(nrmMX.z) * LN.x);
          vec3 tY = vec3(nXY_Y + LN.xz, abs(nrmMY.z) * LN.y);
          vec3 tZ = vec3(nXY_Z + LN.xy, abs(nrmMZ.z) * LN.z);
          vec3 localN = normalize(tX.zyx * triW.x + tY.xzy * triW.y + tZ.xyz * triW.z);
          vec3 worldPerturbedN = normalize(vRotX * localN.x + vRotY * localN.y + vRotZ * localN.z);
          N = normalize(mix(baseN, worldPerturbedN, bumpFade));
        }

        // Combined baked geometry crater/crevice AO + texture packed Scharr cavity AO.
        // Sharpen fractured strata contrast cleanly across the 150 m - 900 m flight band.
        float strataContrast = mix(1.0, 1.18, midBand);
        float cavityMid = clamp(0.7155 + (texAO - 0.7155) * strataContrast, 0.16, 1.0);
        float cavityAO = clamp(mix(0.32, 1.14, cavityMid), 0.28, 1.0);
        float totalAO = clamp(ao * cavityAO, 0.24, 1.0);

        // --- Sector-Authentic Photorealistic Mineralogy (Calibrated to 0.084 Linear Basalt Albedo) ---
        float rockLuma = dot(rockTex, vec3(0.299, 0.587, 0.114));
        float rockTone = clamp(rockLuma / 0.084, 0.22, 2.8);
        float varTone = (0.86 + 0.24 * rockSeed) * geoMottle;
        float dustPocket = clamp(dustMask * 0.72 + (1.0 - texAO) * 0.28, 0.0, 1.0);
        float fissureMask = smoothstep(0.62, 0.22, texAO);

        vec3 albedo;
        vec3 specTint;
        float roughness;
        float specStrength;

        if (uSector == 1) {
          // VESPER DRIFT: Cryo-fractured blue-slate & amber-dusted ring shepherds with sparkling hoarfrost veins
          vec3 coldRock = rockTex * (0.98 * varTone) * vec3(0.86, 0.95, 1.12);
          vec3 rimeVein = vec3(0.28, 0.34, 0.43) * (0.70 + 0.32 * clamp(rockTone, 0.45, 1.60));
          float frostEdge = clamp(fissureMask * 0.66 + cleaveExpose * 0.48 * smoothstep(0.92, 1.62, rockTone), 0.0, 1.0);
          albedo = mix(coldRock, rimeVein, frostEdge * (0.48 + 0.10 * midBand));

          float iceSpecMask = clamp(frostEdge * 0.78 + smoothstep(1.22, 2.02, rockTone) * 0.34, 0.0, 1.0);
          roughness = mix(0.84, 0.34, iceSpecMask);
          specTint = mix(vec3(0.42, 0.48, 0.54), vec3(1.00, 0.92, 0.80), iceSpecMask);
          specStrength = mix(0.14, 0.66, iceSpecMask);
        } else if (uSector == 2) {
          // UMBRA EXPANSE: Oxidized iron-basalt, dark volcanic obsidian ledges & subtle copper-pyrite cleavage veins
          vec3 redBasalt = rockTex * (1.26 * varTone) * vec3(1.38, 0.72, 0.60);
          vec3 rustDust = vec3(0.165, 0.078, 0.060) * (0.62 + 0.40 * clamp(rockTone, 0.40, 1.65));
          vec3 obsidianLedge = rockTex * (0.62 * varTone) * vec3(0.90, 0.75, 0.88);
          float glassMask = clamp(cleaveExpose * 0.72 + smoothstep(1.26, 2.10, rockTone) * 0.32, 0.0, 1.0) * (1.0 - dustPocket * 0.52);
          albedo = mix(redBasalt, rustDust, dustPocket * 0.42);
          albedo = mix(albedo, obsidianLedge, glassMask * 0.48);

          roughness = mix(0.84, 0.31, glassMask);
          specTint = mix(vec3(0.46, 0.25, 0.20), vec3(0.94, 0.58, 0.44), glassMask);
          specStrength = mix(0.14, 0.66, glassMask);
        } else {
          // KEPLER REACH: Carbonaceous slate chondrite + sunlit silicate ridges & nickel-iron fracture facets
          vec3 chondrite = rockTex * (1.04 * varTone) * vec3(0.94, 1.00, 1.08);
          vec3 silicateDust = vec3(0.128, 0.130, 0.136) * (0.62 + 0.40 * clamp(rockTone, 0.40, 1.68));
          float metalMask = clamp(cleaveExpose * 0.64 + smoothstep(1.24, 2.10, rockTone) * 0.52, 0.0, 1.0) * (1.0 - dustPocket * 0.46);
          albedo = mix(chondrite, silicateDust, dustPocket * 0.34);
          albedo = mix(albedo, vec3(0.20, 0.23, 0.28) * clamp(rockTone, 0.55, 1.50), metalMask * (0.34 + 0.08 * midBand));

          roughness = mix(0.86, 0.31, metalMask);
          specTint = mix(vec3(0.32, 0.35, 0.41), vec3(0.86, 0.93, 1.00), metalMask);
          specStrength = mix(0.12, 0.64, metalMask);
        }

        // --- Physically Motivated Orbital Lighting (100% D3D11 NaN-Safe) ---
        vec3 sunDir = normalize(uSunDir);
        vec3 bounceDir = normalize(uBounceDir);
        float ndlRaw = max(0.0, dot(N, sunDir));
        float ndv = clamp(dot(N, V), 0.0, 1.0);

        // Airless asteroid regolith: crisp Oren-Nayar sunlit stone dropping cleanly across terminator
        float sunDiff = ndlRaw > 1e-4 ? pow(ndlRaw, 0.88) * (0.88 + 0.22 * (1.0 - ndv)) : 0.0;
        float eclipseScale = 1.0 - 0.85 * uEclipse;
        vec3 sunRadiance = uSunColor * (2.88 * eclipseScale);

        float specLobe = ndlRaw > 1e-4 ? ggxSpec(N, V, sunDir, roughness) * ndlRaw : 0.0;
        // Crisp sunlit mineral, nickel-iron & hoarfrost crystal glints sustained across 65 m - 960 m flight!
        float glintVis = 1.0 - smoothstep(65.0, 960.0, vCamDist);
        float microGlint = 0.0;
        if (glintVis > 0.01 && ndlRaw > 0.02) {
          vec3 hRaw = sunDir + V;
          float hL = length(hRaw);
          float ndh = hL > 1e-4 ? max(dot(N, hRaw / hL), 0.0) : 0.0;
          float glintAlign = ndh > 1e-4 ? pow(ndh, 22.0) : 0.0;
          float facetCatch = smoothstep(1.24, 2.20, rockTone) + cleaveExpose * 0.42 * smoothstep(0.95, 1.55, rockTone);
          microGlint = clamp(facetCatch, 0.0, 1.35) * (0.26 + 0.74 * glintAlign) * ndlRaw * glintVis * (0.36 + 0.92 * specStrength);
        }

        // Rich sector planetshine bounce & orbital fill so shadowed rock facets read sculpturally at 150-900 m!
        float bounceWrap = smoothstep(-0.36, 0.92, dot(N, bounceDir));
        float zenithWrap = clamp(N.y * 0.5 + 0.5, 0.0, 1.0);
        float fillLift = 1.0 + midBand * 0.48;
        vec3 bounceLight = uBounceColor * (0.125 + 0.68 * bounceWrap) * (1.0 - 0.50 * uEclipse) * fillLift
                         + uZenithColor * (0.092 + 0.135 * zenithWrap) * fillLift;

        vec3 lit = albedo * (sunRadiance * sunDiff + bounceLight) * totalAO;
        lit += specTint * sunRadiance * (specLobe * specStrength * 0.38 + microGlint * 0.48) * (0.48 + 0.52 * totalAO);

        // Grazing planetshine & solar rim catch for crisp mid-range silhouette & regolith relief against deep space
        float fres = pow(max(1.0 - ndv, 1e-4), 2.9);
        float sunRim = smoothstep(-0.25, 0.55, dot(vWorldNormal, sunDir));
        float rimBoost = 1.0 + midBand * 0.55;
        lit += mix(uBounceColor * 0.48, uSunColor * 0.36, sunRim) * fres * rimBoost * (0.28 + 0.60 * totalAO);

        // --- Live Ship Searchlight Cone (balanced so shadowed rocks read cleanly without clipping white) ---
        if (uHeadlightIntensity > 0.01) {
          vec3 toFrag = vWorldPos - uHeadlightPos;
          float dHL = length(toFrag);
          vec3 dirHL = toFrag / max(dHL, 1e-4);
          float spotCos = dot(dirHL, normalize(uHeadlightDir));
          float tightCone = smoothstep(0.92, 0.988, spotCos);
          float wideSpill = smoothstep(0.80, 0.94, spotCos) * 0.24;
          float cone = tightCone + wideSpill;
          float atten = 1.0 / (1.0 + dHL * dHL * 0.00022);
          float hlNdl = max(0.0, dot(N, -dirHL));
          float hlSpec = hlNdl > 1e-4 ? ggxSpec(N, V, -dirHL, roughness) * hlNdl * specStrength * 0.30 : 0.0;
          vec3 hlColor = vec3(0.88, 0.96, 1.0) * (cone * atten * uHeadlightIntensity * 2.15);
          lit += (albedo * (0.16 + 0.92 * hlNdl) + specTint * hlSpec) * hlColor * (0.55 + 0.45 * totalAO);
        }

        // --- Live Twin Ion-Engine Proximity Glow (subtle cyan plasma wash on shadowed close-pass faces!) ---
        if (uEngineGlow > 0.01) {
          vec3 toFragS = vWorldPos - uShipPos;
          float dShip = length(toFragS);
          if (dShip < 260.0) {
            vec3 dirToShip = -toFragS / max(dShip, 1e-4);
            float engNdl = max(0.0, dot(N, dirToShip));
            float engWrap = clamp(dot(N, dirToShip) * 0.65 + 0.35, 0.0, 1.0);
            float distFade = (1.0 - smoothstep(120.0, 260.0, dShip)) / (1.0 + dShip * dShip * 0.00085);
            float engSpec = engNdl > 1e-4 ? ggxSpec(N, V, dirToShip, roughness) * engNdl * specStrength * 0.36 : 0.0;
            vec3 ionCol = vec3(0.22, 0.78, 1.0) * (uEngineGlow * distFade * 1.28);
            lit += (albedo * engWrap + specTint * engSpec) * ionCol * (0.52 + 0.48 * totalAO);
          }
        }

        if (uEchoBlend > 0.01 && uScanRadius > 1.0) {
          float delta = abs(distance(vWorldPos, uScanOrigin) - uScanRadius);
          float crest = 1.0 - smoothstep(0.0, 7.0, delta);
          float halo = 1.0 - smoothstep(0.0, 42.0, delta);
          lit += vec3(0.035, 0.83, 1.25) * uEchoBlend * (crest + halo * 0.32) * (0.28 + totalAO);
        }
        float fog = 1.0 - smoothstep(12500.0, 31000.0, vCamDist);
        vec3 finalCol = mix(uVoidColor, max(lit, vec3(0.0)), fog);

        gl_FragColor = vec4(finalCol, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  })
}

function makeStreaks(scene) {
  const random = randStream(3152)
  const positions = []
  const attr = []
  for (let i = 0; i < 1200; i++) {
    const p = [random() - 0.5, random() - 0.5, random() - 0.5]
    positions.push(...p, ...p)
    const a = random()
    attr.push(a, 0, a, 1)
  }
  const geom = new T.BufferGeometry()
  geom.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geom.setAttribute('tail', new T.Float32BufferAttribute(attr, 2))
  const uniforms = {
    velocity: { value: new T.Vector3() },
    boost: { value: 0 },
    jump: { value: 0 },
    time: { value: 0 }
  }
  const mat = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      uniform vec3 velocity;
      uniform float boost, jump, time;
      attribute vec2 tail;
      varying float vLum;
      varying float vTail;
      void main() {
        // Three depth ranges in one batch. Fade to zero before each
        // world cell wraps and leave a clear bubble around the camera.
        float span = tail.x < .28 ? 8500.0 : (tail.x < .61 ? 2380.0 : 750.0);
        vec3 p = fract(position - cameraPosition / span + 0.5) - 0.5;
        float exposure = .009 + .017 * boost + span * .0000025;
        vec3 mv = mat3(viewMatrix) * (p * span + velocity * tail.y * exposure);
        vec3 tube = vec3(position.xy * 510.0, -mod(500.0 * position.z - time * (475.0 + tail.x * 220.0), 560.0) - 22.0 + tail.y * (65.0 + tail.x * 106.0));
        if (jump > 0.01) {
          mv = tube;
          mv.z = min(-8., mv.z);
        }
        float speed = clamp(length(velocity) / 118.0, 0.0, 1.0);
        float radialFade = (1.0 - smoothstep(.29,.49,length(p))) * smoothstep(.045,.14,length(p));
        vTail = tail.y;
        vLum = (jump > .01 ? .12 + tail.x * .52 : .40 + tail.x * .31) * (0.14 + 0.86 * tail.y) *
          (jump > 0.01 ? jump * 1.55 * smoothstep(42.,91.,length(tube.xy)) : radialFade * speed);
        gl_Position = projectionMatrix * vec4(mv, 1.0);
      }
    `,
    fragmentShader: `
      varying float vLum;
      varying float vTail;
      void main() {
        vec3 col = mix(vec3(0.46, 0.78, 1.0), vec3(0.86, 0.96, 1.0), vTail * 0.65);
        gl_FragColor = vec4(col, clamp(vLum, 0.0, 0.92));
      }
    `
  })
  const streaks = new T.LineSegments(geom, mat)
  streaks.name = 'velocity_streaks'
  streaks.frustumCulled = false
  scene.add(streaks)

  const updateStreaks = (pose, t, reduced) => {
    streaks.visible = pose.jump > 0 ? !reduced : pose.speed > 1
    uniforms.velocity.value.copy(pose.vel)
    uniforms.boost.value = pose.boost || 0
    uniforms.jump.value = pose.warp || 0
    uniforms.time.value = t
  }
  updateStreaks.dispose = () => {
    scene.remove(streaks)
    geom.dispose()
    mat.dispose()
  }
  return updateStreaks
}

// B01: Strictly read-only visual consumer of the authoritative rock catalog.
// Never mutates simulation state, catalog entries, or pose.
export function createField(scene, catalog = DEFAULT_ROCK_CATALOG, options = {}) {
  let prevSector = -1
  let activeRocks = catalog.forSector(0).rocks
  const material = createAsteroidMaterial(Boolean(options?.handheld))

  // Keep the same seeded geology across all 4 dyadic geomorphing LOD tiers.
  // Geometry cost follows apparent radius with hysteresis deadbands while vertex geomorphing
  // makes every tier handoff bit-for-bit invisible.
  const frustum = new T.Frustum()
  const clip = new T.Matrix4()
  const sphere = new T.Sphere()
  const capacity = Math.max(...[0, 1, 2].map(i => catalog.forSector(i).rocks.length))
  const lodCount = ASTEROID_LOD_SPECS.length
  // Share 1 unified far-horizon LOD 0 batch (>195x radius, ~3px specks) across all 3 rock types
  // to save 2 draw calls while preserving all 3 distinct archetypes & dyadic geomorphing at LOD 1..3.
  const batchRecords = []
  let sharedLod0Record = null
  for (let type = 0; type < 3; type++) {
    const lodGeos = buildAsteroidLodPyramid(type)
    for (let lod = 0; lod < lodCount; lod++) {
      if (lod === 0 && type > 0 && sharedLod0Record) {
        lodGeos[0].dispose()
        batchRecords.push(sharedLod0Record)
        continue
      }
      const spec = ASTEROID_LOD_SPECS[lod]
      const geo = lodGeos[lod]
      const metaArray = new Float32Array(capacity * 2)
      const metaAttr = new T.InstancedBufferAttribute(metaArray, 2)
      geo.setAttribute('aRockMeta', metaAttr)

      // Constant per-batch morph range uploaded once (zero per-frame CPU/GPU overhead)
      const morphRangeArr = new Float32Array(capacity * 2)
      for (let slot = 0; slot < capacity; slot++) {
        morphRangeArr[slot * 2] = spec.morphStart
        morphRangeArr[slot * 2 + 1] = spec.morphEnd
      }
      const morphRangeAttr = new T.InstancedBufferAttribute(morphRangeArr, 2)
      morphRangeAttr.setUsage(T.StaticDrawUsage)
      geo.setAttribute('aMorphRange', morphRangeAttr)

      const instances = new T.InstancedMesh(geo, material, capacity)
      instances.name = 'rock_' + type + '_' + spec.detail
      instances.instanceMatrix.setUsage(T.DynamicDrawUsage)
      metaAttr.setUsage(T.DynamicDrawUsage)
      instances.count = 0
      instances.frustumCulled = false
      scene.add(instances)
      const rec = { geo, instances, metaArray, metaAttr }
      if (lod === 0 && type === 0) sharedLod0Record = rec
      batchRecords.push(rec)
    }
  }
  const uniqueBatchRecords = Array.from(new Set(batchRecords))
  const seeds = new Float32Array(capacity)
  const lastLod = new Uint8Array(capacity)
  lastLod.fill(255)
  const LOD3_IN2  = ASTEROID_LOD_SPECS[3].inDist  * ASTEROID_LOD_SPECS[3].inDist
  const LOD3_OUT2 = ASTEROID_LOD_SPECS[3].outDist * ASTEROID_LOD_SPECS[3].outDist
  const LOD2_IN2  = ASTEROID_LOD_SPECS[2].inDist  * ASTEROID_LOD_SPECS[2].inDist
  const LOD2_OUT2 = ASTEROID_LOD_SPECS[2].outDist * ASTEROID_LOD_SPECS[2].outDist
  const LOD1_IN2  = ASTEROID_LOD_SPECS[1].inDist  * ASTEROID_LOD_SPECS[1].inDist
  const LOD1_OUT2 = ASTEROID_LOD_SPECS[1].outDist * ASTEROID_LOD_SPECS[1].outDist

  function selectRockLod(rockIndex, rel2) {
    const prev = lastLod[rockIndex]
    let lod
    if (prev === 255) {
      lod = rel2 < LOD3_IN2 ? 3 : rel2 < LOD2_IN2 ? 2 : rel2 < LOD1_IN2 ? 1 : 0
    } else if (prev === 3) {
      lod = rel2 <= LOD3_OUT2 ? 3 : rel2 < LOD2_IN2 ? 2 : rel2 < LOD1_IN2 ? 1 : 0
    } else if (prev === 2) {
      lod = rel2 < LOD3_IN2 ? 3 : rel2 <= LOD2_OUT2 ? 2 : rel2 < LOD1_IN2 ? 1 : 0
    } else if (prev === 1) {
      lod = rel2 < LOD3_IN2 ? 3 : rel2 < LOD2_IN2 ? 2 : rel2 <= LOD1_OUT2 ? 1 : 0
    } else {
      lod = rel2 < LOD3_IN2 ? 3 : rel2 < LOD2_IN2 ? 2 : rel2 < LOD1_IN2 ? 1 : 0
    }
    lastLod[rockIndex] = lod
    return lod
  }

  function syncRockMetadata(rocks) {
    lastLod.fill(255)
    for (let i = 0; i < rocks.length; i++) {
      const s = Math.sin((rocks[i].index + 1) * 12.9898 + rocks[i].r * 78.233) * 43758.5453
      seeds[i] = s - Math.floor(s)
    }
  }

  function applySectorLightingDefaults(sectorIdx) {
    const def = SECTOR_LIGHT_DEFAULTS[sectorIdx] || SECTOR_LIGHT_DEFAULTS[0]
    material.uniforms.uSunDir.value.copy(def.sunDir)
    material.uniforms.uSunColor.value.copy(def.sunColor)
    material.uniforms.uBounceDir.value.copy(def.bounceDir)
    material.uniforms.uBounceColor.value.copy(def.bounceColor)
    material.uniforms.uZenithColor.value.copy(def.zenithColor)
    material.uniforms.uVoidColor.value.copy(def.voidColor)
    material.uniforms.uEclipse.value = 0
  }

  const streaks = makeStreaks(scene)

  function updateField(pose, time, extras = null) {
    const sector = pose.sector ?? 0
    if (prevSector !== sector) {
      prevSector = sector
      material.uniforms.uSector.value = prevSector
      activeRocks = catalog.forSector(prevSector).rocks
      applySectorLightingDefaults(prevSector)
      syncRockMetadata(activeRocks)
    }

    if (extras && extras.lightState) {
      const ls = extras.lightState
      if (ls.keyDir) material.uniforms.uSunDir.value.copy(ls.keyDir).normalize()
      else if (ls.sunDir) material.uniforms.uSunDir.value.copy(ls.sunDir).normalize()
      if (ls.keyColor) material.uniforms.uSunColor.value.copy(ls.keyColor)
      if (ls.planetBounceColor) material.uniforms.uBounceColor.value.copy(ls.planetBounceColor)
      if (Number.isFinite(ls.eclipse)) material.uniforms.uEclipse.value = ls.eclipse
    }

    const hlExtra = extras ? extras.headlight : null
    if (hlExtra && typeof hlExtra === 'object') {
      const intensity = Number.isFinite(hlExtra.intensity) ? hlExtra.intensity : 0
      material.uniforms.uHeadlightIntensity.value = intensity
      if (intensity > 0.01) {
        if (hlExtra.pos) material.uniforms.uHeadlightPos.value.copy(hlExtra.pos)
        else if (pose.pos) material.uniforms.uHeadlightPos.value.copy(pose.pos)
        if (hlExtra.dir) material.uniforms.uHeadlightDir.value.copy(hlExtra.dir).normalize()
        else if (pose.q) {
          _shipFwd.set(0, -0.052, -1).normalize().applyQuaternion(pose.q)
          material.uniforms.uHeadlightDir.value.copy(_shipFwd)
        }
      }
    } else {
      const intensity = Number.isFinite(hlExtra)
        ? hlExtra
        : (Number.isFinite(pose.headlight) ? pose.headlight : 0)
      material.uniforms.uHeadlightIntensity.value = intensity
      if (intensity > 0.01 && pose.pos && pose.q) {
        material.uniforms.uHeadlightPos.value.copy(pose.pos)
        _shipFwd.set(0, -0.052, -1).normalize().applyQuaternion(pose.q)
        material.uniforms.uHeadlightDir.value.copy(_shipFwd)
      }
    }

    if (extras && extras.shipPos) {
      material.uniforms.uShipPos.value.copy(extras.shipPos)
    } else if (pose.pos) {
      material.uniforms.uShipPos.value.copy(pose.pos)
    }

    if (extras && Number.isFinite(extras.engineGlow)) {
      material.uniforms.uEngineGlow.value = Math.max(0, extras.engineGlow)
    } else if (pose.pos) {
      const thr = Math.abs(pose.throttle || 0)
      const bst = pose.boost || 0
      const spd = clamp((pose.speed || 0) / 500, 0, 1)
      material.uniforms.uEngineGlow.value = clamp(0.28 + Math.max(thr * 0.55, bst * 1.05, spd * 0.35), 0, 1.35)
    } else {
      material.uniforms.uEngineGlow.value = 0
    }

    const camera = extras?.camera
    if (camera) {
      clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      frustum.setFromProjectionMatrix(clip)
    }
    const refPos = camera?.position || pose.pos
    for (const rec of uniqueBatchRecords) rec.instances.count = 0
    for (let i = 0; i < activeRocks.length; i++) {
      const { pos, r, spin, angles } = activeRocks[i]
      sphere.center.copy(pos)
      sphere.radius = r * 1.06
      if (camera && !frustum.intersectsSphere(sphere)) continue
      const d2 = refPos.distanceToSquared(pos)
      const rel2 = d2 / (r * r)
      const lod = selectRockLod(i, rel2)
      const rec = batchRecords[(i % 3) * lodCount + lod]
      const n = rec.instances.count++
      rec.metaArray[n * 2] = r
      rec.metaArray[n * 2 + 1] = seeds[i]
      _tempObj.position.copy(pos)
      _tempObj.rotation.set(angles[0] + time * spin, angles[1] - time * spin * 0.27, angles[2])
      _tempObj.scale.setScalar(r)
      _tempObj.updateMatrix()
      rec.instances.setMatrixAt(n, _tempObj.matrix)
    }
    for (const rec of uniqueBatchRecords) {
      rec.instances.visible = rec.instances.count > 0
      if (!rec.instances.visible) continue
      rec.metaAttr.needsUpdate = true
      rec.instances.instanceMatrix.needsUpdate = true
    }

    streaks(pose, time, extras?.reduced)
  }

  updateField.setScanWave = wave => {
    material.uniforms.uScanOrigin.value.copy(wave.uScanOrigin.value)
    material.uniforms.uScanRadius.value = wave.uScanRadius.value
    material.uniforms.uEchoBlend.value = wave.uEchoBlend.value
  }

  updateField.dispose = () => {
    for (let b = 0; b < uniqueBatchRecords.length; b++) {
      const rec = uniqueBatchRecords[b]
      scene.remove(rec.instances)
      rec.geo.dispose()
    }
    material.dispose()
    streaks.dispose()
  }

  return updateField
}
