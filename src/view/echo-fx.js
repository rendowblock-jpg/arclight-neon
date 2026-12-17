import * as THREE from 'three'

const MAX_BEARINGS = 8
const MAX_BEACONS = 8
const MAX_RIBBON_SEGMENTS = 1024 // supports long multi-path + Meridian finale ribbons cleanly

const _vOrigin = new THREE.Vector3()
const _vDir = new THREE.Vector3()
const _vEnd = new THREE.Vector3()
const _vSideA = new THREE.Vector3()
const _vSideB = new THREE.Vector3()
const _prevSideA = new THREE.Vector3()
const _prevSideB = new THREE.Vector3()
const _vP0 = new THREE.Vector3()
const _vP1 = new THREE.Vector3()
const _vQ0 = new THREE.Vector3()
const _vQ1 = new THREE.Vector3()
const _vQ2 = new THREE.Vector3()
const _vTang = new THREE.Vector3()
const _vCenter = new THREE.Vector3()
const _vRadii = new THREE.Vector3(120, 120, 120)
const _upRef = new THREE.Vector3(0, 1, 0)
const _altRef = new THREE.Vector3(1, 0, 0)
const _axisX = new THREE.Vector3(1, 0, 0)
const _axisY = new THREE.Vector3(0, 1, 0)
const _axisZ = new THREE.Vector3(0, 0, 1)
const _tmpCol = new THREE.Color()

function mixInt(h, v) {
  return Math.imul((h ^ (v | 0)) | 0, 0x01000193) | 0
}

function mixQuant(h, v) {
  const q = Math.round((Number.isFinite(v) ? v : 0) * 20) | 0 // 5 cm spatial quantization
  return Math.imul((h ^ q) | 0, 0x01000193) | 0
}

function mixColor(h, c) {
  if (typeof c === 'number') return mixInt(h, c | 0)
  if (typeof c === 'string') {
    let out = mixInt(h, c.length)
    for (let i = 0; i < c.length; i++) out = mixInt(out, c.charCodeAt(i))
    return out
  }
  return mixInt(h, -1)
}

function beaconStateCode(st) {
  if (st === 'filed') return 4
  if (st === 'recorded') return 3
  if (st === 'located') return 2
  if (st === 'one_bearing') return 1
  return 0
}

function readVec3(src, out, fallbackX = 0, fallbackY = 0, fallbackZ = 0) {
  if (!src) return out.set(fallbackX, fallbackY, fallbackZ)
  if (Array.isArray(src)) {
    return out.set(src[0] || 0, src[1] || 0, src[2] || 0)
  }
  if (typeof src.x === 'number') {
    return out.set(src.x, src.y, src.z)
  }
  if (src.pos) {
    return readVec3(src.pos, out, fallbackX, fallbackY, fallbackZ)
  }
  return out.set(fallbackX, fallbackY, fallbackZ)
}

function buildEllipsoidWireGeometry(latRings = 7, lonRings = 12, segs = 48) {
  const pts = []
  // Latitude rings
  for (let i = 1; i <= latRings; i++) {
    const phi = (i / (latRings + 1)) * Math.PI
    const y = Math.cos(phi)
    const r = Math.sin(phi)
    for (let s = 0; s < segs; s++) {
      const a0 = (s / segs) * Math.PI * 2
      const a1 = ((s + 1) / segs) * Math.PI * 2
      pts.push(Math.cos(a0) * r, y, Math.sin(a0) * r)
      pts.push(Math.cos(a1) * r, y, Math.sin(a1) * r)
    }
  }
  // Longitude meridian rings
  for (let i = 0; i < lonRings; i++) {
    const theta = (i / lonRings) * Math.PI
    const ct = Math.cos(theta), st = Math.sin(theta)
    for (let s = 0; s < segs; s++) {
      const a0 = (s / segs) * Math.PI * 2
      const a1 = ((s + 1) / segs) * Math.PI * 2
      const c0 = Math.cos(a0), s0 = Math.sin(a0)
      const c1 = Math.cos(a1), s1 = Math.sin(a1)
      pts.push(ct * s0, c0, st * s0)
      pts.push(ct * s1, c1, st * s1)
    }
  }
  // 3 orthogonal interior axis ticks for crisp triangulation center lock
  pts.push(-1.18, 0, 0, 1.18, 0, 0)
  pts.push(0, -1.18, 0, 0, 1.18, 0)
  pts.push(0, 0, -1.18, 0, 0, 1.18)

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  geo.computeBoundingSphere()
  return geo
}

/**
 * Depth-tested 3D Echo Cyberspace Layer:
 * - Expanding world-space spherical lidar / EM scan wave
 * - Anchored 3D bearing ray lines & origin markers (Bearing #1, Bearing #2, ...)
 * - Live pulsing 3D wireframe uncertainty ellipsoid that collapses onto the solved fix
 * - Depth-tested segmented temporal flight ribbons (dotted inferred, solid verified, Meridian finale)
 *
 * Strictly zero per-frame allocations or geometry leaks.
 */
export function createEchoLayer(scene) {
  const group = new THREE.Group()
  group.name = 'Echo Cyberspace Layer'
  group.visible = false
  if (scene) scene.add(group)

  // Shared live scan uniforms (also readable by Nacre terrain / world shaders).
  const scanUniforms = {
    uScanOrigin: { value: new THREE.Vector3() },
    uScanRadius: { value: 0 },
    uScanWidth: { value: 260 },
    uEchoBlend: { value: 0 }
  }

  // 1. Expanding World-Space Spherical Lidar / EM Scan Wave (depth-tested, LOD3 BackSide!).
  const scanGeo = new THREE.IcosahedronGeometry(1, 3)
  const scanMat = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    toneMapped: false,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uReduced: { value: 0 }
    },
    vertexShader: `
      varying vec3 vLocalDir;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        vLocalDir = normalize(position);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      uniform float uReduced;
      varying vec3 vLocalDir;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        vec3 d = normalize(vLocalDir);
        float ndv = clamp(abs(dot(normalize(vNormalView), normalize(vViewDir))), 0.0, 1.0);
        float fresnel = pow(max(1.0 - ndv, 1e-4), 2.35);

        // Razor-sharp fwidth-calibrated spherical lidar hairlines across the expanding shell.
        float lat = asin(clamp(d.y, -1.0, 1.0));
        float lon = atan(d.z, d.x);
        float latPhase = lat * 12.0;
        float lonPhase = lon * 12.0;
        float latLine = 1.0 - smoothstep(0.0, max(fwidth(latPhase) * 1.45, 0.025), abs(sin(latPhase)));
        float lonLine = 1.0 - smoothstep(0.0, max(fwidth(lonPhase) * 1.45, 0.025), abs(sin(lonPhase)));
        float grid = max(latLine * 0.72, lonLine * 0.56);

        // Crisp equatorial harmonic hairline + travelling scan crest.
        float eq = 1.0 - smoothstep(0.0, max(fwidth(d.y) * 2.2, 0.008), abs(d.y));
        float sweep = uReduced > 0.5 ? 0.5 : (0.5 + 0.5 * sin(lat * 6.0 - uTime * 4.6));
        float crest = pow(max(sweep, 1e-4), 6.0) * 0.32;

        vec3 cyan = vec3(0.24, 0.94, 1.0);
        vec3 amber = vec3(1.0, 0.68, 0.22);
        vec3 col = mix(cyan, amber, eq * 0.48 + crest * 0.35);

        float alpha = (fresnel * 0.62 + grid * 0.38 + eq * 0.45 + crest * 0.16) * uOpacity;
        if (alpha < 0.004) discard;
        // Boost leading rim slightly > 1.15 so selective HDR bloom softly wraps the scan crest.
        gl_FragColor = vec4(col * (1.05 + 0.45 * fresnel) * alpha, alpha);
      }
    `
  })
  const scanMesh = new THREE.Mesh(scanGeo, scanMat)
  scanMesh.name = 'echo_scan_wave'
  scanMesh.frustumCulled = false
  scanMesh.visible = false
  group.add(scanMesh)

  // 2. Anchored 3D Bearing Rays + Site/Constellation Spire Beacons (1 draw call!).
  // Per bearing or beacon: 2 crossed ribbon/spire quads (12 verts) + 3 crossed diamond quads (18 verts) = 30 verts.
  const VERTS_PER_BEARING = 30
  const MAX_BEAM_SLOTS = MAX_BEARINGS + MAX_BEACONS
  const beamPositions = new Float32Array(MAX_BEAM_SLOTS * VERTS_PER_BEARING * 3)
  const beamColors = new Float32Array(MAX_BEAM_SLOTS * VERTS_PER_BEARING * 3)
  const beamUvs = new Float32Array(MAX_BEAM_SLOTS * VERTS_PER_BEARING * 2) // (across -1..1, mode/dist)

  const beamGeo = new THREE.BufferGeometry()
  const beamPosAttr = new THREE.BufferAttribute(beamPositions, 3)
  const beamColAttr = new THREE.BufferAttribute(beamColors, 3)
  const beamUvAttr = new THREE.BufferAttribute(beamUvs, 2)
  beamPosAttr.setUsage(THREE.DynamicDrawUsage)
  beamColAttr.setUsage(THREE.DynamicDrawUsage)
  beamUvAttr.setUsage(THREE.DynamicDrawUsage)
  beamGeo.setAttribute('position', beamPosAttr)
  beamGeo.setAttribute('color', beamColAttr)
  beamGeo.setAttribute('uv', beamUvAttr)
  beamGeo.setDrawRange(0, 0)

  const beamMat = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uReduced: { value: 0 }
    },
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
      uniform float uTime;
      uniform float uOpacity;
      uniform float uReduced;
      varying vec3 vColor;
      varying vec2 vUv;

      void main() {
        float alpha = 0.0;
        vec3 col = vColor;
        if (vUv.y < -3.5) {
          // Vertical holographic site / constellation spire ribbon (vUv.y in [-6, -4] -> h in [-1, +1]).
          float h = clamp(vUv.y + 5.0, -1.0, 1.0);
          float edge = clamp(1.0 - abs(vUv.x), 0.0, 1.0);
          float core = pow(max(edge, 1e-4), 2.3);
          float endFade = smoothstep(1.0, 0.12, abs(h));
          float speed = uReduced > 0.5 ? 0.0 : uTime * 2.8;
          float band = 0.68 + 0.32 * sin(h * 14.0 - speed);
          float centerGlow = exp(-(h * h) * 8.0) * 0.55;
          alpha = core * endFade * (band * 0.72 + centerGlow) * 0.92 * uOpacity;
          col *= (1.12 + 0.42 * centerGlow + 0.22 * band);
        } else if (vUv.y < -0.5) {
          // Recorded ship origin anchor & pulsing constellation diamond marker.
          vec2 p = vec2(vUv.x, vUv.y + 2.0);
          float d = abs(p.x) + abs(p.y);
          float ring = smoothstep(0.98, 0.76, d) * smoothstep(0.45, 0.68, d);
          float center = exp(-dot(p, p) * 14.0);
          float pulse = uReduced > 0.5 ? 1.0 : (0.86 + 0.14 * sin(uTime * 3.6));
          alpha = (ring * 1.1 + center * 0.85) * pulse * uOpacity;
          col *= (1.28 + 0.14 * pulse);
        } else {
          // Depth-tested bearing ray beam with travelling survey ticks.
          float edge = clamp(1.0 - abs(vUv.x), 0.0, 1.0);
          float core = pow(max(edge, 1e-4), 2.4);
          float speed = uReduced > 0.5 ? 0.0 : uTime * 420.0;
          float dash = 0.52 + 0.48 * smoothstep(0.15, 0.85, sin((vUv.y - speed) * 0.045));
          float fadeFar = 1.0 - smoothstep(5500.0, 11500.0, vUv.y);
          alpha = core * dash * fadeFar * 0.88 * uOpacity;
          col *= (1.1 + 0.38 * dash);
        }
        // Depth per fragment keeps long site ribbons clear of the landing camera.
        alpha *= smoothstep(38.0, 138.0, 1.0 / max(gl_FragCoord.w, 1e-6));
        if (alpha < 0.005) discard;
        gl_FragColor = vec4(col * alpha, alpha);
      }
    `
  })
  const beamMesh = new THREE.Mesh(beamGeo, beamMat)
  beamMesh.name = 'echo_bearing_beams'
  beamMesh.frustumCulled = false
  group.add(beamMesh)

  // Crisp 1px core spine for bearing rays (always legible at extreme distance).
  const linePositions = new Float32Array(MAX_BEARINGS * 2 * 3)
  const lineColors = new Float32Array(MAX_BEARINGS * 2 * 3)
  const lineGeo = new THREE.BufferGeometry()
  const linePosAttr = new THREE.BufferAttribute(linePositions, 3)
  const lineColAttr = new THREE.BufferAttribute(lineColors, 3)
  linePosAttr.setUsage(THREE.DynamicDrawUsage)
  lineColAttr.setUsage(THREE.DynamicDrawUsage)
  lineGeo.setAttribute('position', linePosAttr)
  lineGeo.setAttribute('color', lineColAttr)
  lineGeo.setDrawRange(0, 0)

  const lineMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthTest: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false
  })
  const lineMesh = new THREE.LineSegments(lineGeo, lineMat)
  lineMesh.name = 'echo_bearing_lines'
  lineMesh.frustumCulled = false
  group.add(lineMesh)

  // 3. Live Pulsing 3D Wireframe Uncertainty Ellipsoid (collapses onto solved fix).
  const uncGroup = new THREE.Group()
  uncGroup.name = 'echo_uncertainty_ellipsoid'
  uncGroup.visible = false

  const uncWireGeo = buildEllipsoidWireGeometry(7, 12, 44)
  const uncWireMat = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uConfidence: { value: 0 },
      uReduced: { value: 0 }
    },
    vertexShader: `
      varying vec3 vPos;
      void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      uniform float uConfidence;
      uniform float uReduced;
      varying vec3 vPos;
      void main() {
        // Amber uncertainty cloud -> electric cyan locked triangulation fix.
        vec3 amber = vec3(1.0, 0.68, 0.22);
        vec3 cyan = vec3(0.26, 0.96, 1.0);
        vec3 col = mix(amber, cyan, uConfidence);
        float wave = uReduced > 0.5
          ? 0.85
          : (0.68 + 0.32 * sin(vPos.y * 9.0 - uTime * (2.6 + uConfidence * 3.0)));
        float alpha = wave * (0.65 + 0.35 * uConfidence) * uOpacity;
        if (alpha < 0.005) discard;
        gl_FragColor = vec4(col * (1.2 + 0.45 * uConfidence) * alpha, alpha);
      }
    `
  })
  const uncWire = new THREE.LineSegments(uncWireGeo, uncWireMat)
  uncWire.name = 'echo_uncertainty_wire'

  const uncCoreGeo = new THREE.IcosahedronGeometry(1, 3)
  const uncCoreMat = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uConfidence: { value: 0 },
      uReduced: { value: 0 }
    },
    vertexShader: `
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      uniform float uConfidence;
      uniform float uReduced;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        float ndv = clamp(abs(dot(normalize(vNormalView), normalize(vViewDir))), 0.0, 1.0);
        float fresnel = pow(max(1.0 - ndv, 1e-4), 2.2);
        float pulse = uReduced > 0.5 ? 0.85 : (0.72 + 0.28 * sin(uTime * 3.8));
        vec3 col = mix(vec3(1.0, 0.62, 0.18), vec3(0.22, 0.92, 1.0), uConfidence);
        float alpha = (0.09 + 0.52 * fresnel) * pulse * uOpacity;
        if (alpha < 0.004) discard;
        gl_FragColor = vec4(col * alpha * 1.15, alpha);
      }
    `
  })
  const uncCore = new THREE.Mesh(uncCoreGeo, uncCoreMat)
  uncCore.name = 'echo_uncertainty_core'

  uncGroup.add(uncWire, uncCore)
  group.add(uncGroup)

  // 4. Depth-Tested Segmented Temporal Flight Ribbons (dotted inferred vs solid verified + Meridian finale).
  // Each segment writes 2 crossed quads (12 verts) so ribbons read crisply from every view angle.
  const MAX_RIBBON_VERTS = MAX_RIBBON_SEGMENTS * 12
  const ribPositions = new Float32Array(MAX_RIBBON_VERTS * 3)
  const ribColors = new Float32Array(MAX_RIBBON_VERTS * 3)
  const ribMeta = new Float32Array(MAX_RIBBON_VERTS * 3) // (across -1..1, arcDistM, style 0=inferred 1=verified 2=finale)

  const ribGeo = new THREE.BufferGeometry()
  const ribPosAttr = new THREE.BufferAttribute(ribPositions, 3)
  const ribColAttr = new THREE.BufferAttribute(ribColors, 3)
  const ribMetaAttr = new THREE.BufferAttribute(ribMeta, 3)
  ribPosAttr.setUsage(THREE.DynamicDrawUsage)
  ribColAttr.setUsage(THREE.DynamicDrawUsage)
  ribMetaAttr.setUsage(THREE.DynamicDrawUsage)
  ribGeo.setAttribute('position', ribPosAttr)
  ribGeo.setAttribute('color', ribColAttr)
  ribGeo.setAttribute('aMeta', ribMetaAttr)
  ribGeo.setDrawRange(0, 0)

  const ribMat = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uReduced: { value: 0 },
      uFinaleLen: { value: 1.0 },
      uFinaleReveal: { value: 1.0 }
    },
    vertexShader: `
      attribute vec3 color;
      attribute vec3 aMeta;
      varying vec3 vColor;
      varying vec3 vMeta;
      varying float vCamDist;
      void main() {
        vColor = color;
        vMeta = aMeta;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vCamDist = length(mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      uniform float uReduced;
      uniform float uFinaleLen;
      uniform float uFinaleReveal;
      varying vec3 vColor;
      varying vec3 vMeta;
      varying float vCamDist;

      void main() {
        float across = abs(vMeta.x);
        float dist = vMeta.y;
        float style = vMeta.z;

        float core = pow(max(clamp(1.0 - across, 0.0, 1.0), 1e-4), 2.1);
        float spine = smoothstep(0.28, 0.0, across);
        float flow = uReduced > 0.5 ? 0.0 : uTime * 110.0;

        float pattern = 1.0;
        vec3 col = vColor;

        if (style < 0.5) {
          // Dotted inferred trajectory: crisp broken dashes + subtle directional flow.
          float seg = fract((dist - flow * 0.55) / 48.0);
          pattern = smoothstep(0.10, 0.22, seg) * (1.0 - smoothstep(0.50, 0.62, seg));
          col *= 1.15;
        } else if (style < 1.5) {
          // Solid verified uplink arc: luminous ribbon + travelling golden-cyan data-packet pulses into station spire.
          float pulse = 0.72 + 0.26 * sin((dist - flow) * 0.036);
          float pktPhase = fract((dist - flow * 2.4) / 260.0);
          float pd = (pktPhase - 0.85) * 14.0;
          float pktHead = exp(-(pd * pd));
          float pktTail = smoothstep(0.25, 0.85, pktPhase) * (1.0 - smoothstep(0.85, 0.94, pktPhase)) * 0.55;
          float pkt = uReduced > 0.5 ? 0.18 : (pktHead * 1.15 + pktTail);
          vec3 pktCol = mix(vec3(0.32, 0.96, 1.0), vec3(1.0, 0.82, 0.34), pktHead * 0.82 + 0.18);
          col = mix(col, vec3(0.86, 0.99, 1.0), spine * 0.50);
          col = mix(col, pktCol, clamp(pkt * 0.72, 0.0, 0.92)) * (1.24 + 0.52 * pktHead);
          pattern = pulse + pkt * 0.78;
        } else {
          // Meridian finale recorded flight ribbon: 3.2 s unfurl + glowing tip + dual gold-cyan comet light packets.
          float s = clamp(dist / max(uFinaleLen, 1.0), 0.0, 1.0);
          float rev = clamp(uFinaleReveal, 0.0, 1.0);
          float revealEdge = rev >= 0.999 ? 1.05 : rev;
          float revealMask = 1.0 - smoothstep(revealEdge - 0.025, revealEdge + 0.008, s);
          if (revealMask < 0.004) discard;

          float tipDist = (s - rev) * 32.0;
          float tipGlow = exp(-(tipDist * tipDist)) * (1.0 - smoothstep(0.95, 1.0, rev)) * 1.85;

          float td = (fract(dist / 85.0) - 0.5) * 16.0;
          float tick = exp(-(td * td));
          float braid = 0.68 + 0.28 * sin(dist * 0.085 - flow * 0.038 + vMeta.x * 5.0);

          float comet = 0.0;
          float cometGoldMix = 0.0;
          if (uReduced < 0.5) {
            float c1 = fract(s - uTime * 0.22);
            float c2 = fract(s - uTime * 0.22 + 0.5);
            float d1 = (c1 - 0.92) * 26.0;
            float head1 = exp(-(d1 * d1));
            float tail1 = smoothstep(0.62, 0.92, c1) * (1.0 - smoothstep(0.92, 0.98, c1)) * 0.72;

            float d2 = (c2 - 0.92) * 26.0;
            float head2 = exp(-(d2 * d2));
            float tail2 = smoothstep(0.66, 0.92, c2) * (1.0 - smoothstep(0.92, 0.98, c2)) * 0.62;

            comet = head1 * 1.55 + tail1 + head2 * 1.35 + tail2;
            cometGoldMix = clamp((head1 + tail1 * 0.7) / max(comet, 1e-4), 0.0, 1.0);
          }

          vec3 cyanCol = vec3(0.24, 0.95, 1.0);
          vec3 goldCol = vec3(1.0, 0.80, 0.32);
          vec3 baseCol = mix(cyanCol, goldCol, 0.34 + 0.64 * tick);
          vec3 cometCol = mix(vec3(0.45, 0.98, 1.0), vec3(1.0, 0.88, 0.46), cometGoldMix);
          col = mix(baseCol, cometCol, clamp(comet * 0.68, 0.0, 0.95));
          col += vec3(1.0, 0.94, 0.72) * tipGlow;
          pattern = (braid + tick * 0.78 + comet * 1.15 + tipGlow) * revealMask;
          col *= (1.32 + 0.45 * min(comet + tipGlow, 1.5));
        }

        float nearFade = smoothstep(38.0, 210.0, vCamDist);
        float alpha = (core * 0.75 + spine * 0.45) * pattern * uOpacity * nearFade;
        if (alpha < 0.005) discard;
        gl_FragColor = vec4(col * alpha, alpha);
      }
    `
  })
  const ribMesh = new THREE.Mesh(ribGeo, ribMat)
  ribMesh.name = 'echo_ribbons'
  ribMesh.frustumCulled = false
  group.add(ribMesh)

  // Internal smoothly damped animation states & dirty-signature caches (zero allocations per frame).
  let blend = 0
  let autoScanRadius = 0
  let curUncCenterInit = false
  const curUncCenter = new THREE.Vector3()
  const curUncRadii = new THREE.Vector3(320, 320, 320)
  let curConfidence = 0

  let wasFinaleVisible = false
  let finaleReveal = 0
  let finaleLen = 1.0
  let lastAppendLen = 0

  let beamCacheValid = false
  let beamCacheA = 0, beamCacheB = 0, beamCacheCount = -1
  let ribCacheValid = false
  let ribCacheA = 0, ribCacheB = 0, ribCacheCount = -1, ribCachePts = -1

  function writeBeamVert(cursor, x, y, z, r, g, b, u, v) {
    const i3 = cursor * 3
    const i2 = cursor * 2
    beamPositions[i3] = x
    beamPositions[i3 + 1] = y
    beamPositions[i3 + 2] = z
    beamColors[i3] = r
    beamColors[i3 + 1] = g
    beamColors[i3 + 2] = b
    beamUvs[i2] = u
    beamUvs[i2 + 1] = v
  }

  function writeRibbonVert(cursor, x, y, z, r, g, b, across, dist, style) {
    const i3 = cursor * 3
    ribPositions[i3] = x
    ribPositions[i3 + 1] = y
    ribPositions[i3 + 2] = z
    ribColors[i3] = r
    ribColors[i3 + 1] = g
    ribColors[i3 + 2] = b
    ribMeta[i3] = across
    ribMeta[i3 + 1] = dist
    ribMeta[i3 + 2] = style
  }

  // Parallel-transport Gram-Schmidt frame carrying across segments so corners weld smoothly without twists.
  function emitRibbonSegment(p0, p1, width, style, cr, cg, cb, d0, d1, segCursor, hasPrevFrame) {
    if (!hasPrevFrame) {
      const ref = Math.abs(_vTang.y) < 0.92 ? _upRef : _altRef
      _vSideA.crossVectors(_vTang, ref).normalize()
      _vSideB.crossVectors(_vTang, _vSideA).normalize()
      _prevSideA.copy(_vSideA)
      _prevSideB.copy(_vSideB)
    } else {
      const proj = _prevSideA.dot(_vTang)
      _vSideA.copy(_prevSideA).addScaledVector(_vTang, -proj)
      if (_vSideA.lengthSq() < 1e-6) {
        const ref = Math.abs(_vTang.y) < 0.92 ? _upRef : _altRef
        _vSideA.crossVectors(_vTang, ref)
      }
      _vSideA.normalize()
      _vSideB.crossVectors(_vTang, _vSideA).normalize()
      if (_prevSideB.dot(_vSideB) < 0) _vSideB.negate()
    }

    const a0x = _prevSideA.x * width, a0y = _prevSideA.y * width, a0z = _prevSideA.z * width
    const a1x = _vSideA.x * width, a1y = _vSideA.y * width, a1z = _vSideA.z * width
    const b0x = _prevSideB.x * width, b0y = _prevSideB.y * width, b0z = _prevSideB.z * width
    const b1x = _vSideB.x * width, b1y = _vSideB.y * width, b1z = _vSideB.z * width

    let vc = segCursor * 12
    // Ribbon plane A (welded at p0 via _prevSideA -> advancing to p1 via _vSideA)
    writeRibbonVert(vc++, p0.x - a0x, p0.y - a0y, p0.z - a0z, cr, cg, cb, -1, d0, style)
    writeRibbonVert(vc++, p0.x + a0x, p0.y + a0y, p0.z + a0z, cr, cg, cb, 1, d0, style)
    writeRibbonVert(vc++, p1.x + a1x, p1.y + a1y, p1.z + a1z, cr, cg, cb, 1, d1, style)
    writeRibbonVert(vc++, p0.x - a0x, p0.y - a0y, p0.z - a0z, cr, cg, cb, -1, d0, style)
    writeRibbonVert(vc++, p1.x + a1x, p1.y + a1y, p1.z + a1z, cr, cg, cb, 1, d1, style)
    writeRibbonVert(vc++, p1.x - a1x, p1.y - a1y, p1.z - a1z, cr, cg, cb, -1, d1, style)
    // Orthogonal ribbon plane B (welded at p0 via _prevSideB -> advancing to p1 via _vSideB)
    writeRibbonVert(vc++, p0.x - b0x, p0.y - b0y, p0.z - b0z, cr, cg, cb, -1, d0, style)
    writeRibbonVert(vc++, p0.x + b0x, p0.y + b0y, p0.z + b0z, cr, cg, cb, 1, d0, style)
    writeRibbonVert(vc++, p1.x + b1x, p1.y + b1y, p1.z + b1z, cr, cg, cb, 1, d1, style)
    writeRibbonVert(vc++, p0.x - b0x, p0.y - b0y, p0.z - b0z, cr, cg, cb, -1, d0, style)
    writeRibbonVert(vc++, p1.x + b1x, p1.y + b1y, p1.z + b1z, cr, cg, cb, 1, d1, style)
    writeRibbonVert(vc++, p1.x - b1x, p1.y - b1y, p1.z - b1z, cr, cg, cb, -1, d1, style)

    _prevSideA.copy(_vSideA)
    _prevSideB.copy(_vSideB)
    return segCursor + 1
  }

  function appendRibbonPoints(points, width, style, hexColor, segCursor) {
    lastAppendLen = 0
    if (!Array.isArray(points) || points.length < 2) return segCursor
    _tmpCol.setHex(hexColor)
    const cr = _tmpCol.r, cg = _tmpCol.g, cb = _tmpCol.b
    let accumDist = 0
    let hasPrevFrame = false

    for (let i = 0; i < points.length - 1 && segCursor < MAX_RIBBON_SEGMENTS; i++) {
      readVec3(points[i], _vP0)
      readVec3(points[i + 1], _vP1)
      _vTang.subVectors(_vP1, _vP0)
      const segLen = _vTang.length()
      if (segLen < 1e-3) continue
      _vTang.divideScalar(segLen)

      const d0 = accumDist
      const d1 = accumDist + segLen
      accumDist = d1

      segCursor = emitRibbonSegment(_vP0, _vP1, width, style, cr, cg, cb, d0, d1, segCursor, hasPrevFrame)
      hasPrevFrame = true
    }
    lastAppendLen = accumDist
    return segCursor
  }

  // Zero-allocation quadratic Bezier orbital uplink arc subdivision (eliminates 3-point V-kink).
  function appendQuadraticArc(p0, p1, p2, steps, width, style, hexColor, segCursor) {
    lastAppendLen = 0
    readVec3(p0, _vQ0)
    readVec3(p1, _vQ1)
    readVec3(p2, _vQ2)
    _tmpCol.setHex(hexColor)
    const cr = _tmpCol.r, cg = _tmpCol.g, cb = _tmpCol.b
    const nSteps = Math.max(2, steps | 0)

    _vP0.copy(_vQ0)
    let accumDist = 0
    let hasPrevFrame = false

    for (let i = 1; i <= nSteps && segCursor < MAX_RIBBON_SEGMENTS; i++) {
      const t = i / nSteps
      const mt = 1 - t
      const w0 = mt * mt
      const w1 = 2 * mt * t
      const w2 = t * t
      _vP1.set(
        _vQ0.x * w0 + _vQ1.x * w1 + _vQ2.x * w2,
        _vQ0.y * w0 + _vQ1.y * w1 + _vQ2.y * w2,
        _vQ0.z * w0 + _vQ1.z * w1 + _vQ2.z * w2
      )
      _vTang.subVectors(_vP1, _vP0)
      const segLen = _vTang.length()
      if (segLen < 1e-3) continue
      _vTang.divideScalar(segLen)

      const d0 = accumDist
      const d1 = accumDist + segLen
      accumDist = d1

      segCursor = emitRibbonSegment(_vP0, _vP1, width, style, cr, cg, cb, d0, d1, segCursor, hasPrevFrame)
      hasPrevFrame = true
      _vP0.copy(_vP1)
    }
    lastAppendLen = accumDist
    return segCursor
  }

  function update(time, dt = 0, echoSnapshot = null, reducedMotion = false) {
    const snap = echoSnapshot || null
    let hasFinaleRibbonItem = false
    if (Array.isArray(snap?.ribbons)) {
      for (let i = 0; i < snap.ribbons.length; i++) {
        const r = snap.ribbons[i]
        if (r && r.visible !== false && r.style === 'finale' && Array.isArray(r.points) && r.points.length >= 2) {
          hasFinaleRibbonItem = true
          break
        }
      }
    }
    const hasSnapFinale = Boolean(
      snap && snap.finaleRibbon && (
        Array.isArray(snap.finaleRibbon)
          ? snap.finaleRibbon.length >= 2
          : (snap.finaleRibbon.visible !== false && Array.isArray(snap.finaleRibbon.points) && snap.finaleRibbon.points.length >= 2)
      )
    )
    const finaleVisible = hasSnapFinale || hasFinaleRibbonItem
    const active = Boolean(snap && (snap.active || snap.blend > 0.01 || snap.echoBlend > 0.01 || finaleVisible))
    const targetBlend = snap
      ? (Number.isFinite(snap.blend) ? snap.blend : Number.isFinite(snap.echoBlend) ? snap.echoBlend : (active ? 1 : 0))
      : 0

    // Reduced-motion uses a calm ~220 ms crossfade; full motion eases crisply.
    const dampRate = reducedMotion ? 13.5 : 8.0
    if (dt > 0) {
      blend += (targetBlend - blend) * (1 - Math.exp(-dampRate * dt))
    } else {
      blend = targetBlend
    }
    if (blend < 0.002 && targetBlend <= 0) {
      blend = 0
      wasFinaleVisible = false
      finaleReveal = 0
      group.visible = false
      scanUniforms.uEchoBlend.value = 0
      return
    }
    group.visible = true
    scanUniforms.uEchoBlend.value = blend

    // 3.2 s smooth unfurl when Meridian Finale turns visible (instant 1.0 when reducedMotion).
    if (finaleVisible) {
      if (!wasFinaleVisible) {
        finaleReveal = reducedMotion ? 1.0 : 0.0
      }
      if (reducedMotion) {
        finaleReveal = 1.0
      } else if (dt > 0) {
        finaleReveal = Math.min(1.0, finaleReveal + dt / 3.2)
      }
    } else {
      finaleReveal = 0.0
    }
    wasFinaleVisible = finaleVisible

    const reducedF = reducedMotion ? 1.0 : 0.0

    // --- 1. Expanding spherical lidar/EM scan wave ---
    const originSrc = snap?.scanOrigin || snap?.shipPos || null
    readVec3(originSrc, scanUniforms.uScanOrigin.value)
    scanUniforms.uScanWidth.value = Number.isFinite(snap?.scanWidth) ? snap.scanWidth : 260

    if (Number.isFinite(snap?.scanRadius)) {
      autoScanRadius = snap.scanRadius
    } else if (snap?.active) {
      if (reducedMotion) {
        autoScanRadius = 1800
      } else if (Number.isFinite(snap?.scanPulse) && snap.scanPulse > 0.001) {
        autoScanRadius = 40 + snap.scanPulse * 7160
      } else {
        autoScanRadius = (autoScanRadius + (dt > 0 ? dt * 1650 : 0)) % 7200
        if (autoScanRadius < 40) autoScanRadius = 40
      }
    } else {
      autoScanRadius = 0
    }
    scanUniforms.uScanRadius.value = autoScanRadius

    const showWave = Boolean(snap?.active && autoScanRadius > 5)
    scanMesh.visible = showWave
    if (showWave) {
      scanMesh.position.copy(scanUniforms.uScanOrigin.value)
      scanMesh.scale.setScalar(autoScanRadius)
      const radiusFade = reducedMotion ? 0.35 : (1 - THREE.MathUtils.smoothstep(autoScanRadius, 4200, 7200))
      scanMat.uniforms.uTime.value = time
      scanMat.uniforms.uOpacity.value = blend * radiusFade * 0.62
      scanMat.uniforms.uReduced.value = reducedF
    }

    // --- 2. Anchored 3D bearing rays + site/constellation spire beacons (dirty-cached, 1 draw call) ---
    const bearings = Array.isArray(snap?.bearingRays)
      ? snap.bearingRays
      : (Array.isArray(snap?.bearings) ? snap.bearings : null)
    const beacons = Array.isArray(snap?.beacons) ? snap.beacons : null
    const bearingCount = bearings ? Math.min(MAX_BEARINGS, bearings.length) : 0
    const beaconCount = beacons ? Math.min(MAX_BEACONS, beacons.length) : 0

    let bSigA = 0x811c9dc5 | 0
    let bSigB = 0x9e3779b9 | 0
    const bTotalSlots = (bearingCount << 4) | beaconCount
    bSigA = mixInt(bSigA, bTotalSlots)
    bSigB = mixInt(bSigB, bTotalSlots ^ 0x5a5a)

    for (let i = 0; i < bearingCount; i++) {
      const b = bearings[i]
      if (!b) continue
      readVec3(b.origin, _vOrigin)
      readVec3(b.dir || b.direction, _vDir, 0, 0, -1)
      const rayLen = Number.isFinite(b.lengthM) ? b.lengthM : (Number.isFinite(b.length) ? b.length : 9500)
      bSigA = mixQuant(mixQuant(mixQuant(bSigA, _vOrigin.x), _vOrigin.y), _vOrigin.z)
      bSigA = mixQuant(mixQuant(mixQuant(bSigA, _vDir.x * 50), _vDir.y * 50), _vDir.z * 50)
      bSigB = mixColor(mixQuant(bSigB, rayLen), b.color)
      bSigB = mixQuant(bSigB, _vOrigin.x + _vOrigin.z + _vDir.y * 100)
    }
    for (let i = 0; i < beaconCount; i++) {
      const bc = beacons[i]
      if (!bc) continue
      readVec3(bc.pos || bc.position || bc.center, _vOrigin)
      const stc = beaconStateCode(bc.state)
      const mainBit = bc.main ? 1 : 0
      bSigA = mixQuant(mixQuant(mixQuant(bSigA, _vOrigin.x), _vOrigin.y), _vOrigin.z)
      bSigB = mixColor(mixInt(bSigB, (stc << 1) | mainBit), bc.color)
      bSigB = mixQuant(bSigB, _vOrigin.y - _vOrigin.x)
    }

    const beamDirty = !beamCacheValid || bSigA !== beamCacheA || bSigB !== beamCacheB || bTotalSlots !== beamCacheCount
    if (beamDirty) {
      let beamVerts = 0
      let lineVerts = 0

      for (let i = 0; i < bearingCount; i++) {
        const b = bearings[i]
        if (!b) continue
        readVec3(b.origin, _vOrigin)
        readVec3(b.dir || b.direction, _vDir, 0, 0, -1)
        if (_vDir.lengthSq() < 1e-6) continue
        _vDir.normalize()
        const rayLen = Number.isFinite(b.lengthM) ? b.lengthM : (Number.isFinite(b.length) ? b.length : 9500)
        _vEnd.copy(_vOrigin).addScaledVector(_vDir, rayLen)

        const ref = Math.abs(_vDir.y) < 0.92 ? _upRef : _altRef
        _vSideA.crossVectors(_vDir, ref).normalize()
        _vSideB.crossVectors(_vDir, _vSideA).normalize()

        const defaultHex = i === 0 ? 0x45edff : (i === 1 ? 0xffb347 : 0x72d6ff)
        if (typeof b.color === 'number') _tmpCol.setHex(b.color)
        else if (typeof b.color === 'string') _tmpCol.set(b.color)
        else _tmpCol.setHex(defaultHex)
        const r = _tmpCol.r, g = _tmpCol.g, bl = _tmpCol.b

        // Line core
        const lBase = lineVerts * 3
        linePositions[lBase] = _vOrigin.x
        linePositions[lBase + 1] = _vOrigin.y
        linePositions[lBase + 2] = _vOrigin.z
        linePositions[lBase + 3] = _vEnd.x
        linePositions[lBase + 4] = _vEnd.y
        linePositions[lBase + 5] = _vEnd.z
        lineColors[lBase] = r * 1.25
        lineColors[lBase + 1] = g * 1.25
        lineColors[lBase + 2] = bl * 1.25
        lineColors[lBase + 3] = r * 0.45
        lineColors[lBase + 4] = g * 0.45
        lineColors[lBase + 5] = bl * 0.45
        lineVerts += 2

        // Crossed volumetric bearing beams
        const w0 = 3.2
        const w1 = 10.5
        for (let plane = 0; plane < 2; plane++) {
          const sv = plane === 0 ? _vSideA : _vSideB
          const sx0 = sv.x * w0, sy0 = sv.y * w0, sz0 = sv.z * w0
          const sx1 = sv.x * w1, sy1 = sv.y * w1, sz1 = sv.z * w1
          writeBeamVert(beamVerts++, _vOrigin.x - sx0, _vOrigin.y - sy0, _vOrigin.z - sz0, r, g, bl, -1, 0)
          writeBeamVert(beamVerts++, _vOrigin.x + sx0, _vOrigin.y + sy0, _vOrigin.z + sz0, r, g, bl, 1, 0)
          writeBeamVert(beamVerts++, _vEnd.x + sx1, _vEnd.y + sy1, _vEnd.z + sz1, r, g, bl, 1, rayLen)
          writeBeamVert(beamVerts++, _vOrigin.x - sx0, _vOrigin.y - sy0, _vOrigin.z - sz0, r, g, bl, -1, 0)
          writeBeamVert(beamVerts++, _vEnd.x + sx1, _vEnd.y + sy1, _vEnd.z + sz1, r, g, bl, 1, rayLen)
          writeBeamVert(beamVerts++, _vEnd.x - sx1, _vEnd.y - sy1, _vEnd.z - sz1, r, g, bl, -1, rayLen)
        }

        // 3 orthogonal anchor diamond quads at recorded ship origin
        const ds = 16.0
        for (let axis = 0; axis < 3; axis++) {
          const ax = axis === 0 ? _vSideA : axis === 1 ? _vSideB : _vDir
          const bx = axis === 0 ? _vSideB : axis === 1 ? _vDir : _vSideA
          const axx = ax.x * ds, axy = ax.y * ds, axz = ax.z * ds
          const bxx = bx.x * ds, bxy = bx.y * ds, bxz = bx.z * ds
          writeBeamVert(beamVerts++, _vOrigin.x - axx - bxx, _vOrigin.y - axy - bxy, _vOrigin.z - axz - bxz, r, g, bl, -1, -3)
          writeBeamVert(beamVerts++, _vOrigin.x + axx - bxx, _vOrigin.y + axy - bxy, _vOrigin.z + axz - bxz, r, g, bl, 1, -3)
          writeBeamVert(beamVerts++, _vOrigin.x + axx + bxx, _vOrigin.y + axy + bxy, _vOrigin.z + axz + bxz, r, g, bl, 1, -1)
          writeBeamVert(beamVerts++, _vOrigin.x - axx - bxx, _vOrigin.y - axy - bxy, _vOrigin.z - axz - bxz, r, g, bl, -1, -3)
          writeBeamVert(beamVerts++, _vOrigin.x + axx + bxx, _vOrigin.y + axy + bxy, _vOrigin.z + axz + bxz, r, g, bl, 1, -1)
          writeBeamVert(beamVerts++, _vOrigin.x - axx + bxx, _vOrigin.y - axy + bxy, _vOrigin.z - axz + bxz, r, g, bl, -1, -1)
        }
      }

      // Pack site & constellation vertical holographic spire beacons into the SAME beamMesh draw call
      for (let i = 0; i < beaconCount; i++) {
        const bc = beacons[i]
        if (!bc) continue
        readVec3(bc.pos || bc.position || bc.center, _vOrigin)
        if (typeof bc.color === 'number') _tmpCol.setHex(bc.color)
        else if (typeof bc.color === 'string') _tmpCol.set(bc.color)
        else {
          const st = bc.state
          const hex = st === 'filed'
            ? 0x58e09e
            : st === 'recorded'
              ? 0xffb347
              : st === 'located'
                ? 0x45edff
                : st === 'one_bearing'
                  ? 0xffcc5c
                  : (bc.main ? 0x62e8ff : 0x6ba0c4)
          _tmpCol.setHex(hex)
        }
        const r = _tmpCol.r, g = _tmpCol.g, bl = _tmpCol.b
        const ox = _vOrigin.x, oy = _vOrigin.y, oz = _vOrigin.z
        const halfH = 220.0
        const w = bc.main ? 9.5 : 7.0

        // Plane 0 (X-aligned vertical spire ribbon, vUv.y in [-6, -4] -> < -3.5 shader branch)
        writeBeamVert(beamVerts++, ox - w, oy - halfH, oz, r, g, bl, -1, -6)
        writeBeamVert(beamVerts++, ox + w, oy - halfH, oz, r, g, bl, 1, -6)
        writeBeamVert(beamVerts++, ox + w, oy + halfH, oz, r, g, bl, 1, -4)
        writeBeamVert(beamVerts++, ox - w, oy - halfH, oz, r, g, bl, -1, -6)
        writeBeamVert(beamVerts++, ox + w, oy + halfH, oz, r, g, bl, 1, -4)
        writeBeamVert(beamVerts++, ox - w, oy + halfH, oz, r, g, bl, -1, -4)
        // Plane 1 (Z-aligned vertical spire ribbon)
        writeBeamVert(beamVerts++, ox, oy - halfH, oz - w, r, g, bl, -1, -6)
        writeBeamVert(beamVerts++, ox, oy - halfH, oz + w, r, g, bl, 1, -6)
        writeBeamVert(beamVerts++, ox, oy + halfH, oz + w, r, g, bl, 1, -4)
        writeBeamVert(beamVerts++, ox, oy - halfH, oz - w, r, g, bl, -1, -6)
        writeBeamVert(beamVerts++, ox, oy + halfH, oz + w, r, g, bl, 1, -4)
        writeBeamVert(beamVerts++, ox, oy + halfH, oz - w, r, g, bl, -1, -4)

        // 3 orthogonal pulsing constellation diamonds centered on the beacon
        const ds = bc.main ? 28.0 : 21.0
        for (let axis = 0; axis < 3; axis++) {
          const ax = axis === 0 ? _axisX : axis === 1 ? _axisZ : _axisX
          const bx = axis === 0 ? _axisY : axis === 1 ? _axisY : _axisZ
          const axx = ax.x * ds, axy = ax.y * ds, axz = ax.z * ds
          const bxx = bx.x * ds, bxy = bx.y * ds, bxz = bx.z * ds
          writeBeamVert(beamVerts++, ox - axx - bxx, oy - axy - bxy, oz - axz - bxz, r, g, bl, -1, -3)
          writeBeamVert(beamVerts++, ox + axx - bxx, oy + axy - bxy, oz + axz - bxz, r, g, bl, 1, -3)
          writeBeamVert(beamVerts++, ox + axx + bxx, oy + axy + bxy, oz + axz + bxz, r, g, bl, 1, -1)
          writeBeamVert(beamVerts++, ox - axx - bxx, oy - axy - bxy, oz - axz - bxz, r, g, bl, -1, -3)
          writeBeamVert(beamVerts++, ox + axx + bxx, oy + axy + bxy, oz + axz + bxz, r, g, bl, 1, -1)
          writeBeamVert(beamVerts++, ox - axx + bxx, oy - axy + bxy, oz - axz + bxz, r, g, bl, -1, -1)
        }
      }

      beamGeo.setDrawRange(0, beamVerts)
      if (beamVerts > 0) {
        beamPosAttr.needsUpdate = true
        beamColAttr.needsUpdate = true
        beamUvAttr.needsUpdate = true
      }

      lineGeo.setDrawRange(0, lineVerts)
      if (lineVerts > 0) {
        linePosAttr.needsUpdate = true
        lineColAttr.needsUpdate = true
      }

      beamCacheValid = true
      beamCacheA = bSigA
      beamCacheB = bSigB
      beamCacheCount = bTotalSlots
    }

    beamMat.uniforms.uTime.value = time
    beamMat.uniforms.uOpacity.value = blend
    beamMat.uniforms.uReduced.value = reducedF
    lineMat.opacity = blend * 0.92

    // --- 3. Live collapsing 3D wireframe uncertainty ellipsoid ---
    const unc = snap?.uncertaintyEllipsoid || snap?.uncertainty || snap?.fix || snap?.ellipsoid || null
    const hasPositiveExtents = Boolean(
      unc && (
        (Array.isArray(unc.radii) && unc.radii.some(v => v > 0)) ||
        (Number.isFinite(unc.semiMajorM) && unc.semiMajorM > 0) ||
        (Number.isFinite(unc.radiusM) && unc.radiusM > 0) ||
        (Number.isFinite(unc.radius) && unc.radius > 0) ||
        (unc.semiMajorM === undefined && unc.radiusM === undefined && unc.radius === undefined && !unc.radii)
      )
    )
    const showUnc = Boolean(unc && unc.visible !== false && hasPositiveExtents && (unc.center || unc.pos || unc.position))
    uncGroup.visible = showUnc
    if (showUnc) {
      readVec3(unc.center || unc.pos || unc.position, _vCenter)
      if (Array.isArray(unc.radii) && unc.radii.length === 3) {
        _vRadii.set(Math.max(8, unc.radii[0]), Math.max(8, unc.radii[1]), Math.max(8, unc.radii[2]))
      } else if (Number.isFinite(unc.semiMajorM) && Number.isFinite(unc.semiMinorM)) {
        const maj = Math.max(12, unc.semiMajorM)
        const min = Math.max(10, unc.semiMinorM)
        _vRadii.set(min, min, maj)
      } else {
        const r = Math.max(10, Number.isFinite(unc.radiusM) ? unc.radiusM : Number.isFinite(unc.radius) ? unc.radius : (unc.solved ? 26 : 360))
        _vRadii.set(r, r * 0.82, r)
      }
      const solvedState = Boolean(
        unc.solved || snap?.selectedState === 'located' || snap?.selectedState === 'recorded' || snap?.selectedState === 'filed'
      )
      const targetConf = Number.isFinite(unc.confidence)
        ? THREE.MathUtils.clamp(unc.confidence, 0, 1)
        : (solvedState ? 1 : (snap?.selectedState === 'one_bearing' ? 0.45 : 0.12))

      if (!curUncCenterInit || dt <= 0) {
        curUncCenterInit = true
        curUncCenter.copy(_vCenter)
        curUncRadii.copy(_vRadii)
        curConfidence = targetConf
      } else {
        const k = 1 - Math.exp(-5.5 * dt)
        curUncCenter.lerp(_vCenter, k)
        curUncRadii.lerp(_vRadii, k)
        curConfidence += (targetConf - curConfidence) * k
      }

      const breath = reducedMotion ? 1.0 : (1.0 + Math.sin(time * 3.1) * (0.045 * (1 - curConfidence * 0.6)))
      uncGroup.position.copy(curUncCenter)
      uncGroup.scale.set(curUncRadii.x * breath, curUncRadii.y * breath, curUncRadii.z * breath)
      if (!reducedMotion) {
        uncGroup.rotation.y = time * (0.16 + curConfidence * 0.25)
        uncGroup.rotation.x = Math.sin(time * 0.23) * 0.14
      }

      uncWireMat.uniforms.uTime.value = time
      const nearSignal = THREE.MathUtils.smoothstep(curUncCenter.distanceTo(scanUniforms.uScanOrigin.value), 20, 135)
      uncWireMat.uniforms.uOpacity.value = blend * (.18 + .82 * nearSignal)
      uncWireMat.uniforms.uConfidence.value = curConfidence
      uncWireMat.uniforms.uReduced.value = reducedF

      uncCoreMat.uniforms.uTime.value = time
      uncCoreMat.uniforms.uOpacity.value = blend * nearSignal
      uncCoreMat.uniforms.uConfidence.value = curConfidence
      uncCoreMat.uniforms.uReduced.value = reducedF
    } else {
      curUncCenterInit = false
    }

    // --- 4. Depth-tested segmented temporal flight ribbons (dirty-cached, zero-upload when static) ---
    let rSigA = 0x811c9dc5 | 0
    let rSigB = 0x9e3779b9 | 0
    let rItemCount = 0
    let rTotalPts = 0
    const ribbons = Array.isArray(snap?.ribbons) ? snap.ribbons : null
    if (ribbons) {
      for (let i = 0; i < ribbons.length; i++) {
        const rib = ribbons[i]
        if (!rib || rib.visible === false || !Array.isArray(rib.points) || rib.points.length < 2) continue
        rItemCount++
        const pts = rib.points
        rTotalPts += pts.length
        const styleCode = rib.style === 'finale' ? 2 : (rib.style === 'verified' || rib.verified === true ? 1 : 0)
        const quadFlag = (rib.curve === 'quad' && pts.length >= 3) ||
          (pts.length === 3 && (rib.style === 'verified' || rib.style === 'inferred' || rib.verified === true)) ? 1 : 0
        const w = Number.isFinite(rib.width) ? rib.width : (styleCode === 2 ? 6.2 : styleCode === 1 ? 4.4 : 3.4)
        rSigA = mixInt(rSigA, (pts.length << 3) | (styleCode << 1) | quadFlag)
        rSigB = mixColor(mixQuant(rSigB, w), rib.color)
        for (let k = 0; k < pts.length; k++) {
          readVec3(pts[k], _vP0)
          rSigA = mixQuant(mixQuant(mixQuant(rSigA, _vP0.x), _vP0.y), _vP0.z)
          rSigB = mixQuant(rSigB, _vP0.x - _vP0.y + _vP0.z)
        }
      }
    }
    if (hasSnapFinale) {
      const fSrc = snap.finaleRibbon
      const fPts = Array.isArray(fSrc) ? fSrc : fSrc.points
      const fW = !Array.isArray(fSrc) && Number.isFinite(fSrc.width) ? fSrc.width : 6.4
      rItemCount++
      rTotalPts += fPts.length
      rSigA = mixInt(rSigA, (fPts.length << 2) | 3)
      rSigB = mixQuant(rSigB, fW)
      for (let k = 0; k < fPts.length; k++) {
        readVec3(fPts[k], _vP0)
        rSigA = mixQuant(mixQuant(mixQuant(rSigA, _vP0.x), _vP0.y), _vP0.z)
        rSigB = mixQuant(rSigB, _vP0.z - _vP0.x + _vP0.y)
      }
    }

    const ribDirty = !ribCacheValid || rSigA !== ribCacheA || rSigB !== ribCacheB || rItemCount !== ribCacheCount || rTotalPts !== ribCachePts
    if (ribDirty) {
      let segCursor = 0
      let rebuiltFinaleLen = 0
      if (ribbons) {
        for (let i = 0; i < ribbons.length && segCursor < MAX_RIBBON_SEGMENTS; i++) {
          const rib = ribbons[i]
          if (!rib || rib.visible === false || !Array.isArray(rib.points) || rib.points.length < 2) continue
          const style = rib.style === 'finale'
            ? 2.0
            : (rib.style === 'verified' || rib.verified === true ? 1.0 : 0.0)
          const width = Number.isFinite(rib.width) ? rib.width : (style > 1.5 ? 6.2 : style > 0.5 ? 4.4 : 3.4)
          const hex = typeof rib.color === 'number'
            ? rib.color
            : (style > 1.5 ? 0x62f2ff : style > 0.5 ? 0x45edff : 0xffb347)
          const isQuad = (rib.curve === 'quad' && rib.points.length >= 3) ||
            (rib.points.length === 3 && (rib.style === 'verified' || rib.style === 'inferred' || rib.verified === true))
          if (isQuad) {
            const steps = Number.isFinite(rib.steps) ? Math.max(2, Math.min(32, rib.steps | 0)) : 16
            segCursor = appendQuadraticArc(rib.points[0], rib.points[1], rib.points[2], steps, width, style, hex, segCursor)
          } else {
            segCursor = appendRibbonPoints(rib.points, width, style, hex, segCursor)
          }
          if (style > 1.5 && lastAppendLen > rebuiltFinaleLen) {
            rebuiltFinaleLen = lastAppendLen
          }
        }
      }

      // Meridian Finale recorded player flight ribbon
      if (hasSnapFinale && segCursor < MAX_RIBBON_SEGMENTS) {
        const fSrc = snap.finaleRibbon
        const pts = Array.isArray(fSrc) ? fSrc : fSrc.points
        const w = !Array.isArray(fSrc) && Number.isFinite(fSrc.width) ? fSrc.width : 6.4
        segCursor = appendRibbonPoints(pts, w, 2.0, 0x62f2ff, segCursor)
        if (lastAppendLen > rebuiltFinaleLen) rebuiltFinaleLen = lastAppendLen
      }

      finaleLen = Math.max(1.0, rebuiltFinaleLen)
      ribGeo.setDrawRange(0, segCursor * 12)
      if (segCursor > 0) {
        ribPosAttr.needsUpdate = true
        ribColAttr.needsUpdate = true
        ribMetaAttr.needsUpdate = true
      }

      ribCacheValid = true
      ribCacheA = rSigA
      ribCacheB = rSigB
      ribCacheCount = rItemCount
      ribCachePts = rTotalPts
    }

    const easedReveal = finaleReveal >= 1.0 ? 1.0 : (1.0 - (1.0 - finaleReveal) * (1.0 - finaleReveal))
    ribMat.uniforms.uTime.value = time
    ribMat.uniforms.uOpacity.value = blend
    ribMat.uniforms.uReduced.value = reducedF
    ribMat.uniforms.uFinaleLen.value = finaleLen
    ribMat.uniforms.uFinaleReveal.value = easedReveal
  }

  function getScanUniforms() {
    return scanUniforms
  }

  function dispose() {
    if (scene) scene.remove(group)
    scanGeo.dispose()
    scanMat.dispose()
    beamGeo.dispose()
    beamMat.dispose()
    lineGeo.dispose()
    lineMat.dispose()
    uncWireGeo.dispose()
    uncWireMat.dispose()
    uncCoreGeo.dispose()
    uncCoreMat.dispose()
    ribGeo.dispose()
    ribMat.dispose()
  }

  return {
    group,
    drawCalls: 6,
    update,
    getScanUniforms,
    dispose
  }
}
