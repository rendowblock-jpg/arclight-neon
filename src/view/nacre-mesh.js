import * as THREE from 'three'
import { getPBRTexturesSync } from './pbr-textures.js'
import {
  NACRE_SECTOR_ID,
  NACRE_SECTOR_INDEX,
  NACRE_CENTER,
  NACRE_RADIUS,
  NACRE_ROT_SPEED,
  NACRE_SAFE_SLOPE_DEG,
  NACRE_ANCHORS,
  sampleNacreHeight,
  sampleNacreSurface,
  nacreLocalToSector,
  sectorToNacreLocal
} from '../world/nacre-terrain.js'

const RIM_ANCHOR = NACRE_ANCHORS['rim-pad']
const BASIN_ANCHOR = NACRE_ANCHORS['shadow-basin']

// Six cube-sphere faces configured so (tangentU x tangentV) === +normal (strict outward winding).
const CUBE_FACES = [
  { name: 'px', n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0] },
  { name: 'nx', n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0] },
  { name: 'py', n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1] },
  { name: 'ny', n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },
  { name: 'pz', n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] },
  { name: 'nz', n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0] }
]

const _vDir = new THREE.Vector3()
const _vLocalShip = new THREE.Vector3()
const _vSurfNormal = new THREE.Vector3()
const _vTan1 = new THREE.Vector3()
const _vTan2 = new THREE.Vector3()
const _vSurfLocal = new THREE.Vector3()
const _vSurfWorld = new THREE.Vector3()
const _vShipFwd = new THREE.Vector3()
const _vCol = new THREE.Color()
const _scratchObj = new THREE.Object3D()
const _scratchQuat = new THREE.Quaternion()
const _scratchQuat2 = new THREE.Quaternion()
const _scratchAxis = new THREE.Vector3()
const _scratchPos = new THREE.Vector3()
const _scratchDiff = new THREE.Vector3()
const _upY = new THREE.Vector3(0, 1, 0)
const _upX = new THREE.Vector3(1, 0, 0)

function cubeFaceUnitDir(face, u, v, out) {
  // Tangent-warped cube projection gives near-uniform texel/vertex density across corners & edges.
  const su = Math.tan(u * (Math.PI * 0.25))
  const sv = Math.tan(v * (Math.PI * 0.25))
  return out.set(
    face.n[0] + su * face.u[0] + sv * face.v[0],
    face.n[1] + su * face.u[1] + sv * face.v[1],
    face.n[2] + su * face.u[2] + sv * face.v[2]
  ).normalize()
}

function collectFaceLeaves(face, u0, u1, v0, v1, depth, leaves) {
  const uc = (u0 + u1) * 0.5
  const vc = (v0 + v1) * 0.5
  const center = cubeFaceUnitDir(face, uc, vc, new THREE.Vector3())
  const corner = cubeFaceUnitDir(face, u0, v0, new THREE.Vector3())
  const halfAng = Math.acos(Math.max(-1, Math.min(1, center.dot(corner))))

  const angRim = Math.acos(Math.max(-1, Math.min(1, center.dot(RIM_ANCHOR.unitDir))))
  const angBasin = Math.acos(Math.max(-1, Math.min(1, center.dot(BASIN_ANCHOR.unitDir))))

  let split = false
  if (depth === 0) {
    split = angRim < halfAng + 0.26 || angBasin < halfAng + 0.30
  } else if (depth === 1) {
    split = angRim < halfAng + 0.16 || angBasin < halfAng + 0.22
  } else if (depth === 2) {
    split = angRim < halfAng + 0.09 || angBasin < halfAng + 0.14
  }

  // Curvature/height-sag adaptive subdivision for steep off-pad craters & ridges so the
  // rendered terrain stays tightly locked to analytical collision across the entire moon.
  if (!split && depth < 3) {
    const tmp = new THREE.Vector3()
    let minH = Infinity, maxH = -Infinity
    for (let j = 0; j < 3; j++) {
      const vv = v0 + (v1 - v0) * (j * 0.5)
      for (let i = 0; i < 3; i++) {
        const uu = u0 + (u1 - u0) * (i * 0.5)
        cubeFaceUnitDir(face, uu, vv, tmp)
        const h = sampleNacreHeight(tmp.x, tmp.y, tmp.z)
        if (h < minH) minH = h
        if (h > maxH) maxH = h
      }
    }
    const relief = maxH - minH
    const threshold = depth === 0 ? 44.0 : depth === 1 ? 38.0 : 62.0
    if (relief > threshold) split = true
  }

  if (split) {
    collectFaceLeaves(face, u0, uc, v0, vc, depth + 1, leaves)
    collectFaceLeaves(face, uc, u1, v0, vc, depth + 1, leaves)
    collectFaceLeaves(face, u0, uc, vc, v1, depth + 1, leaves)
    collectFaceLeaves(face, uc, u1, vc, v1, depth + 1, leaves)
  } else {
    leaves.push({ u0, u1, v0, v1, depth })
  }
}

/**
 * Builds one adaptive CDLOD cube-sphere root face directly from sampleNacreSurface().
 * Includes 14 m vertical perimeter skirts around every leaf patch to eliminate T-junction cracks.
 */
function buildCubeSphereFaceGeometry(face) {
  const leaves = []
  collectFaceLeaves(face, -1, 1, -1, 1, 0, leaves)

  const positions = []
  const normals = []
  const metas = [] // (heightM, slopeDeg, biomeId, padMask)
  const indices = []
  const orbitIndices = []

  const SKIRT_DROP = 14.0
  const GRID_BY_DEPTH = [26, 20, 16, 22]
  const chordA = new THREE.Vector3()
  const chordB = new THREE.Vector3()
  const corner = new THREE.Vector3()

  for (let l = 0; l < leaves.length; l++) {
    const leaf = leaves[l]
    const segs = GRID_BY_DEPTH[leaf.depth] || 18
    const stride = segs + 1
    const baseVertex = positions.length / 3

    const unitDirs = new Float32Array(stride * stride * 3)
    for (let iy = 0; iy <= segs; iy++) {
      const fv = iy / segs
      const v = leaf.v0 + (leaf.v1 - leaf.v0) * fv
      for (let ix = 0; ix <= segs; ix++) {
        const fu = ix / segs
        const u = leaf.u0 + (leaf.u1 - leaf.u0) * fu
        cubeFaceUnitDir(face, u, v, _vDir)
        const surf = sampleNacreSurface(_vDir)

        const idx3 = (iy * stride + ix) * 3
        unitDirs[idx3] = _vDir.x
        unitDirs[idx3 + 1] = _vDir.y
        unitDirs[idx3 + 2] = _vDir.z

        positions.push(_vDir.x * surf.radiusM, _vDir.y * surf.radiusM, _vDir.z * surf.radiusM)
        normals.push(surf.normal.x, surf.normal.y, surf.normal.z)
        const biomeId = surf.biome === 'rim-pad' ? 1 : surf.biome === 'shadow-basin' ? 2 : 0
        const padMask = surf.padId ? 1 : 0
        metas.push(surf.heightM, surf.slopeDeg, biomeId, padMask)
      }
    }

    for (let iy = 0; iy < segs; iy++) {
      for (let ix = 0; ix < segs; ix++) {
        const i00 = baseVertex + iy * stride + ix
        const i10 = i00 + 1
        const i01 = i00 + stride
        const i11 = i01 + 1
        // Preserve the entire border of each patch at both levels. Each 2x2
        // interior block reuses its corner vertices when seen from orbit.
        const border = ix < 2 || iy < 2 || ix >= segs - 2 || iy >= segs - 2
        if (border) orbitIndices.push(i00, i10, i11, i00, i11, i01)
        else if ((ix & 1) === 0 && (iy & 1) === 0) {
          const far = i00 + 2 * stride
          // Split along any edge touching the dense border to avoid T junctions.
          if (ix === 2 || iy === 2 || ix === segs - 4 || iy === segs - 4) {
            const rim = [i00]
            if (iy === 2) rim.push(i10)
            rim.push(i00 + 2)
            if (ix === segs - 4) rim.push(i01 + 2)
            rim.push(far + 2)
            if (iy === segs - 4) rim.push(far + 1)
            rim.push(far)
            if (ix === 2) rim.push(i01)
            for (let k = 0; k < rim.length; ++k) orbitIndices.push(i11, rim[k], rim[(k + 1) % rim.length])
          } else orbitIndices.push(i00, i00 + 2, far + 2, i00, far + 2, far)
        }
        // Pick the diagonal closest to the collision surface at the cell
        // centre. Skip a height query when both splits agree within 50 cm.
        chordA.fromArray(positions, i00*3).add(corner.fromArray(positions, i11*3))
        chordB.fromArray(positions, i10*3).add(corner.fromArray(positions, i01*3))
        const radiusA = chordA.length() * .5
        const radiusB = chordB.length() * .5
        if (Math.abs(radiusA - radiusB) >= .5) {
          const unit = chordA.add(chordB).normalize()
          const radius = NACRE_RADIUS + sampleNacreHeight(unit.x, unit.y, unit.z)
          if (Math.abs(radiusB-radius) < Math.abs(radiusA-radius)) {
            indices.push(i00, i10, i01, i10, i11, i01)
            continue
          }
        }
        indices.push(i00, i10, i11, i00, i11, i01)
      }
    }

    const addSkirtEdge = (edgeCoords) => {
      const skirtStart = positions.length / 3
      for (let k = 0; k < edgeCoords.length; k++) {
        const localIdx = edgeCoords[k]
        const vIdx = baseVertex + localIdx
        const u3 = localIdx * 3
        const p3 = vIdx * 3
        const m4 = vIdx * 4
        positions.push(
          positions[p3] - unitDirs[u3] * SKIRT_DROP,
          positions[p3 + 1] - unitDirs[u3 + 1] * SKIRT_DROP,
          positions[p3 + 2] - unitDirs[u3 + 2] * SKIRT_DROP
        )
        normals.push(normals[p3], normals[p3 + 1], normals[p3 + 2])
        metas.push(metas[m4] - SKIRT_DROP, metas[m4 + 1], metas[m4 + 2], metas[m4 + 3])
      }
      for (let k = 0; k < edgeCoords.length - 1; k++) {
        const topA = baseVertex + edgeCoords[k]
        const topB = baseVertex + edgeCoords[k + 1]
        const botA = skirtStart + k
        const botB = skirtStart + k + 1
        indices.push(topA, botA, botB, topA, botB, topB)
        orbitIndices.push(topA, botA, botB, topA, botB, topB)
      }
    }

    const bottomEdge = []
    const topEdge = []
    const leftEdge = []
    const rightEdge = []
    for (let i = 0; i <= segs; i++) {
      bottomEdge.push(i)
      topEdge.push(segs * stride + (segs - i))
      rightEdge.push(i * stride + segs)
      leftEdge.push((segs - i) * stride)
    }
    addSkirtEdge(bottomEdge)
    addSkirtEdge(rightEdge)
    addSkirtEdge(topEdge)
    addSkirtEdge(leftEdge)
  }

  const geo = new THREE.BufferGeometry()
  geo.setIndex(indices)
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geo.setAttribute('aMeta', new THREE.Float32BufferAttribute(metas, 4))
  const orbital = new THREE.BufferGeometry()
  for (const [name, attr] of Object.entries(geo.attributes)) orbital.setAttribute(name, attr)
  orbital.setIndex(orbitIndices)
  orbital.computeBoundingSphere()
  geo.orbital = orbital
  geo.computeBoundingSphere()
  return geo
}

// Shared by the terrain and the solid deck. Coordinates are body-fixed so
// the contact darkening stays underneath a resting ship as the moon rotates.
const CONTACT_GLSL = `
  uniform vec4 uContact;
  uniform vec3 uContactAxis;
  float hullOcclusion(vec3 p) {
    if (uContact.w <= 0.0) return 1.0;
    vec3 delta = p - uContact.xyz;
    float z = dot(delta, uContactAxis);
    float r2 = dot(delta, delta);
    float fuselage = max(0.0, r2 - .76*z*z);
    float wings = r2 + 1.42*z*z;
    return 1.0 - uContact.w * (.42*exp(-fuselage*.12) + .24*exp(-wings*.044));
  }
`

function createNacreTerrainMaterial(contact, axis) {
  const maps = getPBRTexturesSync()
  return new THREE.ShaderMaterial({
    uniforms: {
      uRegolith: { value: maps.nacreRegolithAlbedo },
      uRegolithNrm: { value: maps.nacreRegolithNrm },
      uContact: contact,
      uContactAxis: axis,
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(-0.85, 0.48, -0.72).normalize() },
      uSunColor: { value: new THREE.Color(0xffc1aa) },
      uBounceColor: { value: new THREE.Color(0xb84038) },
      uZenithColor: { value: new THREE.Color(0x524066) },
      uEclipse: { value: 0 },
      uSafeSlopeDeg: { value: NACRE_SAFE_SLOPE_DEG },
      uEchoBlend: { value: 0 },
      uSlopePreview: { value: 0 },
      uScanOrigin: { value: new THREE.Vector3() },
      uScanRadius: { value: 0 },
      uScanWidth: { value: 240 },
      uHeadlightPos: { value: new THREE.Vector3() },
      uHeadlightDir: { value: new THREE.Vector3(0, 0, -1) },
      uHeadlightIntensity: { value: 0 },
      uShipPos: { value: new THREE.Vector3() },
      uShipNadir: { value: new THREE.Vector3() },
      uEnginePool: { value: 0 }
    },
    vertexShader: `
      attribute vec4 aMeta;
      varying vec3 vLocalPos;
      varying vec3 vLocalNormal;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec4 vMeta;
      varying vec3 vRotX;
      varying vec3 vRotY;
      varying vec3 vRotZ;

      void main() {
        vLocalPos = position;
        vLocalNormal = normalize(normal);
        vMeta = aMeta;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        mat3 m3 = mat3(modelMatrix);
        vRotX = normalize(m3[0]);
        vRotY = normalize(m3[1]);
        vRotZ = normalize(m3[2]);
        vWorldNormal = normalize(vRotX * normal.x + vRotY * normal.y + vRotZ * normal.z);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      ${CONTACT_GLSL}
      uniform sampler2D uRegolith;
      uniform sampler2D uRegolithNrm;
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uBounceColor;
      uniform vec3 uZenithColor;
      uniform float uEclipse;
      uniform float uSafeSlopeDeg;
      uniform float uEchoBlend;
      uniform float uSlopePreview;
      uniform vec3 uScanOrigin;
      uniform float uScanRadius;
      uniform float uScanWidth;
      uniform vec3 uHeadlightPos;
      uniform vec3 uHeadlightDir;
      uniform float uHeadlightIntensity;
      uniform vec3 uShipPos;
      uniform vec3 uShipNadir;
      uniform float uEnginePool;

      varying vec3 vLocalPos;
      varying vec3 vLocalNormal;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec4 vMeta;
      varying vec3 vRotX;
      varying vec3 vRotY;
      varying vec3 vRotZ;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      // C2-continuous quintic 2D noise + exact per-pixel analytical gradient (ZERO 2x2 quad stipple!)
      vec3 vnoise2Grad(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
        vec2 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);

        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));

        float k0 = a;
        float k1 = b - a;
        float k2 = c - a;
        float k3 = a - b - c + d;

        float val = k0 + k1 * u.x + k2 * u.y + k3 * u.x * u.y;
        vec2 grad = du * vec2(k1 + k3 * u.y, k2 + k3 * u.x);
        return vec3(val, grad);
      }

      vec4 triNoiseGradRot(vec3 p, vec3 w, float scale, mat2 rot, mat2 rotT) {
        vec3 gx = vnoise2Grad(rot * (p.yz * scale));
        vec3 gy = vnoise2Grad(rot * (p.xz * scale));
        vec3 gz = vnoise2Grad(rot * (p.xy * scale));
        vec2 dx = rotT * gx.yz;
        vec2 dy = rotT * gy.yz;
        vec2 dz = rotT * gz.yz;
        float val = gx.x * w.x + gy.x * w.y + gz.x * w.z;
        vec3 grad = (vec3(0.0, dx.x, dx.y) * w.x
                   + vec3(dy.x, 0.0, dy.y) * w.y
                   + vec3(dz.x, dz.y, 0.0) * w.z) * scale;
        return vec4(val, grad);
      }

      // Sparse, organically weathered 2D lunar micro-crater pockmarks (never uniform polka-dots!)
      vec3 craterPits2DGrad(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 o = step(vec2(0.5), f) - 1.0;
        float bestQ = 1.4;
        vec2 bestDir = vec2(0.0);
        float bestRad = 0.26;
        float bestDepth = 0.5;
        for (int iy = 0; iy <= 1; iy++) {
          for (int ix = 0; ix <= 1; ix++) {
            vec2 c = i + o + vec2(float(ix), float(iy));
            float h1 = hash21(c);
            float h2 = hash21(c + vec2(37.2, 91.7));
            float h3 = hash21(c + vec2(71.9, 14.3));
            if (h1 > 0.73) {
              vec2 center = o + vec2(float(ix), float(iy)) + vec2(0.20 + 0.60 * h2, 0.20 + 0.60 * h3);
              vec2 diff = f - center;
              float len = length(diff);
              float rad = 0.13 + 0.24 * h2 * h2;
              float q = len / rad;
              if (q < bestQ) {
                bestQ = q;
                bestRad = rad;
                bestDepth = 0.32 + 0.68 * h3;
                bestDir = len > 1e-4 ? diff / len : vec2(0.0);
              }
            }
          }
        }
        float hVal = 0.0;
        float dhDq = 0.0;
        if (bestQ < 1.32) {
          if (bestQ < 1.0) {
            float w = 1.0 - bestQ * bestQ;
            hVal -= 0.56 * bestDepth * w * w;
            dhDq += 2.24 * bestDepth * bestQ * w;
          }
          float rimArg = (bestQ - 0.98) * 4.2;
          float rimExp = exp(-rimArg * rimArg);
          hVal += 0.16 * bestDepth * rimExp;
          dhDq += -0.16 * bestDepth * 2.0 * rimArg * 4.2 * rimExp;
        }
        return vec3(hVal, bestDir * (dhDq / max(bestRad, 0.1)));
      }

      vec4 triPitsGrad(vec3 p, vec3 w, float scale) {
        vec3 px = craterPits2DGrad(p.yz * scale);
        vec3 py = craterPits2DGrad(p.xz * scale);
        vec3 pz = craterPits2DGrad(p.xy * scale);
        float val = px.x * w.x + py.x * w.y + pz.x * w.z;
        vec3 grad = (vec3(0.0, px.y, px.z) * w.x
                   + vec3(py.y, 0.0, py.z) * w.y
                   + vec3(pz.y, pz.z, 0.0) * w.z) * scale;
        return vec4(val, grad);
      }

      void main() {
        vec3 baseN = normalize(vWorldNormal);
        vec3 ln = normalize(vLocalNormal);
        float heightM = vMeta.x;
        float slopeDeg = vMeta.y;
        float biomeId = vMeta.z;
        float padMask = vMeta.w;

        vec3 camVec = cameraPosition - vWorldPos;
        float camDist = length(camVec);
        vec3 viewDir = camVec / max(camDist, 1e-4);

        // Distance-adaptive frequency LOD fades (zero orbit shimmer, razor-sharp 2 m AGL gravel!)
        float mesoVis   = 1.0 - smoothstep(420.0, 1750.0, camDist);
        float fineVis   = 1.0 - smoothstep(180.0, 920.0, camDist);
        float gravelVis = 1.0 - smoothstep(42.0, 260.0, camDist);

        vec3 wTri = pow(max(abs(ln), vec3(1e-4)), vec3(4.0));
        wTri /= max(wTri.x + wTri.y + wTri.z, 1e-4);

        // Three scales of procedural terrain under a close-range mineral texture.
        const mat2 R0 = mat2( 1.00,  0.00,  0.00,  1.00);
        const mat2 R1 = mat2( 0.80,  0.60, -0.60,  0.80);
        const mat2 R1T = mat2( 0.80, -0.60,  0.60,  0.80);
        const mat2 R2 = mat2(-0.55,  0.835, -0.835, -0.55);
        const mat2 R2T = mat2(-0.55, -0.835,  0.835, -0.55);

        // Skip expensive triplanar quintic gradients at distant orbital ranges (> 4.2 km) where bump fades out.
        vec4 gMacro = camDist < 4200.0
          ? triNoiseGradRot(vLocalPos, wTri, 0.022, R0, R0)
          : vec4(0.5 + 0.24 * sin(vLocalPos.x * 0.024 + vLocalPos.z * 0.019) * cos(vLocalPos.y * 0.026), 0.0, 0.0, 0.0);
        vec4 gMeso   = mesoVis > 0.01 ? triNoiseGradRot(vLocalPos + gMacro.yzw * 12.0 + vec3(17.3, -9.1, 23.7), wTri, 0.125, R1, R1T) : vec4(0.5, 0.0, 0.0, 0.0);
        vec4 gFine   = fineVis > 0.01 ? triNoiseGradRot(vLocalPos + gMeso.yzw * 1.9 + vec3(-31.4, 14.2, 8.9), wTri, 0.72, R2, R2T) : vec4(0.5, 0.0, 0.0, 0.0);
        // 5.4 m per tile. Rotate the sample frame with the moon, and use
        // the same object-space weights for color, packed normal and pores.
        vec4 gGravel = vec4(.5,0.,0.,0.);
        float regolithGain = 1.0;
        if (gravelVis > .001) {
          vec3 uvw = (vLocalPos + gMeso.yzw*.42) / 7.8;
          vec3 color = texture2D(uRegolith,uvw.zy).rgb*wTri.x
                     + texture2D(uRegolith,uvw.xz).rgb*wTri.y
                     + texture2D(uRegolith,uvw.xy).rgb*wTri.z;
          vec3 rx = texture2D(uRegolithNrm,uvw.zy).rgb;
          vec3 ry = texture2D(uRegolithNrm,uvw.xz).rgb;
          vec3 rz = texture2D(uRegolithNrm,uvw.xy).rgb;
          float cavity = dot(vec3(rx.b,ry.b,rz.b), wTri);
          float grain = dot(color,vec3(.2126,.7152,.0722));
          regolithGain += gravelVis * clamp((grain-.154)*2.8 + (cavity-.7)*1.2,-.48,.46);
          vec2 gx = (rx.rg-.5)*vec2(-2.,2.);
          vec2 gy = (ry.rg-.5)*vec2(-2.,2.);
          vec2 gz = (rz.rg-.5)*vec2(-2.,2.);
          vec3 grad = vec3(0.,gx.y,gx.x)*wTri.x + vec3(gy.x,0.,gy.y)*wTri.y
                    + vec3(gz.x,gz.y,0.)*wTri.z;
          gGravel = vec4(mix(.5,clamp(grain*3.2,0.,1.),gravelVis),grad);
        }

        vec4 gPitsMeso = mesoVis > 0.01 ? triPitsGrad(vLocalPos + gMacro.yzw * 18.0, wTri, 0.068) : vec4(0.0);
        vec4 gPitsFine = fineVis > 0.01 ? triPitsGrad(vLocalPos + gMeso.yzw * 3.2 + vec3(11.0, 7.0, -5.0), wTri, 0.36) : vec4(0.0);

        float slopeRock = smoothstep(10.0, 32.0, slopeDeg);
        float flatPitMask = (1.0 - padMask * 0.72) * (1.0 - slopeRock * 0.82);
        float naturalMask = 1.0 - padMask * 0.48;

        // Frequency-balanced local 3D surface gradient: rich rocky strata, regolith ruts, pebbles + sparse pits!
        vec3 localGrad = gMacro.yzw * (19.0 * naturalMask)
                       + gMeso.yzw * (4.1 * naturalMask * (0.40 + 0.60 * mesoVis))
                       + gPitsMeso.yzw * (0.62 * flatPitMask * mesoVis)
                       + gFine.yzw * (0.78 * fineVis * (0.30 + 0.70 * naturalMask))
                       + gPitsFine.yzw * (0.18 * fineVis * flatPitMask)
                       + gGravel.yzw * (2.4 * gravelVis);

        // Transform exact local gradient through Nacre's body rotation into world space & tangent-project
        vec3 worldGrad = vRotX * localGrad.x + vRotY * localGrad.y + vRotZ * localGrad.z;
        vec3 surfGrad = worldGrad - baseN * dot(worldGrad, baseN);
        float gLen = length(surfGrad);
        if (gLen > 1.85) surfGrad *= (1.85 / gLen);

        float bumpStrength = mix(1.12, 0.48, smoothstep(20.0, 1400.0, camDist));
        bumpStrength *= (1.0 - smoothstep(3200.0, 7600.0, camDist));
        vec3 n = normalize(baseN - surfGrad * bumpStrength);

        float macro = gMacro.x;
        float meso  = gMeso.x;
        float fine  = gFine.x;
        float gravel = gGravel.x;
        float grit = clamp(macro * 0.40 + meso * 0.30 + fine * 0.18 + gravel * 0.12, 0.0, 1.0);
        float pitDarken = clamp(1.0 + (gPitsMeso.x * mesoVis + gPitsFine.x * fineVis * 0.5) * flatPitMask * 0.16, 0.84, 1.08);

        // Stratified basalt & iron-dust albedo tuned to Umbra Expanse.
        float strata = 0.5 + 0.5 * sin(heightM * 0.28 + macro * 4.4 + meso * 1.1);
        vec3 basaltDark = vec3(0.102, 0.090, 0.110);
        vec3 dustMid    = vec3(0.34, 0.24, 0.23);
        vec3 crestPale  = vec3(0.54, 0.425, 0.388);

        float highTint = smoothstep(-75.0, 58.0, heightM);
        vec3 albedo = mix(basaltDark, dustMid, 0.34 + 0.54 * highTint);
        albedo = mix(albedo, crestPale, strata * 0.26 * (1.0 - slopeRock));
        albedo = mix(albedo, basaltDark * 1.14, slopeRock * 0.56);
        albedo *= (0.70 + 0.56 * grit) * pitDarken;

        // Biome nuance: noise-broken sintered ceramic mesa on Rim Observatory vs deep slate in Shadow Basin.
        // Smooth analytical angular mask eliminates coarse orbital triangle-edge stepping across Shadow Basin.
        vec3 localUnit = normalize(vLocalPos);
        vec3 rimAnchorDir = normalize(vec3(${RIM_ANCHOR.unitDir.x.toFixed(5)}, ${RIM_ANCHOR.unitDir.y.toFixed(5)}, ${RIM_ANCHOR.unitDir.z.toFixed(5)}));
        vec3 basinAnchorDir = normalize(vec3(${BASIN_ANCHOR.unitDir.x.toFixed(5)}, ${BASIN_ANCHOR.unitDir.y.toFixed(5)}, ${BASIN_ANCHOR.unitDir.z.toFixed(5)}));
        float angToRim = acos(clamp(dot(localUnit, rimAnchorDir), -1.0, 1.0));
        float angToBasin = acos(clamp(dot(localUnit, basinAnchorDir), -1.0, 1.0));
        float rimMask = 1.0 - smoothstep(0.014, 0.094, angToRim + (macro - 0.5) * 0.028 + (meso - 0.5) * 0.014);
        float basinMask = 1.0 - smoothstep(0.058, 0.145, angToBasin + (macro - 0.5) * 0.020 + (meso - 0.5) * 0.008);
        albedo = mix(albedo, vec3(0.31, 0.245, 0.235) * (0.76 + 0.42 * grit), rimMask * 0.22);
        albedo = mix(albedo, vec3(0.08, 0.09, 0.13) * (0.76 + 0.38 * grit), basinMask * 0.64);
        albedo *= regolithGain * hullOcclusion(vLocalPos);

        // Dramatic low-angle airless lunar raking sunlight on Rim Observatory while Shadow Basin remains in canyon night.
        vec3 radUp = normalize(vWorldPos - vec3(${NACRE_CENTER.x.toFixed(1)}, ${NACRE_CENTER.y.toFixed(1)}, ${NACRE_CENTER.z.toFixed(1)}));
        vec3 sunDir = normalize(mix(uSunDir, normalize(vec3(0.86, 0.30, -0.18)), 0.78));
        float orbitSmooth = smoothstep(4200.0, 9500.0, camDist);
        vec3 litN = normalize(mix(n, radUp, orbitSmooth * 0.36));
        float horizonVis = smoothstep(-0.14, 0.16, dot(radUp, sunDir));
        float canyonShadow = 1.0 - basinMask * 0.86;
        float ndl = max(0.0, dot(litN, sunDir)) * horizonVis * canyonShadow * (1.0 - 0.9 * uEclipse);

        // Powdery lunar regolith Oren-Nayar falloff + opposition backscatter surge (NaN-safe).
        float ndv = clamp(dot(litN, viewDir), 0.0, 1.0);
        float backscatter = pow(max(dot(viewDir, sunDir) * 0.5 + 0.5, 1e-4), 4.0) * 0.22 * (1.0 - slopeRock * 0.6);
        float powder = ndl > 1e-4 ? pow(ndl, 0.72) * (0.86 + 0.26 * (1.0 - ndv) + backscatter) : 0.0;

        // Warm crimson-rust Umbra planetshine illuminating Nacre's right-facing hemisphere.
        vec3 planetDir = normalize(vec3(0.84, -0.24, 0.48));
        float planetBounce = smoothstep(-0.28, 0.88, dot(litN, planetDir)) * (1.0 - 0.55 * basinMask);
        vec3 hemi = uBounceColor * (0.045 + 0.19 * planetBounce)
                  + uZenithColor * (0.045 + 0.055 * clamp(dot(litN, radUp) * 0.5 + 0.5, 0.0, 1.0));
        vec3 lit = albedo * (uSunColor * powder * 2.48 + hemi);

        // Sparkling silicate dust micro-glints & dark basalt rock sheen on sunlit slopes up close!
        if (ndl > 0.01) {
          vec3 halfRaw = sunDir + viewDir;
          float hLen = length(halfRaw);
          vec3 halfV = hLen > 1e-4 ? halfRaw / hLen : litN;
          float ndh = max(dot(litN, halfV), 0.0);
          float cliffSpec = ndh > 1e-4 ? pow(ndh, 28.0) * slopeRock * 0.26 * ndl : 0.0;

          float glintVis = 1.0 - smoothstep(20.0, 220.0, camDist);
          float sparkle = 0.0;
          if (glintVis > 0.01) {
            float gSpark = gGravel.x;
            float specAlign = ndh > 1e-4 ? pow(ndh, 6.0) : 0.0;
            sparkle = smoothstep(0.85, 0.985, gSpark) * (0.25 + 0.75 * specAlign) * glintVis * ndl * 0.85;
          }
          lit += uSunColor * (cliffSpec + sparkle);
        }

        // Crisp lunar limb scatter & crater ridge grazing highlight.
        float fres = pow(max(1.0 - ndv, 1e-4), 3.2);
        lit += mix(uBounceColor * 0.22, uSunColor * 0.42, horizonVis) * fres * (0.18 + 0.82 * horizonVis);

        // Live Arclight 07 forward searchlight illumination on dark canyon floor & crater walls!
        if (uHeadlightIntensity > 0.01) {
          vec3 toFrag = vWorldPos - uHeadlightPos;
          float dist = length(toFrag);
          vec3 dirToFrag = toFrag / max(dist, 1e-4);
          float spotCos = dot(dirToFrag, normalize(uHeadlightDir));
          float cone = smoothstep(0.90, 0.985, spotCos) + smoothstep(0.80, 0.93, spotCos) * 0.22;
          float atten = 1.0 / (1.0 + dist * dist * 0.00018);
          float spotNdl = max(0.0, dot(n, -dirToFrag));
          lit += albedo * vec3(0.86, 0.96, 1.0) * cone * atten * (0.24 + 0.96 * spotNdl) * uHeadlightIntensity * 3.8;
        }

        // Live Cyan Ion-Engine Plasma Bounce Pool projected directly onto regolith below Arclight 07 (< 45 m AGL)!
        if (uEnginePool > 0.005) {
          vec3 toShip = uShipPos - vWorldPos;
          float dShip = length(toShip);
          float dRad = length(vWorldPos - uShipNadir);
          if (dRad < 58.0) {
            float corePool = exp(-(dRad * dRad) / 96.0);
            float wideWash = exp(-(dRad * dRad) / 720.0) * 0.42;
            float distAtten = 1.0 / (1.0 + dShip * dShip * 0.0018);
            float rake = 0.26 + 0.94 * max(0.0, dot(n, toShip / max(dShip, 1e-4)));
            float flicker = 0.93 + 0.07 * sin(uTime * 31.0 + dRad * 0.25);
            vec3 plasmaCol = mix(vec3(0.18, 0.72, 1.0), vec3(0.68, 0.96, 1.0), corePool * 0.65);
            lit += (albedo * 1.35 + vec3(0.06, 0.14, 0.18)) * plasmaCol * (corePool + wideWash) * distAtten * rake * flicker * uEnginePool * 2.55;
          }
        }

        // --- Integrated Echo Topographic Elevation Contour & Safe-Slope Heatmap ---
        float contourBlend = max(uEchoBlend, uSlopePreview * (1.0 - smoothstep(420.0, 1280.0, camDist)));
        if (contourBlend > 0.005) {
          float dh = max(fwidth(heightM), 0.18);
          float c10 = abs(fract(heightM / 10.0 + 0.5) - 0.5) * 10.0;
          float line10 = 1.0 - smoothstep(dh * 0.55, dh * 1.45, c10);
          float c50 = abs(fract(heightM / 50.0 + 0.5) - 0.5) * 50.0;
          float line50 = 1.0 - smoothstep(dh * 0.9, dh * 2.1, c50);

          float unsafe = smoothstep(uSafeSlopeDeg - 1.2, uSafeSlopeDeg + 1.8, slopeDeg);
          vec3 safeCol = vec3(0.22, 0.92, 1.0);
          vec3 hazardCol = vec3(1.0, 0.60, 0.14);
          vec3 topoCol = mix(safeCol, hazardCol, unsafe);

          float hatch = smoothstep(0.65, 0.9, sin((vLocalPos.x + vLocalPos.z) * 0.45 + vLocalPos.y * 0.45));
          float slopeFill = mix(0.06, 0.10 + 0.07 * hatch, unsafe);
          float padPulse = padMask * (0.14 + 0.07 * sin(uTime * 3.4));

          float contourEnergy = line10 * 0.38 + line50 * 0.85;
          vec3 echoLayer = topoCol * (slopeFill + contourEnergy + padPulse);
          lit = mix(lit, lit * 0.62 + echoLayer, contourBlend);
        }

        // Razor-thin expanding world-space Echo lidar scan ring sweeping directly over Nacre geometry.
        if (uScanRadius > 5.0 && uEchoBlend > 0.01) {
          float dScan = abs(length(vWorldPos - uScanOrigin) - uScanRadius);
          float ringW = max(uScanWidth * 0.045, 5.0);
          float wave = exp(-pow(dScan / ringW, 2.0));
          lit += vec3(0.28, 0.96, 1.0) * wave * uEchoBlend * 0.92;
        }

        gl_FragColor = vec4(max(lit, vec3(0.0)), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  })
}

function makeTangentFrame(unitDir) {
  const up = unitDir.clone().normalize()
  const ref = Math.abs(up.y) < 0.9 ? _upY : _upX
  const right = new THREE.Vector3().crossVectors(ref, up).normalize()
  const fwd = new THREE.Vector3().crossVectors(up, right).normalize()
  return { up, right, fwd }
}

/**
 * Exact local Y elevation offset (along frame.up) where Nacre's curved analytical
 * surface intersects offset (lx, lz) in the anchor tangent frame. Ensures zero floating structures!
 */
function sampleLocalGroundY(origin, frame, lx, lz) {
  _vDir.copy(origin)
    .addScaledVector(frame.right, lx)
    .addScaledVector(frame.fwd, lz)
    .normalize()
  const surf = sampleNacreSurface(_vDir)
  _vSurfLocal.copy(_vDir).multiplyScalar(surf.radiusM).sub(origin)
  return _vSurfLocal.dot(frame.up)
}

/**
 * High-craft architectural outpost builder for Rim Observatory & Shadow Basin.
 * Tightly batched into 2 draw calls:
 *  - structMesh: hard-surface architectural geometry + procedural panel seam & lunar dust shader
 *  - glowMesh: premultiplied HDR beacons, dome windows, RTG thermal fins + translucent volumetric floodlight cones
 */
function buildSurfaceLandmarks(contact, axis) {
  const structPos = []
  const structCol = []
  const structIdx = []

  const glowSolid = { pos: [], norm: [], col: [], meta: [], idx: [] }
  const glowCones = { pos: [], norm: [], col: [], meta: [], idx: [] }

  const toLocal = (origin, frame, x, y, z) => [
    origin.x + frame.right.x * x + frame.up.x * y + frame.fwd.x * z,
    origin.y + frame.right.y * x + frame.up.y * y + frame.fwd.y * z,
    origin.z + frame.right.z * x + frame.up.z * y + frame.fwd.z * z
  ]

  function pushStructFace(pts, hex, shade = 1) {
    _vCol.setHex(hex).multiplyScalar(shade)
    const base = structPos.length / 3
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i]
      structPos.push(p[0], p[1], p[2])
      structCol.push(_vCol.r, _vCol.g, _vCol.b)
      if (i > 1) structIdx.push(base, base + i - 1, base + i)
    }
  }

  function pushGlowFace(bucket, pts, hex, shade = 1, kind = 0, fades = null) {
    _vCol.setHex(hex).multiplyScalar(shade)
    const a = pts[0], b = pts[1], c = pts[2]
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2]
    const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2]
    let nx = e1y * e2z - e1z * e2y
    let ny = e1z * e2x - e1x * e2z
    let nz = e1x * e2y - e1y * e2x
    const nl = Math.hypot(nx, ny, nz) || 1
    nx /= nl; ny /= nl; nz /= nl

    const base = bucket.pos.length / 3
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i]
      bucket.pos.push(p[0], p[1], p[2])
      bucket.norm.push(nx, ny, nz)
      bucket.col.push(_vCol.r, _vCol.g, _vCol.b)
      bucket.meta.push(kind, fades ? fades[i] : 1.0)
      if (i > 1) bucket.idx.push(base, base + i - 1, base + i)
    }
  }

  // Strictly outward CCW winding for makeTangentFrame where right x fwd = +up, fwd x up = +right, up x right = +fwd.
  function addBox(origin, frame, lx, ly, lz, sx, sy, sz, yaw, hex, isGlow = false, shade = 1, glowKind = 0) {
    const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5
    const cy = Math.cos(yaw), syw = Math.sin(yaw)
    const pt = (x, y, z) => toLocal(
      origin,
      frame,
      lx + x * cy - z * syw,
      ly + y,
      lz + x * syw + z * cy
    )
    const faces = [
      [[pt(-hx, hy, -hz), pt(hx, hy, -hz), pt(hx, hy, hz), pt(-hx, hy, hz)], shade],
      [[pt(-hx, -hy, hz), pt(hx, -hy, hz), pt(hx, -hy, -hz), pt(-hx, -hy, -hz)], shade * 0.65],
      [[pt(-hx, -hy, hz), pt(-hx, hy, hz), pt(hx, hy, hz), pt(hx, -hy, hz)], shade * 0.88],
      [[pt(hx, -hy, -hz), pt(hx, hy, -hz), pt(-hx, hy, -hz), pt(-hx, -hy, -hz)], shade * 0.78],
      [[pt(hx, -hy, -hz), pt(hx, -hy, hz), pt(hx, hy, hz), pt(hx, hy, -hz)], shade * 0.84],
      [[pt(-hx, -hy, hz), pt(-hx, -hy, -hz), pt(-hx, hy, -hz), pt(-hx, hy, hz)], shade * 0.76]
    ]
    for (let i = 0; i < faces.length; i++) {
      if (isGlow) pushGlowFace(glowSolid, faces[i][0], hex, faces[i][1], glowKind)
      else pushStructFace(faces[i][0], hex, faces[i][1])
    }
  }

  function addTiltedSlab(origin, frame, lx, ly, lz, sx, sy, sz, yaw, pitch, hex, shade = 1) {
    const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5
    const cy = Math.cos(yaw), syw = Math.sin(yaw)
    const cp = Math.cos(pitch), sp = Math.sin(pitch)
    const pt = (x, y, z) => {
      const py = y * cp - z * sp
      const pz = y * sp + z * cp
      return toLocal(origin, frame, lx + x * cy - pz * syw, ly + py, lz + x * syw + pz * cy)
    }
    pushStructFace([pt(-hx, hy, -hz), pt(hx, hy, -hz), pt(hx, hy, hz), pt(-hx, hy, hz)], hex, shade)
    pushStructFace([pt(-hx, -hy, hz), pt(hx, -hy, hz), pt(hx, -hy, -hz), pt(-hx, -hy, -hz)], hex, shade * 0.65)
    pushStructFace([pt(-hx, -hy, hz), pt(-hx, hy, hz), pt(hx, hy, hz), pt(hx, -hy, hz)], hex, shade * 0.88)
    pushStructFace([pt(hx, -hy, -hz), pt(hx, hy, -hz), pt(-hx, hy, -hz), pt(-hx, -hy, -hz)], hex, shade * 0.78)
    pushStructFace([pt(hx, -hy, -hz), pt(hx, -hy, hz), pt(hx, hy, hz), pt(hx, hy, -hz)], hex, shade * 0.84)
    pushStructFace([pt(-hx, -hy, hz), pt(-hx, -hy, -hz), pt(-hx, hy, -hz), pt(-hx, hy, hz)], hex, shade * 0.76)
  }

  // Strictly upward (+frame.up) CCW winding: makeTangentFrame has right x fwd === +up!
  function addRing(origin, frame, yOff, rIn, rOut, segs, hex, isGlow = false, shade = 1, angleOff = 0, glowKind = 0) {
    const pt = (a, r) => toLocal(origin, frame, Math.cos(a) * r, yOff, Math.sin(a) * r)
    for (let i = 0; i < segs; i++) {
      const a0 = angleOff + (i / segs) * Math.PI * 2
      const a1 = angleOff + ((i + 1) / segs) * Math.PI * 2
      const quad = [pt(a0, rIn), pt(a0, rOut), pt(a1, rOut), pt(a1, rIn)]
      if (isGlow) pushGlowFace(glowSolid, quad, hex, shade, glowKind)
      else pushStructFace(quad, hex, shade)
    }
  }

  function addDisc(origin, frame, yOff, radius, segs, hex, shade = 1, angleOff = 0) {
    const center = toLocal(origin, frame, 0, yOff, 0)
    const pt = (a) => toLocal(origin, frame, Math.cos(a) * radius, yOff, Math.sin(a) * radius)
    for (let i = 0; i < segs; i++) {
      const a0 = angleOff + (i / segs) * Math.PI * 2
      const a1 = angleOff + ((i + 1) / segs) * Math.PI * 2
      pushStructFace([center, pt(a0), pt(a1)], hex, shade)
    }
  }

  function addFrustum(origin, frame, cx, cyBot, cz, rBot, rTop, h, segs, angleOff, hex, shade = 1, capTop = true) {
    const pt = (a, r, y) => toLocal(origin, frame, cx + Math.cos(a) * r, y, cz + Math.sin(a) * r)
    const cyTop = cyBot + h
    for (let i = 0; i < segs; i++) {
      const a0 = angleOff + (i / segs) * Math.PI * 2
      const a1 = angleOff + ((i + 1) / segs) * Math.PI * 2
      const sideShade = shade * (0.78 + 0.16 * Math.cos(a0 - 0.8))
      pushStructFace([pt(a0, rBot, cyBot), pt(a1, rBot, cyBot), pt(a1, rTop, cyTop), pt(a0, rTop, cyTop)], hex, sideShade)
      if (capTop && rTop > 0.05) {
        // Outward +up winding (right x fwd === +up)
        pushStructFace([toLocal(origin, frame, cx, cyTop, cz), pt(a0, rTop, cyTop), pt(a1, rTop, cyTop)], hex, shade)
      }
    }
  }

  function addStrut(origin, frame, pA, pB, rad, hex, shade = 0.9) {
    const dx = pB[0] - pA[0], dy = pB[1] - pA[1], dz = pB[2] - pA[2]
    const len = Math.hypot(dx, dy, dz)
    if (len < 1e-3) return
    const ux = dx / len, uy = dy / len, uz = dz / len
    let rx = Math.abs(uy) < 0.9 ? -uz : 1
    let ry = 0
    let rz = Math.abs(uy) < 0.9 ? ux : 0
    const rl = Math.hypot(rx, ry, rz) || 1
    rx /= rl; ry /= rl; rz /= rl
    const bx = uy * rz - uz * ry
    const by = uz * rx - ux * rz
    const bz = ux * ry - uy * rx

    const ring = (p, a) => {
      const c = Math.cos(a) * rad, s = Math.sin(a) * rad
      return toLocal(origin, frame, p[0] + rx * c + bx * s, p[1] + ry * c + by * s, p[2] + rz * c + bz * s)
    }
    const sides = 4
    for (let i = 0; i < sides; i++) {
      const a0 = (i / sides) * Math.PI * 2 + Math.PI * 0.25
      const a1 = ((i + 1) / sides) * Math.PI * 2 + Math.PI * 0.25
      pushStructFace([ring(pA, a0), ring(pA, a1), ring(pB, a1), ring(pB, a0)], hex, shade * (0.82 + 0.14 * (i & 1)))
    }
  }

  function addVolumetricCone(origin, frame, pTop, pBot, rTop, rBot, segs, hex, intensity = 1.0) {
    const dx = pBot[0] - pTop[0], dy = pBot[1] - pTop[1], dz = pBot[2] - pTop[2]
    const len = Math.hypot(dx, dy, dz)
    if (len < 0.1) return
    const ux = dx / len, uy = dy / len, uz = dz / len
    let rx = Math.abs(uy) < 0.9 ? -uz : 1
    let ry = 0
    let rz = Math.abs(uy) < 0.9 ? ux : 0
    const rl = Math.hypot(rx, ry, rz) || 1
    rx /= rl; ry /= rl; rz /= rl
    const bx = uy * rz - uz * ry
    const by = uz * rx - ux * rz
    const bz = ux * ry - uy * rx

    const ring = (p, rad, a) => {
      const c = Math.cos(a) * rad, s = Math.sin(a) * rad
      return toLocal(origin, frame, p[0] + rx * c + bx * s, p[1] + ry * c + by * s, p[2] + rz * c + bz * s)
    }
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2
      const a1 = ((i + 1) / segs) * Math.PI * 2
      pushGlowFace(
        glowCones,
        [ring(pTop, rTop, a0), ring(pBot, rBot, a0), ring(pBot, rBot, a1), ring(pTop, rTop, a1)],
        hex,
        intensity,
        1.0,
        [1.0, 0.0, 0.0, 1.0]
      )
    }
  }

  function addGeodesicDome(origin, frame, cx, baseY, cz, radius, segs, rings, hexShell, hexRib, hexWin) {
    const pt = (a, phi, r) => toLocal(
      origin,
      frame,
      cx + Math.cos(a) * Math.cos(phi) * r,
      baseY + Math.sin(phi) * r,
      cz + Math.sin(a) * Math.cos(phi) * r
    )
    for (let r = 0; r < rings; r++) {
      const phi0 = (r / rings) * (Math.PI * 0.48)
      const phi1 = ((r + 1) / rings) * (Math.PI * 0.48)
      const isWindowBand = r === 1
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2
        const a1 = ((i + 1) / segs) * Math.PI * 2
        const shade = 0.84 + 0.16 * (r / rings)
        if (isWindowBand && i % 2 === 0) {
          // Recessed dark titanium viewport housing with dual split cabin panes + central mullion
          pushStructFace([pt(a0, phi0, radius - 0.08), pt(a1, phi0, radius - 0.08), pt(a1, phi1, radius - 0.08), pt(a0, phi1, radius - 0.08)], 0x17212d, 0.92)
          const aMid = (a0 + a1) * 0.5
          const pm0 = phi0 + 0.055, pm1 = phi1 - 0.065
          const leftA0 = a0 + 0.055, leftA1 = aMid - 0.024
          const rightA0 = aMid + 0.024, rightA1 = a1 - 0.055
          // Left and right recessed glazing strips (warm observatory interior amber-cyan gradient)
          pushGlowFace(
            glowSolid,
            [pt(leftA0, pm0, radius + 0.08), pt(leftA1, pm0, radius + 0.08), pt(leftA1, pm1, radius + 0.08), pt(leftA0, pm1, radius + 0.08)],
            hexWin,
            1.08,
            0.0
          )
          pushGlowFace(
            glowSolid,
            [pt(rightA0, pm0, radius + 0.08), pt(rightA1, pm0, radius + 0.08), pt(rightA1, pm1, radius + 0.08), pt(rightA0, pm1, radius + 0.08)],
            hexWin,
            1.02,
            0.0
          )
          // Vertical central structural mullion + overhead brow hood louver
          pushStructFace([
            pt(aMid - 0.022, phi0, radius + 0.24),
            pt(aMid + 0.022, phi0, radius + 0.24),
            pt(aMid + 0.022, phi1, radius + 0.24),
            pt(aMid - 0.022, phi1, radius + 0.24)
          ], hexRib, 0.95)
          pushStructFace([
            pt(a0 + 0.02, phi1 - 0.055, radius + 0.34),
            pt(a1 - 0.02, phi1 - 0.055, radius + 0.34),
            pt(a1 - 0.02, phi1 + 0.015, radius + 0.26),
            pt(a0 + 0.02, phi1 + 0.015, radius + 0.26)
          ], 0x3b4855, 0.94)
        } else {
          pushStructFace([pt(a0, phi0, radius), pt(a1, phi0, radius), pt(a1, phi1, radius), pt(a0, phi1, radius)], hexShell, shade)
          // Lower-ring exterior structural pressure buttresses on alternating panels
          if (r === 0 && i % 2 === 1) {
            const aMid = (a0 + a1) * 0.5
            const bW = 0.048
            pushStructFace([
              pt(aMid - bW, phi0, radius + 0.72),
              pt(aMid + bW, phi0, radius + 0.72),
              pt(aMid + bW * 0.55, phi1, radius + 0.26),
              pt(aMid - bW * 0.55, phi1, radius + 0.26)
            ], 0x4b5865, 0.90)
          }
        }
        const ribW = 0.032
        pushStructFace([
          pt(a0 - ribW, phi0, radius + 0.28),
          pt(a0 + ribW, phi0, radius + 0.28),
          pt(a0 + ribW, phi1, radius + 0.28),
          pt(a0 - ribW, phi1, radius + 0.28)
        ], hexRib, 0.92)
      }
      const bandH = 0.025
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2
        const a1 = ((i + 1) / segs) * Math.PI * 2
        pushStructFace([
          pt(a0, phi1 - bandH, radius + 0.24),
          pt(a1, phi1 - bandH, radius + 0.24),
          pt(a1, phi1 + bandH, radius + 0.24),
          pt(a0, phi1 + bandH, radius + 0.24)
        ], hexRib, 0.88)
      }
    }
    addFrustum(origin, frame, cx, baseY + radius * 0.94, cz, 4.4, 3.2, 1.6, 12, Math.PI / 12, 0x475563, 0.94)
    addFrustum(origin, frame, cx, baseY + radius * 0.94 + 1.5, cz, 2.8, 1.9, 1.8, 8, Math.PI / 8, 0x627280, 0.96)
    addBox(origin, frame, cx, baseY + radius * 0.94 + 3.55, cz, 1.15, 0.65, 1.15, 0, 0x45edff, true, 1.45, 0)
    addStrut(origin, frame, [cx + 1.8, baseY + radius * 0.96, cz - 1.2], [cx + 2.2, baseY + radius * 0.96 + 6.4, cz - 1.5], 0.12, 0x8a9aa8, 0.95)
    addStrut(origin, frame, [cx - 1.6, baseY + radius * 0.96, cz + 1.4], [cx - 1.9, baseY + radius * 0.96 + 4.8, cz + 1.7], 0.10, 0x8a9aa8, 0.95)
  }

  function addCryoSphereTank(origin, frame, cx, baseY, cz, r, hexBody, hexBand) {
    const centerY = baseY + r + 2.6
    const segs = 10, rings = 6
    const pt = (a, phi, rad) => toLocal(
      origin,
      frame,
      cx + Math.cos(a) * Math.cos(phi) * rad,
      centerY + Math.sin(phi) * rad,
      cz + Math.sin(a) * Math.cos(phi) * rad
    )
    for (let j = 0; j < rings; j++) {
      const p0 = -Math.PI * 0.46 + (j / rings) * Math.PI * 0.92
      const p1 = -Math.PI * 0.46 + ((j + 1) / rings) * Math.PI * 0.92
      const col = (j === 2 || j === 3) ? hexBand : hexBody
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2
        const a1 = ((i + 1) / segs) * Math.PI * 2
        const sh = 0.78 + 0.20 * Math.max(0, Math.sin((p0 + p1) * 0.5) * 0.5 + 0.5)
        pushStructFace([pt(a0, p0, r), pt(a1, p0, r), pt(a1, p1, r), pt(a0, p1, r)], col, sh)
      }
    }
    addFrustum(origin, frame, cx, centerY + r * 0.92, cz, 1.1, 0.7, 1.1, 8, 0, 0x566470, 0.95)
    addFrustum(origin, frame, cx, baseY - 0.8, cz, r * 1.14, r * 1.04, 1.2, 8, Math.PI / 8, 0x46525c, 0.9)
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI * 0.25
      const aPrev = a - 0.52
      const aNext = a + 0.52
      const topPt = [cx + Math.cos(a) * (r * 0.96), centerY - r * 0.22, cz + Math.sin(a) * (r * 0.96)]
      const foot1 = [cx + Math.cos(aPrev) * (r * 1.08), baseY, cz + Math.sin(aPrev) * (r * 1.08)]
      const foot2 = [cx + Math.cos(aNext) * (r * 1.08), baseY, cz + Math.sin(aNext) * (r * 1.08)]
      addStrut(origin, frame, foot1, topPt, 0.26, 0x677682, 0.94)
      addStrut(origin, frame, foot2, topPt, 0.26, 0x677682, 0.90)
    }
  }

  function addParabolicDish(origin, frame, cx, cy, cz, radius, yaw, tilt, hexFace, hexBack) {
    const cyw = Math.cos(yaw), syw = Math.sin(yaw)
    const ct = Math.cos(tilt), st = Math.sin(tilt)
    const dishPt = (lx, ly, lz) => {
      const ty = ly * ct - lz * st
      const tz = ly * st + lz * ct
      return toLocal(origin, frame, cx + lx * cyw - tz * syw, cy + ty, cz + lx * syw + tz * cyw)
    }
    const segs = 12
    const rings = [
      { r: 0.7, y: 0.0 },
      { r: radius * 0.52, y: radius * 0.14 },
      { r: radius, y: radius * 0.42 }
    ]
    for (let j = 0; j < rings.length - 1; j++) {
      const r0 = rings[j].r, y0 = rings[j].y
      const r1 = rings[j + 1].r, y1 = rings[j + 1].y
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2
        const a1 = ((i + 1) / segs) * Math.PI * 2
        const p00 = dishPt(Math.cos(a0) * r0, y0, Math.sin(a0) * r0)
        const p10 = dishPt(Math.cos(a1) * r0, y0, Math.sin(a1) * r0)
        const p11 = dishPt(Math.cos(a1) * r1, y1, Math.sin(a1) * r1)
        const p01 = dishPt(Math.cos(a0) * r1, y1, Math.sin(a0) * r1)
        pushStructFace([p00, p01, p11, p10], hexFace, 0.96 - j * 0.04)
        pushStructFace([p00, p10, p11, p01], hexBack, 0.78)
      }
    }
    const focalLocal = (lx, ly, lz) => {
      const ty = ly * ct - lz * st
      const tz = ly * st + lz * ct
      return [cx + lx * cyw - tz * syw, cy + ty, cz + lx * syw + tz * cyw]
    }
    const tip = focalLocal(0, radius * 0.84, 0)
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2
      const base = focalLocal(Math.cos(a) * radius * 0.72, radius * 0.24, Math.sin(a) * radius * 0.72)
      addStrut(origin, frame, base, tip, 0.14, 0x738290, 0.92)
    }
    addBox(origin, frame, tip[0], tip[1], tip[2], 0.9, 0.9, 0.9, yaw, 0x45edff, true, 1.65, 0)
  }

  // ============================================================================
  // 1. RIM OBSERVATORY — OCTAGONAL PAD, FLOODLIGHTS, GEODESIC DOME & COMMS TOWER
  // ============================================================================
  const rimFrame = makeTangentFrame(RIM_ANCHOR.unitDir)
  const rimOrigin = RIM_ANCHOR.localPos
  const octOff = Math.PI / 8

  // Recessed chamfered octagonal landing pad (48 m clear zone, strictly upward +up winding, clear of terrain!)
  addFrustum(rimOrigin, rimFrame, 0, -1.6, 0, 48.6, 46.8, 2.22, 8, octOff, 0x434d57, 0.92, false)
  const deckStart = structPos.length
  addRing(rimOrigin, rimFrame, 0.62, 42.4, 46.8, 8, 0x55626e, false, 1.0, octOff)
  // Concentric sintered titanium-ceramic blast deck plates (outer octagon)
  addRing(rimOrigin, rimFrame, 0.50, 24.0, 42.4, 8, 0x677480, false, 0.98, octOff)
  // Inner recessed drop bevel lip around touchdown core
  addFrustum(rimOrigin, rimFrame, 0, 0.42, 0, 21.3, 21.6, 0.12, 8, octOff, 0x2a323b, 0.90, false)
  // Alternating safety amber / charcoal segmented warning ring (24 segments, +up winding!)
  for (let i = 0; i < 24; i++) {
    const a0 = octOff + (i / 24) * Math.PI * 2
    const a1 = octOff + ((i + 1) / 24) * Math.PI * 2
    const col = i % 2 === 0 ? 0xf28d18 : 0x262d36
    const p = (a, r) => toLocal(rimOrigin, rimFrame, Math.cos(a) * r, 0.56, Math.sin(a) * r)
    pushStructFace([p(a0, 21.5), p(a0, 24.0), p(a1, 24.0), p(a1, 21.5)], col, 1.0)
  }
  // Recessed sintered titanium inner touchdown core (solid sealed octagonal deck!)
  addDisc(rimOrigin, rimFrame, 0.44, 21.5, 8, 0x45505c, 0.98, octOff)
  const deckEnd = structPos.length
  // Flush alignment crossbars & radial expansion seam channels
  addBox(rimOrigin, rimFrame, 0, 0.49, 0, 15.0, 0.08, 1.4, 0, 0x8996a3, false, 0.98)
  addBox(rimOrigin, rimFrame, 0, 0.49, 0, 1.4, 0.08, 15.0, 0, 0x8996a3, false, 0.98)
  for (let i = 0; i < 8; i++) {
    const a = octOff + (i / 8) * Math.PI * 2
    const midR = 33.2
    addBox(rimOrigin, rimFrame, Math.cos(a) * midR, 0.53, Math.sin(a) * midR, 17.6, 0.08, 0.85, -a, 0x2d3540, false, 0.95)
  }
  // Glowing cyan octagonal perimeter guide strip + inner amber touchdown reticle ring
  addRing(rimOrigin, rimFrame, 0.68, 43.1, 44.3, 8, 0x45edff, true, 1.38, octOff)
  addRing(rimOrigin, rimFrame, 0.54, 11.2, 12.2, 8, 0xffb63b, true, 1.30, octOff)

  // Chevron Approach Lead-In Apron extending cleanly along +Z (z = 47.0 .. 73.5 m)
  const apronY0 = sampleLocalGroundY(rimOrigin, rimFrame, 0, 52)
  const apronY1 = sampleLocalGroundY(rimOrigin, rimFrame, 0, 68)
  const apronTopY = Math.max(apronY0, apronY1) + 0.25
  addBox(rimOrigin, rimFrame, 0, apronTopY - 0.85, 60.0, 16.4, 1.8, 26.5, 0, 0x495460, false, 0.95)
  addBox(rimOrigin, rimFrame, -7.8, apronTopY + 0.12, 60.0, 0.9, 0.24, 26.0, 0, 0x7a8794, false, 1.0)
  addBox(rimOrigin, rimFrame, 7.8, apronTopY + 0.12, 60.0, 0.9, 0.24, 26.0, 0, 0x7a8794, false, 1.0)
  for (let c = 0; c < 3; c++) {
    const cz = 51.8 + c * 7.6
    const cy = apronTopY + 0.14
    addBox(rimOrigin, rimFrame, -2.5, cy, cz, 5.2, 0.10, 0.95, 0.45, c === 0 ? 0x45edff : 0xffaa2b, true, 1.36, 0)
    addBox(rimOrigin, rimFrame, 2.5, cy, cz, 5.2, 0.10, 0.95, -0.45, c === 0 ? 0x45edff : 0xffaa2b, true, 1.36, 0)
  }

  // 8 Perimeter Blast Deflectors + Angled Floodlight Stanchions + Volumetric Light Cones (r = 50.6 m, outside 48 m pad!)
  for (let i = 0; i < 8; i++) {
    const a = octOff + (i / 8) * Math.PI * 2
    const ca = Math.cos(a), sa = Math.sin(a)
    const sx = ca * 50.6
    const sz = sa * 50.6
    const gy = sampleLocalGroundY(rimOrigin, rimFrame, sx, sz)

    // Armored blast deflector shield centered cleanly along flat edge (skip apron & airlock sides i===1 and i===7!)
    const aMid = a + Math.PI / 8
    const bx = Math.cos(aMid) * 48.8
    const bz = Math.sin(aMid) * 48.8
    // Keep approach apron (+Z, aMid ~ PI/2) and airlock side (aMid ~ -0.23) unobstructed
    if (Math.abs(bz - 48.8) > 8 && !(bx > 40 && bz < 4 && bz > -20)) {
      const bgy = sampleLocalGroundY(rimOrigin, rimFrame, bx, bz)
      addBox(rimOrigin, rimFrame, bx, bgy - 0.1, bz, 8.6, 2.2, 2.2, -aMid + Math.PI * 0.5, 0x3b444f, false, 0.88)
      addTiltedSlab(rimOrigin, rimFrame, bx, bgy + 1.6, bz, 8.2, 3.2, 0.72, -aMid + Math.PI * 0.5, -0.55, 0x566370, 0.96)
    }

    // Floodlight Stanchion base footing + angled steel mast + cantilevered lamp head
    addFrustum(rimOrigin, rimFrame, sx, gy - 1.4, sz, 1.75, 1.15, 2.4, 6, a, 0x3e4954, 0.92)
    const basePt = [sx, gy + 0.8, sz]
    const elbowPt = [ca * 49.6, gy + 6.4, sa * 49.6]
    const headPt = [ca * 46.6, gy + 7.5, sa * 46.6]
    addStrut(rimOrigin, rimFrame, basePt, elbowPt, 0.42, 0x5f6e7c, 0.96)
    addStrut(rimOrigin, rimFrame, elbowPt, headPt, 0.30, 0x6e7e8c, 0.98)
    addBox(rimOrigin, rimFrame, headPt[0], headPt[1] - 0.15, headPt[2], 2.2, 0.72, 1.25, -a + Math.PI * 0.5, 0x2c3640, false, 0.92)
    addBox(rimOrigin, rimFrame, headPt[0], headPt[1] - 0.55, headPt[2], 1.8, 0.22, 0.95, -a + Math.PI * 0.5, 0xd8f8ff, true, 1.65, 0)
    addBox(rimOrigin, rimFrame, elbowPt[0], elbowPt[1] + 1.05, elbowPt[2], 0.95, 0.85, 0.95, -a, i % 2 === 0 ? 0x45edff : 0xffb63b, true, 1.55, 0)

    const targetPt = [ca * 33.5, 0.32, sa * 33.5]
    addVolumetricCone(rimOrigin, rimFrame, [headPt[0], headPt[1] - 0.6, headPt[2]], targetPt, 0.75, 7.8, 10, 0x9ceeff, 0.92)
  }

  // Geodesic Observatory Research Dome Complex (offset at lx=68, lz=-16 — clear of 48 m pad!)
  const domeX = 68, domeZ = -16
  const domeGY = sampleLocalGroundY(rimOrigin, rimFrame, domeX, domeZ)
  addFrustum(rimOrigin, rimFrame, domeX, domeGY - 3.2, domeZ, 20.8, 18.8, 5.6, 8, octOff, 0x4b5662, 0.94)
  addFrustum(rimOrigin, rimFrame, domeX, domeGY + 2.4, domeZ, 18.4, 17.6, 1.1, 8, octOff, 0x63707d, 0.98)
  addGeodesicDome(rimOrigin, rimFrame, domeX, domeGY + 3.4, domeZ, 16.0, 12, 4, 0xe5e3d7, 0x566471, 0x4ae8ff)

  // Pressurized Airlock Tunnel radially connecting Dome (54, -12.7) cleanly to Landing Pad Edge (45.2, -10.6)
  const airYaw = Math.atan2(-16, 68) // radial angle from pad center to dome
  const airA = [Math.cos(airYaw) * 53.8, domeGY + 4.4, Math.sin(airYaw) * 53.8]
  const airB = [Math.cos(airYaw) * 45.6, 2.2, Math.sin(airYaw) * 45.6]
  const airMidX = (airA[0] + airB[0]) * 0.5
  const airMidY = (airA[1] + airB[1]) * 0.5
  const airMidZ = (airA[2] + airB[2]) * 0.5
  const airLen = Math.hypot(airA[0] - airB[0], airA[2] - airB[2]) + 1.4
  addBox(rimOrigin, rimFrame, airMidX, airMidY, airMidZ, airLen, 3.6, 4.4, -airYaw, 0xd4d6ce, false, 0.96)
  for (let r = -1; r <= 1; r++) {
    const t = 0.5 + r * 0.30
    const rx = airB[0] + (airA[0] - airB[0]) * t
    const ry = airB[1] + (airA[1] - airB[1]) * t
    const rz = airB[2] + (airA[2] - airB[2]) * t
    addBox(rimOrigin, rimFrame, rx, ry, rz, 0.85, 4.1, 4.9, -airYaw, 0x566472, false, 0.92)
    const rgy = sampleLocalGroundY(rimOrigin, rimFrame, rx, rz)
    addStrut(rimOrigin, rimFrame, [rx, rgy - 1.4, rz], [rx, ry - 1.5, rz], 0.55, 0x495560, 0.90)
  }
  addBox(rimOrigin, rimFrame, airB[0], airB[1], airB[2], 1.8, 4.2, 5.2, -airYaw, 0x3b4550, false, 0.92)
  addBox(rimOrigin, rimFrame, airB[0] - Math.cos(airYaw) * 0.95, airB[1] + 1.4, airB[2] - Math.sin(airYaw) * 0.95, 0.35, 0.55, 3.4, -airYaw, 0xffaa2b, true, 1.45, 0)

  // Twin Spherical Cryo-Propellant Tanks on Triangulated Struts + Overhead Feed Manifold
  const tank1X = 62, tank1Z = -41
  const tank2X = 75, tank2Z = -37
  const tank1GY = sampleLocalGroundY(rimOrigin, rimFrame, tank1X, tank1Z)
  const tank2GY = sampleLocalGroundY(rimOrigin, rimFrame, tank2X, tank2Z)
  addCryoSphereTank(rimOrigin, rimFrame, tank1X, tank1GY, tank1Z, 4.4, 0xe8e6dc, 0xf08c18)
  addCryoSphereTank(rimOrigin, rimFrame, tank2X, tank2GY, tank2Z, 4.4, 0xe8e6dc, 0x3896d8)
  addStrut(rimOrigin, rimFrame, [tank1X, tank1GY + 11.4, tank1Z], [tank2X, tank2GY + 11.4, tank2Z], 0.42, 0xc8ccd0, 0.96)
  addStrut(rimOrigin, rimFrame, [tank1X, tank1GY + 11.2, tank1Z], [domeX - 2, domeGY + 8.5, domeZ - 14], 0.45, 0xc8ccd0, 0.94)
  addStrut(rimOrigin, rimFrame, [tank2X, tank2GY + 11.2, tank2Z], [domeX + 4, domeGY + 8.5, domeZ - 13], 0.45, 0xc8ccd0, 0.94)

  // Lattice Comms Tower with Parabolic Telemetry Dish at (85, -19)
  const twrX = 85, twrZ = -19
  const twrGY = sampleLocalGroundY(rimOrigin, rimFrame, twrX, twrZ)
  addFrustum(rimOrigin, rimFrame, twrX, twrGY - 2.8, twrZ, 5.4, 4.2, 3.8, 4, Math.PI * 0.25, 0x45505c, 0.92)
  const twrTiers = 5
  const twrH = 38.0
  for (let tier = 0; tier < twrTiers; tier++) {
    const t0 = tier / twrTiers
    const t1 = (tier + 1) / twrTiers
    const y0 = twrGY + 0.8 + t0 * twrH
    const y1 = twrGY + 0.8 + t1 * twrH
    const r0 = 3.2 * (1 - t0 * 0.62)
    const r1 = 3.2 * (1 - t1 * 0.62)
    for (let c = 0; c < 4; c++) {
      const a0 = (c / 4) * Math.PI * 2 + Math.PI * 0.25
      const a1 = ((c + 1) / 4) * Math.PI * 2 + Math.PI * 0.25
      const b0 = [twrX + Math.cos(a0) * r0, y0, twrZ + Math.sin(a0) * r0]
      const b1 = [twrX + Math.cos(a1) * r0, y0, twrZ + Math.sin(a1) * r0]
      const u0 = [twrX + Math.cos(a0) * r1, y1, twrZ + Math.sin(a0) * r1]
      const u1 = [twrX + Math.cos(a1) * r1, y1, twrZ + Math.sin(a1) * r1]
      addStrut(rimOrigin, rimFrame, b0, u0, 0.24, 0x768694, 0.95)
      addStrut(rimOrigin, rimFrame, u0, u1, 0.16, 0x5c6b78, 0.90)
      addStrut(rimOrigin, rimFrame, b0, u1, 0.13, 0x627280, 0.86)
    }
  }
  addFrustum(rimOrigin, rimFrame, twrX, twrGY + 22.0, twrZ, 3.6, 3.6, 0.7, 8, octOff, 0x556470, 0.96)
  addParabolicDish(rimOrigin, rimFrame, twrX - 1.2, twrGY + 26.8, twrZ + 2.2, 6.2, 0.48, 0.64, 0xdeddd4, 0x4f5c68)
  addStrut(rimOrigin, rimFrame, [twrX, twrGY + 38.8, twrZ], [twrX, twrGY + 45.2, twrZ], 0.18, 0x8998a6, 0.98)
  addBox(rimOrigin, rimFrame, twrX, twrGY + 45.6, twrZ, 1.5, 1.5, 1.5, 0, 0x45edff, true, 1.72, 0)

  // ============================================================================
  // 2. SHADOW BASIN — CANYON GUIDANCE RING, CANTILEVERED SURVEY PYLON & RTG ARRAY
  // ============================================================================
  const basinFrame = makeTangentFrame(BASIN_ANCHOR.unitDir)
  const basinOrigin = BASIN_ANCHOR.localPos

  // Canyon-floor armored perimeter guidance apron & crisp HDR amber ring (r = 35..41.5 m, strictly +up winding!)
  addFrustum(basinOrigin, basinFrame, 0, -1.4, 0, 42.6, 41.4, 1.92, 24, 0, 0x252f3a, 0.90, false)
  addRing(basinOrigin, basinFrame, 0.52, 34.8, 41.4, 24, 0x313d4b, false, 0.96, 0)
  addRing(basinOrigin, basinFrame, 0.62, 37.2, 39.0, 24, 0xff9a28, true, 1.38, 0)
  addRing(basinOrigin, basinFrame, 0.50, 12.0, 12.9, 12, 0x45edff, true, 1.24, 0)
  // 6 armored guidance beacon pylons + subtle downward amber volumetric light cones (r = 46 m, clear of 44 m pad!)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    const ca = Math.cos(a), sa = Math.sin(a)
    const x = ca * 46.0
    const z = sa * 46.0
    const gy = sampleLocalGroundY(basinOrigin, basinFrame, x, z)
    addFrustum(basinOrigin, basinFrame, x, gy - 1.4, z, 1.6, 1.0, 2.2, 6, a, 0x2c3744, 0.92)
    addStrut(basinOrigin, basinFrame, [x, gy + 0.7, z], [ca * 44.2, gy + 5.2, sa * 44.2], 0.32, 0x3e4c5b, 0.95)
    addBox(basinOrigin, basinFrame, ca * 44.0, gy + 5.6, sa * 44.0, 1.5, 0.95, 1.5, -a, 0xff9a28, true, 1.58, 0)
    addVolumetricCone(basinOrigin, basinFrame, [ca * 43.8, gy + 5.1, sa * 43.8], [ca * 35.5, 0.32, sa * 35.5], 0.6, 5.8, 8, 0xffb85c, 0.85)
    addBox(basinOrigin, basinFrame, ca * 29.5, 0.36, sa * 29.5, 5.2, 0.12, 1.1, -a, 0xff9a28, true, 1.28, 0)
  }

  // Sleek Cantilevered Survey Transceiver Pylon at (-50, 20)
  const pyX = -50, pyZ = 20
  const pyGY = sampleLocalGroundY(basinOrigin, basinFrame, pyX, pyZ)
  addFrustum(basinOrigin, basinFrame, pyX, pyGY - 2.6, pyZ, 4.8, 3.2, 3.8, 6, 0, 0x323d4a, 0.92)
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 + 0.4
    const fx = pyX + Math.cos(a) * 6.5
    const fz = pyZ + Math.sin(a) * 6.5
    const fgy = sampleLocalGroundY(basinOrigin, basinFrame, fx, fz)
    addStrut(basinOrigin, basinFrame, [fx, fgy - 1.2, fz], [pyX, pyGY + 6.5, pyZ], 0.55, 0x455362, 0.94)
  }
  const spineBase = [pyX, pyGY + 1.2, pyZ]
  const spineKnee = [pyX - 1.8, pyGY + 11.5, pyZ + 1.0]
  const spineTip = [pyX + 5.6, pyGY + 21.8, pyZ - 3.2]
  addStrut(basinOrigin, basinFrame, spineBase, spineKnee, 1.15, 0x4c5b6a, 0.95)
  addStrut(basinOrigin, basinFrame, spineKnee, spineTip, 0.88, 0x5c6e7e, 0.98)
  addStrut(basinOrigin, basinFrame, [pyX + 2.2, pyGY + 2.4, pyZ - 1.2], spineTip, 0.36, 0x6f8292, 0.94)
  addBox(basinOrigin, basinFrame, spineTip[0], spineTip[1] + 0.8, spineTip[2], 3.4, 2.2, 3.4, 0.42, 0x2c3846, false, 0.95)
  addBox(basinOrigin, basinFrame, spineTip[0], spineTip[1] + 2.8, spineTip[2], 2.2, 3.6, 2.2, 0.42, 0x45edff, true, 1.72, 0)
  addParabolicDish(basinOrigin, basinFrame, spineKnee[0] + 2.2, spineKnee[1] + 2.6, spineKnee[2] - 1.5, 4.0, -0.5, 0.52, 0x8ea0b0, 0x35404d)

  // Solar-Independent RTG Heat-Fin Array glowing faint warm blackbody amber at (-56, 11)
  const rtgX = -56, rtgZ = 11
  const rtgGY = sampleLocalGroundY(basinOrigin, basinFrame, rtgX, rtgZ)
  addFrustum(basinOrigin, basinFrame, rtgX, rtgGY - 2.0, rtgZ, 3.2, 2.5, 2.6, 6, 0, 0x2d3640, 0.92)
  addFrustum(basinOrigin, basinFrame, rtgX, rtgGY + 0.6, rtgZ, 1.55, 1.45, 7.6, 8, 0, 0x3d4752, 0.95)
  addFrustum(basinOrigin, basinFrame, rtgX, rtgGY + 8.2, rtgZ, 1.45, 0.85, 1.1, 8, 0, 0x525e6b, 0.96)
  for (let f = 0; f < 6; f++) {
    const a = (f / 6) * Math.PI * 2
    const ca = Math.cos(a), sa = Math.sin(a)
    addBox(basinOrigin, basinFrame, rtgX + ca * 2.15, rtgGY + 4.4, rtgZ + sa * 2.15, 2.0, 6.2, 0.24, -a, 0x2a313a, false, 0.92)
    addBox(basinOrigin, basinFrame, rtgX + ca * 2.45, rtgGY + 4.4, rtgZ + sa * 2.45, 1.15, 5.4, 0.30, -a, 0xff6e1a, true, 0.95, 2.0)
  }
  addStrut(basinOrigin, basinFrame, [rtgX, rtgGY + 1.8, rtgZ], [pyX, pyGY + 2.2, pyZ], 0.38, 0x4b5663, 0.92)

  // --- Assemble structMesh (1 draw call, procedural architectural panel seams & lunar grit via onBeforeCompile) ---
  const structGeo = new THREE.BufferGeometry()
  structGeo.setIndex(structIdx)
  structGeo.setAttribute('position', new THREE.Float32BufferAttribute(structPos, 3))
  structGeo.setAttribute('color', new THREE.Float32BufferAttribute(structCol, 3))
  // A single continuous UV frame for the octagonal deck. Keep the existing
  // raised crossbars, emitters and hazard striping above the blast staining.
  const deck = new Float32Array(structPos.length)
  for (let i = deckStart; i < deckEnd; i += 3) {
    _scratchPos.fromArray(structPos, i).sub(rimOrigin)
    deck[i] = .5 + _scratchPos.dot(rimFrame.right) / 86.5
    deck[i+1] = .5 + _scratchPos.dot(rimFrame.fwd) / 86.5
    deck[i+2] = 1
  }
  structGeo.setAttribute('aDeck', new THREE.BufferAttribute(deck, 3))
  structGeo.computeVertexNormals()
  structGeo.computeBoundingSphere()

  const structMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.66,
    metalness: 0.28,
    envMapIntensity: 0.55
  })
  structMat.customProgramCacheKey = () => 'nacre-outpost-arch-v4'
  structMat.onBeforeCompile = (shader) => {
    const maps = getPBRTexturesSync()
    shader.uniforms.uPadColor = { value: maps.landingPadAlbedo }
    shader.uniforms.uPadDetail = { value: maps.landingPadNrm }
    shader.uniforms.uPadRight = { value: rimFrame.right }
    shader.uniforms.uPadFwd = { value: rimFrame.fwd }
    shader.uniforms.uContact = contact
    shader.uniforms.uContactAxis = axis
    shader.vertexShader = `
      attribute vec3 aDeck;
      uniform vec3 uPadRight;
      uniform vec3 uPadFwd;
      varying vec3 vDeck;
      varying vec3 vPadU;
      varying vec3 vPadV;
      varying vec3 vArchPos;
      varying vec3 vArchNorm;
    ` + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vArchPos = position;
      vArchNorm = normalize(normal);
      vDeck = aDeck;
      vPadU = normalMatrix * uPadRight;
      vPadV = normalMatrix * uPadFwd;
    `)
    shader.fragmentShader = `
      ${CONTACT_GLSL}
      uniform sampler2D uPadColor;
      uniform sampler2D uPadDetail;
      varying vec3 vDeck;
      varying vec3 vPadU;
      varying vec3 vPadV;
      varying vec3 vArchPos;
      varying vec3 vArchNorm;

      float archHash(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }

      float archNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(archHash(i), archHash(i + vec2(1.0, 0.0)), u.x),
          mix(archHash(i + vec2(0.0, 1.0)), archHash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
    ` + shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      vec3 aN = abs(normalize(vArchNorm));
      vec2 plateUv = aN.y > max(aN.x, aN.z) ? vArchPos.xz : (aN.x > aN.z ? vArchPos.yz : vArchPos.xy);

      // Anti-aliased 3.0 m primary architectural hull seams + 1.0 m sintered sub-plates
      vec2 g1 = abs(fract(plateUv * 0.33 + 0.5) - 0.5) / 0.33;
      float d1 = min(g1.x, g1.y);
      float aa1 = clamp(fwidth(d1) * 1.4, 0.012, 0.14);
      float seam1 = 1.0 - smoothstep(0.015, 0.052 + aa1, d1);

      vec2 g2 = abs(fract(plateUv * 1.0 + 0.5) - 0.5);
      float d2 = min(g2.x, g2.y);
      float aa2 = clamp(fwidth(d2) * 1.4, 0.008, 0.09);
      float seam2 = (1.0 - smoothstep(0.008, 0.022 + aa2, d2)) * 0.38;

      // Subtle sintered ceramic micro-grit & fine lunar dust patina (zero blotchy camouflage!)
      float gritA = archNoise(plateUv * 0.45);
      float gritB = archNoise(plateUv * 3.4 + vec2(13.4, -7.2));
      float weathering = 0.93 + 0.14 * (gritA * 0.55 + gritB * 0.45);
      float upFace = clamp(dot(normalize(vArchNorm), normalize(vArchPos)), 0.0, 1.0);
      float dustCoat = upFace * smoothstep(0.50, 0.92, gritA) * 0.12;

      diffuseColor.rgb *= weathering * (1.0 - seam1 * 0.24 - seam2 * 0.12);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.28, 0.24, 0.23), dustCoat);
      vec3 padDetail = vec3(.5,.5,.7);
      if (vDeck.z > .5) {
        vec3 paint = texture2D(uPadColor,vDeck.xy).rgb;
        float amber = smoothstep(.08,.29,diffuseColor.r - diffuseColor.b);
        padDetail = texture2D(uPadDetail,vDeck.xy).rgb;
        vec3 coat = paint * vec3(1.16,1.25,1.38) * (.55 + .64*padDetail.b);
        diffuseColor.rgb = mix(diffuseColor.rgb,coat,.85-.65*amber);
      }
      diffuseColor.rgb *= hullOcclusion(vArchPos);
    `).replace('#include <roughnessmap_fragment>', `
      #include <roughnessmap_fragment>
      vec3 aNR = abs(normalize(vArchNorm));
      vec2 rUv = aNR.y > max(aNR.x, aNR.z) ? vArchPos.xz : (aNR.x > aNR.z ? vArchPos.yz : vArchPos.xy);
      float rGrit = archNoise(rUv * 3.2 + vec2(5.1, 9.7));
      roughnessFactor = clamp(roughnessFactor + (rGrit - 0.5) * 0.10 + (.7-padDetail.b)*.53, 0.42, 0.88);
    `).replace('#include <normal_fragment_maps>', `
      #include <normal_fragment_maps>
      vec2 padSlope = (padDetail.rg - .5)*vec2(2.,-2.);
      normal = normalize(normal + vPadU*padSlope.x + vPadV*padSlope.y);
    `)
  }
  const structMesh = new THREE.Mesh(structGeo, structMat)
  structMesh.name = 'nacre_surface_structures'

  // --- Assemble glowMesh (1 premultiplied draw call: solid HDR beacons + additive volumetric cones!) ---
  const solidVertCount = glowSolid.pos.length / 3
  const combinedGlowPos = glowSolid.pos.concat(glowCones.pos)
  const combinedGlowNorm = glowSolid.norm.concat(glowCones.norm)
  const combinedGlowCol = glowSolid.col.concat(glowCones.col)
  const combinedGlowMeta = glowSolid.meta.concat(glowCones.meta)
  const combinedGlowIdx = glowSolid.idx.slice()
  for (let i = 0; i < glowCones.idx.length; i++) {
    combinedGlowIdx.push(glowCones.idx[i] + solidVertCount)
  }

  const glowGeo = new THREE.BufferGeometry()
  glowGeo.setIndex(combinedGlowIdx)
  glowGeo.setAttribute('position', new THREE.Float32BufferAttribute(combinedGlowPos, 3))
  glowGeo.setAttribute('normal', new THREE.Float32BufferAttribute(combinedGlowNorm, 3))
  glowGeo.setAttribute('color', new THREE.Float32BufferAttribute(combinedGlowCol, 3))
  glowGeo.setAttribute('aGlowMeta', new THREE.Float32BufferAttribute(combinedGlowMeta, 2))
  glowGeo.computeBoundingSphere()

  const glowMat = new THREE.ShaderMaterial({
    toneMapped: false,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: {
      uTime: { value: 0 },
      uSurfaceGuide: { value: 0 },
      uBasinGuide: { value: 0 }
    },
    vertexShader: `
      attribute vec3 color;
      attribute vec2 aGlowMeta;
      varying vec3 vColor;
      varying vec3 vPos;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec2 vGlowMeta;
      void main() {
        vColor = color;
        vPos = position;
        vGlowMeta = aGlowMeta;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uSurfaceGuide;
      uniform float uBasinGuide;
      varying vec3 vColor;
      varying vec3 vPos;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec2 vGlowMeta;
      void main() {
        vec3 unitP = normalize(vPos);
        float isRimSite = smoothstep(0.94, 0.99, dot(unitP, normalize(vec3(${RIM_ANCHOR.unitDir.x.toFixed(5)}, ${RIM_ANCHOR.unitDir.y.toFixed(5)}, ${RIM_ANCHOR.unitDir.z.toFixed(5)}))));
        float isBasinSite = smoothstep(0.94, 0.99, dot(unitP, normalize(vec3(${BASIN_ANCHOR.unitDir.x.toFixed(5)}, ${BASIN_ANCHOR.unitDir.y.toFixed(5)}, ${BASIN_ANCHOR.unitDir.z.toFixed(5)}))));
        float guideBoost = 1.0 + uSurfaceGuide * isRimSite * 0.55 + uBasinGuide * isBasinSite * 0.48;
        vec3 tintCol = mix(vColor, vec3(0.32, 0.98, 0.88), uSurfaceGuide * isRimSite * 0.24);
        tintCol = mix(tintCol, vec3(0.36, 0.90, 1.0), uBasinGuide * isBasinSite * 0.22);

        float kind = vGlowMeta.x;
        if (kind > 0.5 && kind < 1.5) {
          vec3 wn = normalize(vWorldNormal);
          vec3 vd = normalize(cameraPosition - vWorldPos);
          float edgeSoft = pow(max(abs(dot(wn, vd)), 1e-4), 1.65);
          float axial = smoothstep(0.0, 0.96, vGlowMeta.y);
          float dustMote = 0.92 + 0.08 * sin(uTime * 1.9 + vPos.x * 0.25 + vPos.z * 0.25);
          float beam = axial * axial * edgeSoft * dustMote * 0.20 * guideBoost;
          gl_FragColor = vec4(tintCol * beam, 0.0);
        } else if (kind >= 1.5) {
          float throb = 0.84 + 0.16 * sin(uTime * 1.5 + vPos.y * 0.55);
          gl_FragColor = vec4(tintCol * throb * guideBoost, 1.0);
        } else {
          float pulse = 0.80 + 0.28 * sin(uTime * 3.1 + (vPos.x + vPos.z) * 0.08);
          gl_FragColor = vec4(tintCol * pulse * guideBoost, 1.0);
        }
      }
    `
  })
  const glowMesh = new THREE.Mesh(glowGeo, glowMat)
  glowMesh.name = 'nacre_surface_beacons'

  return { structMesh, glowMesh }
}

/**
 * Welds and sculpts a sharp fractured lunar basalt boulder/slab (IcosahedronGeometry(1, 2) welded -> 92 verts, 180 tris)
 * with angular cleavage planes, craggy edges, and baked vertex crevice AO + base dust collar.
 */
function buildSculptedBasaltGeometry() {
  const raw = new THREE.IcosahedronGeometry(1, 2)
  const rawPos = raw.getAttribute('position')
  const map = new Map()
  const verts = []
  const indices = []

  for (let i = 0; i < rawPos.count; i++) {
    const x = rawPos.getX(i), y = rawPos.getY(i), z = rawPos.getZ(i)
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

  const cleavage = [
    { nx: 0.72, ny: 0.55, nz: 0.42, cut: 0.58, str: 0.34 },
    { nx: -0.68, ny: 0.48, nz: -0.55, cut: 0.56, str: 0.36 },
    { nx: 0.18, ny: 0.88, nz: -0.44, cut: 0.60, str: 0.28 },
    { nx: -0.35, ny: -0.25, nz: 0.90, cut: 0.55, str: 0.32 },
    { nx: 0.52, ny: -0.58, nz: -0.62, cut: 0.58, str: 0.30 }
  ]

  const count = verts.length / 3
  const colors = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    const ux = verts[i3], uy = verts[i3 + 1], uz = verts[i3 + 2]
    const crag = Math.sin(ux * 5.7 + uy * 4.3) * Math.cos(uz * 6.1 - ux * 3.1) * 0.12
    const ridge = 1.0 - Math.abs(Math.sin(ux * 3.4 - uz * 4.9 + uy * 2.8))
    let r = 0.96 + crag + ridge * 0.14
    let flatMask = 0
    for (let p = 0; p < cleavage.length; p++) {
      const pl = cleavage[p]
      const d = ux * pl.nx + uy * pl.ny + uz * pl.nz
      if (d > pl.cut) {
        const ex = (d - pl.cut) / (1.0 - pl.cut)
        r -= ex * ex * pl.str
        flatMask = Math.max(flatMask, Math.min(1, ex * 1.4))
      }
    }
    verts[i3] = ux * r * 1.16
    verts[i3 + 1] = uy * r * 0.76
    verts[i3 + 2] = uz * r * 1.04

    const ao = Math.max(0.32, Math.min(1.0, 0.76 + uy * 0.18 + flatMask * 0.14 - (1.0 - ridge) * 0.22))
    const baseDust = Math.max(0, Math.min(1, (-uy + 0.28) * 1.1))
    colors[i3] = ao
    colors[i3 + 1] = baseDust
    colors[i3 + 2] = flatMask
  }

  const geo = new THREE.BufferGeometry()
  geo.setIndex(indices)
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  return geo
}

function hashCell2(faceIdx, cx, cy) {
  let n = Math.imul(faceIdx + 17, 374761393) + Math.imul(cx, 668265263) + Math.imul(cy, 2147483647)
  n = (n ^ (n >>> 13)) >>> 0
  n = Math.imul(n, 1274126177) >>> 0
  return (n ^ (n >>> 16)) >>> 0
}

function hashNext(state) {
  return (Math.imul(state, 1664525) + 1013904223) >>> 0
}

/**
 * Dynamic Near-Ship Grounded Surface Clutter Ring (1 instanced draw call, 160 basalt boulders & slabs).
 * Uses exact per-pixel C2 analytic triplanar bump gradients (zero 2x2 stipple!), smooth GPU outer-ring
 * scale fade (zero pop-in!), and strict pad exclusion around Rim Observatory (58 m) & Shadow Basin (52 m).
 */
function createNearSurfaceClutterPool() {
  const TOTAL_COUNT = 160
  const STATIC_COUNT = 24
  const DYNAMIC_START = STATIC_COUNT

  const geo = buildSculptedBasaltGeometry()
  const clutterMeta = new Float32Array(TOTAL_COUNT * 2)
  const clutterMetaAttr = new THREE.InstancedBufferAttribute(clutterMeta, 2)
  geo.setAttribute('aClutterMeta', clutterMetaAttr)

  const mat = new THREE.ShaderMaterial({
    vertexColors: true,
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(-0.85, 0.48, -0.72).normalize() },
      uSunColor: { value: new THREE.Color(0xffc1aa) },
      uBounceColor: { value: new THREE.Color(0xb84038) },
      uZenithColor: { value: new THREE.Color(0x524066) },
      uEclipse: { value: 0 },
      uEchoBlend: { value: 0 },
      uHeadlightPos: { value: new THREE.Vector3() },
      uHeadlightDir: { value: new THREE.Vector3(0, 0, -1) },
      uHeadlightIntensity: { value: 0 },
      uShipPos: { value: new THREE.Vector3() },
      uShipNadir: { value: new THREE.Vector3() },
      uEnginePool: { value: 0 },
      uClutterCenter: { value: new THREE.Vector3() },
      uClutterActive: { value: 0 }
    },
    vertexShader: `
      attribute vec2 aClutterMeta;
      uniform vec3 uClutterCenter;
      uniform float uClutterActive;

      varying vec3 vLocalPos;
      varying vec3 vLocalNormal;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vGeo;
      varying float vSeed;
      varying vec3 vRotX;
      varying vec3 vRotY;
      varying vec3 vRotZ;

      void main() {
        vGeo = color;
        vSeed = aClutterMeta.y;

        // Smooth GPU outer-ring scale fade (182..240 m) & altitude fade -> ZERO pop-in!
        vec3 instOriginLocal = instanceMatrix[3].xyz;
        float scaleFade = 1.0;
        if (aClutterMeta.x > 0.5) {
          float dRing = length(instOriginLocal - uClutterCenter);
          scaleFade = (1.0 - smoothstep(182.0, 240.0, dRing)) * uClutterActive;
        }

        vec3 scaledPos = position * scaleFade;
        vLocalPos = (instanceMatrix * vec4(scaledPos, 1.0)).xyz;
        // Pure unit-scale normal transform for anisotropic boulder slabs
        mat3 inst3 = mat3(instanceMatrix);
        vec3 ix = normalize(inst3[0]);
        vec3 iy = normalize(inst3[1]);
        vec3 iz = normalize(inst3[2]);
        vLocalNormal = normalize(ix * normal.x + iy * normal.y + iz * normal.z);

        mat3 m3 = mat3(modelMatrix);
        vRotX = normalize(m3[0]);
        vRotY = normalize(m3[1]);
        vRotZ = normalize(m3[2]);

        vec4 worldPos = modelMatrix * vec4(vLocalPos, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(vRotX * vLocalNormal.x + vRotY * vLocalNormal.y + vRotZ * vLocalNormal.z);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uBounceColor;
      uniform vec3 uZenithColor;
      uniform float uEclipse;
      uniform float uEchoBlend;
      uniform vec3 uHeadlightPos;
      uniform vec3 uHeadlightDir;
      uniform float uHeadlightIntensity;
      uniform vec3 uShipPos;
      uniform vec3 uShipNadir;
      uniform float uEnginePool;

      varying vec3 vLocalPos;
      varying vec3 vLocalNormal;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vGeo;
      varying float vSeed;
      varying vec3 vRotX;
      varying vec3 vRotY;
      varying vec3 vRotZ;

      float bHash(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 41.23);
        return fract(p.x * p.y);
      }

      vec3 bNoise2Grad(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
        vec2 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
        float a = bHash(i);
        float b = bHash(i + vec2(1.0, 0.0));
        float c = bHash(i + vec2(0.0, 1.0));
        float d = bHash(i + vec2(1.0, 1.0));
        float k1 = b - a;
        float k2 = c - a;
        float k3 = a - b - c + d;
        float val = a + k1 * u.x + k2 * u.y + k3 * u.x * u.y;
        return vec3(val, du * vec2(k1 + k3 * u.y, k2 + k3 * u.x));
      }

      vec4 triRockGrad(vec3 p, vec3 w, float s) {
        vec3 gx = bNoise2Grad(p.yz * s);
        vec3 gy = bNoise2Grad(p.xz * s);
        vec3 gz = bNoise2Grad(p.xy * s);
        float val = gx.x * w.x + gy.x * w.y + gz.x * w.z;
        vec3 grad = (vec3(0.0, gx.y, gx.z) * w.x
                   + vec3(gy.y, 0.0, gy.z) * w.y
                   + vec3(gz.y, gz.z, 0.0) * w.z) * s;
        return vec4(val, grad);
      }

      void main() {
        vec3 baseN = normalize(vWorldNormal);
        vec3 ln = normalize(vLocalNormal);
        vec3 camVec = cameraPosition - vWorldPos;
        float camDist = length(camVec);
        vec3 viewDir = camVec / max(camDist, 1e-4);

        vec3 wTri = pow(max(abs(ln), vec3(1e-4)), vec3(4.0));
        wTri /= max(wTri.x + wTri.y + wTri.z, 1e-4);

        // 3-scale analytic triplanar basalt micro-relief (ZERO 2x2 pixel stipple!)
        float fineVis = 1.0 - smoothstep(35.0, 220.0, camDist);
        vec4 g1 = triRockGrad(vLocalPos, wTri, 0.58);
        vec4 g2 = triRockGrad(vLocalPos + vec3(11.3, -5.2, 7.8), wTri, 2.2);
        vec4 g3 = fineVis > 0.01 ? triRockGrad(vLocalPos + vec3(-4.1, 17.5, -9.3), wTri, 7.2) : vec4(0.5, 0.0, 0.0, 0.0);

        vec3 localGrad = g1.yzw * 0.65 + g2.yzw * 0.16 + g3.yzw * (0.036 * fineVis);
        vec3 worldGrad = vRotX * localGrad.x + vRotY * localGrad.y + vRotZ * localGrad.z;
        vec3 surfGrad = worldGrad - baseN * dot(worldGrad, baseN);
        float gLen = length(surfGrad);
        if (gLen > 1.7) surfGrad *= (1.7 / gLen);
        float bStr = 1.05 * (1.0 - smoothstep(140.0, 480.0, camDist));
        vec3 n = normalize(baseN - surfGrad * bStr);

        // Fractured dark lunar basalt + regolith dust collar at stone base
        float ao = vGeo.r;
        float dustBase = vGeo.g;
        float cleave = vGeo.b;
        float tone = 0.85 + 0.30 * vSeed;
        vec3 basalt = vec3(0.115, 0.095, 0.110) * tone;
        vec3 ironDust = vec3(0.32, 0.22, 0.21);
        vec3 darkEdge = vec3(0.06, 0.055, 0.07);
        vec3 albedo = mix(basalt, ironDust, clamp(dustBase * 0.62 + (1.0 - g1.x) * 0.26, 0.0, 1.0));
        albedo = mix(albedo, darkEdge, cleave * 0.45);
        albedo *= (0.72 + 0.52 * (g1.x * 0.55 + g2.x * 0.45));

        vec3 radUp = normalize(vWorldPos - vec3(${NACRE_CENTER.x.toFixed(1)}, ${NACRE_CENTER.y.toFixed(1)}, ${NACRE_CENTER.z.toFixed(1)}));
        vec3 sunDir = normalize(mix(uSunDir, normalize(vec3(0.86, 0.30, -0.18)), 0.78));
        float horizonVis = smoothstep(-0.14, 0.16, dot(radUp, sunDir));
        float ndl = max(0.0, dot(n, sunDir)) * horizonVis * (1.0 - 0.9 * uEclipse);
        float ndv = clamp(dot(n, viewDir), 0.0, 1.0);
        float powder = ndl > 1e-4 ? pow(ndl, 0.76) * (0.86 + 0.24 * (1.0 - ndv)) : 0.0;

        vec3 planetDir = normalize(vec3(0.84, -0.24, 0.48));
        float planetBounce = smoothstep(-0.28, 0.88, dot(n, planetDir));
        vec3 hemi = uBounceColor * (0.045 + 0.19 * planetBounce)
                  + uZenithColor * (0.045 + 0.055 * clamp(dot(n, radUp) * 0.5 + 0.5, 0.0, 1.0));
        vec3 lit = albedo * (uSunColor * powder * 2.48 + hemi) * ao;

        if (ndl > 0.01) {
          vec3 halfV = normalize(sunDir + viewDir);
          float ndh = max(dot(n, halfV), 0.0);
          float spec = ndh > 1e-4 ? pow(ndh, 24.0) * (0.14 + 0.34 * cleave) * ndl : 0.0;
          lit += uSunColor * spec * ao;
        }

        if (uHeadlightIntensity > 0.01) {
          vec3 toFrag = vWorldPos - uHeadlightPos;
          float dist = length(toFrag);
          vec3 dirToFrag = toFrag / max(dist, 1e-4);
          float spotCos = dot(dirToFrag, normalize(uHeadlightDir));
          float cone = smoothstep(0.90, 0.985, spotCos) + smoothstep(0.80, 0.93, spotCos) * 0.22;
          float atten = 1.0 / (1.0 + dist * dist * 0.00018);
          float spotNdl = max(0.0, dot(n, -dirToFrag));
          lit += albedo * vec3(0.86, 0.96, 1.0) * cone * atten * (0.24 + 0.96 * spotNdl) * uHeadlightIntensity * 3.8 * ao;
        }

        if (uEnginePool > 0.005) {
          vec3 toShip = uShipPos - vWorldPos;
          float dShip = length(toShip);
          float dRad = length(vWorldPos - uShipNadir);
          if (dRad < 58.0) {
            float pool = exp(-(dRad * dRad) / 140.0) + exp(-(dRad * dRad) / 720.0) * 0.38;
            float atten = 1.0 / (1.0 + dShip * dShip * 0.0018);
            float rake = 0.24 + 0.96 * max(0.0, dot(n, toShip / max(dShip, 1e-4)));
            lit += albedo * vec3(0.28, 0.82, 1.0) * pool * atten * rake * uEnginePool * 2.4 * ao;
          }
        }

        if (uEchoBlend > 0.01) {
          float fres = pow(max(1.0 - ndv, 1e-4), 2.4);
          lit = mix(lit, lit * 0.65 + vec3(1.0, 0.62, 0.20) * (0.08 + 0.42 * fres), uEchoBlend);
        }

        gl_FragColor = vec4(max(lit, vec3(0.0)), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  })

  const mesh = new THREE.InstancedMesh(geo, mat, TOTAL_COUNT)
  mesh.name = 'nacre_boulders'
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  mesh.frustumCulled = false

  const rimFrame = makeTangentFrame(RIM_ANCHOR.unitDir)
  const basinFrame = makeTangentFrame(BASIN_ANCHOR.unitDir)

  const domeCenterLocal = RIM_ANCHOR.localPos.clone()
    .addScaledVector(rimFrame.right, 68)
    .addScaledVector(rimFrame.fwd, -16)
  const apronCenterLocal = RIM_ANCHOR.localPos.clone()
    .addScaledVector(rimFrame.fwd, 60)
  const tankCenterLocal = RIM_ANCHOR.localPos.clone()
    .addScaledVector(rimFrame.right, 68)
    .addScaledVector(rimFrame.fwd, -39)
  const pylonCenterLocal = BASIN_ANCHOR.localPos.clone()
    .addScaledVector(basinFrame.right, -52)
    .addScaledVector(basinFrame.fwd, 16)

  function isExcludedZone(localPos) {
    if (localPos.distanceToSquared(RIM_ANCHOR.localPos) < 58 * 58) return true
    if (localPos.distanceToSquared(BASIN_ANCHOR.localPos) < 52 * 52) return true
    if (localPos.distanceToSquared(domeCenterLocal) < 37 * 37) return true
    if (localPos.distanceToSquared(apronCenterLocal) < 19 * 19) return true
    if (localPos.distanceToSquared(tankCenterLocal) < 18 * 18) return true
    if (localPos.distanceToSquared(pylonCenterLocal) < 20 * 20) return true
    return false
  }

  function placeBoulderInstance(slot, unitDir, surf, scaleX, scaleY, scaleZ, yawRad, tiltX, tiltZ, isDynamic, seed01) {
    _scratchQuat.setFromUnitVectors(_upY, surf.normal)
    _scratchAxis.set(0, 1, 0)
    _scratchQuat2.setFromAxisAngle(_scratchAxis, yawRad)
    _scratchQuat.multiply(_scratchQuat2)
    _scratchAxis.set(1, 0, 0)
    _scratchQuat2.setFromAxisAngle(_scratchAxis, tiltX)
    _scratchQuat.multiply(_scratchQuat2)
    _scratchAxis.set(0, 0, 1)
    _scratchQuat2.setFromAxisAngle(_scratchAxis, tiltZ)
    _scratchQuat.multiply(_scratchQuat2)

    const embedR = surf.radiusM - scaleY * 0.44
    _scratchObj.position.copy(unitDir).multiplyScalar(embedR)
    _scratchObj.quaternion.copy(_scratchQuat)
    _scratchObj.scale.set(scaleX, scaleY, scaleZ)
    _scratchObj.updateMatrix()
    mesh.setMatrixAt(slot, _scratchObj.matrix)

    clutterMeta[slot * 2] = isDynamic ? 1.0 : 0.0
    clutterMeta[slot * 2 + 1] = seed01
  }

  function hideBoulderInstance(slot) {
    _scratchObj.position.set(0, 0, 0)
    _scratchObj.quaternion.identity()
    _scratchObj.scale.set(0, 0, 0)
    _scratchObj.updateMatrix()
    mesh.setMatrixAt(slot, _scratchObj.matrix)
    clutterMeta[slot * 2] = 1.0
    clutterMeta[slot * 2 + 1] = 0.5
  }

  let seed = 918273
  const nextRand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  let placedStatic = 0
  for (let attempt = 0; attempt < 200 && placedStatic < STATIC_COUNT; attempt++) {
    const useRim = placedStatic < 12
    const anchor = useRim ? RIM_ANCHOR : BASIN_ANCHOR
    const frame = useRim ? rimFrame : basinFrame
    const angle = nextRand() * Math.PI * 2
    const distM = (useRim ? 64 : 58) + nextRand() * 195
    _vDir.copy(anchor.localPos)
      .addScaledVector(frame.right, Math.cos(angle) * distM)
      .addScaledVector(frame.fwd, Math.sin(angle) * distM)
      .normalize()
    const surf = sampleNacreSurface(_vDir)
    _scratchPos.copy(_vDir).multiplyScalar(surf.radiusM)
    if (isExcludedZone(_scratchPos)) continue

    const sBase = 2.0 + Math.pow(nextRand(), 1.8) * 4.4
    placeBoulderInstance(
      placedStatic,
      _vDir,
      surf,
      sBase * (0.9 + nextRand() * 0.45),
      sBase * (0.65 + nextRand() * 0.42),
      sBase * (0.9 + nextRand() * 0.45),
      nextRand() * Math.PI * 2,
      (nextRand() - 0.5) * 0.30,
      (nextRand() - 0.5) * 0.30,
      false,
      nextRand()
    )
    placedStatic++
  }
  for (let i = DYNAMIC_START; i < TOTAL_COUNT; i++) hideBoulderInstance(i)
  mesh.instanceMatrix.needsUpdate = true
  clutterMetaAttr.needsUpdate = true

  const lastSeedSurfacePos = new THREE.Vector3(1e9, 1e9, 1e9)
  let activeFaceIdx = -1
  const CELL_DU = 0.0235

  function selectCubeFace(dir, prevFace) {
    const ax = Math.abs(dir.x), ay = Math.abs(dir.y), az = Math.abs(dir.z)
    if (prevFace >= 0) {
      const f = CUBE_FACES[prevFace]
      const dom = dir.x * f.n[0] + dir.y * f.n[1] + dir.z * f.n[2]
      if (dom > 0.52) return prevFace
    }
    if (ax >= ay && ax >= az) return dir.x >= 0 ? 0 : 1
    if (ay >= ax && ay >= az) return dir.y >= 0 ? 2 : 3
    return dir.z >= 0 ? 4 : 5
  }

  function projectToCubeFaceUV(face, dir) {
    const dN = Math.max(0.1, dir.x * face.n[0] + dir.y * face.n[1] + dir.z * face.n[2])
    const su = (dir.x * face.u[0] + dir.y * face.u[1] + dir.z * face.u[2]) / dN
    const sv = (dir.x * face.v[0] + dir.y * face.v[1] + dir.z * face.v[2]) / dN
    return [Math.atan(su) / (Math.PI * 0.25), Math.atan(sv) / (Math.PI * 0.25)]
  }

  function reseedAroundShip(shipSurfLocal, shipDir) {
    lastSeedSurfacePos.copy(shipSurfLocal)
    activeFaceIdx = selectCubeFace(shipDir, activeFaceIdx)
    const face = CUBE_FACES[activeFaceIdx]
    const [uCenter, vCenter] = projectToCubeFaceUV(face, shipDir)
    const cu0 = Math.round(uCenter / CELL_DU)
    const cv0 = Math.round(vCenter / CELL_DU)

    let slot = DYNAMIC_START
    const RING = 7

    for (let dv = -RING; dv <= RING && slot < TOTAL_COUNT; dv++) {
      for (let du = -RING; du <= RING && slot < TOTAL_COUNT; du++) {
        if (du * du + dv * dv > 53) continue
        const cu = cu0 + du
        const cv = cv0 + dv

        let h = hashCell2(activeFaceIdx, cu, cv)
        const r0 = h / 4294967296
        if (r0 < 0.08) continue

        h = hashNext(h); const jU = (h / 4294967296 - 0.5) * 0.76
        h = hashNext(h); const jV = (h / 4294967296 - 0.5) * 0.76
        const u = (cu + jU) * CELL_DU
        const v = (cv + jV) * CELL_DU
        if (Math.abs(u) > 1.32 || Math.abs(v) > 1.32) continue

        cubeFaceUnitDir(face, u, v, _vDir)
        const surf = sampleNacreSurface(_vDir)
        _scratchPos.copy(_vDir).multiplyScalar(surf.radiusM)
        if (_scratchPos.distanceToSquared(shipSurfLocal) > 246 * 246) continue
        if (isExcludedZone(_scratchPos)) continue

        h = hashNext(h); const rSize = h / 4294967296
        h = hashNext(h); const rShape = h / 4294967296
        h = hashNext(h); const rYaw = (h / 4294967296) * Math.PI * 2
        h = hashNext(h); const rTiltX = (h / 4294967296 - 0.5) * 0.34
        h = hashNext(h); const rTiltZ = (h / 4294967296 - 0.5) * 0.34
        h = hashNext(h); const rTone = h / 4294967296

        const baseScale = 0.58 + Math.pow(rSize, 2.35) * 4.2
        const isSlab = rShape > 0.62
        const sx = baseScale * (isSlab ? 1.45 : 0.92 + rShape * 0.38)
        const sy = baseScale * (isSlab ? 0.44 + rShape * 0.16 : 0.72 + rShape * 0.36)
        const sz = baseScale * (isSlab ? 1.18 : 0.88 + (1 - rShape) * 0.38)

        placeBoulderInstance(slot, _vDir, surf, sx, sy, sz, rYaw, rTiltX, rTiltZ, true, rTone)
        slot++
      }
    }

    while (slot < TOTAL_COUNT) {
      hideBoulderInstance(slot)
      slot++
    }
    mesh.instanceMatrix.needsUpdate = true
    clutterMetaAttr.needsUpdate = true
  }

  function updateClutter(shipSurfLocal, shipDir, aglM, time) {
    mat.uniforms.uTime.value = time
    if (aglM < 700) {
      const altFade = THREE.MathUtils.clamp((680 - aglM) / 220, 0, 1)
      mat.uniforms.uClutterActive.value = altFade
      mat.uniforms.uClutterCenter.value.copy(shipSurfLocal)

      if (_scratchDiff.subVectors(shipSurfLocal, lastSeedSurfacePos).lengthSq() > 18 * 18) {
        reseedAroundShip(shipSurfLocal, shipDir)
      }
    } else {
      mat.uniforms.uClutterActive.value = 0
    }
  }

  function dispose() {
    geo.dispose()
    mat.dispose()
  }

  return { mesh, material: mat, updateClutter, dispose }
}

/**
 * Pooled regolith thruster surface-dust sprites (64 billboard quads in 1 batched draw call).
 * Activates below 40 m AGL when thrusters disturb Nacre's dust layer. Zero per-frame allocations.
 */
function createDustPool() {
  const MAX_PUFFS = 64
  const positions = new Float32Array(MAX_PUFFS * 6 * 3)
  const uvs = new Float32Array(MAX_PUFFS * 6 * 2)
  const alphas = new Float32Array(MAX_PUFFS * 6)
  const sizes = new Float32Array(MAX_PUFFS * 6)

  const geo = new THREE.BufferGeometry()
  const posAttr = new THREE.BufferAttribute(positions, 3)
  const uvAttr = new THREE.BufferAttribute(uvs, 2)
  const alphaAttr = new THREE.BufferAttribute(alphas, 1)
  const sizeAttr = new THREE.BufferAttribute(sizes, 1)
  posAttr.setUsage(THREE.DynamicDrawUsage)
  alphaAttr.setUsage(THREE.DynamicDrawUsage)
  sizeAttr.setUsage(THREE.DynamicDrawUsage)

  const cornerUv = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]
  for (let i = 0; i < MAX_PUFFS; i++) {
    for (let k = 0; k < 6; k++) {
      const idx2 = (i * 6 + k) * 2
      uvs[idx2] = cornerUv[k][0]
      uvs[idx2 + 1] = cornerUv[k][1]
    }
  }

  geo.setAttribute('position', posAttr)
  geo.setAttribute('uv', uvAttr)
  geo.setAttribute('aAlpha', alphaAttr)
  geo.setAttribute('aSize', sizeAttr)

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(0x9a776c) }
    },
    vertexShader: `
      attribute float aAlpha;
      attribute float aSize;
      varying vec2 vUv;
      varying float vAlpha;
      void main() {
        vUv = uv;
        vAlpha = aAlpha;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        mv.xy += uv * aSize;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      varying vec2 vUv;
      varying float vAlpha;
      void main() {
        float r2 = dot(vUv, vUv);
        if (r2 > 1.0 || vAlpha < 0.005) discard;
        float puff = exp(-r2 * 3.4) * (1.0 - r2);
        float a = puff * vAlpha;
        gl_FragColor = vec4(uColor, a);
      }
    `
  })

  const mesh = new THREE.Mesh(geo, mat)
  mesh.name = 'nacre_thruster_dust'
  mesh.frustumCulled = false
  mesh.visible = false

  const pool = Array.from({ length: MAX_PUFFS }, () => ({
    age: 0,
    life: 0,
    px: 0, py: 0, pz: 0,
    vx: 0, vy: 0, vz: 0,
    size0: 2,
    size1: 11
  }))
  let cursor = 0
  let spawnAccum = 0
  let seed = 44123
  const next = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  function update(dt, active, surfWorldPos, surfNormal, thrustIntensity) {
    if (active && dt > 0 && thrustIntensity > 0.04) {
      const ref = Math.abs(surfNormal.y) < 0.9 ? _upY : _upX
      _vTan1.crossVectors(ref, surfNormal).normalize()
      _vTan2.crossVectors(surfNormal, _vTan1).normalize()

      spawnAccum += dt * (18 + 34 * thrustIntensity)
      while (spawnAccum >= 1) {
        spawnAccum -= 1
        const p = pool[cursor]
        cursor = (cursor + 1) % MAX_PUFFS
        const ang = next() * Math.PI * 2
        const c = Math.cos(ang), s = Math.sin(ang)
        const radSpeed = (9 + next() * 14) * (0.55 + thrustIntensity)
        const lift = 1.8 + next() * 3.2
        p.age = 0
        p.life = 0.75 + next() * 0.7
        p.px = surfWorldPos.x + (_vTan1.x * c + _vTan2.x * s) * (2.5 + next() * 3.5) + surfNormal.x * 0.6
        p.py = surfWorldPos.y + (_vTan1.y * c + _vTan2.y * s) * (2.5 + next() * 3.5) + surfNormal.y * 0.6
        p.pz = surfWorldPos.z + (_vTan1.z * c + _vTan2.z * s) * (2.5 + next() * 3.5) + surfNormal.z * 0.6
        p.vx = (_vTan1.x * c + _vTan2.x * s) * radSpeed + surfNormal.x * lift
        p.vy = (_vTan1.y * c + _vTan2.y * s) * radSpeed + surfNormal.y * lift
        p.vz = (_vTan1.z * c + _vTan2.z * s) * radSpeed + surfNormal.z * lift
        p.size0 = 2.0 + next() * 1.5
        p.size1 = 9.5 + next() * 7.5
      }
    }

    let aliveCount = 0
    const step = dt > 0 ? dt : 0
    for (let i = 0; i < MAX_PUFFS; i++) {
      const p = pool[i]
      if (p.life <= 0) {
        for (let k = 0; k < 6; k++) alphas[i * 6 + k] = 0
        continue
      }
      p.age += step
      if (p.age >= p.life) {
        p.life = 0
        for (let k = 0; k < 6; k++) alphas[i * 6 + k] = 0
        continue
      }
      aliveCount++
      p.px += p.vx * step
      p.py += p.vy * step
      p.pz += p.vz * step
      const drag = Math.exp(-1.4 * step)
      p.vx *= drag
      p.vy *= drag
      p.vz *= drag

      const t = p.age / p.life
      const alpha = Math.sin(t * Math.PI) * (1 - t) * 0.44
      const sz = p.size0 + (p.size1 - p.size0) * t
      for (let k = 0; k < 6; k++) {
        const vi = i * 6 + k
        const i3 = vi * 3
        positions[i3] = p.px
        positions[i3 + 1] = p.py
        positions[i3 + 2] = p.pz
        alphas[vi] = alpha
        sizes[vi] = sz
      }
    }

    mesh.visible = aliveCount > 0
    if (aliveCount > 0) {
      posAttr.needsUpdate = true
      alphaAttr.needsUpdate = true
      sizeAttr.needsUpdate = true
    }
  }

  function dispose() {
    geo.dispose()
    mat.dispose()
  }

  return { mesh, update, dispose }
}

/**
 * Continuous orbit-to-surface spherical CDLOD terrain, dynamic near-ship grounded boulder clutter,
 * and studio-grade architectural landmarks for Nacre (Umbra Expanse).
 * Built directly from `sampleNacreSurface`, `NACRE_CENTER`, `NACRE_RADIUS`, `NACRE_ANCHORS`,
 * and `nacreLocalToSector` in `src/world/nacre-terrain.js`.
 */
export function createNacreWorld(scene) {
  const root = new THREE.Group()
  root.name = 'Nacre World'

  // Body-fixed rotating moon frame aligned identically to nacreLocalToSector(localPos, time).
  const bodyGroup = new THREE.Group()
  bodyGroup.name = 'Nacre Body Frame'
  bodyGroup.position.copy(NACRE_CENTER)
  root.add(bodyGroup)

  const contact = { value: new THREE.Vector4(0, 0, 0, 0) }
  const contactAxis = { value: new THREE.Vector3(0, 0, -1) }
  const terrainMat = createNacreTerrainMaterial(contact, contactAxis)
  const faceMeshes = CUBE_FACES.map((face) => {
    const geo = buildCubeSphereFaceGeometry(face)
    const mesh = new THREE.Mesh(geo, terrainMat)
    mesh.name = `nacre_face_${face.name}`
    mesh.frustumCulled = true
    bodyGroup.add(mesh)
    return mesh
  })

  const surfaceGeometry = faceMeshes.map(mesh => mesh.geometry)
  let orbital = false
  let clutterVisible = false
  const { structMesh, glowMesh } = buildSurfaceLandmarks(contact, contactAxis)
  structMesh.frustumCulled = true
  glowMesh.frustumCulled = true
  bodyGroup.add(structMesh, glowMesh)

  const clutter = createNearSurfaceClutterPool()
  clutter.mesh.visible = false
  bodyGroup.add(clutter.mesh)

  const dust = createDustPool()
  root.add(dust.mesh)

  if (scene) scene.add(root)

  let echoBlend = 0

  function setVisible(visible) {
    root.visible = Boolean(visible)
  }

  function setLighting(lightState) {
    if (!lightState) return
    const tU = terrainMat.uniforms
    const cU = clutter.material.uniforms
    if (lightState.keyDir) {
      tU.uSunDir.value.copy(lightState.keyDir).normalize()
      cU.uSunDir.value.copy(tU.uSunDir.value)
    } else if (lightState.sunDir) {
      tU.uSunDir.value.copy(lightState.sunDir).normalize()
      cU.uSunDir.value.copy(tU.uSunDir.value)
    }
    if (lightState.keyColor) {
      tU.uSunColor.value.copy(lightState.keyColor)
      cU.uSunColor.value.copy(lightState.keyColor)
    }
    if (lightState.planetBounceColor) {
      tU.uBounceColor.value.copy(lightState.planetBounceColor)
      cU.uBounceColor.value.copy(lightState.planetBounceColor)
    }
    if (Number.isFinite(lightState.eclipse)) {
      tU.uEclipse.value = lightState.eclipse
      cU.uEclipse.value = lightState.eclipse
    }
  }

  function setScanWave(scanState) {
    if (!scanState) return
    if (scanState.uScanOrigin?.value) terrainMat.uniforms.uScanOrigin.value.copy(scanState.uScanOrigin.value)
    else if (scanState.origin) terrainMat.uniforms.uScanOrigin.value.copy(scanState.origin)
    if (Number.isFinite(scanState.uScanRadius?.value)) terrainMat.uniforms.uScanRadius.value = scanState.uScanRadius.value
    else if (Number.isFinite(scanState.radius)) terrainMat.uniforms.uScanRadius.value = scanState.radius
    if (Number.isFinite(scanState.uScanWidth?.value)) terrainMat.uniforms.uScanWidth.value = scanState.uScanWidth.value
    else if (Number.isFinite(scanState.width)) terrainMat.uniforms.uScanWidth.value = scanState.width
  }

  function getAnchorWorldPos(anchorId, timeSec = 0, out = new THREE.Vector3()) {
    const anchor = NACRE_ANCHORS[anchorId]
    if (!anchor) return out.copy(NACRE_CENTER)
    return nacreLocalToSector(anchor.localPos, timeSec, out)
  }

  function update(time, dt = 0, pose = null, nacreState = null, echoActive = false) {
    if (pose && pose.sector !== undefined) {
      root.visible = pose.sector === NACRE_SECTOR_INDEX || pose.sector === NACRE_SECTOR_ID
    }
    if (!root.visible) return

    bodyGroup.rotation.y = time * NACRE_ROT_SPEED
    // Hysteresis keeps the LOD stable during orbital holds. Only indices change.
    if (pose?.pos) {
      const distant = NACRE_CENTER.distanceToSquared(pose.pos) > (orbital ? 6400 ** 2 : 7200 ** 2)
      if (distant !== orbital) {
        orbital = distant
        for (let f = 0; f < faceMeshes.length; ++f) {
          const surface = surfaceGeometry[f]
          faceMeshes[f].geometry = orbital ? surface.orbital : surface
        }
      }
    }

    const targetEcho = typeof echoActive === 'number'
      ? THREE.MathUtils.clamp(echoActive, 0, 1)
      : (echoActive ? 1 : 0)
    if (dt > 0) {
      echoBlend += (targetEcho - echoBlend) * (1 - Math.exp(-7.5 * dt))
    } else {
      echoBlend = targetEcho
    }

    const tU = terrainMat.uniforms
    const cU = clutter.material.uniforms
    tU.uTime.value = time
    tU.uEchoBlend.value = echoBlend
    const slopeTarget = nacreState?.slopePreview && (nacreState?.aglM ?? 9999) < 1200 ? 0.44 : 0
    tU.uSlopePreview.value = slopeTarget
    cU.uEchoBlend.value = echoBlend
    glowMesh.material.uniforms.uTime.value = time
    glowMesh.material.uniforms.uSurfaceGuide.value = nacreState?.surfaceGuide ? 1 : 0
    glowMesh.material.uniforms.uBasinGuide.value = nacreState?.basinReturn ? 1 : 0
    structMesh.visible = !orbital
    glowMesh.visible = !orbital || Boolean(nacreState?.surfaceGuide || nacreState?.basinReturn || echoBlend > 0.05)

    if (pose && pose.pos && pose.q) {
      const hl = Number.isFinite(pose.headlight) ? pose.headlight : (nacreState?.headlight || 0)
      tU.uHeadlightIntensity.value = hl
      cU.uHeadlightIntensity.value = hl
      if (hl > 0.01) {
        tU.uHeadlightPos.value.copy(pose.pos)
        cU.uHeadlightPos.value.copy(pose.pos)
        _vShipFwd.set(0, -0.052, -1).normalize().applyQuaternion(pose.q)
        tU.uHeadlightDir.value.copy(_vShipFwd)
        cU.uHeadlightDir.value.copy(_vShipFwd)
      }
    } else {
      tU.uHeadlightIntensity.value = 0
      cU.uHeadlightIntensity.value = 0
    }

    let dustActive = false
    let thrustPower = 0
    let enginePool = 0
    let aglM = 9999
    contact.value.w = 0

    if (pose && pose.pos) {
      const distFromCenter = pose.pos.distanceTo(NACRE_CENTER)
      const nearClutter = distFromCenter < (clutterVisible ? NACRE_RADIUS + 1950 : NACRE_RADIUS + 1750)
      if (nearClutter !== clutterVisible) {
        clutterVisible = nearClutter
        clutter.mesh.visible = clutterVisible
      }
      if (distFromCenter < NACRE_RADIUS + 920) {
        sectorToNacreLocal(pose.pos, time, _vLocalShip)
        const rShip = _vLocalShip.length() || 1
        _vDir.copy(_vLocalShip).divideScalar(rShip)
        const groundH = sampleNacreHeight(_vDir.x, _vDir.y, _vDir.z)
        const groundR = NACRE_RADIUS + groundH
        aglM = Number.isFinite(nacreState?.aglM) ? nacreState.aglM : (rShip - groundR)

        _vSurfLocal.copy(_vDir).multiplyScalar(groundR)
        if (pose.q && aglM < 16) {
          const fade = 1 - THREE.MathUtils.smoothstep(aglM, 0, 16)
          contact.value.set(_vSurfLocal.x, _vSurfLocal.y, _vSurfLocal.z, fade)
          contactAxis.value.set(0, 0, -1).applyQuaternion(pose.q)
            .applyAxisAngle(_upY, -time * NACRE_ROT_SPEED)
        }
        clutter.updateClutter(_vSurfLocal, _vDir, aglM, time)

        if (aglM < 45 && aglM > -6) {
          nacreLocalToSector(_vSurfLocal, time, _vSurfWorld)
          _vSurfNormal.subVectors(_vSurfWorld, NACRE_CENTER).normalize()

          const rcsMag = pose.rcs
            ? Math.min(1, Math.abs(pose.rcs.strafeY || 0) + Math.abs(pose.rcs.strafeX || 0) + (pose.rcs.brake || 0))
            : 0
          const rawThrust = Math.max(Math.abs(pose.throttle || 0), pose.boost || 0, rcsMag * 0.85, 0.34)
          const poolHeightFade = Math.pow(THREE.MathUtils.clamp(1 - Math.max(0, aglM) / 45, 0, 1), 1.35)
          enginePool = THREE.MathUtils.clamp(rawThrust * poolHeightFade, 0, 1.25)

          tU.uShipPos.value.copy(pose.pos)
          tU.uShipNadir.value.copy(_vSurfWorld)
          cU.uShipPos.value.copy(pose.pos)
          cU.uShipNadir.value.copy(_vSurfWorld)

          if (aglM < 40) {
            if (Number.isFinite(nacreState?.dustIntensity)) {
              thrustPower = THREE.MathUtils.clamp(nacreState.dustIntensity, 0, 1)
            } else {
              thrustPower = rawThrust * THREE.MathUtils.clamp(1 - aglM / 40, 0, 1)
            }
            dustActive = thrustPower > 0.04
          }
        }
      } else {
        clutter.updateClutter(_vSurfLocal, _vDir, 9999, time)
      }
    } else {
      clutterVisible = false
      clutter.mesh.visible = false
      clutter.updateClutter(_vSurfLocal, _vDir, 9999, time)
    }

    tU.uEnginePool.value = enginePool
    cU.uEnginePool.value = enginePool
    dust.update(dt, dustActive, _vSurfWorld, _vSurfNormal, thrustPower)
  }

  function dispose() {
    if (scene) scene.remove(root)
    for (const surface of surfaceGeometry) {
      surface.orbital.dispose()
      surface.dispose()
    }
    terrainMat.dispose()
    structMesh.geometry.dispose()
    structMesh.material.dispose()
    glowMesh.geometry.dispose()
    glowMesh.material.dispose()
    clutter.dispose()
    dust.dispose()
  }

  return {
    group: root,
    bodyGroup,
    terrainMaterial: terrainMat,
    drawCalls: 10, // 6 frustum-culled faces + 2 landmark batches + 1 dynamic clutter ring + 1 dust pool
    setVisible,
    setLighting,
    setScanWave,
    getAnchorWorldPos,
    update,
    dispose
  }
}
