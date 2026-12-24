import * as T from 'three'
import { worlds, distanceText } from './flight.js'
import { getStationById, getStationForSector } from './world/expedition.js'
import { getPBRTexturesSync } from './view/pbr-textures.js'
import { getCraft, getCraftCockpit } from './world/fleet.js'

// Construction coordinates are surveyed at a 1600 x 900 film gate. Every
// vertex has its own eye distance, including the canopy arches and bezels.
const focal = 450/Math.tan(26*Math.PI/180)
const project = (x,y,d) => [(x-800)*d/focal,(450-y)*d/focal,-d]
const black=0x090d12, carbon=0x182230, trim=0x3a4b5c, alloy=0x788490
const copper=0xc27231, amber=0xffad51, ice=0x71e2ff
const rect = (x,y,w,h,c=0) => c ? [
  [x+c,y],[x+w-c,y],[x+w,y+c],[x+w,y+h-c],
  [x+w-c,y+h],[x+c,y+h],[x,y+h-c],[x,y+c]
] : [[x,y],[x+w,y],[x+w,y+h],[x,y+h]]

const COCKPIT_METAL_PARS_FRAG = /* glsl */ `
uniform sampler2D uCkSkinAlb;
uniform sampler2D uCkSkinNrm;
uniform vec3 uCkSectorTint;
varying vec3 vPanelPos;
varying vec3 vPanelNorm;

float ckHash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

// Smooth continuous bilinear noise for directional brushed-anodized grain (zero voxel squares).
float ckSmoothNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = ckHash21(i);
  float b = ckHash21(i + vec2(1.0, 0.0));
  float c = ckHash21(i + vec2(0.0, 1.0));
  float d = ckHash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// NaN-safe Mikkelsen screen-space height-to-normal micro-grain perturbation.
vec3 ckPerturbNormal(vec3 viewPos, vec3 surfNorm, float h) {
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
  float maxGrad = absDet * 0.45;
  float gradLen = length(vGrad);
  if (gradLen > maxGrad) vGrad *= maxGrad / gradLen;
  return normalize(absDet * surfNorm - vGrad);
}
`

function enhanceCockpitMetal(material, sectorTintUniform = null) {
  const sharedTint = sectorTintUniform || { value: new T.Vector3(0.32, 0.68, 0.98) }
  material.customProgramCacheKey = () => 'arclight-cockpit-metal-v4'
  material.onBeforeCompile = shader => {
    const pbr = getPBRTexturesSync()
    shader.uniforms.uCkSkinAlb = { value: pbr.shipSkinAlbedo }
    shader.uniforms.uCkSkinNrm = { value: pbr.shipSkinNrm }
    shader.uniforms.uCkSectorTint = sharedTint
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', /* glsl */ `
        #include <common>
        varying vec3 vPanelPos;
        varying vec3 vPanelNorm;
      `)
      .replace('#include <begin_vertex>', /* glsl */ `
        #include <begin_vertex>
        vPanelPos = position;
        float ckNLen = length(objectNormal);
        vPanelNorm = ckNLen > 1e-4 ? objectNormal / ckNLen : vec3(0.0, 0.0, 1.0);
      `)

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${COCKPIT_METAL_PARS_FRAG}`)
      .replace('#include <color_fragment>', /* glsl */ `
        #include <color_fragment>
        float ckNLen = length(vPanelNorm);
        vec3 ckObjN = ckNLen > 1e-4 ? vPanelNorm / ckNLen : vec3(0.0, 0.0, 1.0);
        vec3 ckAbsN = abs(ckObjN);

        // Triplanar panel coordinates aligned to console & canopy rail axes.
        vec2 ckUv = ckAbsN.z >= max(ckAbsN.x, ckAbsN.y)
          ? vPanelPos.xy
          : (ckAbsN.x >= ckAbsN.y ? vPanelPos.zy : vPanelPos.xz);

        float ckFw = max(length(fwidth(ckUv)), 0.0005);
        float ckVisFine = 1.0 - smoothstep(0.004, 0.018, ckFw);
        float ckVisBroad = 1.0 - smoothstep(0.012, 0.055, ckFw);

        // Smooth directional brushed-anodized hairline grain + subtle tonal roll-off.
        float ckBrush1 = ckSmoothNoise(vec2(ckUv.x * 16.0, ckUv.y * 195.0) + vec2(3.1, 7.4));
        float ckBrush2 = ckSmoothNoise(vec2(ckUv.x * 38.0, ckUv.y * 380.0) + vec2(11.7, 2.3));
        float ckSheen = ckSmoothNoise(vec2(ckUv.x * 6.5, ckUv.y * 28.0) + vec2(5.2, 9.8));
        float ckHairline = ((ckBrush1 * 0.62 + ckBrush2 * 0.38) - 0.5) * ckVisFine;
        float ckMottle = (ckSheen - 0.5) * ckVisBroad;

        // Distinguish matte black padded coaming polymer from brushed anodized alloy panels.
        float ckBaseLuma = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
        float ckIsMetal = smoothstep(0.008, 0.024, ckBaseLuma);

        vec2 ckTexUv = ckUv * 1.45;
        vec3 ckAlb = texture2D(uCkSkinAlb, ckTexUv).rgb;
        vec3 ckNrm = texture2D(uCkSkinNrm, ckTexUv).rgb;
        float ckTexLuma = dot(ckAlb, vec3(0.2126, 0.7152, 0.0722));
        float ckTexGain = mix(1.0, clamp(0.84 + ckTexLuma * 0.42, 0.82, 1.18), ckVisBroad * ckIsMetal * 0.65);
        float ckTexAO = mix(1.0, clamp(0.78 + ckNrm.b * 0.28, 0.74, 1.05), ckVisBroad * 0.55);
        diffuseColor.rgb *= clamp(1.0 + ckHairline * (0.14 * ckIsMetal + 0.05) + ckMottle * 0.09, 0.86, 1.14) * ckTexGain * ckTexAO;
        float ckGrainHeight = ckHairline * (0.00075 * ckIsMetal + 0.00025) + ckMottle * 0.00035 + ((ckNrm.r - 0.5) + (ckNrm.g - 0.5)) * 0.00045 * ckVisBroad * ckIsMetal;
      `)
      .replace('#include <roughnessmap_fragment>', /* glsl */ `
        #include <roughnessmap_fragment>
        float ckBaseRough = mix(0.74, roughnessFactor, ckIsMetal);
        roughnessFactor = clamp(ckBaseRough + ckHairline * 0.16 + ckMottle * 0.10, 0.22, 0.84);
      `)
      .replace('#include <metalnessmap_fragment>', /* glsl */ `
        #include <metalnessmap_fragment>
        metalnessFactor = mix(0.12, metalnessFactor, ckIsMetal);
      `)
      .replace('#include <normal_fragment_maps>', /* glsl */ `
        #include <normal_fragment_maps>
        normal = ckPerturbNormal(-vViewPosition, normal, ckGrainHeight);
      `)
      .replace('#include <opaque_fragment>', /* glsl */ `
        // Subtle machined bevel rim Fresnel (sector-tinted) & soft MFD instrument bezel bounce.
        vec3 ckViewDir = normalize(vViewPosition);
        float ckGrazing = 1.0 - clamp(dot(normal, ckViewDir), 0.0, 1.0);
        float ckRim = pow(max(ckGrazing, 1e-4), 2.6);
        vec3 ckRimTint = mix(vec3(0.055, 0.088, 0.125), uCkSectorTint * 0.145, 0.55);
        outgoingLight += ckRimTint * ckRim * (0.35 + 0.65 * ckIsMetal);
        outgoingLight += vec3(0.006, 0.044, 0.068) * exp(-9.0 * abs(vPanelPos.y + 0.55) - 4.5 * abs(vPanelPos.x));
        outgoingLight += vec3(0.012, 0.038, 0.056) * exp(-10.0 * abs(vPanelPos.y + 0.64) - 5.5 * abs(abs(vPanelPos.x) - 0.58));
        #include <opaque_fragment>
      `)
  }
}

const _sectorSunDirs = [
  new T.Vector3(-0.351, 0.085, -1).normalize(),
  new T.Vector3(0.61, 0.21, -1).normalize(),
  new T.Vector3(-0.59, -0.044, -1).normalize()
]
const _sectorTintFallbacks = [
  new T.Vector3(0.32, 0.68, 0.98),
  new T.Vector3(0.88, 0.64, 0.40),
  new T.Vector3(0.78, 0.42, 0.39)
]
const _glassSunView = new T.Vector3()
const _glassInvQ = new T.Quaternion()
const _targetSectorTint = new T.Vector3(0.32, 0.68, 0.98)
const _targetStateFx = new T.Vector4(0, 0, 0, 0)
const LOG_1500 = Math.log1p(1500)

// Single-draw-call curved polycarbonate canopy glass tucked behind the arch rails & coaming.
// 99% transparent in the center sightline; subtle Fresnel arch reflections, corner micro-scratches,
// and peripheral lower-rim MFD bounce only along the outer ~12% frame edge.
function createCanopyGlass() {
  const segX = 28, segY = 18
  const positions = []
  const uvs = []
  const indices = []

  for (let iy = 0; iy <= segY; iy++) {
    const fv = iy / segY // 0 = top bow (y = -40), 1 = bottom coaming gasket (y = 678)
    const y = -40 + fv * 718
    const baseDepth = 1.50 + fv * 1.00
    const bubbleY = Math.sin(fv * Math.PI * 0.88)
    for (let ix = 0; ix <= segX; ix++) {
      const fu = ix / segX // 0..1 left-to-right
      const sx = fu * 2 - 1 // -1..+1
      const x = 800 + sx * 840
      // Convex forward bubble curvature tucked cleanly behind the side arch rails and coaming.
      const d = baseDepth + 0.16 * (1 - sx * sx) * bubbleY
      const p = project(x, y, d)
      positions.push(p[0], p[1], p[2])
      // Encode exact 1600x900 film-gate coordinates directly in UV for precision arch alignment.
      uvs.push((x - 800) / 800, y / 650)
    }
  }

  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * (segX + 1) + ix
      const b = a + 1
      const c = a + (segX + 1)
      const d = c + 1
      indices.push(a, c, b, b, c, d)
    }
  }

  const geo = new T.BufferGeometry()
  geo.setIndex(indices)
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
  geo.computeVertexNormals()

  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    toneMapped: false,
    uniforms: {
      uSunDirView: { value: new T.Vector3(-0.35, 0.18, -0.92).normalize() },
      uCompact: { value: 0 },
      uSectorTint: { value: new T.Vector3(0.32, 0.68, 0.98) },
      uEclipse: { value: 0 },
      uStateFx: { value: new T.Vector4(0, 0, 0, 0) },
      uAirframeTint: { value: new T.Vector3(0.32, 0.68, 0.98) }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDirView;
      uniform float uCompact;
      uniform vec3 uSectorTint;
      uniform float uEclipse;
      uniform vec4 uStateFx;
      uniform vec3 uAirframeTint;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;

      float cgHash(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 19.19);
        return fract(p.x * p.y);
      }

      float cgNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = cgHash(i);
        float b = cgHash(i + vec2(1.0, 0.0));
        float c = cgHash(i + vec2(0.0, 1.0));
        float d = cgHash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      void main() {
        // vUv.x = (x - 800) / 800 in [-1.05, 1.05]; vUv.y = y / 650 (0 = top edge, 1 = center coaming lip).
        float px = vUv.x;
        float absX = abs(px);
        float yNorm = vUv.y;

        // Exact inner contour of the curved canopy frame rails & padded dashboard coaming.
        float archHalfW = 0.925 - 0.56 * (yNorm - 0.44) * (yNorm - 0.44) - 0.13 * smoothstep(0.62, 1.0, yNorm);
        float sillY = 0.985 - 0.22 * smoothstep(0.42, 0.95, absX);
        float sideProx = absX / max(archHalfW, 0.35);

        // Strictly confine glass reflections to the outer ~12% canopy frame perimeter.
        // Center sightline stays 100% invisible (zero haze or contrast washout).
        float sideRim = smoothstep(0.84, 1.0, sideProx);
        float topRim = smoothstep(0.13, 0.0, yNorm);
        float botRim = smoothstep(sillY - 0.14, sillY, yNorm);
        float frameRim = clamp(max(sideRim, max(topRim, botRim)), 0.0, 1.0);
        if (frameRim < 0.002) discard;

        vec3 n = normalize(vNormalView);
        vec3 viewDir = normalize(vViewPos);
        float ndv = clamp(abs(dot(n, viewDir)), 0.0, 1.0);
        // True curved bubble-canopy Fresnel combining mesh curvature with polycarbonate arch wrap.
        float archWrap = clamp(max(sideProx * 0.88, max(topRim * 0.72, botRim * 0.65)), 0.0, 0.96);
        float curvedNdv = min(ndv, sqrt(max(1.0 - archWrap * archWrap, 0.04)));
        float fresnel = pow(max(1.0 - curvedNdv, 1e-4), 2.2);

        // Forward-scattered grazing sun glint attenuated smoothly by planetary eclipse umbra.
        vec3 lookDir = -viewDir;
        float sunFwd = clamp(dot(lookDir, normalize(uSunDirView)) * 0.5 + 0.5, 0.0, 1.0);
        float sunAtten = clamp(1.0 - uEclipse * 0.92, 0.0, 1.0);
        float sunGlint = pow(max(sunFwd, 1e-4), 2.6) * sunAtten;

        // 1. Delicate sector-tinted Fresnel glass curvature reflections hugging the outer ~12% arch.
        vec3 blendedTint = mix(uSectorTint, uAirframeTint, 0.28);
        vec3 glassTint = mix(blendedTint, vec3(0.86, 0.95, 1.0), clamp(fresnel * 1.15 + sunGlint * 0.35, 0.0, 1.0));
        float archDarken = clamp(1.0 - uEclipse * 0.58, 0.25, 1.0);
        float archSheen = (0.062 + 0.215 * fresnel + 0.105 * sunGlint) * max(sideRim, topRim * 0.72) * archDarken;
        // Subtle twin specular curvature highlight ribbon hugging the inner canopy arch gasket.
        float lipD = (sideProx - 0.935) * 26.0;
        float lipLine = exp(-(lipD * lipD)) * sideRim * (0.145 * archDarken + 0.145 * sunGlint);
        float topD = (yNorm - 0.036) * 24.0;
        float topBow = exp(-(topD * topD)) * topRim * (0.065 * archDarken + 0.075 * sunGlint);
        vec3 col = glassTint * (archSheen + lipLine + topBow);

        // 2. Tiny subtle grazing micro-scratches strictly near the outer canopy corners.
        float cornerMask = smoothstep(0.83, 0.98, sideProx) * clamp(smoothstep(sillY - 0.28, sillY, yNorm) + smoothstep(0.24, 0.02, yNorm), 0.0, 1.0);
        if (cornerMask > 0.005) {
          vec2 scBase = vec2(px * 0.5 + 0.5, yNorm);
          vec2 scUvA = mat2(0.84, -0.54, 0.54, 0.84) * (scBase * vec2(20.0, 155.0));
          vec2 scUvB = mat2(0.62, 0.78, -0.78, 0.62) * (scBase * vec2(16.0, 128.0));
          float sA = smoothstep(0.76, 0.93, cgNoise(scUvA));
          float sB = smoothstep(0.78, 0.94, cgNoise(scUvB));
          float scratch = (sA * 0.68 + sB * 0.48) * cornerMask * (0.065 * archDarken + 0.145 * sunGlint);
          col += mix(uSectorTint, vec3(0.86, 0.94, 1.0), 0.65) * scratch;
        }

        // 3. Soft peripheral MFD cyan/amber/state reflection bounce strictly on the lower glass rim.
        float lowerMask = smoothstep(sillY - 0.13, sillY, yNorm);
        if (lowerMask > 0.002) {
          float fxBrake = clamp(uStateFx.x, 0.0, 1.0);
          float fxEcho = clamp(uStateFx.y, 0.0, 1.0);
          float fxAlert = clamp(uStateFx.z, 0.0, 1.0);
          float fxWarp = clamp(uStateFx.w, 0.0, 1.0);

          float centerBounce = exp(-px * px * 16.0) * lowerMask * (0.145 + 0.055 * fxWarp + 0.035 * fxEcho);
          float flankD = (absX - 0.42) * 5.6;
          float flankZone = exp(-(flankD * flankD)) * lowerMask * (1.0 - uCompact) * (0.135 + 0.045 * max(fxBrake, fxAlert));

          vec3 centerCol = mix(vec3(0.24, 0.82, 1.0), vec3(0.48, 0.96, 1.0), clamp(fxWarp * 0.65 + fxEcho * 0.45, 0.0, 1.0));
          centerCol = mix(centerCol, vec3(1.0, 0.42, 0.30), fxAlert * 0.42);

          vec3 baseFlank = mix(vec3(0.20, 0.80, 1.0), vec3(1.0, 0.66, 0.24), smoothstep(0.32, 0.52, absX));
          vec3 leftFlank = mix(baseFlank, vec3(1.0, 0.48, 0.28), fxBrake * 0.82);
          leftFlank = mix(leftFlank, vec3(0.24, 0.95, 1.0), fxEcho * 0.62);
          vec3 rightFlank = mix(baseFlank, vec3(1.0, 0.36, 0.28), fxAlert * 0.72);
          vec3 flankCol = px < 0.0 ? leftFlank : rightFlank;

          col += centerCol * centerBounce + flankCol * flankZone;
        }

        // Clamp strictly well below 1.15 bloom threshold so MFDs and stars stay razor-sharp.
        col = min(col, vec3(0.32));
        float lum = max(col.r, max(col.g, col.b));
        if (lum < 0.002) discard;
        gl_FragColor = vec4(col, clamp(lum, 0.0, 0.42));
      }
    `
  })

  const mesh = new T.Mesh(geo, mat)
  mesh.name = 'Canopy curved glass'
  return mesh
}


const _airframeTintTarget = new T.Vector3(0.32, 0.68, 0.98)
export const COCKPIT_STYLES = Object.freeze(['valkyrie', 'spearhead', 'phantom', 'vanguard', 'reclaimer'])
export function getCockpitProfile(craftOrId) {
  return getCraftCockpit(craftOrId)
}

function buildPart(name, build, sectorTintUniform = null, palette = null) {
  const group = new T.Group()
  group.name = name
  const buckets = [{ p: [], c: [] }, { p: [], c: [] }]
  const paint = new T.Color()
  const pal = {
    black,
    carbon: palette?.bodyHex ?? carbon,
    trim: palette?.trimHex ?? trim,
    alloy: palette?.metalHex ?? alloy,
    accent: palette?.accentHex ?? amber,
    strip: palette?.stripHex ?? 0x6097ae,
    copper,
    ice
  }
  const polygon = (vertices, color, light = false) => {
    const bucket = buckets[+light]
    paint.setHex(color)
    for (let i = 2; i < vertices.length; i++) {
      for (const point of [vertices[0], vertices[i - 1], vertices[i]]) {
        bucket.p.push(...point)
        bucket.c.push(paint.r, paint.g, paint.b)
      }
    }
  }
  const flat = (points, depth, color, light) => polygon(points.map(([x, y]) => project(x, y, depth)), color, light)
  function edge(a, b, color) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length
      polygon([a[i], a[j], b[j], b[i]], color)
    }
  }
  function casing(points, depth, width, color, rim = pal.trim) {
    const cx = points.reduce((v, p) => v + p[0], 0) / points.length
    const cy = points.reduce((v, p) => v + p[1], 0) / points.length
    const back = points.map(([x, y]) => project(x, y, depth + 0.065))
    const lip = points.map(([x, y]) => project(x + Math.sign(cx - x) * width, y + Math.sign(cy - y) * width, depth))
    edge(back, lip, rim)
    polygon(lip, color)
  }
  function fastener(x, y, d, r = 4) {
    casing(rect(x - r, y - r, r * 2, r * 2, r * 0.6), d, 0.8, pal.carbon, pal.alloy)
    flat(rect(x - r * 0.66, y - 0.7, r * 1.32, 1.4), d - 0.004, pal.black)
  }
  function sweepRail(spine, profile, finish, mirrorX = false) {
    const mx = x => (mirrorX ? 1600 - x : x)
    const rails = spine.map(([x, y, d], i) => {
      const a = spine[Math.max(0, i - 1)], b = spine[Math.min(spine.length - 1, i + 1)]
      const angle = Math.atan2(a[0] - b[0], b[1] - a[1])
      return profile.map(([s, z]) => project(mx(x + Math.cos(angle) * s), y + Math.sin(angle) * s, d + z))
    })
    for (let i = 1; i < rails.length; i++) {
      for (let j = 0; j < finish.length; j++) {
        polygon([rails[i - 1][j], rails[i - 1][j + 1], rails[i][j + 1], rails[i][j]], finish[j])
      }
    }
  }
  build({ flat, polygon, casing, fastener, sweepRail, pal })
  buckets.forEach(({ p, c }, index) => {
    if (!p.length) return
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    geometry.setAttribute('color', new T.Float32BufferAttribute(c, 3))
    const props = { side: T.DoubleSide, vertexColors: true }
    const material = index ? new T.MeshBasicMaterial(props) : new T.MeshStandardMaterial({
      ...props, roughness: 0.44, metalness: 0.56, envMapIntensity: 0.95, emissive: 0x03060a
    })
    if (!index) {
      geometry.computeVertexNormals()
      enhanceCockpitMetal(material, sectorTintUniform)
    }
    group.add(new T.Mesh(geometry, material))
  })
  return group
}

function buildSillAndDeck({ flat, casing, pal }) {
  const sill = [[-80, 526], [319, 658], [560, 664], [641, 646], [960, 646], [1040, 664], [1281, 658], [1680, 526]]
  for (let i = 1; i < sill.length; i++) {
    const a = sill[i - 1], b = sill[i]
    flat([a, b, [b[0], 1020], [a[0], 1020]], 2.73, pal.black)
  }
  casing([[291, 697], [596, 662], [657, 639], [943, 639], [1004, 662], [1309, 697], [1366, 951], [234, 951]], 2.42, 7, pal.carbon, pal.trim)
  casing([[348, 747], [610, 681], [990, 681], [1252, 747], [1290, 942], [310, 942]], 2.31, 8, pal.black)
}

function canopyValkyrie(api) {
  const { flat, casing, fastener, sweepRail, pal } = api
  buildSillAndDeck(api)
  const spine = [
    [179, -91, 1.39], [76, 104, 1.57], [38, 263, 1.71], [36, 402, 1.86],
    [72, 504, 1.98], [143, 586, 2.12], [277, 651, 2.29], [371, 687, 2.38]
  ]
  const profile = [[-40, .08], [-35, .018], [-30, 0], [-23, -.021], [-15, -.015],
    [-11, -.033], [3, -.033], [9, -.012], [13, -.012], [17, .006], [18, .034], [25, .068]]
  const finish = [pal.black, pal.trim, pal.carbon, pal.black, pal.trim, pal.carbon, pal.trim, pal.black, pal.alloy, pal.carbon, pal.black]
  for (const right of [false, true]) {
    const mx = x => (right ? 1600 - x : x)
    const mirror = path => path.map(([x, y]) => [mx(x), y])
    sweepRail(spine, profile, finish, right)
    casing(mirror([[43, 146], [102, 160], [93, 191], [33, 177]]), 1.462, 3, pal.trim, pal.alloy)
    flat(mirror([[42, 153], [99, 166], [97, 174], [40, 161]]), 1.45, pal.black)
    fastener(mx(56), 161, 1.437)
    fastener(mx(86), 168, 1.437)
    flat(mirror([[49, 277], [52, 277], [50, 384], [47, 384]]), 1.599, pal.strip, true)
    casing(mirror([[12, 421], [57, 408], [76, 460], [31, 473]]), 1.71, 4, pal.carbon, pal.alloy)
    for (let i = 0; i < 3; i++) {
      const x = 23 + i * 4, y = 432 + i * 11
      flat(mirror([[x, y], [x + 29, y - 9], [x + 30, y - 6], [x + 1, y + 3]]), 1.694, i === 0 ? pal.accent : pal.copper, i === 0)
    }
    casing(mirror([[-76, 505], [61, 531], [155, 593], [365, 668], [497, 687], [445, 704], [-76, 706]]), 2.003, 7, pal.carbon, pal.trim)
    casing(mirror([[-64, 592], [103, 613], [253, 654], [375, 687], [398, 948], [-58, 950]]), 1.954, 7, pal.black, pal.carbon)
    casing(mirror([[87, 551], [131, 558], [197, 603], [291, 639], [268, 661], [127, 608]]), 1.876, 5, pal.carbon, pal.trim)
    flat(mirror([[150, 590], [208, 618], [205, 622], [147, 594]]), 1.853, pal.copper)
    fastener(mx(129), 583, 1.838, 5)
    fastener(mx(241), 634, 1.838, 5)
    for (let i = 0; i < 8; i++) {
      const x = 318 + i * 14, y = 669 + i * 2.3
      flat(mirror([[x, y], [x + 8, y + 1], [x + 3, y + 12], [x - 5, y + 11]]), 1.96, pal.black)
    }
  }
}

function canopySpearhead(api) {
  // 03 Spearhead: tight swept high-speed interceptor visor with raked crimson aero-struts
  const { flat, casing, fastener, sweepRail, pal } = api
  buildSillAndDeck(api)
  // Swept low-drag upper visor brow (keeps center sightline wide open below y = 34)
  casing([[195, -52], [1405, -52], [1355, 42], [1065, 18], [800, 12], [535, 18], [245, 42]], 1.41, 5, pal.carbon, pal.trim)
  flat([[565, 14], [1035, 14], [1015, 19], [585, 19]], 1.396, pal.accent, true)
  const spine = [
    [248, -80, 1.37], [116, 78, 1.54], [60, 232, 1.69], [52, 398, 1.84],
    [94, 514, 1.98], [184, 598, 2.12], [306, 658, 2.28], [385, 688, 2.38]
  ]
  const profile = [[-36, .07], [-30, .016], [-24, -.01], [-16, -.028], [-6, -.034],
    [4, -.026], [11, -.006], [16, .016], [22, .058]]
  const finish = [pal.black, pal.trim, pal.carbon, pal.alloy, pal.carbon, pal.trim, pal.alloy, pal.black]
  for (const right of [false, true]) {
    const mx = x => (right ? 1600 - x : x)
    const mirror = path => path.map(([x, y]) => [mx(x), y])
    sweepRail(spine, profile, finish, right)
    // Raked upper aero-brace & twin crimson flight-vector optical ribs
    casing(mirror([[118, 52], [268, -22], [292, 18], [144, 92]]), 1.44, 3, pal.carbon, pal.alloy)
    flat(mirror([[148, 58], [264, 4], [268, 9], [152, 64]]), 1.425, pal.accent, true)
    flat(mirror([[76, 212], [80, 212], [72, 372], [68, 372]]), 1.59, pal.accent, true)
    // Fighter telemetry side cheek & angular thrust shroud
    casing(mirror([[26, 405], [78, 396], [102, 468], [46, 480]]), 1.71, 4, pal.carbon, pal.alloy)
    flat(mirror([[44, 422], [80, 415], [82, 421], [46, 428]]), 1.69, pal.accent, true)
    flat(mirror([[50, 442], [86, 435], [88, 440], [52, 447]]), 1.69, pal.ice, true)
    casing(mirror([[-70, 514], [92, 540], [202, 608], [378, 672], [492, 688], [442, 706], [-70, 708]]), 1.99, 7, pal.carbon, pal.trim)
    casing(mirror([[-58, 598], [122, 620], [272, 660], [380, 690], [398, 948], [-58, 950]]), 1.95, 7, pal.black, pal.carbon)
    flat(mirror([[158, 592], [248, 628], [244, 633], [154, 597]]), 1.855, pal.accent, true)
    fastener(mx(142), 584, 1.84, 4)
    fastener(mx(264), 638, 1.84, 4)
  }
}

function canopyPhantom(api) {
  // 04 Phantom: angular faceted stealth-recon canopy with split V-chevron bow & dark RAM plates
  const { flat, casing, fastener, sweepRail, pal } = api
  buildSillAndDeck(api)
  // Faceted stealth split V-chevron overhead sensor brow
  casing([[530, -48], [1070, -48], [975, 28], [800, 56], [625, 28]], 1.40, 5, pal.carbon, pal.trim)
  casing([[662, -26], [938, -26], [892, 18], [800, 38], [708, 18]], 1.385, 3, pal.black, pal.alloy)
  flat([[718, 22], [800, 44], [882, 22], [876, 17], [800, 38], [724, 17]], 1.376, pal.accent, true)
  const spine = [
    [226, -86, 1.38], [78, 138, 1.56], [42, 388, 1.82], [134, 566, 2.08], [344, 678, 2.34]
  ]
  const profile = [[-42, .075], [-33, .012], [-22, -.026], [-8, -.036], [6, -.028], [15, -.005], [24, .055]]
  const finish = [pal.black, pal.trim, pal.carbon, pal.alloy, pal.carbon, pal.black]
  for (const right of [false, true]) {
    const mx = x => (right ? 1600 - x : x)
    const mirror = path => path.map(([x, y]) => [mx(x), y])
    sweepRail(spine, profile, finish, right)
    // Sharp stealth diamond optical-recon side housing & cyan fiber-optic edge strip
    casing(mirror([[48, 168], [110, 146], [100, 224], [38, 246]]), 1.52, 3, pal.carbon, pal.alloy)
    flat(mirror([[58, 184], [96, 170], [94, 176], [56, 190]]), 1.505, pal.accent, true)
    flat(mirror([[54, 258], [58, 258], [46, 378], [42, 378]]), 1.66, pal.strip, true)
    // Faceted stealth knee cowling
    casing(mirror([[-72, 496], [84, 534], [192, 608], [372, 672], [496, 687], [442, 704], [-72, 706]]), 1.99, 6, pal.carbon, pal.trim)
    casing(mirror([[-60, 594], [116, 616], [262, 656], [375, 688], [398, 948], [-60, 950]]), 1.95, 6, pal.black, pal.carbon)
    flat(mirror([[118, 566], [218, 616], [214, 621], [114, 571]]), 1.855, pal.accent, true)
    fastener(mx(94), 160, 1.495, 3.5)
    fastener(mx(226), 626, 1.84, 4)
  }
}

function canopyVanguard(api) {
  // 09 Vanguard: heavy armored industrial harvester roll-cage with overhead crossbar & lower claw gantries
  const { flat, casing, fastener, sweepRail, pal } = api
  buildSillAndDeck(api)
  // Heavy bolted overhead industrial roll-cage header + amber hazard beacons
  casing([[140, -56], [1460, -56], [1410, 44], [1220, 32], [380, 32], [190, 44]], 1.42, 6, pal.carbon, pal.alloy)
  casing([[410, -24], [1190, -24], [1175, 22], [425, 22]], 1.40, 4, pal.black, pal.trim)
  for (let i = 0; i < 6; i++) {
    const lx = 468 + i * 32
    flat([[lx, 8], [lx + 18, 8], [lx + 12, 18], [lx - 6, 18]], 1.388, pal.accent, true)
    const rx = 1132 - i * 32
    flat([[rx - 18, 8], [rx, 8], [rx + 6, 18], [rx - 12, 18]], 1.388, pal.accent, true)
  }
  const spine = [
    [206, -90, 1.39], [112, 108, 1.55], [70, 312, 1.74], [84, 502, 1.94],
    [202, 624, 2.16], [374, 688, 2.38]
  ]
  const profile = [[-52, .088], [-44, .024], [-34, -.016], [-18, -.038], [0, -.042],
    [14, -.026], [22, .004], [29, .042], [36, .082]]
  const finish = [pal.black, pal.alloy, pal.carbon, pal.trim, pal.alloy, pal.carbon, pal.trim, pal.black]
  for (const right of [false, true]) {
    const mx = x => (right ? 1600 - x : x)
    const mirror = path => path.map(([x, y]) => [mx(x), y])
    sweepRail(spine, profile, finish, right)
    // Heavy upper roll-cage corner gusset brace
    casing(mirror([[148, 28], [326, 26], [286, 58], [116, 114]]), 1.45, 4, pal.carbon, pal.alloy)
    fastener(mx(182), 52, 1.432, 5)
    fastener(mx(264), 40, 1.432, 5)
    // Armored vertical pillar clamp housing & twin industrial amber work-bars
    casing(mirror([[34, 232], [114, 224], [110, 324], [30, 332]]), 1.63, 4, pal.trim, pal.alloy)
    flat(mirror([[46, 248], [98, 243], [97, 253], [45, 258]]), 1.612, pal.accent, true)
    flat(mirror([[44, 298], [96, 293], [95, 303], [43, 308]]), 1.612, pal.accent, true)
    fastener(mx(54), 276, 1.61, 4.5)
    fastener(mx(88), 272, 1.61, 4.5)
    // Forward claw-gantry heavy armored lower corner bumper (gives industrial harvester presence)
    casing(mirror([[-80, 488], [134, 524], [244, 608], [386, 672], [498, 687], [446, 706], [-80, 708]]), 1.98, 8, pal.carbon, pal.alloy)
    casing(mirror([[-66, 586], [132, 608], [278, 654], [382, 688], [398, 948], [-62, 950]]), 1.94, 8, pal.black, pal.carbon)
    casing(mirror([[76, 528], [156, 542], [236, 604], [198, 636], [62, 578]]), 1.84, 5, pal.trim, pal.alloy)
    flat(mirror([[98, 548], [176, 580], [172, 590], [94, 558]]), 1.825, pal.accent, true)
    fastener(mx(102), 578, 1.82, 5.5)
    fastener(mx(216), 626, 1.82, 5.5)
  }
}

function canopyReclaimer(api) {
  // 12 Reclaimer: asymmetric offset expedition & salvage flight deck (wide port view, structural starboard stanchion)
  const { flat, casing, fastener, sweepRail, pal } = api
  buildSillAndDeck(api)
  // Offset overhead expedition utility bar (shifted starboard to match offset flight deck)
  casing([[540, -52], [1490, -52], [1445, 42], [1235, 36], [620, 26]], 1.41, 5, pal.carbon, pal.trim)
  for (let i = 0; i < 4; i++) {
    const x = 1045 + i * 44
    flat([[x, 12], [x + 28, 12], [x + 28, 20], [x, 20]], 1.394, i === 0 ? pal.accent : pal.strip, true)
  }
  // Port side (left): wide open panoramic salvage bay rail
  const portSpine = [
    [136, -90, 1.38], [46, 118, 1.56], [24, 342, 1.78], [64, 526, 2.00], [188, 622, 2.20], [344, 682, 2.38]
  ]
  const slimProf = [[-32, .07], [-24, .01], [-14, -.024], [0, -.030], [10, -.010], [18, .048]]
  const slimFin = [pal.black, pal.trim, pal.carbon, pal.alloy, pal.black]
  sweepRail(portSpine, slimProf, slimFin, false)
  flat([[34, 240], [38, 240], [36, 376], [32, 376]], 1.62, pal.strip, true)
  casing([[-76, 512], [74, 536], [198, 610], [368, 672], [492, 688], [442, 704], [-76, 706]], 1.99, 7, pal.carbon, pal.trim)
  casing([[-64, 594], [104, 616], [254, 656], [375, 688], [398, 948], [-58, 950]], 1.95, 7, pal.black, pal.carbon)

  // Starboard side (right): prominent off-center salvage-bay deck divider pillar + outer frame
  const stbdInnerSpine = [
    [1296, -88, 1.44], [1346, 146, 1.62], [1372, 396, 1.82], [1320, 610, 2.08], [1232, 684, 2.34]
  ]
  const heavyProf = [[-22, .06], [-16, .01], [-8, -.026], [8, -.026], [16, .01], [22, .06]]
  sweepRail(stbdInnerSpine, heavyProf, slimFin, false)
  const stbdOuterSpine = [
    [1492, -90, 1.38], [1562, 146, 1.56], [1574, 396, 1.78], [1518, 560, 2.02], [1340, 674, 2.34]
  ]
  sweepRail(stbdOuterSpine, slimProf, slimFin, false)
  // Horizontal expedition cross-ties linking starboard deck pillar to outer bulkhead
  casing([[1342, 168], [1560, 162], [1558, 198], [1346, 204]], 1.59, 3, pal.trim, pal.alloy)
  flat([[1364, 178], [1534, 173], [1534, 181], [1364, 186]], 1.576, pal.accent, true)
  casing([[1362, 412], [1566, 404], [1558, 444], [1356, 452]], 1.81, 3, pal.carbon, pal.alloy)
  flat([[1382, 424], [1536, 418], [1535, 426], [1381, 432]], 1.796, pal.strip, true)
  fastener(1352, 186, 1.57, 4.5)
  fastener(1368, 432, 1.79, 4.5)
  casing([[1676, 502], [1484, 536], [1362, 610], [1218, 672], [1104, 688], [1156, 706], [1676, 708]], 1.99, 7, pal.carbon, pal.trim)
  casing([[1664, 594], [1486, 616], [1338, 656], [1222, 688], [1202, 948], [1658, 950]], 1.95, 7, pal.black, pal.carbon)
  fastener(1418, 588, 1.84, 5)
  fastener(1312, 636, 1.84, 5)
}

const CANOPY_BUILDERS = {
  valkyrie: canopyValkyrie,
  spearhead: canopySpearhead,
  phantom: canopyPhantom,
  vanguard: canopyVanguard,
  reclaimer: canopyReclaimer
}

function centerPanel({ flat, casing, fastener, pal }) {
  casing([[578, 748], [630, 683], [661, 657], [939, 657], [970, 683], [1022, 748],
    [1022, 820], [578, 820]], 2.16, 6, pal.carbon, pal.alloy)
  casing(rect(646, 667, 308, 147, 19), 2.024, 7, pal.black, pal.trim)
  casing(rect(674, 679, 252, 124, 11), 1.962, 4, pal.carbon, pal.trim)
  flat(rect(684, 688, 232, 108, 5), 1.939, pal.black)
  for (const right of [false, true]) {
    const mx = x => (right ? 1600 - x : x)
    for (const y of [689, 792]) fastener(mx(662), y, 1.967)
    for (let i = 0; i < 6; i++) {
      const x = mx(660) - 5, y = 711 + i * 10
      flat(rect(x, y, 10, 4), 1.964, i === 0 ? pal.accent : i === 5 ? pal.strip : 0x374e60, true)
    }
    for (let i = 0; i < 5; i++) {
      const x = mx(616) - 15, y = 727 + i * 14
      casing(rect(x, y, 30, 10, 2), 1.997, 1.4, pal.black, pal.trim)
      flat(rect(x + 4, y + 3, 22, 2), 1.979, i % 2 ? pal.trim : pal.carbon)
    }
    flat(rect(mx(721) - 28, 670, 56, 2), 1.979, pal.accent, true)
  }
}

function flanks({ flat, casing, fastener, pal }) {
  for (const right of [false, true]) {
    const mx = x => (right ? 1600 - x : x)
    const mirror = points => points.map(([x, y]) => [mx(x), y])
    casing(mirror([[350, 728], [382, 699], [550, 699], [601, 737], [601, 840], [571, 877],
      [373, 877], [350, 854]]), 1.896, 7, pal.carbon, pal.trim)
    casing(mirror(rect(376, 715, 205, 121, 10)), 1.852, 5, pal.black, pal.alloy)
    casing(mirror(rect(382, 721, 193, 109, 6)), 1.818, 3, pal.carbon, pal.black)
    for (const x of [369, 587]) {
      for (const y of [746, 820]) fastener(mx(x), y, 1.788)
    }
    for (let i = 0; i < 6; i++) {
      const x = mx(400 + i * 31)
      casing(rect(x - 12, 844, 24, 19, 3), 1.774, 2, pal.trim, pal.carbon)
      flat(rect(x - 7, 850, 14, 3), 1.769, i === 0 || i === 3 ? pal.accent : i === 5 ? pal.strip : 0x7393a3, true)
    }
    for (let i = 0; i < 3; i++) flat(rect(mx(405 + i * 22) - 8, 707, 16, 3), 1.842, i === 0 ? pal.accent : pal.trim, i === 0)
  }
}

function addDisplays(parent, displays, material) {
  const xyz = [], uv = []
  for (const [i, x, y, w, h, d] of displays) {
    for (const [u, v] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) {
      xyz.push(...project(x + u * w, y + v * h, d - 0.056 * v))
      uv.push((i + 0.005 + 0.99 * u) / 3, 1 - v)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  parent.add(new T.Mesh(geo, material))
}
function createInstrumentAtlas() {
  const canvas=document.createElement('canvas')
  canvas.width=1152
  canvas.height=192
  const ctx=canvas.getContext('2d')
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.generateMipmaps=false
  map.minFilter=T.LinearFilter
  const material=new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false})
  let activeProfile = getCraftCockpit('07')
  let blue='#77eaff',gold='#ffb353'
  const cold='#ddefff',faint='#49768d'
  const emerald='#58e09e',red='#ff6d57',orange='#ff7c52',dimSeg='#1b3949',dimAmber='#3d2814'
  const line=(x,y,u,v,color,width=2)=>{
    ctx.strokeStyle=color
    ctx.lineWidth=width
    ctx.beginPath()
    ctx.moveTo(x,y)
    ctx.lineTo(u,v)
    ctx.stroke()
  }
  const text=(label,x,y,size,color=cold,align='left')=>{
    ctx.font='bold '+size+'px Mono,monospace'
    ctx.textAlign=align
    ctx.fillStyle=color
    ctx.fillText(label,x,y)
  }
  const drawPill=(label,x,y,w,h,size,fg,bg,border)=>{
    ctx.fillStyle=bg
    ctx.fillRect(x,y,w,h)
    ctx.strokeStyle=border
    ctx.lineWidth=1.5
    ctx.strokeRect(x,y,w,h)
    text(label,x+w*0.5,y+h*0.5+size*0.35,size,fg,'center')
  }
  const altToTapeY=(m,yTop,yBot)=>{
    const f=T.MathUtils.clamp(Math.log1p(Math.max(0,m))/LOG_1500,0,1)
    return yBot-f*(yBot-yTop)
  }
  const euler=new T.Euler(0,0,0,'YXZ'),direction=new T.Vector3(),inverse=new T.Quaternion()
  const rad=180/Math.PI
  let previous=-1
  function refresh(time,pose,mission=null){
    blue = activeProfile.primaryCss || '#77eaff'
    gold = activeProfile.accentCss || '#ffb353'
    if (time>=previous && time-previous<.075) return
    previous=time
    const {throttle,boost,charge,q,bank,pos,nav}=pose
    const gatePos = nav ? nav.targetPos : pose.gate.pos
    euler.setFromQuaternion(q,'YXZ')
    const roll=euler.z+bank,pitch=euler.x
    inverse.copy(q).invert()
    direction.set(
      Array.isArray(gatePos) ? gatePos[0] : gatePos.x,
      Array.isArray(gatePos) ? gatePos[1] : gatePos.y,
      Array.isArray(gatePos) ? gatePos[2] : gatePos.z
    ).sub(pos).normalize().applyQuaternion(inverse)
    ctx.fillStyle='#04121b'
    ctx.fillRect(0,0,1152,192)

    const echo = mission?.echo
    const dock = mission?.docking
    const nacre = mission?.nacre

    // --- LEFT MFD [0..384]: Echo Receiver or Drive / Airbrake / Capacitor + bottom micro-annunciators ---
    const atRimPad = Boolean(
      nacre?.landed &&
      nacre.padId === 'rim-pad' &&
      echo?.selectedSiteId === 'umbra.rim' &&
      echo.selectedState !== 'recorded' &&
      echo.selectedState !== 'filed'
    )
    const surfaceReady = Boolean(echo && (echo.surfaceReceiverReady !== undefined ? echo.surfaceReceiverReady : atRimPad))
    const surfaceActive = Boolean(echo && (echo.surfaceReceiverActive !== undefined ? echo.surfaceReceiverActive : (echo.active && atRimPad)))

    if (echo && (echo.active || surfaceReady)) {
      const rawSite = (echo.selectedSiteName || 'ECHO RX').toUpperCase()
      const siteLabel = rawSite.length > 16 ? rawSite.slice(0, 15) + '…' : rawSite
      const siteFont = siteLabel.length > 13 ? 18 : 21
      text(siteLabel, 20, 33, siteFont, blue)

      let pillTxt = '0/2'
      let pillCol = cold
      let pillBg = '#0c2330'
      if (echo.selectedState === 'filed') {
        pillTxt = 'FILED'; pillCol = emerald; pillBg = '#0b2b22'
      } else if (echo.selectedState === 'recorded') {
        pillTxt = 'REC'; pillCol = gold; pillBg = '#2c210e'
      } else if (surfaceActive) {
        pillTxt = 'RX 2S'; pillCol = gold; pillBg = '#2c210e'
      } else if (surfaceReady) {
        pillTxt = 'RX 2S'; pillCol = blue; pillBg = '#0a2534'
      } else if (echo.occluded) {
        pillTxt = 'OCCL'; pillCol = red; pillBg = '#311312'
      } else if (echo.selectedState === 'located') {
        pillTxt = 'ORB'; pillCol = blue; pillBg = '#0a2534'
      } else if (echo.inCone) {
        pillTxt = 'LOCK'; pillCol = gold; pillBg = '#2c210e'
      } else if (echo.selectedState === 'one_bearing') {
        pillTxt = '1/2'; pillCol = blue; pillBg = '#0a2534'
      }
      drawPill(pillTxt, 286, 12, 78, 25, 16, pillCol, pillBg, pillCol)
      line(20, 46, 364, 46, faint, 1.5)

      // Steering / Alignment Gate Bar (y = 58..76): stereoPan (-1..+1) caret vs centered ±6° capture bracket
      const angDeg = Math.round(echo.pointingAngleDeg || 0)
      const rngTxt = distanceText(echo.rangeM || 0).toUpperCase()
      text('ANG ' + angDeg + '°', 20, 72, 13, echo.occluded ? red : echo.inCone ? gold : cold)
      text('RNG ' + rngTxt, 364, 72, 13, blue, 'right')

      const trackX = 96, trackW = 160, trackCx = 176, trackY = 58, trackH = 18, trackCy = 67
      ctx.fillStyle = '#081e2b'
      ctx.fillRect(trackX, trackY, trackW, trackH)
      line(trackX, trackCy, trackX + trackW, trackCy, '#204558', 1.5)
      line(trackX, trackY + 2, trackX, trackY + trackH - 2, faint, 1.5)
      line(trackX + trackW, trackY + 2, trackX + trackW, trackY + trackH - 2, faint, 1.5)
      line(trackCx - 40, trackCy - 3, trackCx - 40, trackCy + 3, '#264f63', 1)
      line(trackCx + 40, trackCy - 3, trackCx + 40, trackCy + 3, '#264f63', 1)

      // Centered ±6° capture bracket (sin(6°) * 80 ≈ 8.4 px -> ±9 px)
      const brHalf = 9
      const brCol = echo.occluded ? red : echo.inCone ? gold : blue
      if (echo.inCone && !echo.occluded) {
        ctx.fillStyle = 'rgba(255,179,83,0.20)'
        ctx.fillRect(trackCx - brHalf, trackY + 1, brHalf * 2, trackH - 2)
      }
      ctx.strokeStyle = brCol
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(trackCx - brHalf + 3, trackY)
      ctx.lineTo(trackCx - brHalf, trackY)
      ctx.lineTo(trackCx - brHalf, trackY + trackH)
      ctx.lineTo(trackCx - brHalf + 3, trackY + trackH)
      ctx.moveTo(trackCx + brHalf - 3, trackY)
      ctx.lineTo(trackCx + brHalf, trackY)
      ctx.lineTo(trackCx + brHalf, trackY + trackH)
      ctx.lineTo(trackCx + brHalf - 3, trackY + trackH)
      ctx.stroke()

      // Live stereoPan caret
      const pan = T.MathUtils.clamp(echo.stereoPan || 0, -1, 1)
      const caretX = trackCx + pan * (trackW * 0.5 - 5)
      ctx.fillStyle = brCol
      ctx.beginPath()
      ctx.moveTo(caretX, trackY + 1)
      ctx.lineTo(caretX + 5, trackCy)
      ctx.lineTo(caretX, trackY + trackH - 1)
      ctx.lineTo(caretX - 5, trackCy)
      ctx.closePath()
      ctx.fill()

      // Row 1: SIG (homingStrength)
      const sig = T.MathUtils.clamp(echo.homingStrength || 0, 0, 1)
      const sigFill = Math.round(sig * 20)
      text('SIG', 20, 107, 20, cold)
      for (let i = 0; i < 20; i++) {
        ctx.fillStyle = i < sigFill ? (echo.occluded ? red : blue) : dimSeg
        ctx.fillRect(76 + i * 10, 88, 7, 23)
      }
      text(Math.round(sig * 100) + '%', 364, 107, 21, echo.occluded ? red : cold, 'right')

      // Row 2: Context-smart progress bar or status banner
      if (echo.selectedState === 'filed') {
        drawPill('FILED', 20, 123, 344, 27, 19, emerald, '#0b2b22', emerald)
      } else if (echo.selectedState === 'recorded') {
        drawPill('FILE AT DOCK', 20, 123, 344, 27, 19, gold, '#2c210e', gold)
      } else if (surfaceActive) {
        const rx = T.MathUtils.clamp(echo.holdProgress || 0, 0, 1)
        const rxFill = Math.round(rx * 20)
        text('RX', 20, 143, 20, gold)
        for (let i = 0; i < 20; i++) {
          ctx.fillStyle = i < rxFill ? gold : dimSeg
          ctx.fillRect(76 + i * 10, 124, 7, 23)
        }
        text(Math.round(rx * 100) + '%', 364, 143, 21, gold, 'right')
      } else if (echo.selectedState === 'located') {
        const orb = T.MathUtils.clamp(echo.inspectProgress || 0, 0, 1)
        const orbFill = Math.round(orb * 20)
        const arcDeg = Math.round(echo.inspectArcDeg || 0)
        text('ORB', 20, 143, 20, blue)
        for (let i = 0; i < 20; i++) {
          ctx.fillStyle = i < orbFill ? (orb >= 0.99 ? emerald : gold) : dimSeg
          ctx.fillRect(76 + i * 10, 124, 7, 23)
        }
        text(arcDeg + '°/45°', 364, 143, 18, cold, 'right')
      } else {
        const fix = T.MathUtils.clamp(echo.holdProgress || 0, 0, 1)
        const fixFill = Math.round(fix * 20)
        text('FIX', 20, 143, 20, cold)
        for (let i = 0; i < 20; i++) {
          ctx.fillStyle = i < fixFill ? gold : dimSeg
          ctx.fillRect(76 + i * 10, 124, 7, 23)
        }
        text(Math.round(fix * 100) + '%', 364, 143, 21, cold, 'right')
      }
    } else if (mission?.gcoin?.siphoning) {
      const gc = mission.gcoin
      const isClaw = Boolean(activeProfile.clawDeck)
      const hdr = isClaw ? 'CLAW LOCK' : 'VAULT SIPHON'
      text(hdr, 20, 34, 21, gold)
      text('+' + Math.round(gc.activeBeaconReward || 0) + ' G', 364, 34, 21, emerald, 'right')
      line(20, 46, 364, 46, faint, 1.5)
      const bName = String(gc.activeBeaconName || gc.activeBeaconId || 'VAULT').toUpperCase()
      text(bName.length > 22 ? bName.slice(0, 21) + '…' : bName, 20, 74, 17, blue)
      const prog = T.MathUtils.clamp(gc.siphonProgress || 0, 0, 1)
      const pFill = Math.round(prog * 20)
      text(isClaw ? 'GRIP' : 'PULL', 20, 118, 19, cold)
      for (let i = 0; i < 20; i++) {
        ctx.fillStyle = i < pFill ? gold : dimSeg
        ctx.fillRect(80 + i * 10, 99, 7, 25)
      }
      text(Math.round(prog * 100) + '%', 364, 118, 21, gold, 'right')
      text('HOLD ' + Math.round(gc.unbankedG || 0) + ' G', 20, 149, 15, cold)
      text((gc.multiplier || 1).toFixed(2) + 'X  ·  ' + Math.round(gc.activeBeaconDistM || 0) + ' M', 364, 149, 15, blue, 'right')
    } else {
      const braking = (pose.airbrake || 0) > 0.12
      const thermalLoad = braking
        ? T.MathUtils.clamp((pose.airbrake || 0) * T.MathUtils.clamp((pose.speed || 0) / 240, 0, 1), 0, 1)
        : 0
      const modeLbl = braking ? 'REV CLAM' : boost > 0.05 ? 'BOOST' : pose.assist === false ? 'DRIFT' : throttle < 0 ? 'REV' : 'CPL'
      const driveHdr = (activeProfile.shortId || '07') + (activeProfile.clawDeck ? ' CLW' : ' DRV')
      text(driveHdr, 20, 34, 20, blue)
      text(Math.round(pose.speed || 0) + ' M/S', 200, 34, 20, cold, 'center')
      text(modeLbl, 364, 34, braking ? 19 : 20, braking ? orange : gold, 'right')
      line(20, 46, 364, 46, faint, 1.5)

      // Row 1: PWR or REV CLAM thermal brake load
      const pwrAmt = braking ? thermalLoad : T.MathUtils.lerp(Math.abs(throttle || 0), 1, boost || 0)
      const pwrFill = Math.round(pwrAmt * 20)
      text(braking ? 'BRK' : 'PWR', 20, 86, 21, braking ? orange : cold)
      for (let i = 0; i < 20; i++) {
        ctx.fillStyle = i < pwrFill ? (braking ? orange : gold) : dimSeg
        ctx.fillRect(80 + i * 10, 66, 7, 25)
      }
      text(Math.round(pwrAmt * 100) + '%', 364, 86, 22, braking ? orange : cold, 'right')

      // Row 2: CAP (amber highlight + DEP badge when pose.depleted)
      const capAmt = T.MathUtils.clamp(charge ?? 1, 0, 1)
      const capFill = Math.round(capAmt * 20)
      const dep = Boolean(pose.depleted)
      text('CAP', 20, 134, 21, dep ? gold : cold)
      for (let i = 0; i < 20; i++) {
        ctx.fillStyle = i < capFill ? (dep ? gold : blue) : (dep ? dimAmber : dimSeg)
        ctx.fillRect(80 + i * 10, 114, 7, 25)
      }
      if (dep) {
        drawPill('DEP', 292, 114, 72, 25, 18, gold, '#33220d', gold)
      } else {
        text(Math.round(capAmt * 100) + '%', 364, 134, 22, cold, 'right')
      }
    }

    // Compact bottom micro-annunciator strip (y = 178) across Left MFD
    line(20, 158, 364, 158, '#173545', 1)
    const gearDown = (nacre?.gearDeploy || 0) > 0.5
    const lampOn = Boolean(mission?.headlight)
    const rcsObj = pose.rcs
    const rcsActive = Boolean(rcsObj && (
      Math.abs(rcsObj.pitch || 0) > 0.04 ||
      Math.abs(rcsObj.yaw || 0) > 0.04 ||
      Math.abs(rcsObj.roll || 0) > 0.04 ||
      Math.abs(rcsObj.strafeX || 0) > 0.04 ||
      Math.abs(rcsObj.strafeY || 0) > 0.04 ||
      (rcsObj.brake || 0) > 0.04
    ))
    const echoOn = Boolean(echo?.active)
    const offFg = '#3b6175', offBg = '#071a26', offBrd = '#1c3949'
    drawPill(gearDown ? 'GR DN' : 'GR UP', 20, 163, 88, 21, 13, gearDown ? emerald : offFg, gearDown ? '#0b2b22' : offBg, gearDown ? emerald : offBrd)
    drawPill('LAMP', 114, 163, 80, 21, 13, lampOn ? '#eefaff' : offFg, lampOn ? '#1e3a4a' : offBg, lampOn ? '#cceeff' : offBrd)
    drawPill('RCS', 200, 163, 74, 21, 13, rcsActive ? blue : offFg, rcsActive ? '#0a2a3b' : offBg, rcsActive ? blue : offBrd)
    const gc = mission?.gcoin
    const clawNear = Boolean(activeProfile.clawDeck && gc && (gc.siphoning || (Number.isFinite(gc.nearestBeaconDistM) && gc.nearestBeaconDistM < 900)))
    if (clawNear && !echoOn) {
      const clawTxt = gc.siphoning ? 'CLAW LCK' : 'CLAW ARM'
      drawPill(clawTxt, 280, 163, 84, 21, 12, gold, '#2c210e', gold)
    } else {
      drawPill('ECHO', 280, 163, 84, 21, 13, echoOn ? blue : offFg, echoOn ? '#0a2a3b' : offBg, echoOn ? blue : offBrd)
    }

    // --- CENTER MFD [384..768]: Attitude Indicator + Prograde FPV + Bank Arc ---
    ctx.save()
    ctx.translate(576, 96)
    ctx.beginPath()
    ctx.rect(-94, -92, 188, 184)
    ctx.clip()

    // Artificial horizon & pitch ladder rotated by ship roll
    ctx.save()
    ctx.rotate(roll)
    const offset = T.MathUtils.clamp(pitch * rad * 2.1, -84, 84)
    ctx.fillStyle = '#0c3147'
    ctx.fillRect(-170, offset - 260, 340, 260)
    ctx.fillStyle = '#14212d'
    ctx.fillRect(-170, offset, 340, 260)
    line(-165, offset, 165, offset, blue, 3)
    for (let i = -6; i <= 6; i++) {
      if (!i) continue
      const y = offset + i * 21, w = i % 2 === 0 ? 47 : 22
      line(-w, y, w, y, faint)
    }
    ctx.restore()

    // Subtle top bank-angle tick arc (-45°..+45°)
    ctx.strokeStyle = 'rgba(119,234,255,0.34)'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.arc(0, 0, 82, -Math.PI * 0.75, -Math.PI * 0.25)
    ctx.stroke()
    for (let deg = -45; deg <= 45; deg += 15) {
      const a = -Math.PI * 0.5 + deg / rad
      const ca = Math.cos(a), sa = Math.sin(a)
      const inner = deg === 0 ? 73 : (deg === -45 || deg === 45 || deg === -30 || deg === 30) ? 75 : 77
      line(ca * inner, sa * inner, ca * 82, sa * 82, deg === 0 ? gold : faint, deg === 0 ? 2 : 1.5)
    }
    const bankClamped = T.MathUtils.clamp(roll, -Math.PI * 0.25, Math.PI * 0.25)
    const ba = -Math.PI * 0.5 + bankClamped
    const bca = Math.cos(ba), bsa = Math.sin(ba)
    const btx = -bsa, bty = bca
    ctx.fillStyle = gold
    ctx.beginPath()
    ctx.moveTo(bca * 81, bsa * 81)
    ctx.lineTo(bca * 73 + btx * 4.5, bsa * 73 + bty * 4.5)
    ctx.lineTo(bca * 73 - btx * 4.5, bsa * 73 - bty * 4.5)
    ctx.closePath()
    ctx.fill()

    // Crisp cyan Prograde Flight Path Vector (FPV) circle (r = 7 + 3 wing/tail ticks) when speed > 6
    const pl = nav?.progradeLocal
    if (pl && (pose.speed || 0) > 6) {
      const px = pl[0] || 0, py = pl[1] || 0, pz = pl[2] ?? -1
      const fpvYawDeg = Math.atan2(px, -pz) * rad
      const fpvPitchDeg = Math.asin(T.MathUtils.clamp(py, -1, 1)) * rad
      const fx = T.MathUtils.clamp(fpvYawDeg * 2.1, -80, 80)
      const fy = T.MathUtils.clamp(-fpvPitchDeg * 2.1, -76, 76)
      const fpvCol = pz > 0.25 ? '#59b5cc' : blue
      ctx.strokeStyle = fpvCol
      ctx.lineWidth = 2.2
      ctx.beginPath()
      ctx.arc(fx, fy, 7, 0, Math.PI * 2)
      ctx.stroke()
      line(fx - 7, fy, fx - 15, fy, fpvCol, 2.2)
      line(fx + 7, fy, fx + 15, fy, fpvCol, 2.2)
      line(fx, fy - 7, fx, fy - 14, fpvCol, 2.2)
    }
    ctx.restore()

    // Fixed ship boresight gull-wing symbol (zero allocations)
    for (let si = 0; si < 2; si++) {
      const s = si ? 1 : -1
      line(576 + s * 66, 96, 576 + s * 22, 96, gold, 5)
      line(576 + s * 22, 96, 576 + s * 12, 108, gold, 5)
      line(576 + s * 12, 108, 576, 96, gold, 5)
    }
    text(activeProfile.shortId || '07', 432, 28, 17, gold, 'center')
    const upg = mission?.gcoin?.upgrades
    if (upg && ((upg.thruster_overdrive || 0) + (upg.siphon_array || 0) + (upg.vault_shield || 0)) > 0) {
      const pipTxt = 'T' + (upg.thruster_overdrive || 0) + ' S' + (upg.siphon_array || 0) + ' V' + (upg.vault_shield || 0)
      text(pipTxt, 720, 28, 14, emerald, 'center')
    } else {
      text(activeProfile.clawDeck ? 'CLAW' : 'AERO', 720, 28, 14, faint, 'center')
    }
    text('PIT', 432, 62, 20, blue, 'center')
    text(Math.round(pitch * rad) + '°', 432, 98, 25, cold, 'center')
    text('HDG', 432, 138, 18, faint, 'center')
    const hdg = ((Math.round(nav ? nav.headingDeg : 0) % 360) + 360) % 360
    text(String(hdg).padStart(3, '0') + '°', 432, 166, 22, gold, 'center')
    text('BNK', 720, 62, 20, blue, 'center')
    text(Math.round(roll * rad) + '°', 720, 98, 25, cold, 'center')
    text('MOD', 720, 138, 18, faint, 'center')

    let modTxt = 'CPL'
    let modCol = blue
    if ((pose.jump || 0) > 0) {
      modTxt = 'JUMP'; modCol = '#a8f4ff'
    } else if (dock && (dock.state === 'docked' || dock.state === 'approaching' || dock.state === 'cleared')) {
      modTxt = 'DOCK'; modCol = dock.state === 'docked' || dock.inEnvelope ? emerald : gold
    } else if (nacre && (nacre.landed || nacre.landingAssist || nacre.inGravityWell)) {
      modTxt = 'LAND'; modCol = nacre.landed ? emerald : gold
    } else if ((pose.airbrake || 0) > 0.12) {
      modTxt = 'BRK'; modCol = orange
    } else if (echo && echo.active && !mission?.finaleActive) {
      modTxt = 'ECHO'; modCol = blue
    } else if (pose.auto) {
      modTxt = 'AUTO'; modCol = gold
    } else if (pose.assist === false) {
      modTxt = 'DRF'; modCol = gold
    }
    text(modTxt, 720, 166, 21, modCol, 'center')

    // --- RIGHT MFD [768..1152]: Context-adaptive (Docking -> Docked -> Nacre Descent -> Orbital Nav) ---
    if (dock && (dock.state === 'cleared' || dock.state === 'approaching')) {
      text('DOCKING', 789, 36, 24, blue)
      text(dock.inEnvelope ? 'LOCK' : dock.assisted ? 'AUTO' : 'ALIGN', 1130, 36, 21, dock.inEnvelope ? emerald : gold, 'right')
      line(790, 48, 1130, 48, faint, 1.5)
      text(Math.round(dock.axialDist || 0) + ' M', 789, 92, 34, cold)
      const clsMps = dock.closureMps || 0
      const clsHot = clsMps > 10
      text('CLS ' + clsMps.toFixed(1) + ' M/S', 789, 124, 19, clsHot ? red : blue)
      const rolAbs = Math.abs(dock.rollErrDeg || 0)
      const rolCol = rolAbs >= 20 ? red : rolAbs >= 12 ? gold : cold
      text('ROL ' + Math.round(rolAbs) + '°', 789, 152, 19, rolCol)
      if (dock.abortReason) {
        const abortLbl = String(dock.abortReason).toUpperCase().replace(/-/g, ' ')
        text(abortLbl.length > 18 ? abortLbl.slice(0, 18) : abortLbl, 789, 178, 14, red)
      }

      // Precision 2-axis docking crosshair + exact 8 m capture envelope circle (r = 17.6 px)
      ctx.save()
      ctx.translate(1071, 121)
      ctx.strokeStyle = '#1b3e50'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(0, 0, 44, 0, Math.PI * 2)
      ctx.stroke()
      line(-44, 0, 44, 0, faint, 1.5)
      line(0, -44, 0, 44, faint, 1.5)

      const latErr = Math.hypot(dock.lateralX || 0, dock.lateralY || 0)
      const latInside = latErr < 8
      if (dock.inEnvelope) {
        ctx.fillStyle = 'rgba(88,224,158,0.16)'
        ctx.beginPath()
        ctx.arc(0, 0, 17.6, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.strokeStyle = latInside ? emerald : blue
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(0, 0, 17.6, 0, Math.PI * 2)
      ctx.stroke()

      const lx = T.MathUtils.clamp((dock.lateralX || 0) * 2.2, -40, 40)
      const ly = T.MathUtils.clamp(-(dock.lateralY || 0) * 2.2, -40, 40)
      ctx.strokeStyle = dock.inEnvelope ? emerald : gold
      ctx.lineWidth = 2.6
      ctx.strokeRect(lx - 8, ly - 8, 16, 16)
      ctx.fillStyle = dock.inEnvelope ? emerald : gold
      ctx.fillRect(lx - 1.5, ly - 1.5, 3, 3)
      ctx.restore()
    } else if (dock && dock.state === 'docked') {
      const stName = (
        dock.stationName ||
        (dock.stationId ? getStationById(dock.stationId)?.name : null) ||
        getStationForSector(pose.sector)?.name ||
        'STATION'
      ).toUpperCase()
      text(stName, 789, 34, stName.length > 11 ? 20 : 24, blue)
      drawPill('CLAMPED', 1034, 12, 96, 25, 16, emerald, '#0b2b22', emerald)
      line(790, 46, 1130, 46, faint, 1.5)

      let filedCount = 0
      let recCount = 0
      const allSites = echo?.allSites
      const totalSites = Array.isArray(allSites) && allSites.length > 0 ? allSites.length : 9
      if (Array.isArray(allSites)) {
        for (let i = 0; i < allSites.length; i++) {
          const st = allSites[i]?.state
          if (st === 'filed') filedCount++
          else if (st === 'recorded') recCount++
        }
      } else {
        filedCount = echo?.finale?.totalFiledCount ?? (echo?.receipts?.length || 0)
      }

      text('FILED ' + filedCount + '/' + totalSites, 789, 82, 23, filedCount >= totalSites ? emerald : cold)
      // 9-pip constellation ledger
      for (let i = 0; i < 9; i++) {
        const px = 980 + i * 17
        const pipState = Array.isArray(allSites) && allSites[i] ? allSites[i].state : (i < filedCount ? 'filed' : 'available')
        ctx.fillStyle = pipState === 'filed' ? emerald : pipState === 'recorded' ? gold : dimSeg
        ctx.fillRect(px, 68, 12, 14)
      }

      text('PENDING REC', 789, 118, 17, faint)
      text(String(recCount), 1130, 118, 22, recCount > 0 ? gold : faint, 'right')

      const ctxId = mission?.contextAction?.id
      let enterLabel = '[ENTER] UNDOCK'
      let enterCol = blue
      let enterBg = '#0a2534'
      if (ctxId === 'transmit' || recCount > 0) {
        enterLabel = '[ENTER] TRANSMIT'; enterCol = gold; enterBg = '#2c210e'
      } else if (ctxId === 'finale' || (dock.stationId === 'kepler.meridian' && echo?.finale?.mainAvailable)) {
        enterLabel = '[ENTER] FINALE'; enterCol = emerald; enterBg = '#0b2b22'
      }
      drawPill(enterLabel, 789, 142, 341, 34, 18, enterCol, enterBg, enterCol)
    } else if (nacre && nacre.inGravityWell) {
      text('NACRE AGL', 789, 34, 21, blue)
      let padTxt = 'RIM', padCol = faint, padBg = '#091f2c'
      if (nacre.landingAssist) {
        padTxt = 'ASSIST'; padCol = blue; padBg = '#0a2a3b'
      } else if (nacre.padId === 'rim-pad' || nacre.biome === 'rim-pad') {
        padTxt = 'RIM'; padCol = emerald; padBg = '#0b2b22'
      } else if (nacre.padId === 'shadow-basin' || nacre.biome === 'shadow-basin') {
        padTxt = 'BASIN'; padCol = gold; padBg = '#2c210e'
      } else if (nacre.targetPadId === 'shadow-basin') {
        padTxt = 'BASIN'; padCol = faint; padBg = '#091f2c'
      }
      drawPill(padTxt, 940, 12, 74, 23, 14, padCol, padBg, padCol)
      text(nacre.landed ? 'LANDED' : nacre.safeSlope ? 'SAFE' : 'STEEP', 1132, 34, 18, nacre.landed || nacre.safeSlope ? emerald : red, 'right')
      line(790, 46, 1132, 46, faint, 1.5)

      const agl = Math.max(0, nacre.aglM || 0)
      const snk = nacre.sinkRateMps || 0
      const lat = nacre.lateralSpeedMps || 0
      const gDep = T.MathUtils.clamp(nacre.gearDeploy || 0, 0, 1)
      const gCmp = T.MathUtils.clamp(nacre.gearCompression || 0, 0, 1)
      const gearWarn = !nacre.landed && agl < 120 && gDep < 0.7
      const blinkOn = (Math.floor(time * 4) & 1) === 0

      text(Math.round(agl) + ' M', 789, 86, 33, cold)
      text('SNK ' + snk.toFixed(1) + ' M/S', 789, 116, 18, snk > 8 ? red : blue)
      text('LAT ' + lat.toFixed(1) + ' M/S', 789, 142, 18, lat > 6 ? red : cold)
      text('SLP ' + (nacre.slopeDeg || 0).toFixed(1) + '°', 789, 168, 17, nacre.safeSlope ? cold : '#ff9c66')
      if (gearWarn && blinkOn) {
        drawPill('GEAR!', 916, 151, 82, 24, 15, red, '#361312', red)
      }

      // Logarithmic AGL & Flare Tape (x = 1015..1074, y = 56..178)
      const yTop = 58, yBot = 176
      const yGear = altToTapeY(140, yTop, yBot)
      const yFlare = altToTapeY(25, yTop, yBot)
      ctx.fillStyle = 'rgba(119,234,255,0.16)'
      ctx.fillRect(1025, yTop, 4, yGear - yTop)
      ctx.fillStyle = 'rgba(255,179,83,0.28)'
      ctx.fillRect(1025, yGear, 4, yFlare - yGear)
      ctx.fillStyle = 'rgba(88,224,158,0.34)'
      ctx.fillRect(1025, yFlare, 4, yBot - yFlare)

      line(1030, yTop, 1030, yBot, faint, 2)
      line(1025, yTop, 1037, yTop, faint, 1.5)
      line(1025, yGear, 1037, yGear, gold, 1.5)
      line(1025, yFlare, 1037, yFlare, emerald, 1.5)
      line(1025, yBot, 1037, yBot, cold, 2)
      text('1500', 1040, yTop + 4, 11, faint)
      text('140', 1040, yGear + 4, 11, gold)
      text('25', 1040, yFlare + 4, 11, emerald)
      text('0', 1040, yBot + 4, 11, cold)

      const liveY = altToTapeY(agl, yTop, yBot)
      const liveCol = nacre.landed || agl <= 25 ? emerald : agl <= 140 ? gold : blue
      ctx.fillStyle = liveCol
      ctx.beginPath()
      ctx.moveTo(1029, liveY)
      ctx.lineTo(1017, liveY - 5)
      ctx.lineTo(1017, liveY + 5)
      ctx.closePath()
      ctx.fill()
      line(1026, liveY, 1036, liveY, liveCol, 2)

      // 3-Strut Gear Graphic (x = 1076..1135)
      const gx = 1106, gy = 104
      const gearCol = gearWarn
        ? (blinkOn ? red : '#6e2320')
        : gCmp > 0.05
          ? emerald
          : gDep >= 0.98
            ? blue
            : gDep > 0.02
              ? gold
              : faint
      // Hull belly silhouette
      line(gx - 22, gy - 14, gx, gy - 25, cold, 2)
      line(gx, gy - 25, gx + 22, gy - 14, cold, 2)
      line(gx - 22, gy - 14, gx + 22, gy - 14, faint, 1.5)
      // 3 telescoping struts (left, center, right) with compression kinematics
      const ext = gDep * (26 - gCmp * 9)
      const footY = gy - 13 + ext
      const splay = gDep * 6
      line(gx - 14, gy - 13, gx - 14 - splay, footY, gearCol, 2.5)
      line(gx - 18 - splay, footY, gx - 10 - splay, footY, gearCol, 2.5)
      line(gx, gy - 13, gx, footY + gDep * 2, gearCol, 2.5)
      line(gx - 4, footY + gDep * 2, gx + 4, footY + gDep * 2, gearCol, 2.5)
      line(gx + 14, gy - 13, gx + 14 + splay, footY, gearCol, 2.5)
      line(gx + 10 + splay, footY, gx + 18 + splay, footY, gearCol, 2.5)
      // Pad surface reference line
      line(gx - 26, gy + 18, gx + 26, gy + 18, gCmp > 0.05 ? emerald : '#254a5c', 1.5)
      const gLbl = gearWarn
        ? 'GEAR!'
        : gCmp > 0.05
          ? 'CMP'
          : gDep >= 0.98
            ? 'DOWN'
            : gDep > 0.02
              ? Math.round(gDep * 100) + '%'
              : 'UP'
      text(gLbl, gx, 162, gearWarn ? 15 : 13, gearCol, 'center')
    } else {
      const wp = mission?.waypoint && mission.waypoint.sectorIndex === pose.sector ? mission.waypoint : null
      const pending = mission?.pendingAutopilot || mission?.pendingRoute || null

      let gateLabel = nav ? nav.targetGateLabel : worlds[pose.dest()].gate
      let rangeM = nav ? nav.rangeM : pose.distance
      let relDeg = nav ? Math.round(nav.relativeBearingDeg) : Math.round(Math.atan2(direction.x, -direction.z) * rad)
      let angle = nav ? nav.relativeBearingDeg / rad : Math.atan2(direction.x, -direction.z)
      let etaSec = nav ? nav.etaSec : null

      if (wp && wp.pos) {
        gateLabel = wp.name || gateLabel
        const tx = Array.isArray(wp.pos) ? wp.pos[0] : wp.pos.x
        const ty = Array.isArray(wp.pos) ? wp.pos[1] : wp.pos.y
        const tz = Array.isArray(wp.pos) ? wp.pos[2] : wp.pos.z
        direction.set(tx - pos.x, ty - pos.y, tz - pos.z)
        rangeM = direction.length()
        let closure = 0
        if (rangeM > 1e-4) {
          direction.divideScalar(rangeM)
          if (pose.vel) closure = pose.vel.x * direction.x + pose.vel.y * direction.y + pose.vel.z * direction.z
          direction.applyQuaternion(inverse)
        }
        angle = Math.atan2(direction.x, -direction.z)
        relDeg = Math.round(angle * rad)
        etaSec = closure > 1 ? rangeM / closure : null
      }

      const rawLabel = String(gateLabel || 'NAV').toUpperCase()
      const dispLabel = rawLabel.length > 20 ? rawLabel.slice(0, 19) + '…' : rawLabel
      const titleSize = dispLabel.length > 15 ? 17 : dispLabel.length > 11 ? 20 : 25
      text(dispLabel, 789, 36, titleSize, blue)
      text(pose.auto ? 'AUTO' : pose.assist === false ? 'DRF' : wp ? 'WPT' : 'NAV', 1130, 36, 21, gold, 'right')
      line(790, 48, 1130, 48, faint, 1.5)

      if (pending) {
        const pSec = pending.sectorName || worlds[pending.sectorIndex]?.gate || ''
        const rawSub = '→ ' + (pSec ? pSec + ': ' : '') + (pending.name || '')
        const subText = rawSub.length > 34 ? rawSub.slice(0, 33) + '…' : rawSub
        text(subText.toUpperCase(), 789, 67, 13, gold)
      }

      const yDist = pending ? 112 : 106
      const yRel = pending ? 148 : 144
      const yEta = pending ? 176 : 173
      text(distanceText(rangeM).toUpperCase(), 789, yDist, pending ? 34 : 39, cold)
      const hasEta = etaSec !== null && etaSec < 600
      text('REL ' + relDeg + '°', 789, yRel, 21, blue)
      text(hasEta ? 'ETA ' + Math.max(1, Math.round(etaSec)) + 'S' : 'ETA --', 789, yEta, 18, hasEta ? gold : faint)

      ctx.save()
      ctx.translate(1071, pending ? 128 : 121)
      const roseScale = pending ? 0.86 : 1.0
      for (let i = 0; i < 24; i++) {
        line(0, -54 * roseScale, 0, (i % 6 ? -47 : -40) * roseScale, i % 6 ? faint : cold)
        ctx.rotate(Math.PI / 12)
      }
      ctx.rotate(angle)
      line(0, 30 * roseScale, 0, -36 * roseScale, gold, 5)
      line(-13 * roseScale, -17 * roseScale, 0, -36 * roseScale, gold, 5)
      line(13 * roseScale, -17 * roseScale, 0, -36 * roseScale, gold, 5)
      ctx.restore()
    }
    map.needsUpdate = true
  }
  function setProfile(profile) {
    activeProfile = profile || getCraftCockpit('07')
    previous = -1
  }
  function dispose() {
    map.dispose()
    material.dispose()
  }
  return { material, refresh, setProfile, dispose }
}


export function createCockpit(initialCraft = null) {
  const group = new T.Group()
  group.name = 'Arclight pilot station'
  const ckSectorTintUniform = { value: new T.Vector3(0.32, 0.68, 0.98) }
  const canopyGlass = createCanopyGlass()
  const atlas = createInstrumentAtlas()
  const variantCache = new Map()
  let activeCraft = initialCraft || getCraft()
  let activeProfile = getCraftCockpit(activeCraft)
  let activeVariant = null

  function getOrBuildVariant(profile) {
    const key = profile.style + ':' + profile.stripHex
    let v = variantCache.get(key)
    if (v) return v
    const builder = CANOPY_BUILDERS[profile.style] || canopyValkyrie
    const root = new T.Group()
    root.name = 'Cockpit ' + profile.callsign
    const frame = buildPart('Canopy rails', builder, ckSectorTintUniform, profile)
    const center = buildPart('Attitude indicator', centerPanel, ckSectorTintUniform, profile)
    const sides = buildPart('Drive and navigation', flanks, ckSectorTintUniform, profile)
    addDisplays(center, [[1, 690, 692, 220, 99, 1.932]], atlas.material)
    addDisplays(sides, [[0, 389, 728, 179, 94, 1.808], [2, 1032, 728, 179, 94, 1.808]], atlas.material)
    root.add(frame, center, sides)
    v = { key, style: profile.style, root, frame, center, sides }
    variantCache.set(key, v)
    return v
  }

  function setCraft(craftOrId) {
    const craft = typeof craftOrId === 'string' ? getCraft(craftOrId) : (craftOrId || getCraft())
    const profile = getCraftCockpit(craft)
    activeCraft = craft
    activeProfile = profile
    atlas.setProfile(profile)
    const ct = profile.canopyTint || [0.32, 0.68, 0.98]
    _airframeTintTarget.set(ct[0], ct[1], ct[2])
    canopyGlass.material.uniforms.uAirframeTint.value.copy(_airframeTintTarget)
    const nextVariant = getOrBuildVariant(profile)
    if (activeVariant && activeVariant !== nextVariant) {
      group.remove(activeVariant.root)
    }
    if (activeVariant !== nextVariant) {
      activeVariant = nextVariant
      group.add(activeVariant.root)
    }
    return activeProfile
  }

  group.add(canopyGlass)
  setCraft(activeCraft)

  function update(time, dt, flight, aspect, mission = null, lightState = null) {
    if (flight?.craft && flight.craft.id !== activeCraft.id) {
      setCraft(flight.craft)
    }
    const { frame, center, sides } = activeVariant
    const ratio = aspect * 9 / 16
    const width = globalThis.innerWidth || 1600, height = globalThis.innerHeight || 900
    const compact = width <= 600 || aspect < 0.92
    frame.scale.x = sides.scale.x = canopyGlass.scale.x = ratio
    sides.visible = !compact && width >= 1220 && height > 610
    center.scale.x = compact ? ratio * 1.94 : ratio
    center.scale.y = compact ? 0.655 : height < 575 ? 0.77 : 0.97
    const gU = canopyGlass.material.uniforms
    gU.uCompact.value = sides.visible ? 0 : 1
    if (flight && flight.q) {
      const sunWorld = lightState?.sunDir || _sectorSunDirs[flight.sector | 0] || _sectorSunDirs[0]
      _glassSunView.copy(sunWorld).applyQuaternion(_glassInvQ.copy(flight.q).invert()).normalize()
      gU.uSunDirView.value.copy(_glassSunView)
    }

    if (lightState && lightState.planetBounceColor) {
      const pc = lightState.planetBounceColor
      const sr = Math.pow(Math.max(0, pc.r || 0), 0.4545)
      const sg = Math.pow(Math.max(0, pc.g || 0), 0.4545)
      const sb = Math.pow(Math.max(0, pc.b || 0), 0.4545)
      _targetSectorTint.set(0.22 + sr * 0.78, 0.22 + sg * 0.78, 0.22 + sb * 0.78)
    } else {
      const fb = _sectorTintFallbacks[flight?.sector | 0] || _sectorTintFallbacks[0]
      _targetSectorTint.copy(fb)
    }
    const targetEclipse = T.MathUtils.clamp(lightState?.eclipse ?? 0, 0, 1)

    const echo = mission?.echo
    const dock = mission?.docking
    const nacre = mission?.nacre
    const hasAlert = Boolean(
      flight?.depleted ||
      (flight?.shake || 0) > 0.25 ||
      (echo?.active && echo.occluded) ||
      (dock && (dock.abortReason || (dock.state !== 'idle' && dock.state !== 'docked' && ((dock.closureMps || 0) > 10 || Math.abs(dock.rollErrDeg || 0) >= 12)))) ||
      (nacre && nacre.inGravityWell && !nacre.landed && (!nacre.safeSlope || (nacre.sinkRateMps || 0) > 8 || (nacre.lateralSpeedMps || 0) > 6 || ((nacre.aglM || 0) < 120 && (nacre.gearDeploy || 0) < 0.7)))
    )
    const alertPulse = hasAlert ? (0.55 + 0.45 * Math.sin(time * 7.5)) : 0
    _targetStateFx.set(
      T.MathUtils.clamp(flight?.airbrake || 0, 0, 1),
      echo?.active ? 1 : 0,
      alertPulse,
      T.MathUtils.clamp(Math.max(flight?.boost || 0, flight?.warp || 0), 0, 1)
    )

    if (dt > 0) {
      const kTint = 1 - Math.exp(-4.5 * dt)
      const kFx = 1 - Math.exp(-8.0 * dt)
      gU.uSectorTint.value.lerp(_targetSectorTint, kTint)
      gU.uEclipse.value += (targetEclipse - gU.uEclipse.value) * kTint
      gU.uStateFx.value.lerp(_targetStateFx, kFx)
    } else {
      gU.uSectorTint.value.copy(_targetSectorTint)
      gU.uEclipse.value = targetEclipse
      gU.uStateFx.value.copy(_targetStateFx)
    }
    ckSectorTintUniform.value.copy(gU.uSectorTint.value).multiplyScalar(1 - gU.uEclipse.value * 0.55)

    atlas.refresh(time, flight, mission)
  }

  function dispose() {
    canopyGlass.geometry.dispose()
    canopyGlass.material.dispose()
    for (const v of variantCache.values()) {
      v.root.traverse(obj => {
        if (!obj.isMesh) return
        obj.geometry?.dispose()
        if (obj.material && obj.material !== atlas.material) {
          obj.material.dispose()
        }
      })
    }
    variantCache.clear()
    atlas.dispose()
  }

  return {
    group,
    setCraft,
    get activeStyle() { return activeProfile.style },
    get activeProfile() { return activeProfile },
    update,
    dispose
  }
}
