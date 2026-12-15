import { Vector3 } from 'three'

// Single-source analytical heightfield for Nacre (Umbra Expanse's continuous navigable moon).
// Shared identically by CPU/worker swept landing physics and GPU CDLOD terrain mesh.
export const NACRE_SECTOR_ID = 'umbra'
export const NACRE_SECTOR_INDEX = 2
export const NACRE_CENTER = Object.freeze(new Vector3(-4200, 1450, -9600))
export const NACRE_RADIUS = 1600 // metres (credible bounded airless moon with curved horizon & canyon)
export const NACRE_ROT_SPEED = 0.0014 // rad/s around local +Y
export const NACRE_HANDOVER_ALT = 1800 // metres above mean radius where rotating moon frame activates
export const NACRE_SURFACE_GRAVITY = 1.62 // m/s^2 at mean surface radius
export const NACRE_SAFE_SLOPE_DEG = 14

// Authored landmark unit directions on Nacre's body-fixed sphere.
const RIM_DIR = new Vector3(0.32, 0.72, 0.616).normalize()
const BASIN_DIR = new Vector3(-0.36, 0.34, 0.869).normalize()

// Deterministic craters (unitDir, angularRadiusRad, depthM, rimHeightM)
const CRATERS = [
  { dir: new Vector3(0.18, 0.62, 0.763).normalize(), rad: 0.24, depth: 82, rim: 22 },
  { dir: new Vector3(-0.48, 0.55, 0.683).normalize(), rad: 0.19, depth: 64, rim: 18 },
  { dir: new Vector3(0.64, 0.36, 0.678).normalize(), rad: 0.21, depth: 70, rim: 19 },
  { dir: new Vector3(-0.15, -0.58, 0.801).normalize(), rad: 0.28, depth: 95, rim: 26 },
  { dir: new Vector3(0.76, -0.22, -0.611).normalize(), rad: 0.26, depth: 86, rim: 24 },
  { dir: new Vector3(-0.72, 0.14, -0.68).normalize(), rad: 0.22, depth: 72, rim: 20 },
  { dir: new Vector3(0.05, 0.94, 0.337).normalize(), rad: 0.15, depth: 48, rim: 14 },
  { dir: new Vector3(0.45, -0.45, 0.771).normalize(), rad: 0.14, depth: 44, rim: 13 }
]

const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x)
const smoothstep = (e0, e1, x) => {
  const t = clamp01((x - e0) / (e1 - e0))
  return t * t * (3 - 2 * t)
}

// Fast deterministic 3D value noise (zero external deps, identical in Node & browser).
function hash3(ix, iy, iz) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(iz, 2147483647)
  n = (n ^ (n >>> 13)) >>> 0
  n = Math.imul(n, 1274126177) >>> 0
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}

function noise3(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z)
  const fx = x - ix, fy = y - iy, fz = z - iz
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const uz = fz * fz * (3 - 2 * fz)
  const n000 = hash3(ix, iy, iz), n100 = hash3(ix + 1, iy, iz)
  const n010 = hash3(ix, iy + 1, iz), n110 = hash3(ix + 1, iy + 1, iz)
  const n001 = hash3(ix, iy, iz + 1), n101 = hash3(ix + 1, iy, iz + 1)
  const n011 = hash3(ix, iy + 1, iz + 1), n111 = hash3(ix + 1, iy + 1, iz + 1)
  const nx00 = n000 + (n100 - n000) * ux
  const nx10 = n010 + (n110 - n010) * ux
  const nx01 = n001 + (n101 - n001) * ux
  const nx11 = n011 + (n111 - n011) * ux
  const nxy0 = nx00 + (nx10 - nx00) * uy
  const nxy1 = nx01 + (nx11 - nx01) * uy
  return (nxy0 + (nxy1 - nxy0) * uz) * 2 - 1
}

function fbm(x, y, z) {
  let sum = 0, amp = 0.55, freq = 2.6
  for (let i = 0; i < 4; i++) {
    sum += noise3(x * freq, y * freq, z * freq) * amp
    freq *= 2.07
    amp *= 0.48
  }
  return sum
}

function ridged(x, y, z) {
  let sum = 0, amp = 0.5, freq = 3.2
  for (let i = 0; i < 3; i++) {
    const n = 1 - Math.abs(noise3(x * freq + 11.3, y * freq - 4.7, z * freq + 7.1))
    sum += n * n * amp
    freq *= 2.15
    amp *= 0.46
  }
  return sum
}

/**
 * Pure scalar elevation above NACRE_RADIUS in metres for a unit sphere direction (ux, uy, uz).
 */
export function sampleNacreHeight(ux, uy, uz) {
  let h = fbm(ux, uy, uz) * 58 + ridged(ux, uy, uz) * 44 - 16

  // Analytical impact craters with parabolic bowls and uplifted rims.
  for (let i = 0; i < CRATERS.length; i++) {
    const c = CRATERS[i]
    const dot = Math.max(-1, Math.min(1, ux * c.dir.x + uy * c.dir.y + uz * c.dir.z))
    const ang = Math.acos(dot)
    if (ang < c.rad * 1.45) {
      const q = ang / c.rad
      if (q < 1) {
        h -= c.depth * (1 - q * q) * (1 - q * q)
      }
      const rimBand = Math.exp(-Math.pow((q - 1.02) / 0.16, 2))
      h += c.rim * rimBand
    }
  }

  // Sculpted Shadow Basin: deep canyon trench below receiver horizon.
  const dotBasin = Math.max(-1, Math.min(1, ux * BASIN_DIR.x + uy * BASIN_DIR.y + uz * BASIN_DIR.z))
  const angBasin = Math.acos(dotBasin)
  if (angBasin < 0.22) {
    const floorBlend = 1 - smoothstep(0.032, 0.13, angBasin)
    const wallBlend = smoothstep(0.09, 0.16, angBasin) * (1 - smoothstep(0.16, 0.22, angBasin))
    const basinFloor = -112
    h = h * (1 - floorBlend) + basinFloor * floorBlend + wallBlend * 34
  }

  // Sculpted Rim Observatory plateau: wide flat mesa pad (slope < 0.5 deg) at +42 m elevation.
  const dotRim = Math.max(-1, Math.min(1, ux * RIM_DIR.x + uy * RIM_DIR.y + uz * RIM_DIR.z))
  const angRim = Math.acos(dotRim)
  if (angRim < 0.11) {
    const padFlat = 1 - smoothstep(0.036, 0.088, angRim)
    h = h * (1 - padFlat) + 42 * padFlat
  }

  return h
}

const _t1 = new Vector3()
const _t2 = new Vector3()
const _p0 = new Vector3()
const _p1 = new Vector3()
const _p2 = new Vector3()
const _uVec = new Vector3()
const _e1 = new Vector3()
const _e2 = new Vector3()

/**
 * Full analytical surface query at unit direction u (in Nacre body-fixed frame).
 * Returns { heightM, radiusM, normal: Vector3, slopeDeg, biome, padId }.
 * Pass an optional `outNormal` Vector3 to avoid allocating a new normal vector.
 */
export function sampleNacreSurface(unitDir, outNormal = null) {
  const len = unitDir.length() || 1
  const ux = unitDir.x / len
  const uy = unitDir.y / len
  const uz = unitDir.z / len
  const h0 = sampleNacreHeight(ux, uy, uz)
  const r0 = NACRE_RADIUS + h0

  // Finite-difference tangent plane normal in body-fixed coordinates.
  if (Math.abs(uy) < 0.9) _t1.set(-uz, 0, ux).normalize()
  else _t1.set(1, 0, 0)
  _uVec.set(ux, uy, uz)
  _t2.crossVectors(_uVec, _t1).normalize()

  const eps = 0.0008 // ~1.28 m angular step on 1600 m moon
  const u1x = ux + _t1.x * eps, u1y = uy + _t1.y * eps, u1z = uz + _t1.z * eps
  const l1 = Math.hypot(u1x, u1y, u1z)
  const r1 = NACRE_RADIUS + sampleNacreHeight(u1x / l1, u1y / l1, u1z / l1)

  const u2x = ux + _t2.x * eps, u2y = uy + _t2.y * eps, u2z = uz + _t2.z * eps
  const l2 = Math.hypot(u2x, u2y, u2z)
  const r2 = NACRE_RADIUS + sampleNacreHeight(u2x / l2, u2y / l2, u2z / l2)

  _p0.set(ux * r0, uy * r0, uz * r0)
  _p1.set((u1x / l1) * r1, (u1y / l1) * r1, (u1z / l1) * r1)
  _p2.set((u2x / l2) * r2, (u2y / l2) * r2, (u2z / l2) * r2)

  _e1.subVectors(_p1, _p0)
  _e2.subVectors(_p2, _p0)
  const normal = (outNormal || new Vector3()).crossVectors(_e1, _e2).normalize()
  if (normal.x * ux + normal.y * uy + normal.z * uz < 0) normal.negate()

  const cosSlope = Math.max(-1, Math.min(1, normal.x * ux + normal.y * uy + normal.z * uz))
  const slopeDeg = Math.acos(cosSlope) * (180 / Math.PI)

  const angRim = Math.acos(Math.max(-1, Math.min(1, ux * RIM_DIR.x + uy * RIM_DIR.y + uz * RIM_DIR.z)))
  const angBasin = Math.acos(Math.max(-1, Math.min(1, ux * BASIN_DIR.x + uy * BASIN_DIR.y + uz * BASIN_DIR.z)))
  let biome = 'regolith'
  let padId = null
  if (angRim < 0.045) {
    biome = 'rim-pad'
    padId = 'rim-pad'
  } else if (angBasin < 0.08) {
    biome = 'shadow-basin'
    padId = angBasin < 0.036 ? 'shadow-basin' : null
  }

  return { heightM: h0, radiusM: r0, normal, slopeDeg, biome, padId }
}

/**
 * Transforms between Nacre body-fixed local coordinates and Umbra sector coordinates at time `t`.
 */
export function nacreLocalToSector(localPos, timeSec, out = new Vector3()) {
  const ang = timeSec * NACRE_ROT_SPEED
  const c = Math.cos(ang), s = Math.sin(ang)
  const rx = localPos.x * c + localPos.z * s
  const rz = -localPos.x * s + localPos.z * c
  return out.set(NACRE_CENTER.x + rx, NACRE_CENTER.y + localPos.y, NACRE_CENTER.z + rz)
}

export function sectorToNacreLocal(sectorPos, timeSec, out = new Vector3()) {
  const dx = sectorPos.x - NACRE_CENTER.x
  const dy = sectorPos.y - NACRE_CENTER.y
  const dz = sectorPos.z - NACRE_CENTER.z
  const ang = -timeSec * NACRE_ROT_SPEED
  const c = Math.cos(ang), s = Math.sin(ang)
  return out.set(dx * c + dz * s, dy, -dx * s + dz * c)
}

// Resolved physical surface and orbital anchors computed directly from sampleNacreSurface().
const rimSurf = sampleNacreSurface(RIM_DIR)
const basinSurf = sampleNacreSurface(BASIN_DIR)

export const NACRE_ANCHORS = Object.freeze({
  'rim-pad': Object.freeze({
    id: 'rim-pad',
    name: 'Rim Observatory Pad',
    unitDir: RIM_DIR.clone(),
    localPos: RIM_DIR.clone().multiplyScalar(rimSurf.radiusM),
    radiusM: rimSurf.radiusM,
    slopeDeg: rimSurf.slopeDeg,
    padRadiusM: 48
  }),
  'shadow-basin': Object.freeze({
    id: 'shadow-basin',
    name: 'Shadow Basin Floor',
    unitDir: BASIN_DIR.clone(),
    localPos: BASIN_DIR.clone().multiplyScalar(basinSurf.radiusM),
    radiusM: basinSurf.radiusM,
    slopeDeg: basinSurf.slopeDeg,
    padRadiusM: 44
  }),
  'orbital-depot': Object.freeze({
    id: 'orbital-depot',
    name: 'Cairn Descent Depot',
    unitDir: RIM_DIR.clone(),
    localPos: RIM_DIR.clone().multiplyScalar(NACRE_RADIUS + 1350),
    radiusM: NACRE_RADIUS + 1350,
    slopeDeg: 0,
    padRadiusM: 80
  })
})
