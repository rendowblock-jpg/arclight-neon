import { createPassage } from './transit.js'
import * as T from 'three'
import { randStream } from '../world/rng.js'
import { getPBRTexturesSync } from './pbr-textures.js'

/**
 * Studio-grade near-field environmental atmosphere (3 draw calls max, zero per-frame CPU loops):
 * 1. Near-field cosmic & upper-atmosphere vapor motes (responds to planetshine + low-orbit skimming).
 * 2. GPU-animated Vesper Drift crystalline ice shards + dynamic camera-wrapped 3D ring-plane crystal field.
 * 3. Closed perspective transit tunnel active only during gate transit.
 */
export function computeReachableAtmoHaze(planetProx) {
  if (!planetProx) return 0
  const baseAtmo = planetProx.atmoIntensity || 0
  if (!planetProx.hasAtmosphere && baseAtmo <= 0) return 0
  const floorM = planetProx.orbitalFloorM || 0
  if (floorM <= 0 || !Number.isFinite(planetProx.altitudeM)) return baseAtmo
  const ceilingM = Math.max(floorM * 3.8, floorM + 2400)
  if (planetProx.altitudeM >= ceilingM) return baseAtmo
  const t = Math.max(0, Math.min(1, 1 - (planetProx.altitudeM - floorM) / Math.max(1, ceilingM - floorM)))
  const reachSkim = t * t * (3 - 2 * t)
  return Math.max(baseAtmo, reachSkim * 0.82)
}

export function createAtmosphereFX(scene, options = {}) {
  const handheld = Boolean(options?.handheld)
  // 1. Multi-shell 3D volumetric space dust, foreground parallax stars & velocity micro-streaks (1 draw call)
  const dustRand = randStream(8821)
  const dustCount = handheld ? 900 : 1500
  const dustPos = new Float32Array(dustCount * 3)
  const dustSeed = new Float32Array(dustCount * 2)
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = dustRand() - 0.5
    dustPos[i * 3 + 1] = dustRand() - 0.5
    dustPos[i * 3 + 2] = dustRand() - 0.5
    dustSeed[i * 2] = dustRand()
    dustSeed[i * 2 + 1] = dustRand()
  }
  const dustGeo = new T.BufferGeometry()
  dustGeo.setAttribute('position', new T.BufferAttribute(dustPos, 3))
  dustGeo.setAttribute('aSeed', new T.BufferAttribute(dustSeed, 2))
  const dustUniforms = {
    uColor: { value: new T.Color(0x88cfff) },
    uTime: { value: 0 },
    uAlpha: { value: 0.68 },
    uBox: { value: 92.0 },
    uScale: { value: 1.0 },
    uSpeed: { value: 0.0 },
    uBoost: { value: 0.0 },
    uVel: { value: new T.Vector3() },
    uCamRight: { value: new T.Vector3(1, 0, 0) },
    uCamUp: { value: new T.Vector3(0, 1, 0) },
    uAccentColor: { value: new T.Color(0x9be8ff) },
    uAtmoMix: { value: 0.0 }
  }
  const dustMat = new T.ShaderMaterial({
    uniforms: dustUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    toneMapped: false,
    vertexShader: `
      attribute vec2 aSeed;
      uniform float uTime, uBox, uScale, uSpeed, uBoost;
      uniform vec3 uVel, uCamRight, uCamUp;
      varying float vFade;
      varying float vTier;
      varying float vTintMix;
      varying vec2 vStreakDir;
      varying float vStreakAmt;
      void main() {
        // 3 interleaved 3D parallax shells inside one single draw call:
        // Tier 0 (<0.42): near-field 92 m speed motes; Tier 1 (<0.78): mid 240 m dust; Tier 2 (>=0.78): far 780 m parallax stars.
        float tier = aSeed.x < 0.42 ? 0.0 : (aSeed.x < 0.78 ? 1.0 : 2.0);
        float boxSize = tier < 0.5 ? uBox : (tier < 1.5 ? uBox * 2.65 : uBox * 8.4);
        float driftAmp = tier < 1.5 ? 0.008 : 0.0015;
        vec3 drift = vec3(
          sin(uTime * 0.17 + aSeed.x * 6.28),
          cos(uTime * 0.13 + aSeed.y * 6.28),
          sin(uTime * 0.11 + aSeed.x * 11.0)
        ) * driftAmp;
        vec3 wrapped = fract(position + drift - cameraPosition / boxSize + 0.5) - 0.5;
        vec3 worldP = cameraPosition + wrapped * boxSize;
        vec4 mv = viewMatrix * vec4(worldP, 1.0);
        float dist = length(mv.xyz);
        float nearIn = tier < 0.5 ? 4.5 : (tier < 1.5 ? 18.0 : 55.0);
        float nearFull = tier < 0.5 ? 18.0 : (tier < 1.5 ? 58.0 : 145.0);
        float farStart = boxSize * 0.34;
        float farEnd = boxSize * 0.49;
        float shellGain = tier < 0.5 ? (0.76 + 0.78 * uSpeed) : (tier < 1.5 ? (0.64 + 0.48 * uSpeed) : 0.86);
        vFade = smoothstep(nearIn, nearFull, dist) * (1.0 - smoothstep(farStart, farEnd, dist)) * (0.45 + 0.55 * aSeed.y) * shellGain;
        vTier = tier;
        vTintMix = aSeed.y;

        // Project apparent particle motion onto screen plane for clean anisotropic velocity micro-streaks (tier 0 & 1).
        vec3 relVel = -uVel;
        float spd = length(relVel);
        vec3 pNext = worldP + relVel * 0.065;
        vec4 clip0 = projectionMatrix * mv;
        vec4 clip1 = projectionMatrix * (viewMatrix * vec4(pNext, 1.0));
        vec2 ndcDelta = (clip1.xy / max(0.001, abs(clip1.w))) - (clip0.xy / max(0.001, abs(clip0.w)));
        float ndcLen = length(ndcDelta);
        vStreakDir = ndcLen > 1e-4 ? vec2(ndcDelta.x, -ndcDelta.y) / ndcLen : vec2(0.0, 1.0);
        float streakScale = tier < 0.5 ? (1.0 + 0.45 * uBoost) : (tier < 1.5 ? (0.62 + 0.30 * uBoost) : 0.0);
        vStreakAmt = clamp(ndcLen * (28.0 + 18.0 * uBoost) * streakScale * smoothstep(18.0, 110.0, spd), 0.0, 1.0) * (mv.z < -0.5 ? 1.0 : 0.0);

        float baseSize = tier < 0.5
          ? (1.8 + aSeed.y * 2.5 + uSpeed * 4.4 + vStreakAmt * (8.5 + 6.5 * uBoost)) * (34.0 / max(7.0, dist))
          : (tier < 1.5
            ? (1.7 + aSeed.y * 2.2 + vStreakAmt * (4.6 + 3.2 * uBoost)) * (68.0 / max(18.0, dist))
            : (1.55 + aSeed.y * 2.15) * (240.0 / max(80.0, dist)));
        gl_PointSize = clamp(baseSize * uScale, 1.35, tier < 0.5 ? (14.5 + 8.5 * uBoost) : (tier < 1.5 ? (10.0 + 4.5 * uBoost) : 5.2));
        gl_Position = clip0;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform vec3 uAccentColor;
      uniform float uAtmoMix;
      uniform float uAlpha;
      uniform float uBoost;
      varying float vFade;
      varying float vTier;
      varying float vTintMix;
      varying vec2 vStreakDir;
      varying float vStreakAmt;
      void main() {
        vec2 st = gl_PointCoord - 0.5;
        float glow;
        if (vStreakAmt > 0.04) {
          float along = dot(st, vStreakDir);
          float across = length(st - vStreakDir * along);
          float pinch = mix(1.0, 5.8 + 1.4 * uBoost, vStreakAmt);
          float d2 = (along * along) / (0.23 + 0.02 * vStreakAmt) + (across * across) * (pinch * pinch * 4.2);
          if (d2 > 1.0) discard;
          glow = exp(-d2 * (4.0 - 0.8 * uBoost)) * (1.0 + 0.36 * uBoost * vStreakAmt);
        } else {
          float r2 = dot(st, st);
          if (r2 > 0.25) discard;
          float expK = vTier > 1.5 ? 24.0 : 16.0;
          glow = exp(-r2 * expK);
        }
        float spark = smoothstep(0.72, 0.98, vTintMix);
        vec3 nearCol = mix(uColor, uAccentColor, spark * (0.44 + 0.46 * uAtmoMix));
        vec3 slipCol = mix(nearCol, vec3(0.62, 0.94, 1.0), vStreakAmt * uBoost * 0.65);
        vec3 col = vTier > 1.5
          ? mix(vec3(0.76, 0.86, 1.0), mix(vec3(1.0, 0.92, 0.78), uColor, 0.45), vTintMix)
          : mix(slipCol, vec3(0.96, 0.98, 1.0), 0.26 * vTintMix + 0.18 * uAtmoMix + 0.16 * vStreakAmt * uBoost);
        gl_FragColor = vec4(col, glow * vFade * uAlpha);
      }
    `
  })
  const dustPoints = new T.Points(dustGeo, dustMat)
  dustPoints.frustumCulled = false
  dustPoints.renderOrder = 2
  scene.add(dustPoints)

  // 2. Dynamic GPU-wrapped Vesper Ring-Plane & Transit Lane Ice Crystal Field (1 instanced draw call)
  // Sculpted jagged glacial ice-rock shards textured with Nano Banana PBR albedo/normal maps so close-range
  // ring flight looks crisp, high-contrast and photorealistic â€” zero low-poly flat white balls!
  const iceRand = randStream(4409)
  const iceCount = handheld ? 180 : 240
  const rawIce = new T.IcosahedronGeometry(1, 2)
  const rawPos = rawIce.getAttribute('position')
  const vMap = new Map()
  const vArr = []
  const iArr = []
  for (let i = 0; i < rawPos.count; i++) {
    const x = rawPos.getX(i), y = rawPos.getY(i), z = rawPos.getZ(i)
    const key = `${Math.round(x * 1e4)},${Math.round(y * 1e4)},${Math.round(z * 1e4)}`
    let idx = vMap.get(key)
    if (idx === undefined) {
      idx = vArr.length / 3
      const l = Math.hypot(x, y, z) || 1
      vArr.push(x / l, y / l, z / l)
      vMap.set(key, idx)
    }
    iArr.push(idx)
  }
  rawIce.dispose()
  const iceGeo = new T.BufferGeometry()
  iceGeo.setIndex(iArr)
  const icePosAttr = new T.Float32BufferAttribute(vArr, 3)
  const iceAo = new Float32Array(icePosAttr.count)
  // Sculpt angular fracture cleavage planes + craggy strata into a believable shattered ring fragment.
  const planes = [
    [0.72, 0.56, 0.41, 0.54],
    [-0.64, 0.42, 0.64, 0.50],
    [0.24, -0.84, 0.48, 0.46],
    [-0.52, -0.58, -0.63, 0.52],
    [0.68, -0.22, -0.70, 0.55]
  ]
  for (let i = 0; i < icePosAttr.count; i++) {
    const ux = icePosAttr.getX(i), uy = icePosAttr.getY(i), uz = icePosAttr.getZ(i)
    const crag = Math.sin(ux * 6.3 + uy * 4.1) * Math.cos(uz * 5.7 - ux * 2.9) * 0.14
               + Math.sin((ux - uz) * 11.4 + uy * 8.2) * 0.055
    let r = 0.96 + crag
    let cut = 0
    for (let p = 0; p < planes.length; p++) {
      const [nx, ny, nz, thr] = planes[p]
      const d = ux * nx + uy * ny + uz * nz
      if (d > thr) {
        const t = (d - thr) / (1 - thr)
        r -= t * t * 0.34
        cut = Math.max(cut, t)
      }
    }
    icePosAttr.setXYZ(i, ux * r * 1.32, uy * r * 0.64, uz * r * 0.96)
    iceAo[i] = Math.max(0.32, Math.min(1.0, 0.88 + crag * 0.95 - cut * 0.24))
  }
  iceGeo.setAttribute('position', icePosAttr)
  iceGeo.setAttribute('aAo', new T.Float32BufferAttribute(iceAo, 1))
  iceGeo.computeVertexNormals()

  const aCell = new Float32Array(iceCount * 3)
  const aMeta = new Float32Array(iceCount * 4) // scale, phase, spin, shade
  const aRank = new Float32Array(iceCount)     // normalized activation rank 0..1 for pop-free ring density swell
  for (let i = 0; i < iceCount; i++) {
    aCell[i * 3] = iceRand()
    aCell[i * 3 + 1] = iceRand()
    aCell[i * 3 + 2] = iceRand()
    // Physically credible ring gravel & jagged 0.6 m .. 4.4 m ice-rock boulders (never giant smooth eggs).
    aMeta[i * 4] = 0.62 + Math.pow(iceRand(), 2.8) * 3.85
    aMeta[i * 4 + 1] = iceRand() * 6.28318
    aMeta[i * 4 + 2] = (iceRand() - 0.5) * 0.38
    aMeta[i * 4 + 3] = 0.58 + iceRand() * 0.44
    aRank[i] = i / iceCount
  }
  iceGeo.setAttribute('aCell', new T.InstancedBufferAttribute(aCell, 3))
  iceGeo.setAttribute('aMeta', new T.InstancedBufferAttribute(aMeta, 4))
  iceGeo.setAttribute('aRank', new T.InstancedBufferAttribute(aRank, 1))

  const pbrMaps = getPBRTexturesSync()
  const iceMat = new T.ShaderMaterial({
    transparent: false,
    depthWrite: true,
    uniforms: {
      uTime: { value: 0 },
      uBox: { value: 540.0 },
      uDensity: { value: 0.35 },
      uActiveFrac: { value: 0.20 },
      uSun: { value: new T.Vector3(0.86, 0.38, 0.055).normalize() },
      uCamPos: { value: new T.Vector3() },
      uRockAlb: { value: pbrMaps.asteroidRockAlbedo },
      uRockNrm: { value: pbrMaps.asteroidRockNrm }
    },
    vertexShader: `
      attribute vec3 aCell;
      attribute vec4 aMeta;
      attribute float aAo;
      attribute float aRank;
      uniform float uTime, uBox, uDensity, uActiveFrac;
      varying vec3 vNormalW, vWorldPos, vLocalPos, vLocalNorm;
      varying float vDist, vShade, vAlpha, vAo;

      mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c,0.0,s, 0.0,1.0,0.0, -s,0.0,c); }
      mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1.0,0.0,0.0, 0.0,c,-s, 0.0,s,c); }

      void main() {
        vec3 wrapped = fract(aCell - cameraPosition / uBox + 0.5) - 0.5;
        vec3 center = cameraPosition + wrapped * uBox;
        float dist = length(center - cameraPosition);
        // Keep shards outside a clean 28 m foreground clearance bubble so none clip near the camera.
        float rankFade = smoothstep(uActiveFrac + 0.06, uActiveFrac - 0.06, aRank);
        float edgeFade = (1.0 - smoothstep(uBox * 0.32, uBox * 0.48, dist)) * smoothstep(26.0, 62.0, dist) * rankFade;
        float activeScale = aMeta.x * edgeFade * clamp(uDensity * 1.05, 0.0, 1.15);

        float ang = aMeta.y + uTime * aMeta.z;
        mat3 R = rotY(ang) * rotX(ang * 0.63 + aMeta.y);
        vec3 localP = R * (position * activeScale);
        vec3 wp = center + localP;
        vWorldPos = wp;
        vLocalPos = position;
        vLocalNorm = normalize(normal);
        vNormalW = normalize(R * normal);
        vDist = dist;
        vShade = aMeta.w;
        vAo = aAo;
        vAlpha = edgeFade * clamp(uDensity * 1.25, 0.0, 1.0);
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uSun, uCamPos;
      uniform sampler2D uRockAlb, uRockNrm;
      varying vec3 vNormalW, vWorldPos, vLocalPos, vLocalNorm;
      varying float vDist, vShade, vAlpha, vAo;
      void main() {
        if (vAlpha < 0.04) discard;
        vec3 n = normalize(vNormalW);
        vec3 v = normalize(uCamPos - vWorldPos);
        vec3 an = pow(max(abs(normalize(vLocalNorm)), vec3(1e-4)), vec3(4.0));
        an /= max(an.x + an.y + an.z, 1e-4);
        vec2 uvX = vLocalPos.yz * 0.58 + 0.5;
        vec2 uvY = vLocalPos.xz * 0.58 + 0.5;
        vec2 uvZ = vLocalPos.xy * 0.58 + 0.5;
        vec3 texAlb = texture2D(uRockAlb, uvX).rgb * an.x
                    + texture2D(uRockAlb, uvY).rgb * an.y
                    + texture2D(uRockAlb, uvZ).rgb * an.z;
        vec3 texNrm = texture2D(uRockNrm, uvX).rgb * an.x
                    + texture2D(uRockNrm, uvY).rgb * an.y
                    + texture2D(uRockNrm, uvZ).rgb * an.z;
        float cavity = clamp(0.44 + texNrm.b * 0.68, 0.38, 1.08);
        float microSlope = (texNrm.r - 0.5) * 0.48 + (texNrm.g - 0.5) * 0.48;

        float ndl = max(0.0, dot(n, uSun) + microSlope * 0.38);
        float ndv = clamp(dot(n, v), 0.0, 1.0);
        float rim = pow(max(1.0 - ndv, 1e-4), 3.4);
        vec3 h = normalize(uSun + v);
        float specBase = max(0.0, dot(n, h) + microSlope * 0.25);
        float spec = specBase > 1e-4 ? pow(specBase, 38.0) : 0.0;

        // Fractured Saturnian ice-silicate ring boulder calibrated to 0.084 linear basalt albedo.
        float rockVal = clamp(dot(texAlb, vec3(0.299, 0.587, 0.114)) / 0.084, 0.25, 2.2);
        vec3 iceRock = mix(vec3(0.26, 0.23, 0.21), vec3(0.76, 0.72, 0.66), clamp((rockVal - 0.35) * 0.72, 0.0, 1.0)) * vShade;
        vec3 shadowFill = vec3(0.085, 0.070, 0.078) + vec3(0.16, 0.105, 0.055) * smoothstep(-0.35, 0.65, -dot(n, uSun));
        vec3 col = iceRock * (vec3(1.18, 0.98, 0.78) * pow(max(ndl, 1e-4), 0.88) * 1.65 + shadowFill) * vAo * cavity;
        col += vec3(1.0, 0.86, 0.64) * (spec * 0.95 * ndl + rim * 0.36 * (0.28 + 0.72 * ndl));
        gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  })
  const iceInst = new T.InstancedMesh(iceGeo, iceMat, iceCount)
  iceInst.frustumCulled = false
  iceInst.visible = false
  // Identity instance matrices (GPU vertex shader handles all wrapping & spin with zero CPU cost).
  const idMat = new T.Matrix4()
  for (let i = 0; i < iceCount; i++) iceInst.setMatrixAt(i, idMat)
  iceInst.instanceMatrix.needsUpdate = true
  scene.add(iceInst)

  const passage = createPassage()
  scene.add(passage.mesh)

  const sectorDustColors = [
    new T.Color(0x88cfff), // Kepler sapphire
    new T.Color(0xffd296), // Vesper amber-gold
    new T.Color(0xf29f9d)  // Umbra crimson dust
  ]
  const atmoDustColors = [
    new T.Color(0xbceaff), // Kepler upper-atmosphere mist
    new T.Color(0xffe1a8), // Vesper golden cloud haze
    new T.Color(0xff9c7c)  // Umbra high-altitude iron dust
  ]
  const sectorAccentColors = [
    new T.Color(0x9be8ff), // Kepler sapphire ice vapor
    new T.Color(0xffdf8e), // Vesper sunlit ring-gold crystals
    new T.Color(0xff6b3d)  // Umbra ionized copper-ember motes
  ]
  const _dustCol = new T.Color()
  const _prevCamPos = new T.Vector3()
  const _velTmp = new T.Vector3()
  let hasPrevCam = false
  let lastDustTime = NaN
  let lastIceTime = NaN
  let lastIceSector = -1
  let ringBlend = 0
  let iceDensitySmooth = 0.28

  const _customAtmoCol = new T.Color()

  function update(time, pose, camera, reducedMotion = false, planetProx = null, pixelHeight = 0) {
    const atmo = computeReachableAtmoHaze(planetProx)
    const ringDens = planetProx?.ringDensity || 0

    // Space dust + 3-shell 3D parallax star-dust intensifies smoothly with flight speed and reachable low-orbit skimming.
    dustUniforms.uTime.value = time
    _dustCol.copy(sectorDustColors[pose.sector] || sectorDustColors[0])
    if (atmo > 0.01) {
      const targetAtmoCol = planetProx?.atmosphereColor
        ? _customAtmoCol.setHex(planetProx.atmosphereColor).lerp(atmoDustColors[pose.sector] || atmoDustColors[0], 0.35)
        : (atmoDustColors[pose.sector] || atmoDustColors[0])
      _dustCol.lerp(targetAtmoCol, atmo)
    }
    dustUniforms.uColor.value.copy(_dustCol)
    dustUniforms.uAccentColor.value.copy(sectorAccentColors[pose.sector] || sectorAccentColors[0])
    dustUniforms.uAtmoMix.value = Math.min(1, atmo + ringDens * 0.65)

    const dtDust = Number.isFinite(lastDustTime) ? (time - lastDustTime) : 0
    lastDustTime = time
    if (reducedMotion) {
      dustUniforms.uVel.value.set(0, 0, 0)
    } else if (pose.vel) {
      dustUniforms.uVel.value.copy(pose.vel)
    } else if (hasPrevCam && dtDust > 0.001 && dtDust < 0.25) {
      _velTmp.subVectors(camera.position, _prevCamPos).multiplyScalar(1 / dtDust)
      dustUniforms.uVel.value.lerp(_velTmp, 0.35)
    }
    _prevCamPos.copy(camera.position)
    hasPrevCam = true
    dustUniforms.uCamRight.value.setFromMatrixColumn(camera.matrixWorld, 0)
    dustUniforms.uCamUp.value.setFromMatrixColumn(camera.matrixWorld, 1)

    const baseAlpha = pose.warp > 0.05 ? 0.16 : (pose.speed > 5 ? 0.84 : 0.56)
    const speedNorm = Math.min(1, (pose.speed || 0) / 720)
    dustUniforms.uSpeed.value = reducedMotion ? 0 : Math.min(1, speedNorm * 0.85 + (pose.boost || 0) * 0.55)
    dustUniforms.uBoost.value = reducedMotion ? 0 : Math.min(1, (pose.boost || 0))
    dustUniforms.uAlpha.value = Math.min(0.98, baseAlpha + atmo * 0.24 + ringDens * 0.20 + (pose.boost || 0) * 0.18)
    const refH = pixelHeight > 64 ? pixelHeight : (globalThis.innerHeight || 768) * Math.min(2, globalThis.devicePixelRatio || 1)
    dustUniforms.uScale.value = Math.min(1.85, Math.max(0.92, refH / 768)) * (1 + atmo * (reducedMotion ? 0.14 : 0.30))

    // Vesper Drift crystalline ice shards swell organically into Vesper's 3D physical rings
    // with constant wrap box (zero teleport) and smooth per-instance activation fade.
    const showIce = pose.sector === 1
    iceInst.visible = showIce
    if (showIce) {
      iceMat.uniforms.uTime.value = time
      iceMat.uniforms.uCamPos.value.copy(camera.position)
      const inRing = Boolean(planetProx?.inRingPlane)
      const targetBlend = inRing ? Math.min(1, Math.max(0.45, ringDens * 1.45)) : 0
      const targetDensity = inRing ? Math.max(0.55, ringDens * 1.35) : 0.28
      const dt = Number.isFinite(lastIceTime) ? time - lastIceTime : NaN
      if (lastIceSector !== pose.sector || !Number.isFinite(dt) || dt < 0 || dt > 1.0) {
        ringBlend = targetBlend
        iceDensitySmooth = targetDensity
      } else {
        const k = 1 - Math.exp(-2.8 * dt)
        ringBlend += (targetBlend - ringBlend) * k
        iceDensitySmooth += (targetDensity - iceDensitySmooth) * k
      }
      lastIceTime = time
      lastIceSector = pose.sector

      const activeFrac = 0.20 + 0.80 * ringBlend
      iceInst.count = Math.min(iceCount, Math.ceil((activeFrac + 0.08) * iceCount))
      iceMat.uniforms.uActiveFrac.value = activeFrac
      iceMat.uniforms.uDensity.value = iceDensitySmooth
    } else {
      lastIceSector = pose.sector
      lastIceTime = NaN
    }

    passage.update(pose.jump, reducedMotion)
  }

  function dispose() {
    dustGeo.dispose()
    dustMat.dispose()
    iceGeo.dispose()
    iceMat.dispose()
    scene.remove(passage.mesh)
    passage.mesh.geometry.dispose()
    passage.mesh.material.dispose()
  }

  return { update, dispose, passage: passage.mesh }
}
