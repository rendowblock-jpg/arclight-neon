import * as THREE from 'three';
import { getPBRTexturesSync } from './view/pbr-textures.js';

// A mechanical iris with a 148 m clear aperture. Angles in the drawings below
// are degrees around the +Z axis, with 0 on the right. All dimensions in metres.
const rad = Math.PI / 180;
const polar = (a, r, z) => [Math.cos(a * rad) * r, Math.sin(a * rad) * r, z];

// Bake the hundreds of separate courses, ribs and inset lights into a handful
// of indexed buffers. Split vertices at the folds to keep the edges machined.
function batch() {
  const positions = [], colors = [], indices = [];
  const palette = new Map();
  function vertex(p, color, alpha) {
    let c = palette.get(color);
    if (!c) {
      c = new THREE.Color(color);
      palette.set(color, c);
    }
    positions.push(...p);
    colors.push(c.r, c.g, c.b, alpha);
  }
  return {
    face(points, color, alpha = 1, endAlpha = alpha) {
      const base = positions.length / 3;
      for (let i = 0; i < points.length; i++) {
        vertex(points[i], color, i === 1 || i === 2 ? endAlpha : alpha);
        if (i > 1) indices.push(base, base + i - 1, base + i);
      }
    },
    raw() {
      return { positions, colors, indices };
    },
    finish(material) {
      const geo = new THREE.BufferGeometry();
      geo.setIndex(indices);
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4));
      if (material.isMeshPhongMaterial || material.isMeshStandardMaterial) geo.computeVertexNormals();
      return new THREE.Mesh(geo, material);
    }
  };
}

const GATE_PBR_PARS_FRAG = /* glsl */ `
uniform sampler2D uGateHullAlbedo;
uniform sampler2D uGateHullNrm;
varying vec3 vGateObjPos;
varying vec3 vGateObjNormal;

float gtHash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

// Smooth continuous bilinear noise for brushed titanium grain (zero blocky pixels).
float gtSmoothNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = gtHash21(i);
  float b = gtHash21(i + vec2(1.0, 0.0));
  float c = gtHash21(i + vec2(0.0, 1.0));
  float d = gtHash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// NaN-safe Mikkelsen screen-space height-to-normal bevel perturbation.
vec3 gtPerturbNormal(vec3 viewPos, vec3 surfNorm, float h) {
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
  float maxGrad = absDet * 0.80;
  float gradLen = length(vGrad);
  if (gradLen > maxGrad) vGrad *= maxGrad / gradLen;
  return normalize(absDet * surfNorm - vGrad);
}
`;

function enhanceGatePBR(material) {
  material.customProgramCacheKey = () => 'arclight-gate-pbr-v2';
  material.onBeforeCompile = shader => {
    const pbr = getPBRTexturesSync();
    shader.uniforms.uGateHullAlbedo = { value: pbr.stationHullAlbedo };
    shader.uniforms.uGateHullNrm = { value: pbr.stationHullNrm };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', /* glsl */ `
        #include <common>
        varying vec3 vGateObjPos;
        varying vec3 vGateObjNormal;
      `)
      .replace('#include <begin_vertex>', /* glsl */ `
        #include <begin_vertex>
        vGateObjPos = position;
        float gtNLen = length(objectNormal);
        vGateObjNormal = gtNLen > 1e-4 ? objectNormal / gtNLen : vec3(0.0, 0.0, 1.0);
      `);

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${GATE_PBR_PARS_FRAG}`)
      .replace('#include <color_fragment>', /* glsl */ `
        #include <color_fragment>
        float gtNLen = length(vGateObjNormal);
        vec3 gtObjN = gtNLen > 1e-4 ? vGateObjNormal / gtNLen : vec3(0.0, 0.0, 1.0);
        float gtFaceZ = smoothstep(0.35, 0.72, abs(gtObjN.z));

        float gtR = length(vGateObjPos.xy);
        float gtRSafe = max(gtR, 1.0);
        float gtTheta = gtR > 1e-4 ? atan(vGateObjPos.y, vGateObjPos.x) : 0.0;
        float gtPxM = max(length(fwidth(vGateObjPos)), 0.006);
        float gtAa = gtPxM * 0.85;

        // C-infinity seamless circumferential joints (120 primary bays, 240 secondary sub-panels).
        float gtDistArc1 = abs(sin(60.0 * gtTheta)) * (gtRSafe / 60.0);
        float gtDistArc2 = abs(sin(120.0 * gtTheta)) * (gtRSafe / 120.0);

        // Concentric radial joints on front/aft armor faces, axial Z joints on bore & rim walls.
        float gtRCell = floor(gtRSafe / 2.8);
        float gtRF = fract(gtRSafe / 2.8);
        float gtDistRad = min(gtRF, 1.0 - gtRF) * 2.8;

        float gtZCell = floor(vGateObjPos.z / 2.2);
        float gtZF = fract(vGateObjPos.z / 2.2);
        float gtDistZ = min(gtZF, 1.0 - gtZF) * 2.2;

        float gtDistLat = mix(gtDistZ, gtDistRad, gtFaceZ);
        float gtDist1 = min(gtDistArc1, gtDistLat);

        float gtVis1 = 1.0 - smoothstep(0.48, 2.2, gtPxM);
        float gtVis2 = 1.0 - smoothstep(0.14, 0.65, gtPxM);

        float gtSeam1 = (1.0 - smoothstep(0.024, 0.048 + gtAa, gtDist1)) * gtVis1;
        float gtBevel1 = mix(1.0, smoothstep(0.018, 0.135 + gtAa * 0.55, gtDist1), gtVis1);

        // Seamless periodic panel ID for subtle per-plate titanium variation.
        float gtArcIdx = floor(mod(gtTheta + 3.14159265, 6.28318530) * (120.0 / 6.28318530));
        float gtLatIdx = mix(gtZCell, gtRCell, step(0.5, gtFaceZ));
        float gtPlateH = gtHash21(vec2(gtArcIdx, gtLatIdx + 17.0));
        float gtHasSub = step(0.42, gtPlateH);

        float gtDist2 = min(gtDistArc2, min(abs(gtDistLat - 1.1), gtDistLat));
        float gtSeam2 = (1.0 - smoothstep(0.014, 0.030 + gtAa, gtDist2)) * gtVis2 * gtHasSub * 0.58;
        float gtBevel2 = mix(1.0, smoothstep(0.010, 0.064 + gtAa * 0.5, gtDist2), gtVis2 * gtHasSub);

        // Smooth continuous CNC-lathed brushed titanium micro-grain (seamless around 360 deg).
        vec2 gtCs = vec2(cos(gtTheta), sin(gtTheta));
        float gtVisGrain = 1.0 - smoothstep(0.04, 0.30, gtPxM);
        float gtBrushA = gtSmoothNoise(vec2(dot(gtCs, vec2(12.0, 5.0)) + gtRSafe * 0.28, gtRSafe * 5.2 + vGateObjPos.z * 5.2));
        float gtBrushB = gtSmoothNoise(vec2(dot(gtCs, vec2(-7.0, 13.0)) + vGateObjPos.z * 0.35, gtRSafe * 11.5 - vGateObjPos.z * 10.5));
        float gtBrushed = (gtBrushA * 0.60 + gtBrushB * 0.40 - 0.5) * gtVisGrain;

        // Subtle crevice AO at radial/circumferential panel intersections & machined seams.
        float gtSeam = clamp(gtSeam1 + gtSeam2 * (1.0 - gtSeam1 * 0.5), 0.0, 1.0);
        float gtCorner = smoothstep(0.28, 0.0, length(vec2(gtDistArc1, gtDistLat))) * gtVis1;
        float gtCreviceAO = clamp(1.0 - gtSeam * 0.32 - gtCorner * 0.14, 0.52, 1.0);

        // Blend Nano Banana studio titanium armor PBR plates & Scharr normal relief via triplanar projection
        vec3 gtW = pow(max(abs(gtObjN), vec3(1e-4)), vec3(4.0));
        gtW /= max(gtW.x + gtW.y + gtW.z, 1e-4);
        vec3 gtUvw = vGateObjPos * 0.072;
        vec3 gtTexAlb = texture2D(uGateHullAlbedo, gtUvw.zy).rgb * gtW.x
                      + texture2D(uGateHullAlbedo, gtUvw.xz).rgb * gtW.y
                      + texture2D(uGateHullAlbedo, gtUvw.xy).rgb * gtW.z;
        vec3 gtTexNrm = texture2D(uGateHullNrm, gtUvw.zy).rgb * gtW.x
                      + texture2D(uGateHullNrm, gtUvw.xz).rgb * gtW.y
                      + texture2D(uGateHullNrm, gtUvw.xy).rgb * gtW.z;
        float gtTexVis = 1.0 - smoothstep(0.18, 1.4, gtPxM);
        float gtTexLuma = dot(gtTexAlb, vec3(0.2126, 0.7152, 0.0722));
        float gtTexAO = mix(1.0, clamp(0.66 + gtTexNrm.b * 0.44, 0.58, 1.08), gtTexVis * 0.85);
        float gtTexGain = mix(1.0, clamp(0.76 + gtTexLuma * 0.92, 0.74, 1.24), gtTexVis * 0.70);

        float gtTone = (gtPlateH - 0.5) * 0.10 + gtBrushed * 0.08;
        diffuseColor.rgb *= clamp(1.0 + gtTone, 0.90, 1.10) * gtCreviceAO * gtTexAO * gtTexGain;

        float gtRoughDelta = (gtPlateH - 0.5) * 0.22 + gtBrushed * 0.16 + gtSeam * 0.24 + (0.5 - gtTexNrm.b) * 0.22 * gtTexVis;
        float gtTexBump = ((gtTexNrm.r - 0.5) + (gtTexNrm.g - 0.5)) * 0.016 * gtTexVis;
        // Keep height bump strictly to clean filtered bevels + Nano Banana micro-plate relief.
        float gtHeightM = gtBevel1 * 0.036 + gtBevel2 * 0.014 + gtTexBump + (gtBrushA - 0.5) * (1.0 - smoothstep(0.02, 0.12, gtPxM)) * 0.002;
      `)
      .replace('#include <roughnessmap_fragment>', /* glsl */ `
        #include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + gtRoughDelta, 0.16, 0.90);
      `)
      .replace('#include <normal_fragment_maps>', /* glsl */ `
        #include <normal_fragment_maps>
        normal = gtPerturbNormal(-vViewPosition, normal, gtHeightM);
      `)
      .replace('#include <aomap_fragment>', /* glsl */ `
        #include <aomap_fragment>
        reflectedLight.indirectDiffuse *= gtCreviceAO;
        reflectedLight.indirectSpecular *= mix(1.0, gtCreviceAO, 0.72);
      `);
  };
}

function createApertureVeil() {
  const geo = new THREE.CircleGeometry(74.2, 64);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0 }
    },
    vertexShader: /* glsl */ `
      varying vec2 vRingPos;
      void main() {
        vRingPos = position.xy / 74.2;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uIntensity;
      varying vec2 vRingPos;

      float gvHash(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float gvNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = gvHash(i);
        float b = gvHash(i + vec2(1.0, 0.0));
        float c = gvHash(i + vec2(0.0, 1.0));
        float d = gvHash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      float gvFbm(vec2 p) {
        float v = 0.0;
        float a = 0.54;
        mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
        for (int i = 0; i < 3; i++) {
          v += a * gvNoise(p);
          p = rot * p * 2.04 + vec2(1.7, 9.2);
          a *= 0.48;
        }
        return v;
      }

      void main() {
        float r = length(vRingPos);
        if (r > 1.0) discard;

        float angle = r > 1e-4 ? atan(vRingPos.y, vRingPos.x) : 0.0;
        float speed = 0.24 + uIntensity * 0.96;
        float twist = (1.0 - r) * (2.6 + uIntensity * 3.8);
        float a1 = angle - uTime * speed + twist;
        float a2 = angle + uTime * (speed * 0.68) - twist * 0.74;

        // Seamless 360-degree domain-warped swirling cyan plasma filaments.
        vec2 q1 = vec2(cos(a1), sin(a1)) * (2.3 + r * 1.35)
                + vec2(r * 3.6 - uTime * (0.20 + uIntensity * 0.58), uTime * 0.11);
        vec2 q2 = vec2(cos(a2), sin(a2)) * (4.1 + r * 1.75)
                + vec2(-r * 4.4 + uTime * (0.29 + uIntensity * 0.72), -uTime * 0.14);
        float f1 = gvFbm(q1);
        float f2 = gvFbm(q2 + vec2(f1 * 1.55, -f1 * 1.25));

        float ridge = max(1.0 - abs(f2 * 2.0 - 1.0), 1e-4);
        float filaments = pow(ridge, 2.8) * (0.52 + 0.48 * f1);

        // Concentric harmonic phase ripples propagating inward from the bore wall.
        float ripA = max(0.5 + 0.5 * sin(r * 34.0 - uTime * (2.3 + uIntensity * 5.8) + f1 * 2.6), 1e-4);
        float ripB = max(0.5 + 0.5 * sin(r * 64.0 - uTime * (3.6 + uIntensity * 8.2) - f2 * 2.2), 1e-4);
        float ripples = pow(ripA, 3.0) * 0.72 + pow(ripB, 4.0) * 0.36;

        // Radial energy tendrils creeping inward from the superconducting ring wall (r = 0.72..1.0).
        float tendrilWave = sin(angle * 14.0 + (1.0 - r) * 8.5 - uTime * (0.85 + uIntensity * 2.6) + f1 * 3.4);
        float tendrilCore = pow(max(1.0 - abs(tendrilWave), 1e-4), 4.0);
        float tendrils = tendrilCore * smoothstep(mix(0.71, 0.56, uIntensity), 0.96, r);

        // Keep the center 65% crystal-clear / ultra-subtle; energy anchors at r = 0.72..1.0.
        float outerFeather = smoothstep(1.0, 0.962, r);
        float innerStart = mix(0.72, 0.61, uIntensity);
        float rimCollar = smoothstep(innerStart, 0.97, r);
        float rimWall = smoothstep(0.84, 0.985, r);
        float centerShimmer = (0.004 + 0.028 * uIntensity) * (0.5 + 0.5 * ripples) * smoothstep(0.0, 0.70, r);

        float surge = 1.0 + uIntensity * 1.48;
        float rimEnergy = rimCollar * (0.17 + 0.54 * filaments + 0.24 * ripples + 0.44 * tendrils)
                        + rimWall * (0.22 + 0.20 * f2);
        float energy = (centerShimmer + rimEnergy * (0.45 + 0.55 * uIntensity) * surge) * outerFeather;

        if (energy < 0.002) discard;

        vec3 deepCerulean = vec3(0.05, 0.50, 1.0);
        vec3 arcCyan = vec3(0.27, 0.93, 1.0);
        vec3 plasmaIce = vec3(0.84, 0.98, 1.0);
        vec3 col = mix(deepCerulean, arcCyan, clamp(filaments * 0.85 + ripples * 0.35 + rimWall * 0.38, 0.0, 1.0));
        col = mix(col, plasmaIce, clamp(tendrils * 0.62 + filaments * uIntensity * 0.45 + rimWall * uIntensity * 0.34, 0.0, 0.85));

        gl_FragColor = vec4(col * energy, clamp(energy, 0.0, 1.0));
      }
    `
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'gate_aperture_veil';
  return mesh;
}

function buildMeshes() {
  const hull = batch(), markings = batch(), lamps = batch();
  const chase = batch(), corona = batch(), flares = batch();
  const carbon = 0x121c27, iron = 0x314353, titanium = 0x768694, alloy = 0xa9b4b9;
  const ceramic = 0xe3e5db, gold = 0xf9801b, cyan = 0x45edff, white = 0xd7ffff;
  const orange = 0xffb434;

  // Sweep a chamfered section about the axis. Trimming the ends of the
  // outside corners produces the swept silhouette of the docking modules.
  function armor(a, b, inner, outer, halfDepth, finish, bevel = .38, trim = 0) {
    const h = halfDepth, k = bevel, i = inner, o = outer;
    const profile = [
      [i, -h + k, trim * .3], [i, h - k, trim * .3],
      [i + k, h, trim * .3], [o - k, h, trim],
      [o, h - k, trim], [o, -h + k, trim],
      [o - k, -h, trim], [i + k, -h, trim * .3]
    ];
    const edge = finish === carbon ? iron : finish === iron ? titanium : alloy;
    const paint = [carbon, edge, finish, edge, iron, edge, finish, edge];
    const section = u => profile.map(([r, z, t]) => polar(a + t + u * (b - a - t * 2), r, z));
    const n = Math.ceil((b - a) / 3.75);
    let prev = section(0);
    if (b - a < 360) hull.face([...prev].reverse(), iron);
    for (let j = 1; j <= n; j++) {
      const next = section(j / n);
      for (let k = 0; k < 8; k++) {
        const l = (k + 1) % 8;
        hull.face([prev[k], prev[l], next[l], next[k]], paint[k]);
      }
      prev = next;
    }
    if (b - a < 360) hull.face(prev, iron);
  }

  // Inlays on the forward and aft faces, including transparent falloffs.
  function strip(target, a, b, ri, ro, z, color, alpha = 1, outerAlpha = alpha) {
    const n = Math.ceil((b - a) / 3);
    for (let j = 0; j < n; j++) {
      const u = a + (b - a) * j / n, v = a + (b - a) * (j + 1) / n;
      target.face([polar(u, ri, z), polar(u, ro, z), polar(v, ro, z), polar(v, ri, z)], color, alpha, outerAlpha);
      target.face([polar(v, ri, -z), polar(v, ro, -z), polar(u, ro, -z), polar(u, ri, -z)], color, alpha, outerAlpha);
    }
  }

  // Inside of the bore can be seen almost edge-on during traversal.
  function barrel(target, a, b, r, z0, z1, color) {
    const n = Math.ceil((b - a) / 3);
    for (let j = 0; j < n; j++) {
      const u = a + (b - a) * j / n, v = a + (b - a) * (j + 1) / n;
      target.face([polar(u, r, z0), polar(u, r, z1), polar(v, r, z1), polar(v, r, z0)], color);
    }
  }

  // Wrapped service trenches. Reversing the axial endpoints flips winding
  // from the inward facing bore to the exterior skin.
  function serviceTrench(lo, hi, radius) {
    const r = radius + .15;
    barrel(markings, lo, hi, r, 2.52, -2.52, carbon);
    barrel(markings, lo, hi, r + .11, .17, -.17, titanium);
    barrel(markings, lo, hi, r, 5.25, 4.42, titanium);
    barrel(markings, lo, hi, r, -4.42, -5.25, titanium);
    for (let p = lo + .4; p < hi - 1.25; p += 2.6) {
      barrel(markings, p, p + .34, r + .22, 5.57, -5.57, iron);
      barrel(markings, p + .63, p + 1.2, r + .16, 1.95, .65, titanium);
      barrel(lamps, p + .62, p + 1.23, r + .17, -.89, -1.39, white);
    }
  }

  // Beacon bloom is additive geometry, so an approaching ship sees the
  // light disappear behind the tower without any screen-space filtering.
  function beacon(a, r, z, size) {
    const ca = Math.cos(a * rad), sa = Math.sin(a * rad);
    for (const side of [-1, 1]) {
      const center = polar(a, r, side * z);
      for (const stretch of [1, 2.5]) {
        const outer = i => [
          center[0] + stretch * size * Math.cos(i * Math.PI / 6),
          center[1] + size / stretch ** 3 * Math.sin(i * Math.PI / 6),
          center[2]
        ];
        for (let i = 0; i < 12; i++) flares.face([center, outer(i), outer(i + 1)], 0xff6709, 1, 0);
      }
      // Orthogonal radial-axial flare plane so tower strobes stay legible edge-on (+0 draw calls).
      const ortho = i => {
        const u = size * Math.cos(i * Math.PI / 6);
        const v = size * 0.82 * Math.sin(i * Math.PI / 6);
        return [center[0] + ca * u, center[1] + sa * u, center[2] + v];
      };
      for (let i = 0; i < 12; i++) flares.face([center, ortho(i), ortho(i + 1)], 0xff6709, 0.85, 0);
    }
  }

  // The uninterrupted pressure vessel and its two superconducting rails.
  armor(0, 360, 74.25, 87.3, 4.45, carbon, .6);
  armor(0, 360, 74.15, 77.3, 5.62, iron, .34);
  armor(0, 360, 77.55, 79.55, 5.06, carbon, .16);
  strip(lamps, 0, 360, 74.7, 76.55, 5.7, cyan);
  strip(lamps, 0, 360, 75.1, 75.88, 5.75, white);
  for (const z of [-3.9, 3.9]) barrel(lamps, 0, 360, 74.05, z - .56, z + .56, cyan);
  barrel(lamps, 0, 360, 74.05, -.16, .16, white);

  // Six arcades flank alternating large dockyards and auxiliary couplers.
  for (let i = 0; i < 6; i++) {
    const a = 30 + i * 60;
    const main = i % 2 === 0;
    const w = main ? 7.1 : 4.5;
    const end = main ? 55.3 : 52.7;
    armor(a + w - 1, a + end + 1, 80, 88.1, 5.4, iron);
    armor(a + w, a + 27.8, 80.6, 89.35, 6.4, i % 3 ? alloy : titanium, .63, .86);
    armor(a + 32.2, a + end, 80.6, 89.35, 6.4, ceramic, .63, .86);

    for (const [lo, hi] of [[a + w + 1, a + 26.8], [a + 33.2, a + end - 1]]) {
      serviceTrench(lo, hi, 89.35);
      strip(markings, lo, hi, 81.4, 82, 6.45, iron);
      strip(markings, lo, hi, 86.9, 88, 6.45, carbon);
      strip(markings, lo + .3, hi - .3, 87.6, 87.89, 6.5, titanium);
      strip(markings, lo + 1.8, lo + 3, 81.25, 88.7, 6.55, gold);
      strip(markings, lo + 3.25, lo + 3.53, 81.25, 88.7, 6.55, iron);
      for (let p = lo + 5; p < hi - .6; p += 4.25) {
        strip(markings, p, p + .16, 81.2, 88.6, 6.48, iron);
        strip(markings, p + .3, p + .57, 83.5, 84.5, 6.48, titanium);
      }
      for (let p = hi - 3; p < hi; p += .55) {
        strip(markings, p, p + .31, 83.5, 85.9, 6.5, iron);
        strip(lamps, p, p + .29, 87.05, 87.52, 6.53, white);
      }
    }

    // Asymmetric comms spars, cable runs and tracking receivers break up
    // the otherwise smooth arc between the six main structures.
    const p = main ? a + 20 : a + 12;
    armor(p - 2.8, p + 2.8, 87.8, 91.15, 5.94, carbon, .45, .66);
    armor(p - 1, p + 1.6, 89.7, 92.74, 4.86, iron, .28, .31);
    armor(p - .18, p + .27, 92, main ? 98.6 : 95.35, 1.92, titanium, .14);
    armor(p + .69, p + .91, 92, main ? 96.4 : 94.1, 1.31, alloy, .1);
    strip(lamps, p - 1.21, p + 1.23, 89.83, 90.44, 6.08, orange);

    // Exposed service bridges at the joints between the armor plates.
    armor(a + 27.25, a + 32.75, 79.9, 90.5, 6, carbon, .5, .65);
    for (let j = 0; j < 4; j++) {
      const p = a + 27.9 + j * 1.22;
      armor(p, p + .57, 79.6, 90.05, 6.99, j % 3 ? iron : titanium, .2);
      strip(lamps, p, p + .58, 84, 85.3, 7.06, j % 3 ? white : orange);
    }
    for (let j = 0; j < 10; j++) {
      const p = a + 6 * j;
      armor(p - .6, p + .6, 76.7, 80.55, 5.96, j % 2 ? iron : titanium, .2);
      strip(lamps, p + .74, p + 5.26, 77.98, 78.56, 5.18, j % 3 ? cyan : white);
      barrel(markings, p - .44, p + .44, 74.02, -4.9, 4.9, titanium);
      barrel(lamps, p - .19, p + .19, 74, -2.65, 2.65, white);
    }
    strip(chase, a, a + 17, 74.16, 74.86, 5.98, white);
    strip(chase, a + 18.2, a + 20, 74.16, 74.86, 5.98, white);
    strip(chase, a + 21.2, a + 22, 74.16, 74.86, 5.98, white);

    // The three dockyards have paired armored shoulders and bays with
    // slatted doors. Recessed red-orange lights mark their outer masts.
    const top = main ? 97 : 93;
    armor(a - w, a + w, 77.4, top, 7.78, carbon, .89, 2.1);
    if (main) serviceTrench(a - 4.9, a + 4.9, top);
    for (const sign of [-1, 1]) {
      const lo = sign > 0 ? a + 1.36 : a - w + .36;
      const hi = sign > 0 ? a + w - .36 : a - 1.36;
      armor(lo, hi, 78.34, top - 1, 9.66, main ? ceramic : titanium, .85, main ? 1.16 : .38);
      strip(markings, lo + .72, hi - .72, 81, 83.6, 9.73, gold);
      strip(markings, lo + .72, hi - .72, 84, 84.6, 9.73, carbon);
      if (main) {
        const c = (lo + hi) / 2;
        strip(markings, c - 1, c + 1, 87.8, 92, 9.75, iron);
        for (let k = 0; k < 4; k++)
          strip(markings, c - .92, c + .92, 88.1 + k, 88.54 + k, 9.8, alloy);
        armor(c - .47, c + .47, 94, 98, 5.9, titanium, .28);
        armor(c - .16, c + .16, 97.8, 100, 1.86, alloy, .1);
      }
    }
    armor(a - 1.45, a + 1.45, 75.93, top + 1.6, 8.54, iron, .4);
    for (let k = 0; k < 7; k++) {
      const r = 82 + k * 1.47;
      strip(markings, a - 1.34, a + 1.34, r, r + .77, 8.63, carbon);
      strip(lamps, a - .86, a + .86, r, r + .39, 8.7, k % 3 ? 0x74abbf : white);
    }
    strip(lamps, a - .45, a + .45, 76.66, 81.16, 8.61, white);
    armor(a - 1.1, a + 1.1, top - 3.5, top + 1.12, 10.53, carbon, .36);
    barrel(lamps, a - .8, a + .8, top + 1.72, 3, 1.94, orange);
    barrel(lamps, a - .8, a + .8, top + 1.72, -1.94, -3, orange);
    strip(lamps, a - .81, a + .81, top - 2.33, top + .39, 10.61, orange);
    beacon(a, top - .97, 10.77, main ? 6.8 : 4.4);
  }

  // Soft light spilling inwards from the rim, kept clear in the center.
  for (const [ri, ro, from, to] of [
    [60, 69, 0, .046], [69, 73, .046, .18], [73, 75.55, .18, .74],
    [75.55, 77, .74, .35], [77, 80, .35, .092], [80, 86, .092, 0]
  ]) strip(corona, 0, 360, ri, ro, 6.61, 0x009dff, from, to);

  const metal = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.62,
    roughness: 0.36,
    envMapIntensity: 1.15
  });
  enhanceGatePBR(metal);
  // The markings lie centimetres above the shell but are visible from
  // kilometres away. Offset their depth slightly to prevent shimmering.
  const paint = metal.clone();
  paint.polygonOffset = true;
  paint.polygonOffsetUnits = -1;
  enhanceGatePBR(paint);
  function mergePair(batchA, batchB, material) {
    const a = batchA.raw(), b = batchB.raw();
    const vCountA = a.positions.length / 3;
    const vCountB = b.positions.length / 3;
    const pos = new Float32Array(a.positions.length + b.positions.length);
    pos.set(a.positions, 0);
    pos.set(b.positions, a.positions.length);
    const col = new Float32Array(a.colors.length + b.colors.length);
    col.set(a.colors, 0);
    col.set(b.colors, a.colors.length);
    const grp = new Float32Array(vCountA + vCountB);
    grp.fill(1, vCountA);
    const idx = new Uint32Array(a.indices.length + b.indices.length);
    idx.set(a.indices, 0);
    for (let i = 0; i < b.indices.length; i++) idx[a.indices.length + i] = b.indices[i] + vCountA;
    const geo = new THREE.BufferGeometry();
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 4));
    geo.setAttribute('aGroup', new THREE.BufferAttribute(grp, 1));
    geo.computeBoundingSphere();
    return new THREE.Mesh(geo, material);
  }
  // Batch static hull lamps + rotating chase runner into 1 opaque shader draw call.
  const lampsRunnerMat = new THREE.ShaderMaterial({
    toneMapped: false,
    polygonOffset: true,
    polygonOffsetUnits: -2,
    uniforms: {
      uRunnerCS: { value: new THREE.Vector2(1, 0) },
      uLampsColor: { value: new THREE.Color(1, 1.16, 1.24) },
      uRunnerColor: { value: new THREE.Color(1.08, 1.14, 1.22) }
    },
    vertexShader: /* glsl */ `
      attribute vec4 color;
      attribute float aGroup;
      uniform vec2 uRunnerCS;
      varying vec4 vColor;
      varying float vGroup;
      void main() {
        vColor = color;
        vGroup = aGroup;
        vec3 p = position;
        if (aGroup > 0.5) {
          p.xy = vec2(p.x * uRunnerCS.x - p.y * uRunnerCS.y, p.x * uRunnerCS.y + p.y * uRunnerCS.x);
        }
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uLampsColor;
      uniform vec3 uRunnerColor;
      varying vec4 vColor;
      varying float vGroup;
      void main() {
        vec3 tint = mix(uLampsColor, uRunnerColor, step(0.5, vGroup));
        gl_FragColor = vec4(vColor.rgb * tint, 1.0);
        #include <colorspace_fragment>
      }
    `
  });
  // Batch additive inner rim corona + outer mast beacon flares into 1 additive draw call.
  const glowMat = new THREE.ShaderMaterial({
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
    forceSinglePass: true,
    uniforms: {
      uCoronaOpacity: { value: 0.85 },
      uBeaconOpacity: { value: 0.55 }
    },
    vertexShader: /* glsl */ `
      attribute vec4 color;
      attribute float aGroup;
      varying vec4 vColor;
      varying float vGroup;
      void main() {
        vColor = color;
        vGroup = aGroup;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uCoronaOpacity;
      uniform float uBeaconOpacity;
      varying vec4 vColor;
      varying float vGroup;
      void main() {
        float op = mix(uCoronaOpacity, uBeaconOpacity, step(0.5, vGroup));
        gl_FragColor = vec4(vColor.rgb, vColor.a * op);
        #include <colorspace_fragment>
      }
    `
  });
  return [hull.finish(metal), markings.finish(paint),
          mergePair(lamps, chase, lampsRunnerMat),
          mergePair(corona, flares, glowMat),
          createApertureVeil()];
}

export function createGate() {
  const group = new THREE.Group();
  const [hull, markings, lampsRunner, glow, veil] = buildMeshes();
  group.name = 'Orbital transit array';
  group.add(hull, markings, lampsRunner, glow, veil);
  let runnerAngle = 0;
  function update(time, dt, intensity = 0) {
    const charge = THREE.MathUtils.clamp(intensity, 0, 1);
    runnerAngle -= dt * (.11 + charge * .55);
    lampsRunner.material.uniforms.uRunnerCS.value.set(Math.cos(runnerAngle), Math.sin(runnerAngle));
    lampsRunner.material.uniforms.uLampsColor.value.setRGB(1.0 + charge * 0.45, 1.16 + charge * 0.52, 1.24 + charge * 0.64);
    lampsRunner.material.uniforms.uRunnerColor.value.setRGB(1.08 + charge * 0.48, 1.14 + charge * 0.56, 1.22 + charge * 0.68);
    glow.material.uniforms.uCoronaOpacity.value = .85 + .07 * Math.sin(time * 1.7) + charge * 1.62;
    glow.material.uniforms.uBeaconOpacity.value = .55 + .42 * Math.pow(.5 + .5 * Math.cos(time * 3), 7);
    veil.material.uniforms.uTime.value = time;
    veil.material.uniforms.uIntensity.value = charge;
  }
  function dispose() {
    for (const child of [hull, markings, lampsRunner, glow, veil]) {
      child.geometry.dispose();
      child.material.dispose();
    }
  }
  return {group, update, dispose};
}
