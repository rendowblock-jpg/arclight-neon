import * as THREE from 'three'
import { getPBRTexturesSync } from './pbr-textures.js'

// Shared aerospace palette aligned with Arclight 07 & Orbital Transit Gates.
const C_PEARL = 0xf2f0e4
const C_CHALK = 0xd9d8cb
const C_ALLOY = 0x9aa5ac
const C_TITAN = 0x677682
const C_IRON = 0x374654
const C_CARBON = 0x1c232c
const C_SHADOW = 0x10151d
const C_ORANGE = 0xff8c18
const C_AMBER = 0xffb63b
const C_BRONZE = 0x7a542c
const C_GOLD_FOIL = 0xd49a3a
const C_CYAN = 0x45edff
const C_ICE = 0xd8ffff
const C_RED = 0xff4628

const _tmpColor = new THREE.Color()
const _vA = new THREE.Vector3()
const _vB = new THREE.Vector3()
const _vDir = new THREE.Vector3()
const _vU = new THREE.Vector3()
const _vV = new THREE.Vector3()
const _vUp = new THREE.Vector3(0, 1, 0)
const _vAlt = new THREE.Vector3(1, 0, 0)
const _scratchObj = new THREE.Object3D()
const _scratchPos = new THREE.Vector3()
const _scratchFwd = new THREE.Vector3()
const _scratchRight = new THREE.Vector3()
const _scratchUp = new THREE.Vector3()
const _scratchQuat = new THREE.Quaternion()
const _scratchMat = new THREE.Matrix4()
const _zeroVec = new THREE.Vector3()

/**
 * Lightweight indexed geometry batcher for hard-surface procedural megastructures.
 * Splits face normals cleanly so chamfered armor, trusses and dishes read machined.
 */
function createBatch() {
  const positions = []
  const colors = []
  const habitable = []
  const indices = []

  function pushVert(x, y, z, r, g, b, hab) {
    positions.push(x, y, z)
    colors.push(r, g, b)
    habitable.push(hab)
  }

  function face(pts, hex, shade = 1, hab = 0) {
    _tmpColor.setHex(hex).multiplyScalar(shade)
    const r = _tmpColor.r, g = _tmpColor.g, b = _tmpColor.b
    const base = positions.length / 3
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i]
      pushVert(p[0], p[1], p[2], r, g, b, hab)
      if (i > 1) indices.push(base, base + i - 1, base + i)
    }
  }

  function box(cx, cy, cz, sx, sy, sz, hex, shade = 1, hab = null) {
    const isHab = hab !== null ? hab : (Math.min(sx, sz) >= 3.5 && sy >= 4.0 && Math.max(sx, sz) >= 9.0 ? 1 : 0)
    const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5
    const x0 = cx - hx, x1 = cx + hx
    const y0 = cy - hy, y1 = cy + hy
    const z0 = cz - hz, z1 = cz + hz
    // +Y top, -Y bottom, +Z front, -Z back, +X right, -X left
    face([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], hex, shade * 1.0, 0)
    face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], hex, shade * 0.58, 0)
    face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], hex, shade * 0.88, isHab)
    face([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], hex, shade * 0.72, isHab)
    face([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], hex, shade * 0.84, isHab)
    face([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], hex, shade * 0.76, isHab)
  }

  function beam(a, b, radius, hex, sides = 4, shade = 1) {
    _vA.set(a[0], a[1], a[2])
    _vB.set(b[0], b[1], b[2])
    _vDir.subVectors(_vB, _vA)
    const len = _vDir.length()
    if (len < 1e-4) return
    _vDir.divideScalar(len)
    const ref = Math.abs(_vDir.y) < 0.92 ? _vUp : _vAlt
    _vU.crossVectors(_vDir, ref).normalize()
    _vV.crossVectors(_vDir, _vU).normalize()

    const ringA = []
    const ringB = []
    for (let i = 0; i < sides; i++) {
      const ang = (i / sides) * Math.PI * 2 + Math.PI / sides
      const ca = Math.cos(ang) * radius
      const sa = Math.sin(ang) * radius
      const ox = _vU.x * ca + _vV.x * sa
      const oy = _vU.y * ca + _vV.y * sa
      const oz = _vU.z * ca + _vV.z * sa
      ringA.push([a[0] + ox, a[1] + oy, a[2] + oz])
      ringB.push([b[0] + ox, b[1] + oy, b[2] + oz])
    }
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides
      const s = shade * (0.72 + 0.28 * ((i % 2 === 0) ? 1 : 0.65))
      face([ringA[i], ringA[j], ringB[j], ringB[i]], hex, s)
    }
  }

  function cylinder(cx, cy, cz, r0, r1, height, segments, hex, axis = 'y', cap = true, shade = 1, hab = null) {
    const isHab = hab !== null ? hab : (Math.max(r0, r1) >= 12.0 && height >= 10.0 ? 1 : 0)
    const half = height * 0.5
    const bot = []
    const top = []
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2
      const c = Math.cos(a), s = Math.sin(a)
      if (axis === 'y') {
        bot.push([cx + c * r0, cy - half, cz - s * r0])
        top.push([cx + c * r1, cy + half, cz - s * r1])
      } else if (axis === 'z') {
        bot.push([cx + c * r0, cy + s * r0, cz - half])
        top.push([cx + c * r1, cy + s * r1, cz + half])
      } else {
        bot.push([cx - half, cy + c * r0, cz + s * r0])
        top.push([cx + half, cy + c * r1, cz + s * r1])
      }
    }
    for (let i = 0; i < segments; i++) {
      const j = (i + 1) % segments
      const s = shade * (0.74 + 0.26 * Math.sin((i / segments) * Math.PI))
      face([bot[i], bot[j], top[j], top[i]], hex, s, isHab)
    }
    if (cap) {
      if (r0 > 1e-4) face([...bot].reverse(), hex, shade * 0.62, 0)
      if (r1 > 1e-4) face(top, hex, shade * 0.94, 0)
    }
  }

  function ring(cx, cy, cz, rIn, rOut, halfThick, segments, hex, axis = 'y', shade = 1, hab = null) {
    const isHab = hab !== null ? hab : ((rOut - rIn) >= 3.5 && halfThick >= 2.0 ? 1 : 0)
    const innerTop = [], outerTop = [], innerBot = [], outerBot = []
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2
      const c = Math.cos(a), s = Math.sin(a)
      if (axis === 'y') {
        innerTop.push([cx + c * rIn, cy + halfThick, cz - s * rIn])
        outerTop.push([cx + c * rOut, cy + halfThick, cz - s * rOut])
        innerBot.push([cx + c * rIn, cy - halfThick, cz - s * rIn])
        outerBot.push([cx + c * rOut, cy - halfThick, cz - s * rOut])
      } else {
        innerTop.push([cx + c * rIn, cy + s * rIn, cz + halfThick])
        outerTop.push([cx + c * rOut, cy + s * rOut, cz + halfThick])
        innerBot.push([cx + c * rIn, cy + s * rIn, cz - halfThick])
        outerBot.push([cx + c * rOut, cy + s * rOut, cz - halfThick])
      }
    }
    for (let i = 0; i < segments; i++) {
      const j = (i + 1) % segments
      face([innerTop[i], outerTop[i], outerTop[j], innerTop[j]], hex, shade * 0.96, 0)
      face([outerBot[i], innerBot[i], innerBot[j], outerBot[j]], hex, shade * 0.62, 0)
      face([outerBot[i], outerBot[j], outerTop[j], outerTop[i]], hex, shade * 0.85, isHab)
      face([innerTop[i], innerTop[j], innerBot[j], innerBot[i]], hex, shade * 0.70, isHab)
    }
  }

  // Solid segmented parabolic dish oriented toward dirY (-1 nadir or +1 zenith),
  // with closed triangle-fan apex, offset backing shell, and outer rim skirt (zero center hole or Z-fighting).
  function dish(cx, cy, cz, radius, depth, radialSegs, ringSteps, hex, rimHex, dirY = -1, thick = 0.45) {
    const signY = dirY >= 0 ? 1 : -1
    const apexF = [cx, cy, cz]
    const apexB = [cx, cy - signY * thick, cz]
    const ringsF = []
    const ringsB = []
    for (let s = 1; s <= ringSteps; s++) {
      const frac = s / ringSteps
      const r = frac * radius
      const yF = cy + signY * frac * frac * depth
      const yB = yF - signY * thick
      const ptsF = []
      const ptsB = []
      for (let i = 0; i < radialSegs; i++) {
        const a = (i / radialSegs) * Math.PI * 2
        const px = cx + Math.cos(a) * r
        const pz = cz + Math.sin(a) * r
        ptsF.push([px, yF, pz])
        ptsB.push([px, yB, pz])
      }
      ringsF.push(ptsF)
      ringsB.push(ptsB)
    }

    // Center triangle fan (s = 0 -> 1)
    const fanCol = ringSteps <= 1 ? rimHex : hex
    for (let i = 0; i < radialSegs; i++) {
      const j = (i + 1) % radialSegs
      if (signY < 0) {
        face([apexF, ringsF[0][i], ringsF[0][j]], fanCol, 0.72)
        face([apexB, ringsB[0][j], ringsB[0][i]], C_IRON, 0.52)
      } else {
        face([apexF, ringsF[0][j], ringsF[0][i]], fanCol, 0.72)
        face([apexB, ringsB[0][i], ringsB[0][j]], C_IRON, 0.52)
      }
    }

    // Concentric parabolic ring bands (s = 1 -> ringSteps)
    for (let s = 0; s < ringSteps - 1; s++) {
      const col = s === ringSteps - 2 ? rimHex : hex
      const sh = 0.72 + 0.25 * ((s + 1) / ringSteps)
      for (let i = 0; i < radialSegs; i++) {
        const j = (i + 1) % radialSegs
        if (signY < 0) {
          face([ringsF[s][i], ringsF[s + 1][i], ringsF[s + 1][j], ringsF[s][j]], col, sh)
          face([ringsB[s][j], ringsB[s + 1][j], ringsB[s + 1][i], ringsB[s][i]], C_IRON, sh * 0.72)
        } else {
          face([ringsF[s][j], ringsF[s + 1][j], ringsF[s + 1][i], ringsF[s][i]], col, sh)
          face([ringsB[s][i], ringsB[s + 1][i], ringsB[s + 1][j], ringsB[s][j]], C_IRON, sh * 0.72)
        }
      }
    }

    // Closed outer rim skirt joining front parabolic rim to offset structural backing
    const outerF = ringsF[ringSteps - 1]
    const outerB = ringsB[ringSteps - 1]
    for (let i = 0; i < radialSegs; i++) {
      const j = (i + 1) % radialSegs
      if (signY < 0) {
        face([outerF[i], outerB[i], outerB[j], outerF[j]], rimHex, 0.86)
      } else {
        face([outerF[i], outerF[j], outerB[j], outerB[i]], rimHex, 0.86)
      }
    }
  }

  function raw() {
    return { positions, colors, habitable, indices }
  }

  function toGeometry(computeNormals = true, spinSlot = 0) {
    const geo = new THREE.BufferGeometry()
    geo.setIndex(indices)
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    geo.setAttribute('aHabitable', new THREE.Float32BufferAttribute(habitable, 1))
    const spinArr = new Float32Array(positions.length / 3)
    if (spinSlot) spinArr.fill(spinSlot)
    geo.setAttribute('aSpinSlot', new THREE.BufferAttribute(spinArr, 1))
    if (computeNormals) geo.computeVertexNormals()
    geo.computeBoundingSphere()
    return geo
  }

  return { face, box, beam, cylinder, ring, dish, raw, toGeometry }
}

// Merge static station hull + rotating rings/drums/dishes into 1 single draw call via GPU vertex spin.
function mergeStationHullBatches(parts) {
  let totalPos = 0, totalCol = 0, totalHab = 0, totalIdx = 0
  const raws = parts.map(pt => {
    const r = pt.batch.raw()
    totalPos += r.positions.length
    totalCol += r.colors.length
    totalHab += r.habitable.length
    totalIdx += r.indices.length
    return { raw: r, spinSlot: pt.spinSlot || 0 }
  })
  const pos = new Float32Array(totalPos)
  const col = new Float32Array(totalCol)
  const hab = new Float32Array(totalHab)
  const spin = new Float32Array(totalHab)
  const idx = new Uint32Array(totalIdx)
  let pOff = 0, cOff = 0, hOff = 0, iOff = 0
  for (let pIdx = 0; pIdx < raws.length; pIdx++) {
    const { raw, spinSlot } = raws[pIdx]
    const vCount = raw.habitable.length
    pos.set(raw.positions, pOff)
    col.set(raw.colors, cOff)
    hab.set(raw.habitable, hOff)
    if (spinSlot) spin.fill(spinSlot, hOff, hOff + vCount)
    for (let k = 0; k < raw.indices.length; k++) idx[iOff + k] = raw.indices[k] + hOff
    pOff += raw.positions.length
    cOff += raw.colors.length
    hOff += vCount
    iOff += raw.indices.length
  }
  const geo = new THREE.BufferGeometry()
  geo.setIndex(new THREE.BufferAttribute(idx, 1))
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  geo.setAttribute('aHabitable', new THREE.BufferAttribute(hab, 1))
  geo.setAttribute('aSpinSlot', new THREE.BufferAttribute(spin, 1))
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  return geo
}

/**
 * Additive holographic approach & sequential runway strobe batcher.
 * Kind 0: sequential inward rabbit lights (phase 0..1)
 * Kind 1: holographic alignment chevrons
 * Kind 2: steady pulsing warning beacon flares / telemetry beam
 */
function createApproachFxBatch() {
  const positions = []
  const colors = []
  const uvs = []
  const meta = [] // (phase, kind)
  const indices = []

  function quad(pts, hex, phase, kind, uvCoords = [[0, 0], [1, 0], [1, 1], [0, 1]]) {
    _tmpColor.setHex(hex)
    const base = positions.length / 3
    for (let i = 0; i < 4; i++) {
      const p = pts[i]
      positions.push(p[0], p[1], p[2])
      colors.push(_tmpColor.r, _tmpColor.g, _tmpColor.b)
      uvs.push(uvCoords[i][0], uvCoords[i][1])
      meta.push(phase, kind)
    }
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3)
  }

  // Add a crossed 3D glow quad for omni-directional runway rabbit lights & beacons.
  function strobe(cx, cy, cz, size, hex, phase, kind = 0) {
    const s = size
    quad(
      [[cx - s, cy - s, cz], [cx + s, cy - s, cz], [cx + s, cy + s, cz], [cx - s, cy + s, cz]],
      hex, phase, kind
    )
    quad(
      [[cx, cy - s, cz - s], [cx, cy - s, cz + s], [cx, cy + s, cz + s], [cx, cy + s, cz - s]],
      hex, phase, kind
    )
    quad(
      [[cx - s, cy, cz - s], [cx + s, cy, cz - s], [cx + s, cy, cz + s], [cx - s, cy, cz + s]],
      hex, phase, kind
    )
  }

  // Holographic V-chevron alignment bracket in the XY plane at given Z.
  function chevron(cx, cy, cz, halfW, halfH, thick, hex, phase) {
    // Upper-left & upper-right angled arms + lower mirrored bracket
    for (const sy of [1, -1]) {
      const yTop = cy + sy * halfH
      const yMid = cy + sy * (halfH * 0.42)
      const yIn = yTop - sy * thick
      const yMidIn = yMid - sy * thick
      // Left leg
      quad(
        [[cx - halfW, yMid, cz], [cx - halfW * 0.18, yTop, cz], [cx - halfW * 0.18, yIn, cz], [cx - halfW, yMidIn, cz]],
        hex, phase, 1
      )
      // Right leg
      quad(
        [[cx + halfW * 0.18, yTop, cz], [cx + halfW, yMid, cz], [cx + halfW, yMidIn, cz], [cx + halfW * 0.18, yIn, cz]],
        hex, phase, 1
      )
    }
  }

  function finish() {
    const geo = new THREE.BufferGeometry()
    geo.setIndex(indices)
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
    geo.setAttribute('aMeta', new THREE.Float32BufferAttribute(meta, 2))
    geo.computeBoundingSphere()

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      toneMapped: false,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 1.0 },
        uTint: { value: new THREE.Color(1, 1, 1) }
      },
      vertexShader: `
        attribute vec3 color;
        attribute vec2 aMeta;
        varying vec3 vColor;
        varying vec2 vUv;
        varying vec2 vMeta;
        void main() {
          vColor = color;
          vUv = uv;
          vMeta = aMeta;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uIntensity;
        uniform vec3 uTint;
        varying vec3 vColor;
        varying vec2 vUv;
        varying vec2 vMeta;

        void main() {
          float phase = vMeta.x;
          float kind = vMeta.y;
          float alpha = 0.0;
          vec3 col = vColor;

          if (kind < 0.5) {
            // Sequential runway rabbit pulse flowing inward toward the berth.
            vec2 p = vUv * 2.0 - 1.0;
            float r2 = dot(p, p);
            float core = exp(-r2 * 6.2) + 0.35 * exp(-r2 * 1.9);
            float wave = fract(phase + uTime * 0.62);
            float wDist = (wave - 0.5) * 6.0;
            float pulse = exp(-(wDist * wDist));
            float baseGlow = 0.24 + 1.38 * pulse;
            alpha = core * baseGlow * uIntensity;
            col *= (1.05 + 0.65 * pulse);
          } else if (kind < 1.5) {
            // Refined volumetric holographic approach chevrons (sharp laser core + delicate translucent halo + tapered tips).
            float edge = clamp(1.0 - abs(vUv.y * 2.0 - 1.0), 0.0, 1.0);
            float endFade = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
            float coreLine = pow(max(edge, 1e-4), 3.4);
            float haloLine = pow(max(edge, 1e-4), 1.25) * 0.22;
            float wave = fract(phase + uTime * 0.44);
            float sDist = (wave - 0.5) * 4.2;
            float sweep = 0.36 + 0.96 * exp(-(sDist * sDist));
            float scanline = 0.86 + 0.14 * sin(vUv.x * 46.0 - uTime * 6.5);
            alpha = (coreLine * 0.82 + haloLine) * endFade * sweep * scanline * 0.76 * uIntensity;
            col = mix(col, vec3(0.88, 0.98, 1.0), coreLine * 0.42) * (1.05 + 0.42 * sweep);
          } else if (kind < 2.5) {
            // Steady pulsing warning beacon flare.
            vec2 p = vUv * 2.0 - 1.0;
            float r2 = dot(p, p);
            float flare = exp(-r2 * 4.8);
            float sBlink = max(0.5 + 0.5 * sin(uTime * 2.6 + phase * 6.2831), 1e-4);
            float blink = 0.38 + 0.62 * pow(sBlink, 5.0);
            alpha = flare * blink * uIntensity;
            col *= (1.15 + 0.55 * blink);
          } else {
            // Smooth conical downward telemetry beam with travelling scanline data pulses.
            float across = abs(vUv.x * 2.0 - 1.0);
            float along = clamp(vUv.y, 0.0, 1.0);
            float radialCore = exp(-across * across * 6.5);
            float radialEdge = smoothstep(1.0, 0.12, across);
            float axialFade = smoothstep(0.0, 0.04, along) * pow(max(1.0 - along, 1e-4), 1.45);
            float pulseWave = fract(along * 3.5 - uTime * 0.55 + phase);
            float pDist = (pulseWave - 0.5) * 7.5;
            float dataPulse = exp(-(pDist * pDist));
            float scanline = 0.82 + 0.18 * sin(along * 78.0 - uTime * 9.5);
            float beam = (radialCore * 0.65 + radialEdge * 0.24) * axialFade;
            alpha = beam * (0.42 + 0.68 * dataPulse) * scanline * 0.62 * uIntensity;
            col = mix(col, vec3(0.84, 0.99, 1.0), radialCore * (0.35 + 0.45 * dataPulse));
          }

          if (alpha < 0.004) discard;
          gl_FragColor = vec4(col * uTint * alpha, alpha);
        }
      `
    })

    const mesh = new THREE.Mesh(geo, mat)
    mesh.frustumCulled = true
    return mesh
  }

  return { quad, strobe, chevron, finish }
}

function createDroneGeometry() {
  const b = createBatch()
  // Compact 3.4 m industrial orbital maintenance drone (high-vis orange/pearl chassis + sensor eye)
  b.box(0, 0, 0, 1.9, 1.05, 2.5, C_ORANGE)
  b.box(0, 0.55, -0.1, 1.35, 0.42, 1.7, C_PEARL)
  b.box(0, -0.45, 0.2, 2.5, 0.35, 0.75, C_CARBON)
  // Twin manipulator arms & worklamp snout
  b.box(-1.05, -0.25, -1.25, 0.28, 0.28, 1.3, C_ALLOY)
  b.box(1.05, -0.25, -1.25, 0.28, 0.28, 1.3, C_ALLOY)
  b.box(0, 0.05, -1.32, 0.65, 0.4, 0.26, C_CYAN, 1.35)
  return b.toGeometry()
}

// Shared live searchlight uniforms for optional close-range station hull illumination.
const _stationSearchlightUniforms = {
  uStationScan: { value: new THREE.Vector4(0, 0, 0, 0) },
  uStationScanGain: { value: 0 },
  uSearchlightPos: { value: new THREE.Vector3() },
  uSearchlightDir: { value: new THREE.Vector3(0, 0, -1) },
  uSearchlightIntensity: { value: 0 }
}

function setStationScanWave(scan) {
  const origin = scan?.uScanOrigin?.value
  const radius = scan?.uScanRadius?.value
  const gain = origin && radius > 5 ? scan.uEchoBlend?.value || 0 : 0
  _stationSearchlightUniforms.uStationScanGain.value = gain
  if (gain > 0) {
    _stationSearchlightUniforms.uStationScan.value.set(origin.x, origin.y, origin.z, radius)
  }
}

/**
 * Optional hook to drive ship searchlight response across orbital station hulls.
 * Zero per-frame allocations; safe to omit when standard orbital lighting suffices.
 */
export function setStationSearchlight(pos, dir, intensity = 0) {
  if (pos) {
    if (Array.isArray(pos)) _stationSearchlightUniforms.uSearchlightPos.value.set(pos[0], pos[1], pos[2])
    else _stationSearchlightUniforms.uSearchlightPos.value.copy(pos)
  }
  if (dir) {
    if (Array.isArray(dir)) _stationSearchlightUniforms.uSearchlightDir.value.set(dir[0], dir[1], dir[2]).normalize()
    else _stationSearchlightUniforms.uSearchlightDir.value.copy(dir).normalize()
  }
  _stationSearchlightUniforms.uSearchlightIntensity.value = Math.max(0, Number.isFinite(intensity) ? intensity : 0)
}

const STATION_HULL_PARS_FRAG = /* glsl */ `
uniform sampler2D uHullAlbedo;
uniform sampler2D uHullNrm;
uniform vec4 uStationScan;
uniform float uStationScanGain;
uniform float uPanelScale;
uniform float uEnableWindows;
uniform vec3 uSearchlightPos;
uniform vec3 uSearchlightDir;
uniform float uSearchlightIntensity;
varying vec3 vHullObjPos;
varying vec3 vHullObjNormal;
varying vec3 vHullWorldPos;
varying vec3 vHullAxisX;
varying vec3 vHullAxisY;
varying vec3 vHullAxisZ;
varying float vHullHabitable;

float stHash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

// Sleek monumental habitable micro-window strips (warm crew decks & cool cyan ops-bays).
vec3 stEvalWindows(
  vec2 uv,
  float innerPlate,
  float fw,
  float seedOff,
  out float glassMask,
  out float frameMask
) {
  vec2 wGrid = vec2(uv.x / 1.45, uv.y / 3.4);
  vec2 wCell = floor(wGrid);
  vec2 wF = fract(wGrid);

  // Continuous horizontal observation ribbons (8-window deck sections) alternating with solid armor.
  float bayGroup = floor(wCell.x / 8.0);
  float deckHash = stHash21(vec2(wCell.y * 1.9 + seedOff * 9.1, bayGroup * 2.7 + seedOff * 3.7));
  float hasDeck = step(0.44, deckHash);

  float aaX = clamp(fw / 1.45, 0.012, 0.24);
  float aaY = clamp(fw / 3.4, 0.010, 0.20);
  float distFade = 1.0 - smoothstep(5.5, 16.0, fw);

  // Dark anodized viewport frame surround.
  float fx = smoothstep(0.08 - aaX, 0.08 + aaX, wF.x) * (1.0 - smoothstep(0.92 - aaX, 0.92 + aaX, wF.x));
  float fy = smoothstep(0.40 - aaY, 0.40 + aaY, wF.y) * (1.0 - smoothstep(0.61 - aaY, 0.61 + aaY, wF.y));
  frameMask = fx * fy * hasDeck * innerPlate * distFade;

  // Slender panoramic viewport slit (0.44 m tall x 1.13 m wide).
  float mx = smoothstep(0.11 - aaX, 0.11 + aaX, wF.x) * (1.0 - smoothstep(0.89 - aaX, 0.89 + aaX, wF.x));
  float my = smoothstep(0.44 - aaY, 0.44 + aaY, wF.y) * (1.0 - smoothstep(0.57 - aaY, 0.57 + aaY, wF.y));
  float pane = mx * my * hasDeck * innerPlate * distFade;
  glassMask = pane;

  float winH = stHash21(wCell + vec2(seedOff * 41.3, 13.7));
  float isLit = smoothstep(0.32, 0.38, winH);
  float isOps = step(0.72, winH);
  float lumVar = 0.72 + 0.46 * stHash21(wCell + vec2(71.3, seedOff * 19.1));

  // Subtle recessed interior ceiling falloff inside each viewport slit.
  float roomGrad = 0.80 + 0.26 * sin(clamp((wF.x - 0.11) / 0.78, 0.0, 1.0) * 3.14159);
  vec3 warmDeck = vec3(1.22, 0.76, 0.30);
  vec3 opsBay = vec3(0.34, 0.94, 1.24);
  return mix(warmDeck, opsBay, isOps) * (pane * isLit * lumVar * roomGrad);
}

// NaN-safe Mikkelsen screen-space height-to-normal bevel perturbation for recessed viewport frames.
vec3 stPerturbNormal(vec3 viewPos, vec3 surfNorm, float h) {
  vec3 vSigmaX = dFdx(viewPos);
  vec3 vSigmaY = dFdy(viewPos);
  vec3 R1 = cross(vSigmaY, surfNorm);
  vec3 R2 = cross(surfNorm, vSigmaX);
  float fDet = dot(vSigmaX, R1);
  float absDet = abs(fDet);
  if (absDet < 1e-10) return surfNorm;
  float dHdx = dFdx(h);
  float dHdy = dFdy(h);
  vec3 vGrad = sign(fDet) * (dHdx * R1 + dHdy * R2);
  float maxGrad = absDet * 0.82;
  float gradLen = length(vGrad);
  if (gradLen > maxGrad) vGrad *= maxGrad / gradLen;
  return normalize(absDet * surfNorm - vGrad);
}
`

function makeHullMaterial(roughness = 0.48, metalness = 0.54, opts = {}) {
  const enableWindows = opts.windows !== false
  const panelScale = Number.isFinite(opts.panelScale) ? opts.panelScale : 1.0
  const cacheKey = `arclight-station-hull-v7-${enableWindows ? 1 : 0}-${panelScale.toFixed(2)}`
  const spinAngles = new THREE.Vector4(0, 0, 0, 0)
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness,
    metalness,
    envMapIntensity: 1.24
  })
  mat.userData.spinAngles = spinAngles
  mat.customProgramCacheKey = () => cacheKey
  mat.onBeforeCompile = shader => {
    const pbr = getPBRTexturesSync()
    shader.uniforms.uHullAlbedo = { value: pbr.stationHullAlbedo }
    shader.uniforms.uHullNrm = { value: pbr.stationHullNrm }
    shader.uniforms.uStationScan = _stationSearchlightUniforms.uStationScan
    shader.uniforms.uStationScanGain = _stationSearchlightUniforms.uStationScanGain
    shader.uniforms.uPanelScale = { value: panelScale }
    shader.uniforms.uEnableWindows = { value: enableWindows ? 1.0 : 0.0 }
    shader.uniforms.uSearchlightPos = _stationSearchlightUniforms.uSearchlightPos
    shader.uniforms.uSearchlightDir = _stationSearchlightUniforms.uSearchlightDir
    shader.uniforms.uSearchlightIntensity = _stationSearchlightUniforms.uSearchlightIntensity
    shader.uniforms.uSpinAngles = { value: spinAngles }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', /* glsl */ `
        #include <common>
        attribute float aHabitable;
        attribute float aSpinSlot;
        uniform vec4 uSpinAngles;
        varying vec3 vHullObjPos;
        varying vec3 vHullObjNormal;
        varying vec3 vHullWorldPos;
        varying vec3 vHullAxisX;
        varying vec3 vHullAxisY;
        varying vec3 vHullAxisZ;
        varying float vHullHabitable;
        mat3 stRotY(float a) {
          float c = cos(a), s = sin(a);
          return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c);
        }
        mat3 stRotX(float a) {
          float c = cos(a), s = sin(a);
          return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c);
        }
      `)
      .replace('#include <beginnormal_vertex>', /* glsl */ `
        #include <beginnormal_vertex>
        vec3 stRawObjNormal = objectNormal;
        mat3 stSpinM = mat3(1.0);
        if (aSpinSlot > 0.5) {
          if (aSpinSlot < 1.5) stSpinM = stRotY(uSpinAngles.x);
          else if (aSpinSlot < 2.5) stSpinM = stRotY(uSpinAngles.y);
          else if (aSpinSlot < 3.5) stSpinM = stRotX(uSpinAngles.z);
          else stSpinM = stRotY(uSpinAngles.w);
          objectNormal = stSpinM * objectNormal;
        }
      `)
      .replace('#include <begin_vertex>', /* glsl */ `
        #include <begin_vertex>
        vHullObjPos = position;
        float stObjNLen = length(stRawObjNormal);
        vHullObjNormal = stObjNLen > 1e-4 ? stRawObjNormal / stObjNLen : vec3(0.0, 1.0, 0.0);
        vHullHabitable = aHabitable;
        if (aSpinSlot > 0.5) {
          transformed = stSpinM * transformed;
        }
        mat3 stObjToView = normalMatrix * stSpinM;
        vec4 stWp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          mat3 stInstM = mat3(instanceMatrix);
          stInstM[0] /= max(dot(stInstM[0], stInstM[0]), 1e-6);
          stInstM[1] /= max(dot(stInstM[1], stInstM[1]), 1e-6);
          stInstM[2] /= max(dot(stInstM[2], stInstM[2]), 1e-6);
          stObjToView = normalMatrix * stInstM;
          stWp = instanceMatrix * stWp;
        #endif
        vHullAxisX = stObjToView[0];
        vHullAxisY = stObjToView[1];
        vHullAxisZ = stObjToView[2];
        stWp = modelMatrix * stWp;
        vHullWorldPos = stWp.xyz;
      `)

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${STATION_HULL_PARS_FRAG}`)
      .replace('#include <color_fragment>', /* glsl */ `
        #include <color_fragment>
        vec3 stBaseRgb = diffuseColor.rgb;
        float stNLen = length(vHullObjNormal);
        vec3 stObjN = stNLen > 1e-4 ? vHullObjNormal / stNLen : vec3(0.0, 1.0, 0.0);
        vec3 stAbsN = abs(stObjN);
        vec3 stTriW = max(stAbsN - 0.14, vec3(0.0));
        stTriW = stTriW * stTriW * stTriW;
        stTriW /= max(stTriW.x + stTriW.y + stTriW.z, 1e-4);

        #ifdef USE_INSTANCING
          float stTexScale = 1.0 / 7.5;
        #else
          float stTexScale = 1.0 / max(16.0 * uPanelScale, 2.0);
        #endif

        float stFw = length(fwidth(vHullObjPos));

        // Object-space triplanar photorealistic PBR bolted armor plating, hatches & micro-rivets.
        vec2 stUvX = vHullObjPos.zy * stTexScale;
        vec2 stUvY = vHullObjPos.xz * stTexScale;
        vec2 stUvZ = vHullObjPos.xy * stTexScale;

        // Dominant-axis triplanar pruning cuts station & satellite fragment texture bandwidth 50-66% with zero seam.
        vec3 stTexLin = vec3(0.0);
        vec3 stNrmX = vec3(0.5, 0.5, 0.72);
        vec3 stNrmY = vec3(0.5, 0.5, 0.72);
        vec3 stNrmZ = vec3(0.5, 0.5, 0.72);
        if (stTriW.x > 0.001) {
          stTexLin += texture2D(uHullAlbedo, stUvX).rgb * stTriW.x;
          stNrmX = texture2D(uHullNrm, stUvX).rgb;
        }
        if (stTriW.y > 0.001) {
          stTexLin += texture2D(uHullAlbedo, stUvY).rgb * stTriW.y;
          stNrmY = texture2D(uHullNrm, stUvY).rgb;
        }
        if (stTriW.z > 0.001) {
          stTexLin += texture2D(uHullAlbedo, stUvZ).rgb * stTriW.z;
          stNrmZ = texture2D(uHullNrm, stUvZ).rgb;
        }
        // Perceptual normalization around 0.62 midtone keeps pearl, titanium, carbon, bronze & hazard-orange faithful.
        vec3 stTexCol = sqrt(max(stTexLin, vec3(1e-4)));
        vec3 stAlbedoDetail = mix(vec3(1.0), clamp(stTexCol / 0.62, vec3(0.24), vec3(1.36)), 0.62);
        float stAoRaw = stNrmX.b * stTriW.x + stNrmY.b * stTriW.y + stNrmZ.b * stTriW.z;
        float stSeamAO = mix(0.46, 1.0, smoothstep(0.20, 0.74, stAoRaw));
        float stSeamGrime = 1.0 - smoothstep(0.24, 0.72, stAoRaw);

        diffuseColor.rgb *= stAlbedoDetail * mix(1.0, stSeamAO, 0.52);

        float stTexLuma = dot(stTexCol, vec3(0.2126, 0.7152, 0.0722));
        float stRoughDelta = (stTexLuma - 0.62) * 0.34 + stSeamGrime * 0.30;
        float stWinHeightM = 0.0;
        vec3 stWindowEmit = vec3(0.0);
        float stWindowGlass = 0.0;

        #ifndef USE_INSTANCING
        // Break the repetition of the 16 m atlas with recessed, replaceable
        // service panels. Fade the millimetre details before they alias.
        if (stFw < .23 && uEnableWindows > .5) {
          vec2 uv = stTriW.y > max(stTriW.x,stTriW.z) ? vHullObjPos.xz :
                    (stTriW.x > stTriW.z ? vHullObjPos.zy : vHullObjPos.xy);
          vec2 span = vec2(3.2,1.6);
          vec2 cell = floor(uv/span);
          vec2 edge = (.5-abs(fract(uv/span)-.5))*span;
          float weight = 1.0-smoothstep(.055,.23,stFw);
          float seam = 1.0-smoothstep(.006,.024+stFw*.55,min(edge.x,edge.y));
          float stud = 1.0-smoothstep(.015,.039+stFw*.44,length(edge-vec2(.086)));
          float finish = stHash21(cell)-.5;
          diffuseColor.rgb *= 1.0 + weight*(finish*.12 - seam*.31 - stud*.46);
          stRoughDelta += weight*(finish*.14 + seam*.13 - stud*.16);
          stWinHeightM -= weight*(seam*.011 + stud*.004);
        }
        if (uEnableWindows > 0.5) {
          // Gate habitable viewport strips strictly to habitable vertical pearl/chalk/alloy/titanium walls.
          float stVertWall = 1.0 - smoothstep(0.32, 0.58, stAbsN.y);
          float stCMax = max(stBaseRgb.r, max(stBaseRgb.g, stBaseRgb.b));
          float stCMin = min(stBaseRgb.r, min(stBaseRgb.g, stBaseRgb.b));
          float stSat = (stCMax - stCMin) / max(stCMax, 1e-4);
          float stLuma = dot(stBaseRgb, vec3(0.2126, 0.7152, 0.0722));
          float stHullGate = smoothstep(0.08, 0.16, stLuma) * (1.0 - smoothstep(0.42, 0.62, stSat));
          float stWinAllow = stVertWall * stHullGate * smoothstep(0.4, 0.8, vHullHabitable);

          if (stWinAllow > 0.01) {
            float domX = smoothstep(0.44, 0.68, stTriW.x);
            float domZ = smoothstep(0.44, 0.68, stTriW.z);
            float inX = smoothstep(0.44, 0.64, stNrmX.b);
            float inZ = smoothstep(0.44, 0.64, stNrmZ.b);
            float gX = 0.0, fX = 0.0, gZ = 0.0, fZ = 0.0;
            vec3 eX = domX > 0.005 ? stEvalWindows(vHullObjPos.zy, inX, stFw, 1.0, gX, fX) : vec3(0.0);
            vec3 eZ = domZ > 0.005 ? stEvalWindows(vHullObjPos.xy, inZ, stFw, 3.0, gZ, fZ) : vec3(0.0);

            float wGlass = clamp((gX * domX + gZ * domZ) * stWinAllow, 0.0, 1.0);
            float wFrame = clamp((fX * domX + fZ * domZ) * stWinAllow, 0.0, 1.0);

            // Recessed dark frame & glossy dark tinted viewport glass.
            diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.24, wFrame * 0.78);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.016, 0.028, 0.042), wGlass * 0.92);
            stWinHeightM -= (wFrame * 0.016 + wGlass * 0.022) * uPanelScale;
            stWindowGlass = wGlass;
            stWindowEmit = (eX * domX + eZ * domZ) * stWinAllow;
          }
        }
        #endif
      `)
      .replace('#include <roughnessmap_fragment>', /* glsl */ `
        #include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + stRoughDelta, 0.14, 0.94);
        roughnessFactor = mix(roughnessFactor, 0.15, stWindowGlass);
      `)
      .replace('#include <normal_fragment_maps>', /* glsl */ `
        #include <normal_fragment_maps>
        vec3 stDNx = vec3(0.0, -(stNrmX.g * 2.0 - 1.0), (stNrmX.r * 2.0 - 1.0));
        vec3 stDNy = vec3((stNrmY.r * 2.0 - 1.0), 0.0, -(stNrmY.g * 2.0 - 1.0));
        vec3 stDNz = vec3((stNrmZ.r * 2.0 - 1.0), -(stNrmZ.g * 2.0 - 1.0), 0.0);
        float stNrmFade = 1.0 - smoothstep(0.42, 2.4, stFw);
        vec3 stTriNrmObj = (stDNx * stTriW.x + stDNy * stTriW.y + stDNz * stTriW.z) * (0.90 * stNrmFade * (1.0 - stWindowGlass * 0.94));
        vec3 stDeltaV = vHullAxisX * stTriNrmObj.x + vHullAxisY * stTriNrmObj.y + vHullAxisZ * stTriNrmObj.z;
        stDeltaV -= normal * dot(stDeltaV, normal);
        float stDLen = length(stDeltaV);
        if (stDLen > 0.72) stDeltaV *= 0.72 / stDLen;
        normal = normalize(normal + stDeltaV);
        if (abs(stWinHeightM) > 1e-5) normal = stPerturbNormal(-vViewPosition, normal, stWinHeightM);
      `)
      .replace('#include <emissivemap_fragment>', /* glsl */ `
        #include <emissivemap_fragment>
        totalEmissiveRadiance += stWindowEmit;
        if (uStationScanGain > .005) {
          float dist = length(vHullWorldPos - uStationScan.xyz) - uStationScan.w;
          float line = 1.0-smoothstep(.9,2.8+stFw,abs(dist));
          float wake = 1.0-smoothstep(0.,15.,abs(dist+3.));
          totalEmissiveRadiance += vec3(.08,.86,1.0)*uStationScanGain*
            (line*1.36 + wake*(.08+.44*stSeamGrime));
        }
      `)
      .replace('#include <aomap_fragment>', /* glsl */ `
        #include <aomap_fragment>
        reflectedLight.indirectDiffuse *= stSeamAO;
        reflectedLight.indirectSpecular *= mix(1.0, stSeamAO, 0.72);
        if (uSearchlightIntensity > 0.001) {
          vec3 slDelta = uSearchlightPos - vHullWorldPos;
          float slDist = length(slDelta);
          if (slDist < 650.0 && slDist > 0.1) {
            vec3 slToLightW = slDelta / slDist;
            float slCone = dot(-slToLightW, normalize(uSearchlightDir));
            float slSpot = smoothstep(0.84, 0.97, slCone);
            float slAtten = slSpot * uSearchlightIntensity / (1.0 + slDist * slDist * 0.00018);
            if (slAtten > 0.001) {
              vec3 slLightV = normalize((viewMatrix * vec4(slToLightW, 0.0)).xyz);
              vec3 slViewV = normalize(vViewPosition);
              float slNdl = max(dot(normal, slLightV), 0.0);
              vec3 slHalfV = normalize(slLightV + slViewV);
              float slNdh = max(dot(normal, slHalfV), 1e-4);
              float slExp = mix(12.0, 96.0, 1.0 - roughnessFactor);
              float slSpec = pow(slNdh, slExp) * (0.22 + 0.55 * (1.0 - roughnessFactor));
              vec3 slCol = vec3(0.92, 0.97, 1.0) * slAtten;
              reflectedLight.directDiffuse += diffuseColor.rgb * slCol * slNdl * 0.72;
              reflectedLight.directSpecular += slCol * slSpec * slNdl * 0.55;
            }
          }
        }
      `)
  }

  return mat
}

// Recessed range markers run inboard of the bay walls. Paired amber
// capture marks distinguish the port from the white approach intervals.
function addBerthMarkers(hull, emissives, deckY, portZ, mouthZ) {
  for (const side of [-1, 1]) {
    const x = side * 9.25
    hull.box(x, deckY + .035, (portZ + mouthZ) * .5, 1.28, .09, mouthZ - portZ + 2, C_SHADOW)
    for (let z = portZ; z <= mouthZ; z += 4) {
      const mark = z === portZ
      emissives.box(x, deckY + .1, z, mark ? 1.04 : .62, .06, .20, mark ? C_AMBER : C_ICE)
      if (mark) emissives.box(x, deckY + .1, z + .55, 1.04, .06, .20, C_AMBER)
    }
  }
}

function makeEmissiveMaterial(boost = 1.32) {
  return new THREE.MeshBasicMaterial({
    vertexColors: true,
    toneMapped: false,
    color: new THREE.Color(boost, boost, boost)
  })
}

/**
 * MERIDIAN STATION (Kepler Reach) — Open-truss orbital observatory.
 * Features: counter-rotating instrument rings, 15 m wing-envelope illuminated docking berth,
 * sequential runway rabbit lights, holographic approach alignment chevrons, 8 maintenance drones.
 * Draw calls: 6 (<= 8).
 */
function buildMeridian() {
  const group = new THREE.Group()
  group.name = 'Meridian Observatory'

  const hull = createBatch()
  const outerRingBatch = createBatch()
  const innerRingBatch = createBatch()
  const emissives = createBatch()
  const fx = createApproachFxBatch()

  // 1. Central open-truss observatory spine (height 240 m along Y).
  const spineCorners = [[-13, -13], [13, -13], [13, 13], [-13, 13]]
  for (let i = 0; i < 4; i++) {
    const [x, z] = spineCorners[i]
    hull.beam([x, -118, z], [x, 122, z], 1.35, C_TITAN, 4)
  }
  for (let y = -112; y <= 112; y += 28) {
    for (let i = 0; i < 4; i++) {
      const a = spineCorners[i], b = spineCorners[(i + 1) % 4]
      hull.beam([a[0], y, a[1]], [b[0], y, b[1]], 0.9, C_IRON, 4)
      if (y < 112) {
        hull.beam([a[0], y, a[1]], [b[0], y + 28, b[1]], 0.62, C_CARBON, 4)
      }
    }
  }

  // Upper Observatory Dome & Telemetry Spire
  hull.cylinder(0, 128, 0, 17, 13, 16, 12, C_PEARL, 'y')
  hull.cylinder(0, 141, 0, 12.5, 4.5, 11, 12, C_CHALK, 'y')
  hull.cylinder(0, 160, 0, 1.8, 0.5, 32, 8, C_ALLOY, 'y')
  hull.box(0, 132, 13.5, 9, 4.2, 3, C_ORANGE)
  emissives.box(0, 130, 15.2, 7.6, 1.4, 0.5, C_CYAN)
  emissives.box(0, 177, 0, 2.2, 2.2, 2.2, C_RED)
  fx.strobe(0, 178, 0, 5.5, C_RED, 0.1, 2)

  // Lower Thermal Radiator Wings & Reactor Core
  hull.cylinder(0, -108, 0, 16, 19, 28, 10, C_IRON, 'y')
  hull.cylinder(0, -128, 0, 11, 15, 14, 10, C_CARBON, 'y')
  for (const sx of [-1, 1]) {
    hull.box(sx * 48, -96, 0, 62, 18, 1.8, C_CARBON)
    hull.box(sx * 48, -96, 0, 58, 1.6, 2.6, C_ORANGE)
    hull.beam([sx * 14, -84, 0], [sx * 78, -96, 0], 0.9, C_ALLOY, 4)
    emissives.box(sx * 79, -96, 0, 1.8, 1.8, 1.8, C_AMBER)
    fx.strobe(sx * 80, -96, 0, 4.8, C_AMBER, sx > 0 ? 0.2 : 0.7, 2)
  }

  // 2. Monumental 15 m Wing-Envelope Illuminated Docking Berth (centered at Z = +28, opening toward +Z).
  // Arclight 07 wingspan = 14.76 m -> clear berth mouth 28 m wide x 13 m tall x 54 m deep.
  const bayZ0 = -4
  const bayZ1 = 50
  const bayZc = (bayZ0 + bayZ1) * 0.5
  const bayLen = bayZ1 - bayZ0
  // Armored floor deck, roof canopy, port & starboard docking walls, rear airlock bulkhead.
  hull.box(0, -8.5, bayZc, 38, 4.2, bayLen, C_CARBON)
  hull.box(0, -6.2, bayZc, 26, 0.5, bayLen - 4, C_IRON)
  addBerthMarkers(hull, emissives, -5.95, 24, 47)
  hull.box(0, 8.6, bayZc, 36.4, 3.8, bayLen, C_PEARL)
  hull.cylinder(0, 11.8, bayZc, 14.8, 9.6, 3.6, 8, C_CHALK, 'y', true, 0.96)
  for (const rz of [bayZ0 + 10, bayZc, bayZ1 - 10]) {
    hull.box(0, 10.9, rz, 32.0, 1.2, 2.4, C_IRON)
    hull.box(0, 11.6, rz, 14.0, 0.6, 1.4, C_ORANGE)
  }
  // Rear bulkhead, chamfered blast doors & serial dock number stripes
  hull.box(0, 0, bayZ0 - 2.2, 38, 21, 4.4, C_IRON)
  hull.box(0, 0, bayZ0 + 0.4, 20.4, 9.6, 1.2, C_CARBON)
  // Twin recessed blast-door leaves with central vertical lock seam & heavy actuators
  hull.box(-4.6, 0, bayZ0 + 0.95, 8.2, 7.6, 0.65, C_TITAN)
  hull.box(4.6, 0, bayZ0 + 0.95, 8.2, 7.6, 0.65, C_TITAN)
  hull.box(0, 0, bayZ0 + 1.05, 0.55, 8.2, 0.5, C_SHADOW)
  hull.box(0, 4.8, bayZ0 + 1.15, 19.6, 0.85, 0.9, C_IRON)
  hull.box(0, -4.8, bayZ0 + 1.15, 19.6, 0.85, 0.9, C_IRON)
  hull.box(0, 0, bayZ0 + 1.32, 15.6, 0.72, 0.35, C_ORANGE)
  emissives.box(0, 3.8, bayZ0 + 1.38, 12.0, 0.9, 0.4, C_CYAN)
  emissives.box(0, -3.6, bayZ0 + 1.38, 12.0, 0.7, 0.4, C_AMBER)

  // Overhead bay ceiling structural ribs & flush deck arrestor cleats (outside 15 m wing envelope)
  for (let z = bayZ0 + 6; z <= bayZ1 - 6; z += 9) {
    hull.box(0, 6.45, z, 28.4, 0.7, 1.1, C_IRON)
    hull.box(0, 6.18, z, 18.0, 0.35, 0.55, C_CARBON)
    hull.box(0, -5.92, z, 15.2, 0.16, 0.75, C_TITAN)
  }

  for (const sx of [-1, 1]) {
    // Heavy chamfered armored docking jaws & wing-envelope guard rails
    hull.box(sx * 17.2, 0.2, bayZc, 5.2, 16.4, bayLen, C_CHALK)
    hull.box(sx * 19.6, 0.2, bayZc, 1.8, 12.2, bayLen - 6, C_TITAN)
    hull.box(sx * 14.3, 0.0, bayZ1 - 2.0, 1.6, 13.4, 4.2, C_ORANGE)
    // Interior wall ribbing, upper/lower chamfered gussets & recessed work light housings
    for (let z = bayZ0 + 6; z <= bayZ1 - 6; z += 9) {
      hull.box(sx * 14.5, 0.0, z, 0.9, 13.0, 1.1, C_CARBON)
      hull.box(sx * 14.15, 5.9, z, 1.2, 0.9, 1.35, C_IRON)
      hull.box(sx * 14.15, -5.6, z, 1.2, 0.9, 1.35, C_IRON)
      emissives.box(sx * 14.1, 5.4, z, 0.5, 0.65, 3.2, C_ICE)
      emissives.box(sx * 14.1, -5.0, z, 0.5, 0.55, 2.6, C_AMBER)
    }
    // 15 m wing-envelope inner deck guide strips (+/- 8.2 m from centerline)
    emissives.box(sx * 8.2, -5.85, bayZc + 2, 0.55, 0.18, bayLen - 6, C_CYAN)
    // Forward approach truss booms projecting to Z = +154 m
    hull.beam([sx * 16.5, -7.0, bayZ1], [sx * 21.0, -7.5, 156], 0.85, C_TITAN, 4)
    hull.beam([sx * 16.5, 7.2, bayZ1], [sx * 21.0, 7.8, 156], 0.85, C_TITAN, 4)
    // Chamfered mouth armor cowls & dorsal telemetry arrays flanking bay entrance
    hull.cylinder(sx * 18.6, 8.6, bayZ1 - 6.0, 2.6, 1.4, 14.0, 8, C_TITAN, 'z', true, 0.94)
    hull.cylinder(sx * 18.6, -8.2, bayZ1 - 6.0, 2.6, 1.4, 14.0, 8, C_IRON, 'z', true, 0.88)
    hull.beam([sx * 17.8, 10.2, bayZ1 - 16], [sx * 25.0, 14.65, bayZ1 - 11.5], 0.55, C_ALLOY, 6)
    hull.dish(sx * 25.0, 15.0, bayZ1 - 11.5, 3.6, 1.1, 10, 3, C_PEARL, C_ORANGE, 1, 0.35)
    hull.beam([sx * 25.0, 15.0, bayZ1 - 11.5], [sx * 25.0, 17.5, bayZ1 - 11.5], 0.16, C_ALLOY, 6)
    hull.cylinder(sx * 25.0, 17.6, bayZ1 - 11.5, 0.36, 0.24, 0.45, 6, C_CARBON, 'y')
    for (let z = 64; z <= 154; z += 18) {
      hull.beam([sx * 18.8, -7.3, z], [sx * 18.8, 7.5, z], 0.50, C_IRON, 6)
      hull.beam([sx * 16.8, -7.1, z - 8], [sx * 18.8, 0.0, z], 0.32, C_CARBON, 4)
      hull.beam([sx * 16.8, 7.3, z - 8], [sx * 18.8, 0.0, z], 0.32, C_CARBON, 4)
      hull.cylinder(sx * 18.8, 0, z, 1.15, 0.85, 2.8, 8, C_CARBON, 'y', true, 0.92)
      hull.cylinder(sx * 18.8, 0, z, 1.24, 1.24, 0.65, 8, C_ORANGE, 'y', true, 1.0)
    }
    emissives.box(sx * 21.0, 7.8, 157, 1.6, 1.6, 1.6, C_ORANGE)
    fx.strobe(sx * 21.0, 7.8, 158, 4.6, C_ORANGE, sx > 0 ? 0.0 : 0.5, 2)
  }

  // Sequential glowing runway rabbit lights along both rails (Z = 156 -> 34 m)
  const rabbitCount = 12
  for (let i = 0; i < rabbitCount; i++) {
    const t = i / (rabbitCount - 1)
    const z = 156 - t * 118
    const phase = i / rabbitCount
    for (const sx of [-1, 1]) {
      fx.strobe(sx * 16.4, -5.6, z, 2.1, i % 3 === 0 ? C_AMBER : C_CYAN, phase, 0)
      fx.strobe(sx * 16.4, 5.8, z, 1.7, C_CYAN, phase, 0)
    }
  }

  // Holographic approach alignment chevrons floating along approach corridor
  const chevronCount = 6
  for (let i = 0; i < chevronCount; i++) {
    const t = i / (chevronCount - 1)
    const z = 148 - t * 92
    const w = 13.5 - t * 2.2
    const h = 6.2 - t * 0.9
    fx.chevron(0, 0, z, w, h, 0.85, i === chevronCount - 1 ? C_AMBER : C_CYAN, i / chevronCount)
  }

  // 3. Outer counter-rotating open-truss observatory ring (radius 108 m, at Y = +28).
  outerRingBatch.ring(0, 28, 0, 102, 111, 3.6, 36, C_PEARL, 'y')
  outerRingBatch.ring(0, 28, 0, 96, 101.5, 2.1, 36, C_CARBON, 'y')
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    const c = Math.cos(a), s = Math.sin(a)
    // Structural truss spoke connecting hub collar to outer ring
    outerRingBatch.beam([c * 19, 28, s * 19], [c * 101, 28, s * 101], 1.25, C_TITAN, 4)
    outerRingBatch.beam([c * 19, 36, s * 19], [c * 101, 30, s * 101], 0.65, C_IRON, 4)
    outerRingBatch.beam([c * 19, 20, s * 19], [c * 101, 26, s * 101], 0.65, C_IRON, 4)
    // Optical telescope & telemetry observatory pod on ring perimeter
    outerRingBatch.box(c * 112, 28, s * 112, 14, 11, 14, i % 2 ? C_CHALK : C_ALLOY)
    outerRingBatch.box(c * 119, 28, s * 119, 4.2, 6.2, 4.2, C_ORANGE)
  }
  outerRingBatch.ring(0, 28, 0, 17, 22, 6.5, 16, C_IRON, 'y')

  // 4. Inner counter-rotating interferometer instrument ring (radius 68 m, at Y = -36).
  innerRingBatch.ring(0, -36, 0, 62, 70, 2.8, 32, C_ALLOY, 'y')
  innerRingBatch.ring(0, -36, 0, 70, 73, 1.5, 32, C_GOLD_FOIL, 'y')
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25
    const c = Math.cos(a), s = Math.sin(a)
    innerRingBatch.beam([c * 18, -36, s * 18], [c * 64, -36, s * 64], 1.05, C_IRON, 4)
    innerRingBatch.box(c * 68, -36, s * 68, 10, 8.5, 10, C_CARBON)
    innerRingBatch.box(c * 74, -36, s * 74, 3.2, 3.2, 3.2, C_ORANGE)
  }
  innerRingBatch.ring(0, -36, 0, 16.5, 21, 5.2, 16, C_CARBON, 'y')

  const hullMat = makeHullMaterial(0.46, 0.52)
  const hullMesh = new THREE.Mesh(mergeStationHullBatches([
    { batch: hull, spinSlot: 0 },
    { batch: outerRingBatch, spinSlot: 1 },
    { batch: innerRingBatch, spinSlot: 2 }
  ]), hullMat)
  hullMesh.name = 'meridian_hull'
  const emissiveMat = makeEmissiveMaterial(1.38)
  const emissiveMesh = new THREE.Mesh(emissives.toGeometry(false), emissiveMat)
  emissiveMesh.name = 'meridian_emissives'
  const fxMesh = fx.finish()
  fxMesh.name = 'meridian_approach_fx'
  // 5. Maintenance drones (8 instances, 1 draw call; culled when sub-pixel > 2.8 km away).
  const droneGeo = createDroneGeometry()
  const droneCount = 8
  const drones = new THREE.InstancedMesh(droneGeo, hullMat, droneCount)
  drones.name = 'meridian_drones'
  drones.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  group.add(hullMesh, emissiveMesh, fxMesh, drones)
  function update(time, dt, opts = {}) {
    hullMat.userData.spinAngles.x = time * 0.045
    hullMat.userData.spinAngles.y = -time * 0.072
    fxMesh.material.uniforms.uTime.value = time
    const glow = opts.approachGlow ?? (opts.docking ? 1.35 : 0.92)
    fxMesh.material.uniforms.uIntensity.value = glow
    const showDrones = !(Number.isFinite(opts.distance) && opts.distance > 2800)
    drones.visible = showDrones
    if (showDrones) {
      for (let i = 0; i < droneCount; i++) {
        const a = time * (0.22 + (i % 3) * 0.06) + i * 0.785398
        const bayPatrol = i < 4
        if (bayPatrol) {
          const side = i % 2 === 0 ? 1 : -1
          const z = 54 + Math.sin(a * 0.9) * 32
          const x = side * (22 + Math.cos(a * 1.4) * 4.5)
          const y = Math.sin(a * 1.7 + i) * 7.5
          _scratchObj.position.set(x, y, z)
          _scratchObj.rotation.set(0, Math.cos(a * 0.9) > 0 ? Math.PI : 0, Math.sin(a) * 0.12)
        } else {
          const r = 34 + (i - 4) * 14
          const y = -55 + (i - 4) * 38 + Math.sin(a * 1.3) * 6
          _scratchObj.position.set(Math.cos(a) * r, y, Math.sin(a) * r)
          _scratchObj.rotation.set(0, -a, 0)
        }
        _scratchObj.scale.setScalar(1)
        _scratchObj.updateMatrix()
        drones.setMatrixAt(i, _scratchObj.matrix)
      }
      drones.instanceMatrix.needsUpdate = true
    }
  }
  function dispose() {
    hullMesh.geometry.dispose()
    emissiveMesh.geometry.dispose()
    fxMesh.geometry.dispose()
    fxMesh.material.dispose()
    droneGeo.dispose()
    hullMat.dispose()
    emissiveMat.dispose()
  }

  update(0, 0)

  return {
    id: 'kepler.meridian',
    key: 'meridian',
    name: 'Meridian',
    sectorId: 'kepler',
    group,
    drawCalls: 6,
    dockPortLocal: new THREE.Vector3(0, 0, 24),
    approachAxisLocal: new THREE.Vector3(0, 0, 1),
    berthWidthM: 28,
    update,
    dispose
  }
}

/**
 * SPINDLE STATION (Vesper Drift) — Suspended cylindrical ice-stream dock.
 * Features: segmented cryo pressure core, rotating separator drum, sweeping bronze/gold solar baffles,
 * recessed docking berth with amber guide beacons & ice-clearing tender drones.
 * Draw calls: 5 (<= 8).
 */
function buildSpindle() {
  const group = new THREE.Group()
  group.name = 'Spindle Ice-Stream Dock'

  const hull = createBatch()
  const drum = createBatch()
  const emissives = createBatch()
  const fx = createApproachFxBatch()

  // Main cylindrical spindle core along X axis (-145 m .. +145 m)
  hull.cylinder(-92, 0, 0, 22, 26, 94, 12, C_TITAN, 'x')
  hull.cylinder(92, 0, 0, 26, 20, 94, 12, C_CHALK, 'x')
  hull.cylinder(0, 0, 0, 18, 18, 96, 12, C_CARBON, 'x')
  // Armored docking & cryo bulkhead collars
  for (const x of [-136, -54, 54, 136]) {
    hull.cylinder(x, 0, 0, 30, 30, 10, 12, Math.abs(x) > 100 ? C_ORANGE : C_IRON, 'x')
  }
  // Aft ice-stream collector scoop arms at -X
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25
    const cy = Math.cos(a) * 28, cz = Math.sin(a) * 28
    hull.beam([-138, cy, cz], [-178, cy * 1.45, cz * 1.45], 1.8, C_ALLOY, 4)
    emissives.box(-179, cy * 1.45, cz * 1.45, 2.2, 2.2, 2.2, C_AMBER)
    fx.strobe(-180, cy * 1.45, cz * 1.45, 5.4, C_AMBER, i * 0.25, 2)
  }

  // Sweeping Solar / Thermal Baffle Wings (+/- Y, angled to catch Vesper's golden ring-light)
  for (const sy of [-1, 1]) {
    hull.beam([-78, sy * 24, 0], [-78, sy * 116, 0], 2.2, C_IRON, 4)
    hull.beam([78, sy * 24, 0], [78, sy * 116, 0], 2.2, C_IRON, 4)
    hull.beam([-102, sy * 114, 0], [102, sy * 114, 0], 1.6, C_GOLD_FOIL, 4)
    for (let x = -92; x <= 92; x += 23) {
      hull.box(x, sy * 72, 0, 18.5, 76, 2.0, C_BRONZE)
      hull.box(x, sy * 72, 0, 19.2, 2.0, 2.8, C_GOLD_FOIL)
    }
    emissives.box(0, sy * 116.5, 0, 24, 1.8, 2.0, C_AMBER)
    fx.strobe(-102, sy * 114, 0, 5.2, C_AMBER, sy > 0 ? 0.15 : 0.65, 2)
    fx.strobe(102, sy * 114, 0, 5.2, C_AMBER, sy > 0 ? 0.4 : 0.9, 2)
  }

  // Side-entry Illuminated Docking Bay facing +Z (26 m wide x 12 m tall x 44 m deep)
  hull.box(0, -8.0, 34, 34, 4.0, 42, C_CARBON)
  addBerthMarkers(hull, emissives, -6, 34, 54)
  hull.box(0, 8.0, 34, 34, 4.0, 42, C_PEARL)
  // Chamfered cryo-lock blast doors shifted cleanly ahead of r=18 central core + interior bay ceiling/deck ribbing
  hull.box(0, 0, 18.2, 27, 12.6, 1.4, C_IRON)
  hull.box(-4.4, 0, 18.95, 7.8, 7.6, 0.65, C_TITAN)
  hull.box(4.4, 0, 18.95, 7.8, 7.6, 0.65, C_TITAN)
  hull.box(0, 0, 19.05, 0.5, 8.0, 0.5, C_SHADOW)
  for (let z = 23; z <= 51; z += 7) {
    hull.box(0, 5.85, z, 26.2, 0.65, 1.0, C_IRON)
    hull.box(0, -5.92, z, 15.0, 0.16, 0.7, C_TITAN)
  }
  for (const sx of [-1, 1]) {
    hull.box(sx * 15.5, 0, 34, 4.5, 16, 42, C_CHALK)
    hull.box(sx * 13.0, 0, 53.5, 1.4, 12.2, 3.6, C_ORANGE)
    for (let z = 23; z <= 51; z += 7) {
      hull.box(sx * 13.15, 0, z, 0.75, 11.8, 0.95, C_CARBON)
    }
    emissives.box(sx * 12.6, 5.0, 36, 0.5, 0.7, 32, C_AMBER)
    emissives.box(sx * 12.6, -5.0, 36, 0.5, 0.6, 32, C_ICE)
    hull.beam([sx * 15, 0, 55], [sx * 18, 0, 138], 0.9, C_TITAN, 4)
    hull.beam([sx * 15.2, -5.4, 55], [sx * 18.0, -5.4, 138], 0.55, C_TITAN, 4)
    hull.beam([sx * 15.2, 5.4, 55], [sx * 18.0, 5.4, 138], 0.55, C_TITAN, 4)
    // Paired vertical bay-mouth stanchions & amber collar accents along approach frame (z = 72..136, step 16 m)
    for (let z = 72; z <= 136; z += 16) {
      const t = (z - 55) / (138 - 55)
      const rx = sx * (15 + 3 * t)
      hull.beam([rx, -5.8, z], [rx, 5.8, z], 0.55, C_IRON, 6)
      hull.beam([rx, -5.4, z - 6], [rx, 0, z], 0.30, C_CARBON, 4)
      hull.beam([rx, 5.4, z - 6], [rx, 0, z], 0.30, C_CARBON, 4)
      hull.cylinder(rx, 0, z, 1.15, 0.9, 2.4, 8, C_CARBON, 'y', true, 0.92)
      hull.cylinder(rx, 0, z, 1.28, 1.28, 0.65, 8, C_AMBER, 'y', true, 1.0)
    }
  }
  emissives.box(0, 0, 19.45, 16, 1.4, 0.5, C_AMBER)

  // Amber sequential guide beacons & chevrons along +Z approach lane
  for (let i = 0; i < 10; i++) {
    const z = 138 - i * 9.5
    const phase = i / 10
    for (const sx of [-1, 1]) {
      fx.strobe(sx * 16.5, -4.8, z, 2.2, C_AMBER, phase, 0)
      fx.strobe(sx * 16.5, 4.8, z, 1.8, C_ORANGE, phase, 0)
    }
  }
  for (let i = 0; i < 5; i++) {
    fx.chevron(0, 0, 132 - i * 18, 12.5 - i * 0.4, 5.8, 0.82, C_AMBER, i / 5)
  }

  // Twin counter-phased cryo-separator rings flanking docking bay cleanly at x = -36 and x = +36
  // (x span [28..44]: clear of bay walls +/-17.75, outer core step +/-45, bulkheads +/-49, and baffles |y|=34)
  for (const [rx, phaseOff] of [[-36, 0], [36, Math.PI / 6]]) {
    drum.cylinder(rx, 0, 0, 19.4, 19.4, 13, 12, C_IRON, 'x', false)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + phaseOff
      const ca = Math.cos(a), sa = Math.sin(a)
      const cy = ca * 27.2, cz = sa * 27.2
      drum.beam([rx, ca * 18.8, sa * 18.8], [rx, cy, cz], 0.85, C_IRON, 4)
      drum.box(rx, cy, cz, 16, 6.2, 6.2, i % 2 ? C_PEARL : C_ALLOY)
      drum.box(rx, ca * 30.4, sa * 30.4, 10, 2.4, 2.4, C_ORANGE)
    }
  }

  const hullMat = makeHullMaterial(0.45, 0.58)
  const hullMesh = new THREE.Mesh(mergeStationHullBatches([
    { batch: hull, spinSlot: 0 },
    { batch: drum, spinSlot: 3 }
  ]), hullMat)
  hullMesh.name = 'spindle_hull'
  const emissiveMat = makeEmissiveMaterial(1.42)
  const emissiveMesh = new THREE.Mesh(emissives.toGeometry(false), emissiveMat)
  emissiveMesh.name = 'spindle_emissives'
  const fxMesh = fx.finish()
  fxMesh.name = 'spindle_guides'
  const droneGeo = createDroneGeometry()
  const droneCount = 4
  const drones = new THREE.InstancedMesh(droneGeo, hullMat, droneCount)
  drones.name = 'spindle_drones'
  drones.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  group.add(hullMesh, emissiveMesh, fxMesh, drones)
  function update(time, dt, opts = {}) {
    hullMat.userData.spinAngles.z = time * 0.085
    fxMesh.material.uniforms.uTime.value = time
    fxMesh.material.uniforms.uIntensity.value = opts.approachGlow ?? (opts.docking ? 1.35 : 0.95)
    const showDrones = !(Number.isFinite(opts.distance) && opts.distance > 2800)
    drones.visible = showDrones
    if (showDrones) {
      for (let i = 0; i < droneCount; i++) {
        const a = time * (0.28 + i * 0.05) + i * 1.5707
        const r = 42 + i * 7
        _scratchObj.position.set(Math.sin(a * 0.7) * 85, Math.cos(a) * r, Math.sin(a) * r + 24)
        _scratchObj.rotation.set(0, a, 0)
        _scratchObj.scale.setScalar(1)
        _scratchObj.updateMatrix()
        drones.setMatrixAt(i, _scratchObj.matrix)
      }
      drones.instanceMatrix.needsUpdate = true
    }
  }
  function dispose() {
    hullMesh.geometry.dispose()
    emissiveMesh.geometry.dispose()
    fxMesh.geometry.dispose()
    fxMesh.material.dispose()
    droneGeo.dispose()
    hullMat.dispose()
    emissiveMat.dispose()
  }

  update(0, 0)

  return {
    id: 'vesper.spindle',
    key: 'spindle',
    name: 'Spindle',
    sectorId: 'vesper',
    group,
    drawCalls: 5,
    dockPortLocal: new THREE.Vector3(0, 0, 34),
    approachAxisLocal: new THREE.Vector3(0, 0, 1),
    berthWidthM: 26,
    update,
    dispose
  }
}

/**
 * CAIRN STATION (Umbra Expanse) — Orbital descent depot above Nacre.
 * Features: vertical docking gantry tower, heavy propellant tanks, nadir 15 m descent bay,
 * monumental parabolic surface telemetry dish, gantry guide strobes & service drones.
 * Draw calls: 5 (<= 8).
 */
function buildCairn() {
  const group = new THREE.Group()
  group.name = 'Cairn Descent Depot'

  const hull = createBatch()
  const dishBatch = createBatch()
  const emissives = createBatch()
  const fx = createApproachFxBatch()

  // Vertical docking gantry column along Y (-95 m .. +105 m)
  const cols = [[-16, -16], [16, -16], [16, 16], [-16, 16]]
  for (let i = 0; i < 4; i++) {
    const [x, z] = cols[i]
    hull.beam([x, -92, z], [x, 102, z], 1.65, C_IRON, 4)
  }
  for (let y = -88; y <= 96; y += 23) {
    for (let i = 0; i < 4; i++) {
      const a = cols[i], b = cols[(i + 1) % 4]
      hull.beam([a[0], y, a[1]], [b[0], y, b[1]], 1.0, C_CARBON, 4)
      if (y < 96) hull.beam([a[0], y, a[1]], [b[0], y + 23, b[1]], 0.72, C_TITAN, 4)
    }
  }

  // Heavy orbital propellant tanks & descent heat-shield skirt
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25
    const x = Math.cos(a) * 30, z = Math.sin(a) * 30
    hull.cylinder(x, 22, z, 11.5, 11.5, 58, 10, i % 2 ? C_PEARL : C_CHALK, 'y')
    hull.cylinder(x, 53, z, 11.5, 4.0, 9, 10, C_ORANGE, 'y')
    hull.cylinder(x, -9, z, 4.0, 11.5, 9, 10, C_CARBON, 'y')
    hull.beam([x * 0.55, 40, z * 0.55], [x, 40, z], 1.4, C_TITAN, 4)
    hull.beam([x * 0.55, 2, z * 0.55], [x, 2, z], 1.4, C_TITAN, 4)
  }

  // Command Tower, Habitable Observation Collar & Thermal Shield Collar at top (+Y)
  hull.cylinder(0, 88, 0, 24, 18, 22, 10, C_CARBON, 'y')
  hull.cylinder(0, 85.5, 0, 24.4, 24.4, 11.0, 16, C_TITAN, 'y', true, 1.08, 1)
  hull.ring(0, 74, 0, 20, 34, 3.2, 16, C_ORANGE, 'y')
  emissives.box(0, 94, 19.5, 14, 1.8, 0.8, C_AMBER)
  emissives.box(0, 94, -19.5, 14, 1.8, 0.8, C_AMBER)
  fx.strobe(0, 106, 0, 6.2, C_RED, 0.0, 2)

  // Vertical Docking Gantry Cradle (+Z side, 26 m clear span)
  hull.box(0, -14, 34, 34, 4.0, 34, C_CARBON)
  addBerthMarkers(hull, emissives, -12, 34, 50)
  hull.box(0, 10, 34, 34, 4.0, 34, C_PEARL)
  // Rear propellant-bay chamfered blast doors & interior gantry ceiling/wall ribs
  hull.box(0, -2, 17.2, 27.5, 20, 1.4, C_IRON)
  hull.box(-4.4, -2, 17.95, 7.6, 10.6, 0.65, C_CARBON)
  hull.box(4.4, -2, 17.95, 7.6, 10.6, 0.65, C_CARBON)
  hull.box(0, -2, 18.05, 0.5, 11.0, 0.5, C_SHADOW)
  for (let z = 22; z <= 46; z += 8) {
    hull.box(0, 7.8, z, 27.0, 0.7, 1.0, C_IRON)
    hull.box(0, -11.9, z, 15.4, 0.2, 0.75, C_TITAN)
  }
  for (const sx of [-1, 1]) {
    hull.box(sx * 16, -2, 34, 4.4, 24, 34, C_TITAN)
    hull.box(sx * 13.4, -2, 50, 1.4, 18, 3.2, C_ORANGE)
    for (let z = 22; z <= 46; z += 8) {
      hull.box(sx * 13.65, -2, z, 0.8, 19.4, 1.0, C_CARBON)
    }
    emissives.box(sx * 13.0, 6.5, 36, 0.5, 0.7, 26, C_CYAN)
    emissives.box(sx * 13.0, -9.5, 36, 0.5, 0.7, 26, C_AMBER)
    // Paired approach rails & cross-stanchions anchoring Cairn's approach rabbit lights
    hull.beam([sx * 16.2, -9.2, 51], [sx * 16.2, -9.2, 138], 0.78, C_TITAN, 4)
    hull.beam([sx * 16.2, 6.2, 51], [sx * 16.2, 6.2, 138], 0.78, C_TITAN, 4)
    for (let z = 62; z <= 136; z += 18.5) {
      hull.beam([sx * 16.2, -9.6, z], [sx * 16.2, 6.6, z], 0.52, C_IRON, 4)
      hull.beam([sx * 16.2, -9.2, z - 9], [sx * 16.2, 6.2, z], 0.30, C_CARBON, 4)
      hull.cylinder(sx * 16.2, -1.5, z, 1.05, 1.05, 2.2, 8, C_CARBON, 'y', true, 0.9)
      hull.cylinder(sx * 16.2, -1.5, z, 1.18, 1.18, 0.55, 8, C_ORANGE, 'y', true, 1.0)
    }
    emissives.box(sx * 16.2, 6.2, 139, 1.5, 1.5, 1.5, C_CYAN)
    fx.strobe(sx * 16.2, 6.2, 140, 4.2, C_CYAN, sx > 0 ? 0.0 : 0.5, 2)
  }
  emissives.box(0, -2, 18.4, 14, 1.2, 0.5, C_CYAN)

  // Vertical gantry & approach alignment beacons
  for (let i = 0; i < 10; i++) {
    const z = 136 - i * 9.2
    const phase = i / 10
    for (const sx of [-1, 1]) {
      fx.strobe(sx * 15.5, -9, z, 2.0, C_AMBER, phase, 0)
      fx.strobe(sx * 15.5, 6, z, 1.8, C_CYAN, phase, 0)
    }
  }
  for (let i = 0; i < 5; i++) {
    fx.chevron(0, -2, 130 - i * 17, 12.2, 6.4, 0.82, i % 2 ? C_AMBER : C_CYAN, i / 5)
  }
  // Conical nadir telemetry beam emitted cleanly from the surface-link dish emitter (y = -124 -> -260)
  fx.quad(
    [[-2.4, -124, 0], [2.4, -124, 0], [20, -260, 0], [-20, -260, 0]],
    C_CYAN, 0.3, 3
  )
  fx.quad(
    [[0, -124, -2.4], [0, -124, 2.4], [0, -260, 20], [0, -260, -20]],
    C_CYAN, 0.3, 3
  )

  // Massive Parabolic Surface Telemetry Dish mounted at nadir (-Y)
  dishBatch.dish(0, -82, 0, 44, 15, 24, 4, C_PEARL, C_ORANGE)
  // Quad feed-horn tripod & central surface-link laser emitter
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2
    dishBatch.beam([Math.cos(a) * 34, -92, Math.sin(a) * 34], [0, -118, 0], 0.95, C_ALLOY, 4)
  }
  dishBatch.cylinder(0, -118, 0, 3.6, 5.2, 10, 8, C_CARBON, 'y')
  emissives.box(0, -124, 0, 3.8, 2.2, 3.8, C_CYAN)

  const hullMat = makeHullMaterial(0.54, 0.50)
  const hullMesh = new THREE.Mesh(mergeStationHullBatches([
    { batch: hull, spinSlot: 0 },
    { batch: dishBatch, spinSlot: 4 }
  ]), hullMat)
  hullMesh.name = 'cairn_hull'
  const emissiveMat = makeEmissiveMaterial(1.40)
  const emissiveMesh = new THREE.Mesh(emissives.toGeometry(false), emissiveMat)
  emissiveMesh.name = 'cairn_emissives'
  const fxMesh = fx.finish()
  fxMesh.name = 'cairn_guides'
  const droneGeo = createDroneGeometry()
  const droneCount = 4
  const drones = new THREE.InstancedMesh(droneGeo, hullMat, droneCount)
  drones.name = 'cairn_drones'
  drones.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  group.add(hullMesh, emissiveMesh, fxMesh, drones)
  function update(time, dt, opts = {}) {
    hullMat.userData.spinAngles.w = Math.sin(time * 0.14) * 0.45
    fxMesh.material.uniforms.uTime.value = time
    fxMesh.material.uniforms.uIntensity.value = opts.approachGlow ?? (opts.docking ? 1.35 : 0.95)
    const showDrones = !(Number.isFinite(opts.distance) && opts.distance > 2800)
    drones.visible = showDrones
    if (showDrones) {
      for (let i = 0; i < droneCount; i++) {
        const a = time * (0.25 + i * 0.05) + i * 1.5707
        const r = 38 + (i % 2) * 14
        _scratchObj.position.set(Math.cos(a) * r, -18 + Math.sin(a * 1.3) * 34, Math.sin(a) * r + 14)
        _scratchObj.rotation.set(0, -a, 0)
        _scratchObj.scale.setScalar(1)
        _scratchObj.updateMatrix()
        drones.setMatrixAt(i, _scratchObj.matrix)
      }
      drones.instanceMatrix.needsUpdate = true
    }
  }
  function dispose() {
    hullMesh.geometry.dispose()
    emissiveMesh.geometry.dispose()
    fxMesh.geometry.dispose()
    fxMesh.material.dispose()
    droneGeo.dispose()
    hullMat.dispose()
    emissiveMat.dispose()
  }

  update(0, 0)

  return {
    id: 'umbra.cairn',
    key: 'cairn',
    name: 'Cairn',
    sectorId: 'umbra',
    group,
    drawCalls: 5,
    dockPortLocal: new THREE.Vector3(0, -2, 34),
    approachAxisLocal: new THREE.Vector3(0, 0, 1),
    berthWidthM: 26,
    update,
    dispose
  }
}

/**
 * Builds the three authored sector megastructures (Meridian, Spindle, Cairn).
 * Every station strictly respects <= 8 draw calls and zero per-frame allocations.
 */
export function createStationSet() {
  const meridian = buildMeridian()
  const spindle = buildSpindle()
  const cairn = buildCairn()

  const byId = {
    meridian,
    spindle,
    cairn,
    'kepler.meridian': meridian,
    'vesper.spindle': spindle,
    'umbra.cairn': cairn
  }

  const list = [meridian, spindle, cairn]

  function setActiveSector(sectorIdOrIndex) {
    const targetId = typeof sectorIdOrIndex === 'number'
      ? ['kepler', 'vesper', 'umbra'][sectorIdOrIndex]
      : (sectorIdOrIndex?.id || sectorIdOrIndex)
    for (let i = 0; i < list.length; i++) {
      list[i].group.visible = list[i].sectorId === targetId
    }
  }

  function update(time, dt, state = {}) {
    for (let i = 0; i < list.length; i++) {
      const st = list[i]
      if (!st.group.visible) continue
      st.update(time, dt, state[st.key] || state[st.id] || state)
    }
  }

  function dispose() {
    for (let i = 0; i < list.length; i++) list[i].dispose()
  }

  return {
    meridian,
    spindle,
    cairn,
    byId,
    uniforms: _stationSearchlightUniforms,
    setSearchlight: setStationSearchlight,
    setScanWave: setStationScanWave,
    setActiveSector,
    update,
    dispose
  }
}

/**
 * SILENT RELAY — Derelict orbital transceiver buoy.
 * When `repaired = true`, twin cyan/amber beacon rings smoothly spin up and ignite.
 * Draw calls: 3.
 */
export function createRelayBeacon() {
  const group = new THREE.Group()
  group.name = 'Silent Relay'

  // 1. Weathered derelict transceiver chassis & asymmetric damaged solar spars.
  const core = createBatch()
  core.cylinder(0, 0, 0, 5.2, 4.4, 24, 8, C_CARBON, 'y')
  core.cylinder(0, 14, 0, 4.4, 2.2, 6, 8, C_PEARL, 'y')
  core.cylinder(0, -14, 0, 2.4, 4.4, 6, 8, C_IRON, 'y')
  core.cylinder(0, 25, 0, 0.85, 0.3, 18, 6, C_ALLOY, 'y')
  core.cylinder(0, -23, 0, 0.6, 0.9, 14, 6, C_TITAN, 'y')
  // Pearl-white & hazard-orange serial shroud around central core
  core.box(0, 4.5, 4.6, 4.4, 6.5, 1.4, C_PEARL)
  core.box(0, 4.5, -4.6, 4.4, 6.5, 1.4, C_ORANGE)
  // Three radial solar/radiator spars (one slightly canted to convey derelict wear) with properly radial/tangent-aligned panels
  function orientedPanel(cx, cy, cz, rx, ry, rz, ux, uy, uz, tx, ty, tz, hR, hU, hT, hex) {
    const pt = (lr, lu, lt) => [
      cx + rx * lr + ux * lu + tx * lt,
      cy + ry * lr + uy * lu + ty * lt,
      cz + rz * lr + uz * lu + tz * lt
    ]
    core.face([pt(-hR, hU, hT), pt(hR, hU, hT), pt(hR, hU, -hT), pt(-hR, hU, -hT)], hex, 1.0)
    core.face([pt(-hR, -hU, -hT), pt(hR, -hU, -hT), pt(hR, -hU, hT), pt(-hR, -hU, hT)], hex, 0.58)
    core.face([pt(-hR, -hU, hT), pt(hR, -hU, hT), pt(hR, hU, hT), pt(-hR, hU, hT)], hex, 0.88)
    core.face([pt(hR, -hU, -hT), pt(-hR, -hU, -hT), pt(-hR, hU, -hT), pt(hR, hU, -hT)], hex, 0.72)
    core.face([pt(hR, -hU, hT), pt(hR, -hU, -hT), pt(hR, hU, -hT), pt(hR, hU, hT)], hex, 0.84)
    core.face([pt(-hR, -hU, -hT), pt(-hR, -hU, hT), pt(-hR, hU, hT), pt(-hR, hU, -hT)], hex, 0.76)
  }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2
    const tilt = i === 1 ? 3.8 : 0
    const c = Math.cos(a), s = Math.sin(a)
    const ax = c * 4.6, az = s * 4.6
    const bx = c * 21, by = tilt, bz = s * 21
    core.beam([ax, 0, az], [bx, by, bz], 0.55, C_TITAN, 4)
    // Right-handed spar basis (R along spar, T horizontal tangent, U = T x R panel height)
    const rLen = Math.hypot(bx - ax, by, bz - az) || 1
    const rx = (bx - ax) / rLen, ry = by / rLen, rz = (bz - az) / rLen
    const tx = -s, ty = 0, tz = c
    const ux = ty * rz - tz * ry, uy = tz * rx - tx * rz, uz = tx * ry - ty * rx
    const cx = ax + rx * 9.8, cy = ry * 9.8, cz = az + rz * 9.8
    orientedPanel(cx, cy, cz, rx, ry, rz, ux, uy, uz, tx, ty, tz, 4.1, 2.35, 0.34, i === 1 ? C_IRON : C_BRONZE)
    orientedPanel(cx, cy, cz, rx, ry, rz, ux, uy, uz, tx, ty, tz, 4.2, 0.32, 0.44, i === 1 ? C_TITAN : C_GOLD_FOIL)
  }

  const coreMat = makeHullMaterial(0.56, 0.52, { windows: false, panelScale: 0.42 })
  const coreMesh = new THREE.Mesh(core.toGeometry(), coreMat)
  coreMesh.name = 'relay_core'

  // 2. Twin concentric gyroscopic beacon rings (cyan outer + amber inner) that ignite & rotate on repair.
  const ringsBatch = createBatch()
  ringsBatch.ring(0, 0, 0, 10.6, 12.2, 0.9, 24, C_CYAN, 'y')
  ringsBatch.ring(0, 0, 0, 7.6, 8.9, 0.7, 24, C_AMBER, 'z')
  const ringsMat = new THREE.ShaderMaterial({
    toneMapped: false,
    uniforms: {
      uTime: { value: 0 },
      uRepaired: { value: 0 }
    },
    vertexShader: `
      attribute vec3 color;
      varying vec3 vColor;
      varying vec3 vPos;
      varying vec3 vNormal;
      void main() {
        vColor = color;
        vPos = position;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uRepaired;
      varying vec3 vColor;
      varying vec3 vPos;
      varying vec3 vNormal;

      void main() {
        // Dark metallic base when derelict, igniting into vivid HDR cyan/amber transceiver rings when repaired.
        float angle = length(vPos) < 9.8 ? atan(vPos.y, vPos.x) : atan(vPos.z, vPos.x);
        float seg = smoothstep(0.15, 0.55, sin(angle * 6.0 - uTime * 3.2) * 0.5 + 0.5);
        float faultBase = max(0.5 + 0.5 * sin(uTime * 1.9 + sin(uTime * 7.3)), 1e-4);
        float faultFlicker = pow(faultBase, 9.0) * 0.35;
        vec3 deadMetal = vec3(0.09, 0.12, 0.16) * (0.6 + 0.4 * abs(vNormal.y))
                       + vec3(0.42, 0.22, 0.05) * faultFlicker;
        vec3 liveGlow = vColor * (1.15 + 0.65 * seg);
        vec3 col = mix(deadMetal, liveGlow, uRepaired);
        gl_FragColor = vec4(col, 1.0);
      }
    `
  })
  const ringsMesh = new THREE.Mesh(ringsBatch.toGeometry(), ringsMat)
  ringsMesh.name = 'relay_beacon_rings'

  // 3. Additive beacon signal halo & expanding pulse aura.
  const haloGeo = new THREE.PlaneGeometry(34, 34)
  const haloMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false,
    uniforms: {
      uTime: { value: 0 },
      uRepaired: { value: 0 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        // Billboard halo facing camera in view space.
        vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float scale = length(modelViewMatrix[0].xyz);
        mv.xy += position.xy * scale;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uRepaired;
      varying vec2 vUv;

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;
        // Faint erratic amber distress ping when derelict; crisp cyan/amber beacon when repaired.
        float faultBase = max(0.5 + 0.5 * sin(uTime * 2.1 + sin(uTime * 5.7)), 1e-4);
        float fault = pow(faultBase, 10.0);
        float deadHalo = exp(-r * r * 14.0) * (0.08 + 0.38 * fault);
        vec3 deadCol = vec3(1.0, 0.55, 0.14);

        float pulseR = fract(uTime * 0.45);
        float dr = (r - pulseR) * 14.0;
        float ring = exp(-(dr * dr)) * (1.0 - pulseR);
        float core = exp(-r * r * 7.5);
        float streak = exp(-p.x * p.x * 2.4 - abs(p.y) * 28.0) * 0.65;
        vec3 liveCol = mix(vec3(0.24, 0.94, 1.0), vec3(1.0, 0.72, 0.24), smoothstep(0.15, 0.75, r));
        float liveAlpha = (core * 0.85 + ring * 0.75 + streak) * (0.85 + 0.2 * sin(uTime * 4.2));

        vec3 col = mix(deadCol * deadHalo, liveCol * liveAlpha * 1.35, uRepaired);
        float a = mix(deadHalo, liveAlpha, uRepaired);
        if (a < 0.005) discard;
        gl_FragColor = vec4(col, a);
      }
    `
  })
  const haloMesh = new THREE.Mesh(haloGeo, haloMat)
  haloMesh.name = 'relay_beacon_halo'

  group.add(coreMesh, ringsMesh, haloMesh)

  let repairedFlag = false
  let repairedBlend = 0
  let spinAngle = 0

  function setRepaired(val) {
    repairedFlag = Boolean(val)
  }

  function update(time, dt = 0, optsOrRepaired = null) {
    if (typeof optsOrRepaired === 'boolean') {
      repairedFlag = optsOrRepaired
    } else if (optsOrRepaired && typeof optsOrRepaired.repaired === 'boolean') {
      repairedFlag = optsOrRepaired.repaired
    }

    const target = repairedFlag ? 1 : 0
    if (dt > 0) {
      repairedBlend += (target - repairedBlend) * (1 - Math.exp(-3.2 * dt))
    } else {
      repairedBlend = target
    }

    // Derelict core slowly tumbles; repaired beacon stabilizes and spins up gimbal rings.
    coreMesh.rotation.z = Math.sin(time * 0.18) * 0.14 * (1 - repairedBlend * 0.7)
    spinAngle += (dt > 0 ? dt : 0) * (0.04 + 1.35 * repairedBlend)
    ringsMesh.rotation.y = spinAngle
    ringsMesh.rotation.x = Math.sin(spinAngle * 0.7) * 0.42 * repairedBlend

    ringsMat.uniforms.uTime.value = time
    ringsMat.uniforms.uRepaired.value = repairedBlend
    haloMat.uniforms.uTime.value = time
    haloMat.uniforms.uRepaired.value = repairedBlend
  }

  function dispose() {
    coreMesh.geometry.dispose()
    coreMat.dispose()
    ringsMesh.geometry.dispose()
    ringsMat.dispose()
    haloGeo.dispose()
    haloMat.dispose()
  }

  return {
    group,
    setRepaired,
    get repaired() { return repairedFlag },
    set repaired(v) { repairedFlag = Boolean(v) },
    drawCalls: 3,
    update,
    dispose
  }
}

/**
 * Batched orbital courier / tender traffic pool with illuminated nav-light trails.
 * Draw calls: 2 total for all `maxCount` craft (1 InstancedMesh hull + 1 batched additive nav/trail mesh).
 */
export function createTrafficPool(maxCount = 4) {
  const capacity = Math.max(1, maxCount | 0)
  const group = new THREE.Group()
  group.name = 'Orbital Traffic Pool'

  // Sculpted 26 m hard-surface industrial courier/tender vessel (nose along -Z, zero boxy silhouettes).
  const shipBatch = createBatch()
  // Tapered nose cone & chamfered cockpit command module
  shipBatch.cylinder(0, 0.35, -10.8, 0.75, 2.15, 5.4, 8, C_PEARL, 'z', true, 1.0)
  shipBatch.cylinder(0, 0.55, -6.2, 2.15, 2.45, 4.2, 8, C_CHALK, 'z', true, 0.96)
  shipBatch.cylinder(0, 1.35, -8.6, 0.75, 1.45, 3.2, 6, C_CARBON, 'z', true, 0.85)
  // Reinforced dorsal spine & armored keel fuselage
  shipBatch.cylinder(0, 0.15, 1.0, 2.1, 2.25, 12.6, 8, C_IRON, 'z', true, 0.92)
  shipBatch.box(0, 1.95, 0.4, 1.5, 0.65, 10.4, C_TITAN, 0.98)
  shipBatch.box(0, 2.35, -1.8, 0.9, 0.3, 4.2, C_ORANGE, 1.0)
  // Twin cylindrical pressurized cargo canisters clamped to ventral pylons
  for (const sx of [-1, 1]) {
    shipBatch.cylinder(sx * 2.95, -0.35, 0.9, 1.42, 1.42, 10.6, 8, C_CHALK, 'z', true, 0.95)
    shipBatch.cylinder(sx * 2.95, -0.35, -4.5, 0.85, 1.42, 1.3, 8, C_ORANGE, 'z', true, 1.0)
    shipBatch.cylinder(sx * 2.95, -0.35, 6.2, 1.42, 0.95, 1.2, 8, C_TITAN, 'z', true, 0.90)
    shipBatch.beam([sx * 1.4, 0.6, -2.5], [sx * 2.8, -0.1, -2.5], 0.34, C_CARBON, 4)
    shipBatch.beam([sx * 1.4, 0.6, 4.2], [sx * 2.8, -0.1, 4.2], 0.34, C_CARBON, 4)
    // Shrouded twin ion nacelles + swept stabilizer winglets + forward sensor boom
    shipBatch.cylinder(sx * 2.85, 0.35, 9.2, 1.55, 1.25, 4.6, 10, C_TITAN, 'z', true, 0.94)
    shipBatch.cylinder(sx * 2.85, 0.35, 11.7, 1.22, 1.48, 1.1, 10, C_CARBON, 'z', true, 0.82)
    shipBatch.beam([sx * 2.6, 0.45, 2.8], [sx * 7.6, 0.15, 6.4], 0.42, C_TITAN, 6)
    shipBatch.beam([sx * 2.6, 0.25, 6.4], [sx * 7.6, 0.15, 6.4], 0.34, C_IRON, 6)
    shipBatch.beam([sx * 7.6, 0.15, 6.4], [sx * 8.4, 1.9, 7.6], 0.28, C_ORANGE, 4)
  }

  const hullGeo = shipBatch.toGeometry()
  const hullMat = makeHullMaterial(0.48, 0.52, { windows: false, panelScale: 0.45 })
  const hulls = new THREE.InstancedMesh(hullGeo, hullMat, capacity)
  hulls.name = 'traffic_hulls'
  hulls.count = 0
  hulls.frustumCulled = false
  hulls.instanceMatrix.setUsage(THREE.DynamicDrawUsage)

  // Preallocated trail history & single batched additive mesh for engine glow + nav strobes + wake trails.
  const TRAIL_SAMPLES = 16
  // Per ship: (TRAIL_SAMPLES - 1) ribbon quads (2 tris = 6 verts) + 4 flare quads (port, stbd, strobe, exhaust = 24 verts)
  const VERTS_PER_SHIP = (TRAIL_SAMPLES - 1) * 6 + 24
  const totalVerts = capacity * VERTS_PER_SHIP
  const fxPositions = new Float32Array(totalVerts * 3)
  const fxColors = new Float32Array(totalVerts * 3)
  const fxUvs = new Float32Array(totalVerts * 2)

  const fxGeo = new THREE.BufferGeometry()
  const posAttr = new THREE.BufferAttribute(fxPositions, 3)
  const colAttr = new THREE.BufferAttribute(fxColors, 3)
  const uvAttr = new THREE.BufferAttribute(fxUvs, 2)
  posAttr.setUsage(THREE.DynamicDrawUsage)
  colAttr.setUsage(THREE.DynamicDrawUsage)
  uvAttr.setUsage(THREE.DynamicDrawUsage)
  fxGeo.setAttribute('position', posAttr)
  fxGeo.setAttribute('color', colAttr)
  fxGeo.setAttribute('uv', uvAttr)
  fxGeo.setDrawRange(0, 0)

  const fxMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false,
    vertexShader: `
      attribute vec3 color;
      varying vec3 vColor;
      varying vec2 vUv;
      void main() {
        vColor = color;
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying vec2 vUv;
      void main() {
        // vUv.y >= 1.5 encodes circular nav/engine flare; otherwise wake trail ribbon.
        if (vUv.y > 1.5) {
          vec2 p = vec2(vUv.x, vUv.y - 2.0) * 2.0 - 1.0;
          float r2 = dot(p, p);
          float g = exp(-r2 * 5.8);
          if (g < 0.01) discard;
          gl_FragColor = vec4(vColor * g, g);
        } else {
          float crossFade = 1.0 - abs(vUv.x * 2.0 - 1.0);
          float core = smoothstep(0.0, 0.85, crossFade);
          float glow = core * core * 0.72 + core * 0.28;
          float tail = vUv.y * vUv.y;
          float a = glow * tail * 0.76;
          if (a < 0.005) discard;
          gl_FragColor = vec4(vColor * a, a);
        }
      }
    `
  })
  const fxMesh = new THREE.Mesh(fxGeo, fxMat)
  fxMesh.name = 'traffic_nav_trails'
  fxMesh.frustumCulled = false

  group.add(hulls, fxMesh)

  // Zero-allocation ring buffer of trail samples per ship.
  const trails = Array.from({ length: capacity }, () => ({
    initialized: false,
    timer: 0,
    pts: new Float32Array(TRAIL_SAMPLES * 3),
    right: new Float32Array(TRAIL_SAMPLES * 3)
  }))

  function writeVert(idx, x, y, z, r, g, b, u, v) {
    const i3 = idx * 3
    const i2 = idx * 2
    fxPositions[i3] = x
    fxPositions[i3 + 1] = y
    fxPositions[i3 + 2] = z
    fxColors[i3] = r
    fxColors[i3 + 1] = g
    fxColors[i3 + 2] = b
    fxUvs[i2] = u
    fxUvs[i2 + 1] = v
  }

  function writeFlare(cursor, cx, cy, cz, rx, ry, rz, ux, uy, uz, size, r, g, b) {
    const s = size
    const x0 = cx - rx * s - ux * s, y0 = cy - ry * s - uy * s, z0 = cz - rz * s - uz * s
    const x1 = cx + rx * s - ux * s, y1 = cy + ry * s - uy * s, z1 = cz + rz * s - uz * s
    const x2 = cx + rx * s + ux * s, y2 = cy + ry * s + uy * s, z2 = cz + rz * s + uz * s
    const x3 = cx - rx * s + ux * s, y3 = cy - ry * s + uy * s, z3 = cz - rz * s + uz * s
    writeVert(cursor, x0, y0, z0, r, g, b, 0, 2)
    writeVert(cursor + 1, x1, y1, z1, r, g, b, 1, 2)
    writeVert(cursor + 2, x2, y2, z2, r, g, b, 1, 3)
    writeVert(cursor + 3, x0, y0, z0, r, g, b, 0, 2)
    writeVert(cursor + 4, x2, y2, z2, r, g, b, 1, 3)
    writeVert(cursor + 5, x3, y3, z3, r, g, b, 0, 3)
    return cursor + 6
  }

  function readVec(src, out) {
    if (Array.isArray(src)) return out.set(src[0], src[1], src[2])
    if (src && typeof src.x === 'number') return out.set(src.x, src.y, src.z)
    return out.set(0, 0, 0)
  }

  function update(time, dt = 0, actors = null, camera = null) {
    if (!Array.isArray(actors) || actors.length === 0) {
      hulls.count = 0
      fxGeo.setDrawRange(0, 0)
      return
    }

    let activeCount = 0
    let vertCursor = 0

    for (let i = 0; i < actors.length && activeCount < capacity; i++) {
      const actor = actors[i]
      if (!actor || actor.active === false) {
        if (i < capacity) trails[i].initialized = false
        continue
      }

      readVec(actor.pos || actor.position, _scratchPos)

      if (actor.q) {
        if (Array.isArray(actor.q)) _scratchQuat.fromArray(actor.q)
        else _scratchQuat.copy(actor.q)
      } else if (actor.vel || actor.velocity || actor.dir) {
        readVec(actor.vel || actor.velocity, _scratchFwd)
        if (_scratchFwd.lengthSq() <= 1e-4 && actor.dir) {
          readVec(actor.dir, _scratchFwd)
        }
        if (_scratchFwd.lengthSq() > 1e-4) {
          _scratchFwd.normalize()
          _scratchMat.lookAt(_zeroVec, _scratchFwd, _vUp)
          _scratchQuat.setFromRotationMatrix(_scratchMat)
        } else {
          _scratchQuat.identity()
        }
      } else {
        _scratchQuat.identity()
      }

      const scale = Number.isFinite(actor.scale) ? actor.scale : 1
      _scratchObj.position.copy(_scratchPos)
      _scratchObj.quaternion.copy(_scratchQuat)
      _scratchObj.scale.setScalar(scale)
      _scratchObj.updateMatrix()
      hulls.setMatrixAt(activeCount, _scratchObj.matrix)

      _scratchFwd.set(0, 0, -1).applyQuaternion(_scratchQuat)
      _scratchRight.set(1, 0, 0).applyQuaternion(_scratchQuat)
      _scratchUp.set(0, 1, 0).applyQuaternion(_scratchQuat)

      // Update trail ring buffer in-place; reset cleanly on sector switch, actor change, or cycle wrap.
      const tr = trails[activeCount]
      const tailX = _scratchPos.x - _scratchFwd.x * 12.2 * scale
      const tailY = _scratchPos.y - _scratchFwd.y * 12.2 * scale
      const tailZ = _scratchPos.z - _scratchFwd.z * 12.2 * scale
      const dx0 = tailX - tr.pts[0], dy0 = tailY - tr.pts[1], dz0 = tailZ - tr.pts[2]
      const jumped = tr.initialized && (tr.actorId !== actor.id || (dx0 * dx0 + dy0 * dy0 + dz0 * dz0) > 600 * 600)

      if (!tr.initialized || jumped) {
        tr.initialized = true
        tr.actorId = actor.id
        tr.timer = 0
        for (let k = 0; k < TRAIL_SAMPLES; k++) {
          const k3 = k * 3
          tr.pts[k3] = tailX - _scratchFwd.x * k * 4.5
          tr.pts[k3 + 1] = tailY - _scratchFwd.y * k * 4.5
          tr.pts[k3 + 2] = tailZ - _scratchFwd.z * k * 4.5
          tr.right[k3] = _scratchRight.x
          tr.right[k3 + 1] = _scratchRight.y
          tr.right[k3 + 2] = _scratchRight.z
        }
      } else {
        tr.timer += dt > 0 ? dt : 0.016
        if (tr.timer >= 0.09) {
          tr.timer = 0
          for (let k = TRAIL_SAMPLES - 1; k > 0; k--) {
            const dst = k * 3, src = (k - 1) * 3
            tr.pts[dst] = tr.pts[src]
            tr.pts[dst + 1] = tr.pts[src + 1]
            tr.pts[dst + 2] = tr.pts[src + 2]
            tr.right[dst] = tr.right[src]
            tr.right[dst + 1] = tr.right[src + 1]
            tr.right[dst + 2] = tr.right[src + 2]
          }
        }
        tr.pts[0] = tailX
        tr.pts[1] = tailY
        tr.pts[2] = tailZ
        tr.right[0] = _scratchRight.x
        tr.right[1] = _scratchRight.y
        tr.right[2] = _scratchRight.z
      }

      const isTender = (actor.role || actor.kind) === 'tender'
      const trailR = isTender ? 1.35 : 0.32
      const trailG = isTender ? 0.88 : 1.15
      const trailB = isTender ? 0.24 : 1.48

      // Write camera-facing, distance-compensated smooth wake ribbon segments (never collapses edge-on or subpixel-dots).
      const camPos = camera ? camera.position : _zeroVec
      const distCam = Math.hypot(_scratchPos.x - camPos.x, _scratchPos.y - camPos.y, _scratchPos.z - camPos.z)
      const distLift = Math.min(3.4, 1.0 + distCam * 0.00048)
      const toCamX = camPos.x - _scratchPos.x, toCamY = camPos.y - _scratchPos.y, toCamZ = camPos.z - _scratchPos.z
      let bbX = _scratchFwd.y * toCamZ - _scratchFwd.z * toCamY
      let bbY = _scratchFwd.z * toCamX - _scratchFwd.x * toCamZ
      let bbZ = _scratchFwd.x * toCamY - _scratchFwd.y * toCamX
      const bbLen = Math.hypot(bbX, bbY, bbZ)
      if (bbLen > 1e-4) { bbX /= bbLen; bbY /= bbLen; bbZ /= bbLen }
      else { bbX = _scratchRight.x; bbY = _scratchRight.y; bbZ = _scratchRight.z }
      for (let k = 0; k < TRAIL_SAMPLES - 1; k++) {
        const a3 = k * 3, b3 = (k + 1) * 3
        const t0 = 1 - k / (TRAIL_SAMPLES - 1)
        const t1 = 1 - (k + 1) / (TRAIL_SAMPLES - 1)
        const w0 = (2.15 * t0 + 0.55) * scale * distLift
        const w1 = (2.15 * t1 + 0.55) * scale * distLift
        const ax = tr.pts[a3], ay = tr.pts[a3 + 1], az = tr.pts[a3 + 2]
        const bx = tr.pts[b3], by = tr.pts[b3 + 1], bz = tr.pts[b3 + 2]
        const arx = bbX * w0, ary = bbY * w0, arz = bbZ * w0
        const brx = bbX * w1, bry = bbY * w1, brz = bbZ * w1

        writeVert(vertCursor, ax - arx, ay - ary, az - arz, trailR, trailG, trailB, 0, t0)
        writeVert(vertCursor + 1, ax + arx, ay + ary, az + arz, trailR, trailG, trailB, 1, t0)
        writeVert(vertCursor + 2, bx + brx, by + bry, bz + brz, trailR, trailG, trailB, 1, t1)
        writeVert(vertCursor + 3, ax - arx, ay - ary, az - arz, trailR, trailG, trailB, 0, t0)
        writeVert(vertCursor + 4, bx + brx, by + bry, bz + brz, trailR, trailG, trailB, 1, t1)
        writeVert(vertCursor + 5, bx - brx, by - bry, bz - brz, trailR, trailG, trailB, 0, t1)
        vertCursor += 6
      }

      // Port red, starboard emerald-cyan, dorsal amber strobe, aft engine core flare.
      const strobe = actor.navLights && typeof actor.navLights.strobeOn === 'boolean'
        ? (actor.navLights.strobeOn ? 1.55 : 0.35)
        : (0.45 + 1.15 * Math.pow(0.5 + 0.5 * Math.sin(time * 4.5 + activeCount * 1.9), 7))
      vertCursor = writeFlare(
        vertCursor,
        _scratchPos.x - _scratchRight.x * 8.6 * scale - _scratchFwd.x * 3.4 * scale,
        _scratchPos.y - _scratchRight.y * 8.6 * scale - _scratchFwd.y * 3.4 * scale,
        _scratchPos.z - _scratchRight.z * 8.6 * scale - _scratchFwd.z * 3.4 * scale,
        _scratchRight.x, _scratchRight.y, _scratchRight.z,
        _scratchUp.x, _scratchUp.y, _scratchUp.z,
        2.6 * scale, 1.55, 0.22, 0.12
      )
      vertCursor = writeFlare(
        vertCursor,
        _scratchPos.x + _scratchRight.x * 8.6 * scale - _scratchFwd.x * 3.4 * scale,
        _scratchPos.y + _scratchRight.y * 8.6 * scale - _scratchFwd.y * 3.4 * scale,
        _scratchPos.z + _scratchRight.z * 8.6 * scale - _scratchFwd.z * 3.4 * scale,
        _scratchRight.x, _scratchRight.y, _scratchRight.z,
        _scratchUp.x, _scratchUp.y, _scratchUp.z,
        2.6 * scale, 0.22, 1.55, 1.12
      )
      vertCursor = writeFlare(
        vertCursor,
        _scratchPos.x + _scratchUp.x * 2.4 * scale,
        _scratchPos.y + _scratchUp.y * 2.4 * scale,
        _scratchPos.z + _scratchUp.z * 2.4 * scale,
        _scratchRight.x, _scratchRight.y, _scratchRight.z,
        _scratchFwd.x, _scratchFwd.y, _scratchFwd.z,
        3.2 * scale, 1.45 * strobe, 0.92 * strobe, 0.22 * strobe
      )
      vertCursor = writeFlare(
        vertCursor,
        tailX, tailY, tailZ,
        _scratchRight.x, _scratchRight.y, _scratchRight.z,
        _scratchUp.x, _scratchUp.y, _scratchUp.z,
        4.4 * scale, trailR * 1.15, trailG * 1.15, trailB * 1.15
      )

      activeCount++
    }

    hulls.count = activeCount
    hulls.instanceMatrix.needsUpdate = true
    fxGeo.setDrawRange(0, vertCursor)
    posAttr.needsUpdate = true
    colAttr.needsUpdate = true
    uvAttr.needsUpdate = true
  }

  function dispose() {
    hullGeo.dispose()
    hullMat.dispose()
    fxGeo.dispose()
    fxMat.dispose()
  }

  return {
    group,
    maxCount: capacity,
    drawCalls: 2,
    update,
    dispose
  }
}

// Astra-grade non-berthing orbital solar collector & power-relay arrays (strictly 2 draw calls:
// 1. Triplanar PBR bolted hull armor + illuminated habitable micro-window strips + 3-slot GPU vertex spin
// 2. Restrained orbital FX: 8 crisp aviation/navigation strobes, docking-collar markers & 1 subtle nadir telemetry cone).
const SOLAR_EXCHANGE_SECTORS = Object.freeze([
  Object.freeze({
    pos: [840, -80, -1500],
    rot: [0.44, -0.42, 0.24],
    tint: 0x8ad8ff,
    fxIntensity: 0.64,
    rotorRate: 0.105,
    tenderRate: -0.26,
    gimbalRate: -0.19
  }),
  Object.freeze({
    pos: [-1190, -235, -2090],
    rot: [0.32, 0.68, -0.46],
    tint: 0xffbe6b,
    fxIntensity: 0.68,
    rotorRate: 0.125,
    tenderRate: -0.30,
    gimbalRate: 0.22
  }),
  Object.freeze({
    pos: [940, 110, -1670],
    rot: [-0.42, -0.74, 0.38],
    tint: 0xc8a4ff,
    fxIntensity: 0.66,
    rotorRate: 0.095,
    tenderRate: -0.24,
    gimbalRate: -0.24
  })
])

export function createSolarExchange(_glbUrl = null) {
  const spine = createBatch()
  const rotor = createBatch()
  const tenders = createBatch()
  const gimbal = createBatch()
  const fx = createApproachFxBatch()

  const C_SOLAR_CELL = 0x112440
  const C_RADIATOR = 0xdbe3ec
  const C_NAV_RED = 0xff4c36
  const C_NAV_WARM = 0xffe4b8
  const C_TELEM_ICE = 0xe8f6ff

  // -------------------------------------------------------------------------
  // 1. CONTINUOUS ARMORED PRESSURE CORE & CENTRAL REACTOR HUB (spinSlot 0)
  // Every bulkhead, collar, conduit, truss, radiator, and rotary alpha-joint
  // shares a physical load path with zero floating or disconnected parts.
  // -------------------------------------------------------------------------
  // Continuous pressurized transfer spine running uninterrupted from nadir dish (-112) to zenith dish (+116)
  spine.cylinder(0, 2, 0, 10.6, 10.6, 228, 16, C_CARBON, 'y', true, 0.94, 0)
  // Heavy octagonal central reactor hull & double-flanged bearing bulkhead
  spine.cylinder(0, 0, 0, 20.5, 20.5, 36, 16, C_IRON, 'y', true, 0.94, 0)
  spine.cylinder(0, 0, 0, 22.8, 22.8, 18, 16, C_PEARL, 'y', true, 1.0, 1)
  spine.cylinder(0, 14.5, 0, 23.4, 20.8, 5.4, 16, C_TITAN, 'y', true, 0.96, 0)
  spine.cylinder(0, -14.5, 0, 20.8, 23.4, 5.4, 16, C_TITAN, 'y', true, 0.96, 0)
  spine.cylinder(0, 19.2, 0, 20.6, 15.8, 4.4, 16, C_CARBON, 'y', true, 0.92, 0)
  spine.cylinder(0, -19.2, 0, 15.8, 20.6, 4.4, 16, C_CARBON, 'y', true, 0.92, 0)
  spine.cylinder(0, 17.2, 0, 21.8, 21.8, 1.4, 16, C_ORANGE, 'y', true, 1.0, 0)
  spine.cylinder(0, -17.2, 0, 21.8, 21.8, 1.4, 16, C_ORANGE, 'y', true, 1.0, 0)

  // 4 external pressurized cryo-propellant manifold tanks & armored structural buttresses on the hub
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25
    const c = Math.cos(a), s = Math.sin(a)
    spine.box(c * 21.6, 0, s * 21.6, 6.4, 24, 6.4, C_TITAN, 0.92, 0)
    // Spherical/pill pressure vessel seated inside each buttress cradle
    spine.cylinder(c * 24.4, 0, s * 24.4, 3.4, 3.4, 14, 10, C_CHALK, 'y', true, 0.96, 0)
    spine.cylinder(c * 24.4, 8.2, s * 24.4, 3.4, 1.2, 2.6, 10, C_GOLD_FOIL, 'y', true, 0.98, 0)
    spine.cylinder(c * 24.4, -8.2, s * 24.4, 1.2, 3.4, 2.6, 10, C_GOLD_FOIL, 'y', true, 0.98, 0)
    // Heavy upper & lower structural load straps locking each tank into the hub collars
    spine.beam([c * 19.5, 13.5, s * 19.5], [c * 25.0, 7.2, s * 25.0], 1.15, C_IRON, 4)
    spine.beam([c * 19.5, -13.5, s * 19.5], [c * 25.0, -7.2, s * 25.0], 1.15, C_IRON, 4)
    // Continuous external high-pressure coolant conduit pipes running full height of spine
    spine.beam([c * 12.0, -108, s * 12.0], [c * 12.0, 112, s * 12.0], 0.85, C_GOLD_FOIL, 6)
  }

  // Twin armored +Z / -Z utility docking airlocks & alignment collars anchored directly to central hub
  for (const sz of [-1, 1]) {
    spine.cylinder(0, 0, sz * 23.5, 7.8, 6.6, 9.5, 12, C_TITAN, 'z', true, 0.95, 0)
    spine.cylinder(0, 0, sz * 29.0, 6.4, 5.4, 2.6, 12, C_IRON, 'z', true, 0.92, 0)
    spine.ring(0, 0, sz * 30.8, 4.2, 5.9, 1.0, 12, C_ORANGE, 'z', 1.0, 0)
    for (const sx of [-1, 1]) {
      spine.beam([sx * 8.2, 8.8, sz * 18.5], [sx * 5.2, 4.6, sz * 29.0], 0.72, C_IRON, 4)
      spine.beam([sx * 8.2, -8.8, sz * 18.5], [sx * 5.2, -4.6, sz * 29.0], 0.72, C_IRON, 4)
    }
    // Restrained docking collar alignment marker (small warm-amber beacon)
    fx.strobe(0, 7.4, sz * 31.2, 2.6, C_NAV_WARM, sz > 0 ? 0.15 : 0.65, 2)
  }

  // External steel space-frame truss cage & bolted collar rings wrapping the continuous core
  for (const side of [-1, 1]) {
    const y0 = side * 20
    const y1 = side * 110
    const rTruss = 13.6
    const corners = [
      [rTruss, rTruss], [-rTruss, rTruss], [-rTruss, -rTruss], [rTruss, -rTruss]
    ]
    for (const [cx, cz] of corners) {
      spine.beam([cx, y0, cz], [cx, y1, cz], 1.05, C_TITAN, 4)
    }
    const bays = 5
    for (let b = 0; b < bays; b++) {
      const ya = y0 + (y1 - y0) * (b / bays)
      const yb = y0 + (y1 - y0) * ((b + 1) / bays)
      // Solid collar ring tying the external steel cage directly into the pressure core at every bay
      spine.cylinder(0, yb, 0, 14.2, 14.2, 2.2, 12, C_IRON, 'y', true, 0.92, 0)
      for (let i = 0; i < 4; i++) {
        const pA = corners[i]
        const pB = corners[(i + 1) % 4]
        spine.beam([pA[0], yb, pA[1]], [pB[0], yb, pB[1]], 0.72, C_IRON, 4)
        spine.beam([pA[0], ya, pA[1]], [pB[0], yb, pB[1]], 0.46, C_CARBON, 4)
      }
    }

    // Upper (+62) & Lower (-62) pressurized power-conversion & habitation drums with tapered pressure bulkheads
    const yHub = side * 62
    // Lower/inner conical bulkhead transition sealing core (r=13.6) flush into drum (r=28)
    spine.cylinder(0, yHub - side * 19.5, 0, side > 0 ? 15.2 : 28.0, side > 0 ? 28.0 : 15.2, 9.0, 16, C_IRON, 'y', true, 0.92, 0)
    // Main habitable armored conversion drum (hab=1 -> subtle warm recessed micro-windows)
    spine.cylinder(0, yHub, 0, 28.2, 28.2, 30.0, 20, C_CHALK, 'y', true, 1.0, 1)
    // Heavy upper & lower structural clamping bands
    spine.cylinder(0, yHub + side * 15.8, 0, 29.8, 29.2, 4.2, 20, C_TITAN, 'y', true, 0.96, 0)
    spine.cylinder(0, yHub + side * 13.0, 0, 29.2, 29.2, 1.5, 20, C_ORANGE, 'y', true, 1.0, 0)
    spine.cylinder(0, yHub - side * 15.8, 0, 29.4, 29.4, 3.8, 20, C_CARBON, 'y', true, 0.92, 0)
    // Tapered outer avionics bulkhead & stepped instrumentation deck sealing back to core
    spine.cylinder(0, yHub + side * 23.0, 0, side > 0 ? 25.0 : 17.5, side > 0 ? 17.5 : 25.0, 10.5, 16, C_CARBON, 'y', true, 0.92, 0)
    spine.cylinder(0, yHub + side * 32.5, 0, side > 0 ? 17.2 : 12.2, side > 0 ? 12.2 : 17.2, 9.5, 16, C_PEARL, 'y', true, 0.96, 1)

    // Deployable ceramic-white thermal rejection radiator wings along +/-Z (authentic ISS/Astra detail)
    for (const sz of [-1, 1]) {
      // Heavy radiator manifold mount collar bolted to drum face
      spine.box(0, yHub, sz * 29.2, 8.8, 12.0, 6.2, C_IRON, 0.94, 0)
      spine.beam([0, yHub, sz * 28.0], [0, yHub, sz * 82.0], 1.25, C_TITAN, 6)
      spine.beam([0, yHub + 10.5, sz * 26.5], [0, yHub + 1.5, sz * 46.0], 0.72, C_IRON, 4)
      spine.beam([0, yHub - 10.5, sz * 26.5], [0, yHub - 1.5, sz * 46.0], 0.72, C_IRON, 4)
      // 3 corrugated white-ceramic ammonia thermal radiator leaves per boom
      for (let r = 0; r < 3; r++) {
        const zPan = sz * (42 + r * 17.5)
        for (const sx of [-1, 1]) {
          spine.box(sx * 11.2, yHub, zPan, 18.8, 1.15, 14.5, C_RADIATOR, 0.98, 0)
          spine.box(sx * 11.2, yHub, zPan, 19.2, 1.45, 0.75, C_TITAN, 0.92, 0)
          spine.beam([0, yHub, zPan], [sx * 2.4, yHub, zPan], 0.62, C_CARBON, 4)
        }
      }
    }

    // Twin heavy articulated photovoltaic wing arrays anchored via real rotary alpha-joint yokes
    for (const wing of [-1, 1]) {
      // Heavy cylindrical rotary alpha-joint gearbox & bolted flange sleeve recessed into drum side
      spine.cylinder(wing * 29.5, yHub, 0, 8.4, 7.6, 10.5, 12, C_IRON, 'x', true, 0.94, 0)
      spine.cylinder(wing * 36.2, yHub, 0, 6.4, 5.2, 6.2, 12, C_GOLD_FOIL, 'x', true, 0.98, 0)
      spine.box(wing * 41.2, yHub, 0, 5.4, 9.2, 8.2, C_TITAN, 0.95, 0)
      // Diagonal structural gusset struts tying the alpha-joint yoke firmly to upper/lower drum bulkheads
      spine.beam([wing * 26.0, yHub + 13.5, 5.0], [wing * 41.0, yHub + 3.8, 3.0], 0.92, C_IRON, 4)
      spine.beam([wing * 26.0, yHub + 13.5, -5.0], [wing * 41.0, yHub + 3.8, -3.0], 0.92, C_IRON, 4)
      spine.beam([wing * 26.0, yHub - 13.5, 5.0], [wing * 41.0, yHub - 3.8, 3.0], 0.92, C_IRON, 4)
      spine.beam([wing * 26.0, yHub - 13.5, -5.0], [wing * 41.0, yHub - 3.8, -3.0], 0.92, C_IRON, 4)

      // 3D triangular box-truss boom (upper, lower, front & aft stabilizer chords + rigid diagonals)
      spine.beam([wing * 39, yHub + 3.4, 0], [wing * 176, yHub + 2.0, 0], 1.25, C_TITAN, 4)
      spine.beam([wing * 39, yHub - 3.4, 0], [wing * 176, yHub - 2.0, 0], 1.25, C_TITAN, 4)
      spine.beam([wing * 39, yHub, 3.0], [wing * 176, yHub, 1.8], 0.95, C_IRON, 4)
      spine.beam([wing * 39, yHub, -3.0], [wing * 176, yHub, -1.8], 0.95, C_IRON, 4)
      spine.beam([wing * 39, yHub, 0], [wing * 176, yHub, 0], 1.35, C_GOLD_FOIL, 6)
      for (let s = 0; s < 6; s++) {
        const xa = wing * (42 + s * 22)
        const xb = wing * (64 + s * 22)
        // Cross bulkheads + X-diagonals locking boom chords into rigid truss bays
        spine.beam([xa, yHub - 3.0, 0], [xa, yHub + 3.0, 0], 0.65, C_CARBON, 4)
        spine.beam([xa, yHub - 3.0, 0], [xb, yHub + 2.4, 0], 0.52, C_IRON, 4)
        spine.beam([xa, yHub + 3.0, 0], [xb, yHub - 2.4, 0], 0.52, C_IRON, 4)
      }

      // 6 solidly clamped multi-bay photovoltaic wings per arm (anchored by twin hinge brackets — zero gaps!)
      for (let j = 0; j < 6; j++) {
        const x = wing * (55 + j * 20.8)
        // Clamp collar block around the boom at each bay station
        spine.box(x, yHub, 0, 4.4, 7.6, 5.8, C_CARBON, 0.94, 0)
        for (const row of [-1, 1]) {
          const py = yHub + row * 17.8
          // Twin rigid hinge-bracket struts tying panel frame directly into the boom clamp block
          spine.beam([x - 5.2, yHub + row * 2.8, 0], [x - 5.2, py - row * 11.5, 0], 0.72, C_TITAN, 4)
          spine.beam([x + 5.2, yHub + row * 2.8, 0], [x + 5.2, py - row * 11.5, 0], 0.72, C_TITAN, 4)
          // Heavy titanium perimeter frame
          spine.box(x, py, 0, 19.4, 27.6, 1.5, C_ALLOY, 0.96, 0)
          // Deep dark-sapphire silicon photovoltaic cells
          spine.box(x, py, 0, 17.6, 25.4, 1.95, C_SOLAR_CELL, 1.0, 0)
          // Fine gold power-collection busbar & horizontal structural stiffener ribs
          spine.box(x, py, 0, 0.68, 25.8, 2.22, C_GOLD_FOIL, 1.0, 0)
          spine.box(x, py + 7.4, 0, 18.0, 0.55, 2.15, C_TITAN, 0.92, 0)
          spine.box(x, py - 7.4, 0, 18.0, 0.55, 2.15, C_TITAN, 0.92, 0)
        }
      }
      // Armored wingtip stabilizer cap & single crisp aviation anti-collision strobe (red port / warm starboard)
      spine.box(wing * 178, yHub, 0, 6.2, 9.4, 5.0, C_CHALK, 0.96, 0)
      spine.box(wing * 181.6, yHub, 0, 2.2, 6.4, 3.4, C_ORANGE, 1.0, 0)
      fx.strobe(wing * 184, yHub, 0, 3.4, wing < 0 ? C_NAV_RED : C_NAV_WARM, (wing > 0 ? 0.08 : 0.58) + (side > 0 ? 0.0 : 0.25), 2)
    }
  }

  // Zenith high-gain parabolic comms dish (+Y) seated flush on stepped pedestal collar
  spine.cylinder(0, 114, 0, 13.8, 9.6, 8.0, 16, C_TITAN, 'y', true, 0.95, 0)
  spine.dish(0, 117.5, 0, 17.5, 4.8, 18, 4, C_PEARL, C_GOLD_FOIL, 1, 0.65)
  spine.cylinder(0, 135, 0, 2.4, 1.0, 34, 10, C_ALLOY, 'y', true, 0.96, 0)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2
    spine.beam([Math.cos(a) * 12.5, 120.5, Math.sin(a) * 12.5], [0, 136, 0], 0.58, C_TITAN, 4)
    // Rear backing ribs bracing dish underside to the pedestal collar
    spine.beam([Math.cos(a + Math.PI / 3) * 9.5, 113, Math.sin(a + Math.PI / 3) * 9.5], [Math.cos(a + Math.PI / 3) * 16.5, 121.5, Math.sin(a + Math.PI / 3) * 16.5], 0.55, C_IRON, 4)
  }
  spine.beam([-12, 144, 0], [12, 144, 0], 0.52, C_ORANGE, 4)
  spine.beam([0, 149, -8], [0, 149, 8], 0.46, C_ALLOY, 4)
  // Single crisp aviation red zenith mast beacon
  fx.strobe(0, 154, 0, 3.8, C_NAV_RED, 0.12, 2)

  // Nadir parabolic power-beaming concentrator dish (-Y) seated flush on heavy armored gimbal collar
  spine.cylinder(0, -108, 0, 10.6, 14.8, 9.0, 16, C_IRON, 'y', true, 0.94, 0)
  spine.dish(0, -112, 0, 22.5, 6.8, 20, 4, C_ALLOY, C_ORANGE, -1, 0.72)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 3
    spine.beam([Math.cos(a) * 15.8, -116, Math.sin(a) * 15.8], [0, -129, 0], 0.70, C_GOLD_FOIL, 4)
    spine.beam([Math.cos(a + Math.PI / 3) * 11.0, -108, Math.sin(a + Math.PI / 3) * 11.0], [Math.cos(a + Math.PI / 3) * 20.5, -117.5, Math.sin(a + Math.PI / 3) * 20.5], 0.60, C_CARBON, 4)
  }
  spine.cylinder(0, -128.5, 0, 3.0, 1.5, 8.5, 10, C_BRONZE, 'y', true, 0.96, 0)
  // Single subtle nadir emitter status beacon
  fx.strobe(0, -133.5, 0, 3.2, C_TELEM_ICE, 0.45, 2)

  // -------------------------------------------------------------------------
  // 2. HEAVY COUNTER-ROTATING CENTRIFUGE HABITAT RING (spinSlot 1, r=82..98 m)
  // Sealed bearing hub collar + 6 heavy enclosed box-girder spokes + rim clamps
  // -------------------------------------------------------------------------
  // Heavy double-flanged rotary bearing collar tightly fitted around the central hub (r=22.5..28.5 m)
  rotor.ring(0, 0, 0, 22.6, 28.5, 7.6, 24, C_IRON, 'y', 0.94, 0)
  rotor.ring(0, 8.2, 0, 23.0, 27.6, 1.4, 24, C_GOLD_FOIL, 'y', 1.0, 0)
  rotor.ring(0, -8.2, 0, 23.0, 27.6, 1.4, 24, C_GOLD_FOIL, 'y', 1.0, 0)

  // Main pressurized centrifuge habitat torus + armored inner keel + thermal trim bands
  rotor.ring(0, 0, 0, 82.0, 96.8, 6.4, 48, C_PEARL, 'y', 1.0, 1)
  rotor.ring(0, 0, 0, 77.6, 82.2, 4.2, 48, C_CARBON, 'y', 0.92, 0)
  rotor.ring(0, 6.8, 0, 91.0, 97.6, 1.4, 48, C_TITAN, 'y', 0.96, 0)
  rotor.ring(0, -6.8, 0, 91.0, 97.6, 1.4, 48, C_TITAN, 'y', 0.96, 0)
  rotor.ring(0, 0, 0, 96.6, 98.2, 1.8, 48, C_GOLD_FOIL, 'y', 1.0, 0)

  // 6 heavy enclosed transit spokes with bolted hub sleeves, box-truss chords & rim clamp fairings
  for (let j = 0; j < 6; j++) {
    const a = (j / 6) * Math.PI * 2
    const c = Math.cos(a), s = Math.sin(a)
    const tx = -s, tz = c // tangent vector for side truss rails
    // Primary pressurized transit tube running continuously from bearing collar (26.5) into inner keel (79.5)
    rotor.beam([c * 26.5, 0, s * 26.5], [c * 79.5, 0, s * 79.5], 2.45, C_CHALK, 8)
    // Upper & lower tapered box-girder steel truss chords anchoring hub collar to centrifuge flanks
    rotor.beam([c * 27.0, 6.8, s * 27.0], [c * 79.0, 3.6, s * 79.0], 0.95, C_TITAN, 4)
    rotor.beam([c * 27.0, -6.8, s * 27.0], [c * 79.0, -3.6, s * 79.0], 0.95, C_TITAN, 4)
    // Side stabilizer rails framing the transit tube into a solid 3D girder
    rotor.beam([c * 27.5 + tx * 3.0, 0, s * 27.5 + tz * 3.0], [c * 79.0 + tx * 2.4, 0, s * 79.0 + tz * 2.4], 0.65, C_IRON, 4)
    rotor.beam([c * 27.5 - tx * 3.0, 0, s * 27.5 - tz * 3.0], [c * 79.0 - tx * 2.4, 0, s * 79.0 - tz * 2.4], 0.65, C_IRON, 4)
    // Heavy bolted root sleeve & rim bulkhead clamp fairing (eliminates spoke-to-ring seam!)
    rotor.box(c * 31.0, 0, s * 31.0, 7.6, 11.2, 7.6, C_CARBON, 0.94, 0)
    rotor.box(c * 79.2, 0, s * 79.2, 9.2, 12.6, 9.2, C_IRON, 0.94, 0)
    // External observatory / ballast / logistics module seated seamlessly on the outer rim
    if (j % 2 === 0) {
      rotor.box(c * 100.2, 0, s * 100.2, 14.5, 13.8, 15.2, C_CHALK, 0.98, 1)
      rotor.box(c * 107.8, 0, s * 107.8, 3.4, 8.6, 5.2, C_ORANGE, 1.0, 0)
      rotor.cylinder(c * 100.2, 9.0, s * 100.2, 4.4, 3.0, 4.8, 10, C_TITAN, 'y', true, 0.95, 0)
      rotor.cylinder(c * 100.2, -9.0, s * 100.2, 3.0, 4.4, 4.8, 10, C_IRON, 'y', true, 0.92, 0)
    } else {
      rotor.box(c * 98.8, 0, s * 98.8, 9.8, 15.8, 9.4, C_TITAN, 0.94, 0)
      rotor.box(c * 103.8, 0, s * 103.8, 2.4, 12.6, 3.8, C_GOLD_FOIL, 1.0, 0)
    }
  }

  // -------------------------------------------------------------------------
  // 3. COUNTER-ROTATING INNER MAGNETIC FLYWHEEL RINGS (spinSlot 4, r=44..52 m)
  // Seated on dedicated core bearing collars with braced radial trusses.
  // -------------------------------------------------------------------------
  for (const sy of [-1, 1]) {
    const yG = sy * 27
    gimbal.ring(0, yG, 0, 14.2, 19.2, 3.8, 20, C_IRON, 'y', 0.94, 0)
    gimbal.ring(0, yG, 0, 44.5, 51.6, 2.6, 36, C_ALLOY, 'y', 0.96, 0)
    gimbal.ring(0, yG, 0, 51.6, 53.6, 1.2, 36, C_GOLD_FOIL, 'y', 1.0, 0)
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25
      const c = Math.cos(a), s = Math.sin(a)
      gimbal.beam([c * 17.5, yG, s * 17.5], [c * 46.5, yG, s * 46.5], 1.25, C_TITAN, 4)
      gimbal.beam([c * 17.5, yG + sy * 3.2, s * 17.5], [c * 46.0, yG, s * 46.0], 0.62, C_IRON, 4)
      gimbal.beam([c * 17.5, yG - sy * 3.2, s * 17.5], [c * 46.0, yG, s * 46.0], 0.62, C_IRON, 4)
      gimbal.box(c * 52.8, yG, s * 52.8, 7.6, 6.2, 7.6, C_CARBON, 0.92, 0)
      gimbal.box(c * 56.6, yG, s * 56.6, 2.2, 3.6, 3.6, C_ORANGE, 1.0, 0)
    }
  }

  // -------------------------------------------------------------------------
  // 4. ORBITING INDUSTRIAL UTILITY TUGS (spinSlot 2, realistic multi-part hulls)
  // Tapered command bow, armored cargo chassis, radiator wings & twin thruster bells.
  // -------------------------------------------------------------------------
  for (const side of [-1, 1]) {
    const x = side * 144
    const y = side * 14
    const dir = -side
    // Armored central spine + pressurized logistics hull
    tenders.box(x, y, 0, 8.8, 6.6, 22, C_PEARL, 0.98, 0)
    // Tapered nose cone & armored flight deck canopy
    tenders.cylinder(x, y, dir * 13.5, 3.8, 2.0, 6.0, 8, C_CHALK, 'z', true, 0.96, 0)
    tenders.box(x, y + 3.4, dir * 6.5, 5.4, 2.8, 6.8, C_CARBON, 0.90, 0)
    // Hazard collar & dorsal docking clamp
    tenders.box(x, y, -dir * 3.5, 10.2, 7.4, 4.6, C_ORANGE, 1.0, 0)
    // Twin pylon-mounted main engine pods + nozzle bells + thermal fins
    for (const sx of [-1, 1]) {
      tenders.beam([x + sx * 3.8, y, -dir * 2.5], [x + sx * 7.6, y - 0.5, -dir * 4.5], 0.95, C_IRON, 4)
      tenders.cylinder(x + sx * 8.0, y - 0.5, -dir * 6.5, 2.3, 2.1, 12.5, 10, C_TITAN, 'z', true, 0.94, 0)
      tenders.cylinder(x + sx * 8.0, y - 0.5, -dir * 14.0, 1.6, 2.4, 3.2, 10, C_BRONZE, 'z', true, 0.94, 0)
      tenders.box(x + sx * 10.6, y - 0.5, -dir * 5.0, 3.2, 0.55, 8.5, C_RADIATOR, 0.96, 0)
    }
  }

  // -------------------------------------------------------------------------
  // 5. RESTRAINED AEROSPACE TELEMETRY & NAVIGATION FX (Draw Call #2)
  // Zero neon ring spam or blinding internal plasma beams — strictly realistic
  // orbital anti-collision beacons + 1 subtle nadir power-beaming dish cone.
  // -------------------------------------------------------------------------
  fx.quad(
    [[-5.2, -131, 0], [5.2, -131, 0], [26, -275, 0], [-26, -275, 0]],
    C_TELEM_ICE, 0.22, 3
  )
  fx.quad(
    [[0, -131, -5.2], [0, -131, 5.2], [0, -275, 26], [0, -275, -26]],
    C_TELEM_ICE, 0.22, 3
  )
  // 2 subtle perimeter navigation clearance beacons on the centrifuge plane (+/-X)
  fx.strobe(111, 0, 0, 3.6, C_NAV_WARM, 0.0, 2)
  fx.strobe(-111, 0, 0, 3.6, C_NAV_RED, 0.5, 2)

  const geo = mergeStationHullBatches([
    { batch: spine, spinSlot: 0 },
    { batch: rotor, spinSlot: 1 },
    { batch: tenders, spinSlot: 2 },
    { batch: gimbal, spinSlot: 4 }
  ])
  const mat = makeHullMaterial(0.40, 0.62, { windows: true, panelScale: 0.95 })
  const hullMesh = new THREE.Mesh(geo, mat)
  hullMesh.name = 'solar_exchange_hull'

  const fxMesh = fx.finish()
  fxMesh.name = 'solar_exchange_fx'

  const group = new THREE.Group()
  group.name = 'Solar exchange'
  group.add(hullMesh, fxMesh)

  let active = -1
  let cfg = SOLAR_EXCHANGE_SECTORS[0]
  function update(sector, time) {
    if (active !== sector) {
      cfg = SOLAR_EXCHANGE_SECTORS[sector] || SOLAR_EXCHANGE_SECTORS[0]
      group.position.fromArray(cfg.pos)
      group.rotation.fromArray(cfg.rot)
      fxMesh.material.uniforms.uTint.value.setHex(cfg.tint)
      fxMesh.material.uniforms.uIntensity.value = cfg.fxIntensity
      active = sector
    }
    mat.userData.spinAngles.set(
      cfg.rotorRate * time,
      cfg.tenderRate * time,
      0,
      cfg.gimbalRate * time
    )
    fxMesh.material.uniforms.uTime.value = time
  }

  function dispose() {
    hullMesh.geometry.dispose()
    hullMesh.material.dispose()
    fxMesh.geometry.dispose()
    fxMesh.material.dispose()
  }

  return {
    group,
    update,
    dispose,
    ready: Promise.resolve(true),
    isHeroLoaded: () => true
  }
}
