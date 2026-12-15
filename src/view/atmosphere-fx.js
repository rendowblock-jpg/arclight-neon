import * as T from 'three'
import { randStream } from '../world/rng.js'

/**
 * Studio-grade near-field environmental atmosphere (3 draw calls max, zero per-frame CPU loops):
 * 1. Near-field cosmic & upper-atmosphere vapor motes (responds to planetshine + low-orbit skimming).
 * 2. GPU-animated Vesper Drift crystalline ice shards + dynamic camera-wrapped 3D ring-plane crystal field.
 * 3. Chromatic radial hyperspace warp sheath active only during gate transit.
 */
export function createAtmosphereFX(scene) {
  // 1. Near-field volumetric space dust & upper-atmosphere skim motes (1 draw call)
  const dustRand = randStream(8821)
  const dustCount = 760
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
    uAlpha: { value: 0.45 },
    uBox: { value: 180.0 },
    uScale: { value: 1.0 },
    uSpeed: { value: 0.0 }
  }
  const dustMat = new T.ShaderMaterial({
    uniforms: dustUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    toneMapped: false,
    vertexShader: `
      attribute vec2 aSeed;
      uniform float uTime, uBox, uScale, uSpeed;
      varying float vFade;
      void main() {
        vec3 drift = vec3(sin(uTime * 0.17 + aSeed.x * 6.28), cos(uTime * 0.13 + aSeed.y * 6.28), sin(uTime * 0.11 + aSeed.x * 11.0)) * 0.008;
        vec3 wrapped = fract(position + drift - cameraPosition / uBox + 0.5) - 0.5;
        vec3 worldP = cameraPosition + wrapped * uBox;
        vec4 mv = viewMatrix * vec4(worldP, 1.0);
        float dist = length(mv.xyz);
        vFade = smoothstep(5.0, 26.0, dist) * (1.0 - smoothstep(58.0, 92.0, dist)) * (0.35 + 0.65 * aSeed.x) * (1.0 + uSpeed * 0.45);
        gl_PointSize = clamp((1.5 + aSeed.y * 2.4 + uSpeed * 1.15) * uScale * (38.0 / max(8.0, dist)), 1.2, 7.6);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uAlpha;
      varying float vFade;
      void main() {
        vec2 st = gl_PointCoord - 0.5;
        float r2 = dot(st, st);
        if (r2 > 0.25) discard;
        float glow = exp(-r2 * 18.0);
        gl_FragColor = vec4(uColor, glow * vFade * uAlpha);
      }
    `
  })
  const dustPoints = new T.Points(dustGeo, dustMat)
  dustPoints.frustumCulled = false
  dustPoints.renderOrder = 2
  scene.add(dustPoints)

  // 2. Dynamic GPU-wrapped Vesper Ring-Plane & Transit Lane Ice Crystal Field (1 instanced draw call)
  // Uses pure GPU camera-centered periodic wrapping so flying anywhere inside Vesper's 3D physical rings
  // fills space with sparkling tumbling ice chunks with ZERO CPU per-frame loop!
  const iceRand = randStream(4409)
  const iceCount = 420
  const iceGeo = new T.IcosahedronGeometry(1, 1)
  const pAttr = iceGeo.getAttribute('position')
  for (let i = 0; i < pAttr.count; i++) {
    const vx = pAttr.getX(i), vy = pAttr.getY(i), vz = pAttr.getZ(i)
    const fac = 0.78 + 0.34 * Math.abs(Math.sin(vx * 5.1 + vy * 3.7) * Math.cos(vz * 4.3))
    pAttr.setXYZ(i, vx * fac * 1.25, vy * fac * 0.68, vz * fac * 0.92)
  }
  iceGeo.computeVertexNormals()

  const aCell = new Float32Array(iceCount * 3)
  const aMeta = new Float32Array(iceCount * 4) // scale, phase, spin, shade
  for (let i = 0; i < iceCount; i++) {
    aCell[i * 3] = iceRand()
    aCell[i * 3 + 1] = iceRand()
    aCell[i * 3 + 2] = iceRand()
    aMeta[i * 4] = 1.6 + Math.pow(iceRand(), 2.2) * 11.5
    aMeta[i * 4 + 1] = iceRand() * 6.28318
    aMeta[i * 4 + 2] = (iceRand() - 0.5) * 0.45
    aMeta[i * 4 + 3] = 0.72 + iceRand() * 0.38
  }
  iceGeo.setAttribute('aCell', new T.InstancedBufferAttribute(aCell, 3))
  iceGeo.setAttribute('aMeta', new T.InstancedBufferAttribute(aMeta, 4))

  const iceMat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    uniforms: {
      uTime: { value: 0 },
      uBox: { value: 780.0 },
      uDensity: { value: 0.35 },
      uSun: { value: new T.Vector3(0.86, 0.38, 0.055).normalize() },
      uCamPos: { value: new T.Vector3() }
    },
    vertexShader: `
      attribute vec3 aCell;
      attribute vec4 aMeta;
      uniform float uTime, uBox, uDensity;
      varying vec3 vNormalW, vWorldPos;
      varying float vDist, vShade, vAlpha;

      mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c,0.0,s, 0.0,1.0,0.0, -s,0.0,c); }
      mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1.0,0.0,0.0, 0.0,c,-s, 0.0,s,c); }

      void main() {
        vec3 wrapped = fract(aCell - cameraPosition / uBox + 0.5) - 0.5;
        vec3 center = cameraPosition + wrapped * uBox;
        float dist = length(center - cameraPosition);
        float edgeFade = (1.0 - smoothstep(uBox * 0.34, uBox * 0.49, dist)) * smoothstep(14.0, 38.0, dist);
        // Scale crystals cleanly by local ring density (surges inside Vesper's 3D ring plane, thins in Cassini gap).
        float activeScale = aMeta.x * edgeFade * clamp(uDensity * 1.15, 0.0, 1.35);

        float ang = aMeta.y + uTime * aMeta.z;
        mat3 R = rotY(ang) * rotX(ang * 0.63 + aMeta.y);
        vec3 localP = R * (position * activeScale);
        vec3 wp = center + localP;
        vWorldPos = wp;
        vNormalW = normalize(R * normal);
        vDist = dist;
        vShade = aMeta.w;
        vAlpha = edgeFade * clamp(uDensity * 1.25, 0.0, 1.0);
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uSun, uCamPos;
      varying vec3 vNormalW, vWorldPos;
      varying float vDist, vShade, vAlpha;
      void main() {
        if (vAlpha < 0.03) discard;
        vec3 n = normalize(vNormalW);
        vec3 v = normalize(uCamPos - vWorldPos);
        float ndl = max(0.0, dot(n, uSun));
        float ndv = clamp(dot(n, v), 0.0, 1.0);
        float rim = pow(max(1.0 - ndv, 1e-4), 2.6);
        float specBase = max(0.0, dot(reflect(-uSun, n), v));
        float spec = specBase > 1e-4 ? pow(specBase, 28.0) : 0.0;
        // Forward-scattered backlit translucent ice sheen + golden ring-light bounce.
        float backScatter = pow(max(dot(-v, uSun), 1e-4), 4.0) * 0.42;
        vec3 iceBase = mix(vec3(0.14, 0.20, 0.30), vec3(0.96, 0.88, 0.78), ndl) * vShade;
        vec3 col = iceBase + vec3(1.0, 0.80, 0.48) * (rim * 0.55 + spec * 1.35 + backScatter);
        gl_FragColor = vec4(col, vAlpha * 0.92);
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

  // 3. Chromatic Hyperspace Warp Sheath (1 draw call, visible only during warp)
  const warpGeo = new T.CylinderGeometry(36, 12, 340, 28, 1, true)
  warpGeo.rotateX(Math.PI / 2)
  const warpUniforms = {
    uTime: { value: 0 },
    uWarp: { value: 0 }
  }
  const warpMat = new T.ShaderMaterial({
    uniforms: warpUniforms,
    transparent: true,
    depthWrite: false,
    side: T.BackSide,
    blending: T.AdditiveBlending,
    toneMapped: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime, uWarp;
      varying vec2 vUv;
      void main() {
        float s1 = max(0.5 + 0.5 * sin(vUv.x * 132.0 + sin(vUv.y * 8.0 - uTime * 14.0)), 1e-4);
        float s2 = max(0.5 + 0.5 * sin(vUv.x * 240.0 - vUv.y * 18.0 + uTime * 22.0), 1e-4);
        float streak1 = pow(s1, 6.0);
        float streak2 = pow(s2, 8.0);
        float envelope = sin(vUv.y * 3.14159);
        vec3 cyan = vec3(0.18, 0.76, 1.0);
        vec3 gold = vec3(1.0, 0.84, 0.56);
        vec3 col = mix(cyan, gold, pow(max(uWarp, 1e-4), 1.6) * 0.55 + streak2 * 0.35);
        float alpha = (0.12 + 0.62 * streak1 + 0.45 * streak2) * envelope * uWarp * 0.85;
        gl_FragColor = vec4(col, alpha);
      }
    `
  })
  const warpMesh = new T.Mesh(warpGeo, warpMat)
  warpMesh.visible = false
  warpMesh.frustumCulled = false
  scene.add(warpMesh)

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
  const _dustCol = new T.Color()

  function update(time, pose, camera, reducedMotion = false, planetProx = null) {
    const atmo = planetProx?.atmoIntensity || 0
    const ringDens = planetProx?.ringDensity || 0

    // Space dust intensifies into crisp upper-atmosphere vapor when skimming low orbit.
    dustUniforms.uTime.value = time
    _dustCol.copy(sectorDustColors[pose.sector] || sectorDustColors[0])
    if (atmo > 0.01) _dustCol.lerp(atmoDustColors[pose.sector] || atmoDustColors[0], atmo)
    dustUniforms.uColor.value.copy(_dustCol)
    const baseAlpha = pose.warp > 0.05 ? 0.12 : (pose.speed > 5 ? 0.52 : 0.30)
    const speedNorm = Math.min(1, (pose.speed || 0) / 1450)
    dustUniforms.uSpeed.value = reducedMotion ? 0 : Math.min(1, speedNorm * 0.7 + (pose.boost || 0) * 0.55)
    dustUniforms.uAlpha.value = Math.min(0.92, baseAlpha + atmo * 0.38 + ringDens * 0.25 + (pose.boost || 0) * 0.16)
    dustUniforms.uScale.value = Math.min(1.6, (globalThis.innerHeight || 768) / 768) * (1 + atmo * 0.35)

    // Vesper Drift crystalline ice shards surge dramatically when entering Vesper's real 3D physical rings!
    const showIce = pose.sector === 1
    iceInst.visible = showIce
    if (showIce) {
      iceMat.uniforms.uTime.value = time
      iceMat.uniforms.uCamPos.value.copy(camera.position)
      // Tighten wrap volume inside Vesper's physical rings so sparkling ice boulders fill foreground depth.
      const inRing = Boolean(planetProx?.inRingPlane)
      iceMat.uniforms.uBox.value = inRing ? 350.0 : 740.0
      iceMat.uniforms.uDensity.value = inRing ? Math.max(0.58, ringDens * 1.65) : 0.30
    }

    // Chromatic hyperspace warp sheath
    const showWarp = !reducedMotion && pose.warp > 0.02
    warpMesh.visible = showWarp
    if (showWarp) {
      warpMesh.position.copy(pose.pos)
      warpMesh.quaternion.copy(pose.q)
      warpUniforms.uTime.value = time
      warpUniforms.uWarp.value = pose.warp
    }
  }

  function dispose() {
    dustGeo.dispose()
    dustMat.dispose()
    iceGeo.dispose()
    iceMat.dispose()
    warpGeo.dispose()
    warpMat.dispose()
  }

  return { update, dispose }
}
