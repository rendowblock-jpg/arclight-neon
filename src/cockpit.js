import * as T from 'three'
import { worlds, distanceText } from './flight.js'
import { getPBRTexturesSync } from './view/pbr-textures.js'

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

function enhanceCockpitMetal(material) {
  material.customProgramCacheKey = () => 'arclight-cockpit-metal-v3'
  material.onBeforeCompile = shader => {
    const pbr = getPBRTexturesSync()
    shader.uniforms.uCkSkinAlb = { value: pbr.shipSkinAlbedo }
    shader.uniforms.uCkSkinNrm = { value: pbr.shipSkinNrm }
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
        // Subtle machined bevel rim Fresnel & soft MFD instrument bezel bounce.
        vec3 ckViewDir = normalize(vViewPosition);
        float ckGrazing = 1.0 - clamp(dot(normal, ckViewDir), 0.0, 1.0);
        float ckRim = pow(max(ckGrazing, 1e-4), 2.6);
        outgoingLight += vec3(0.055, 0.088, 0.125) * ckRim * (0.35 + 0.65 * ckIsMetal);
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
const _glassSunView = new T.Vector3()
const _glassInvQ = new T.Quaternion()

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
      uCompact: { value: 0 }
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

        // Forward-scattered grazing sun glint through curved polycarbonate & corner micro-scratches.
        vec3 lookDir = -viewDir;
        float sunFwd = clamp(dot(lookDir, normalize(uSunDirView)) * 0.5 + 0.5, 0.0, 1.0);
        float sunGlint = pow(max(sunFwd, 1e-4), 2.6);

        // 1. Delicate Fresnel sapphire-white glass curvature reflections hugging the outer ~12% arch.
        vec3 glassTint = mix(vec3(0.32, 0.68, 0.98), vec3(0.86, 0.95, 1.0), clamp(fresnel * 1.15 + sunGlint * 0.35, 0.0, 1.0));
        float archSheen = (0.045 + 0.165 * fresnel + 0.085 * sunGlint) * max(sideRim, topRim * 0.68);
        // Subtle twin specular curvature highlight ribbon hugging the inner canopy arch gasket.
        float lipD = (sideProx - 0.935) * 26.0;
        float lipLine = exp(-(lipD * lipD)) * sideRim * (0.11 + 0.11 * sunGlint);
        float topD = (yNorm - 0.036) * 24.0;
        float topBow = exp(-(topD * topD)) * topRim * (0.065 + 0.075 * sunGlint);
        vec3 col = glassTint * (archSheen + lipLine + topBow);

        // 2. Tiny subtle grazing micro-scratches strictly near the outer canopy corners.
        float cornerMask = smoothstep(0.83, 0.98, sideProx) * clamp(smoothstep(sillY - 0.28, sillY, yNorm) + smoothstep(0.24, 0.02, yNorm), 0.0, 1.0);
        if (cornerMask > 0.005) {
          vec2 scBase = vec2(px * 0.5 + 0.5, yNorm);
          vec2 scUvA = mat2(0.84, -0.54, 0.54, 0.84) * (scBase * vec2(20.0, 155.0));
          vec2 scUvB = mat2(0.62, 0.78, -0.78, 0.62) * (scBase * vec2(16.0, 128.0));
          float sA = smoothstep(0.76, 0.93, cgNoise(scUvA));
          float sB = smoothstep(0.78, 0.94, cgNoise(scUvB));
          float scratch = (sA * 0.68 + sB * 0.48) * cornerMask * (0.065 + 0.145 * sunGlint);
          col += vec3(0.82, 0.93, 1.0) * scratch;
        }

        // 3. Soft peripheral MFD cyan/amber reflection bounce strictly on the lower glass rim.
        float lowerMask = smoothstep(sillY - 0.13, sillY, yNorm);
        if (lowerMask > 0.002) {
          float centerBounce = exp(-px * px * 16.0) * lowerMask * 0.145;
          float flankD = (absX - 0.42) * 5.6;
          float flankZone = exp(-(flankD * flankD)) * lowerMask * (1.0 - uCompact) * 0.135;
          vec3 flankCol = mix(vec3(0.20, 0.80, 1.0), vec3(1.0, 0.66, 0.24), smoothstep(0.32, 0.52, absX));
          col += vec3(0.24, 0.82, 1.0) * centerBounce + flankCol * flankZone;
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

function buildPart(name,build) {
  const group = new T.Group()
  group.name = name
  const buckets = [{p:[],c:[]},{p:[],c:[]}]
  const paint = new T.Color()
  const polygon = (vertices,color,light=false) => {
    const bucket = buckets[+light]
    paint.setHex(color)
    for(let i=2; i<vertices.length; i++) {
      for (const point of [vertices[0],vertices[i-1],vertices[i]]) {
        bucket.p.push(...point)
        bucket.c.push(paint.r,paint.g,paint.b)
      }
    }
  }
  const flat = (points,depth,color,light) => polygon(points.map(([x,y])=>project(x,y,depth)),color,light)
  function edge(a,b,color) {
    for(let i=0; i<a.length; i++) {
      const j=(i+1)%a.length
      polygon([a[i],a[j],b[j],b[i]],color)
    }
  }
  function casing(points,depth,width,color,rim=trim) {
    const cx=points.reduce((v,p)=>v+p[0],0)/points.length
    const cy=points.reduce((v,p)=>v+p[1],0)/points.length
    const back=points.map(([x,y])=>project(x,y,depth+.065))
    const lip=points.map(([x,y])=>project(x+Math.sign(cx-x)*width,y+Math.sign(cy-y)*width,depth))
    edge(back,lip,rim)
    polygon(lip,color)
  }
  function fastener(x,y,d,r=4) {
    casing(rect(x-r,y-r,r*2,r*2,r*.6),d,.8,carbon,alloy)
    flat(rect(x-r*.66,y-.7,r*1.32,1.4),d-.004,black)
  }
  build({flat,polygon,casing,fastener})
  buckets.forEach(({p,c},index)=>{
    if (!p.length) return
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(c,3))
    const props={side:T.DoubleSide,vertexColors:true}
    const material=index ? new T.MeshBasicMaterial(props) : new T.MeshStandardMaterial({
      ...props,roughness:0.44,metalness:0.56,envMapIntensity:0.95,emissive:0x03060a
    })
    if (!index) {
      geometry.computeVertexNormals()
      enhanceCockpitMetal(material)
    }
    group.add(new T.Mesh(geometry,material))
  })
  return group
}

function canopy({flat,polygon,casing,fastener}) {
  // Padded coaming and a recessed shelf beneath the instrument clusters.
  const sill=[[-80,526],[319,658],[560,664],[641,646],[960,646],[1040,664],
    [1281,658],[1680,526]]
  for(let i=1;i<sill.length;i++) {
    const a=sill[i-1],b=sill[i]
    flat([a,b,[b[0],1020],[a[0],1020]],2.73,black)
  }
  casing([[291,697],[596,662],[657,639],[943,639],[1004,662],[1309,697],
    [1366,951],[234,951]],2.42,7,carbon,trim)
  casing([[348,747],[610,681],[990,681],[1252,747],[1290,942],[310,942]],2.31,8,black)
  for(const right of [false,true]) {
    const mx = x=>right ? 1600-x : x
    const mirror = path=>path.map(([x,y])=>[mx(x),y])
    const spine = [
      [179,-91,1.39],[76,104,1.57],[38,263,1.71],[36,402,1.86],
      [72,504,1.98],[143,586,2.12],[277,651,2.29],[371,687,2.38]
    ]
    const profile=[[-40,.08],[-35,.018],[-30,0],[-23,-.021],[-15,-.015],
      [-11,-.033],[3,-.033],[9,-.012],[13,-.012],[17,.006],[18,.034],[25,.068]]
    const finish=[black,trim,carbon,black,trim,carbon,trim,black,alloy,carbon,black]
    const rails=spine.map(([x,y,d],i)=>{
      const a=spine[Math.max(0,i-1)],b=spine[Math.min(spine.length-1,i+1)]
      const angle=Math.atan2(a[0]-b[0],b[1]-a[1])
      return profile.map(([s,z])=>project(mx(x+Math.cos(angle)*s),y+Math.sin(angle)*s,d+z))
    })
    for(let i=1;i<rails.length;i++) {
      for(let j=0;j<finish.length;j++) {
        polygon([rails[i-1][j],rails[i-1][j+1],rails[i][j+1],rails[i][j]],finish[j])
      }
    }
    // Reinforcement collars, amber spring catches and inner light guides.
    casing(mirror([[43,146],[102,160],[93,191],[33,177]]),1.462,3,trim,alloy)
    flat(mirror([[42,153],[99,166],[97,174],[40,161]]),1.45,black)
    fastener(mx(56),161,1.437)
    fastener(mx(86),168,1.437)
    flat(mirror([[49,277],[52,277],[50,384],[47,384]]),1.599,0x6097ae,true)
    casing(mirror([[12,421],[57,408],[76,460],[31,473]]),1.71,4,carbon,alloy)
    for(let i=0;i<3;i++) {
      const x=23+i*4, y=432+i*11
      flat(mirror([[x,y],[x+29,y-9],[x+30,y-6],[x+1,y+3]]),1.694,i===0?amber:copper,i===0)
    }
    casing(mirror([[-76,505],[61,531],[155,593],[365,668],[497,687],[445,704],[-76,706]]),2.003,7,carbon,trim)
    casing(mirror([[-64,592],[103,613],[253,654],[375,687],[398,948],[-58,950]]),1.954,7,black,carbon)
    casing(mirror([[87,551],[131,558],[197,603],[291,639],[268,661],[127,608]]),1.876,5,carbon,trim)
    flat(mirror([[150,590],[208,618],[205,622],[147,594]]),1.853,copper)
    fastener(mx(129),583,1.838,5)
    fastener(mx(241),634,1.838,5)
    for(let i=0;i<8;i++) {
      const x=318+i*14,y=669+i*2.3
      flat(mirror([[x,y],[x+8,y+1],[x+3,y+12],[x-5,y+11]]),1.96,black)
    }
  }
}

function centerPanel({flat,casing,fastener}) {
  casing([[578,748],[630,683],[661,657],[939,657],[970,683],[1022,748],
    [1022,820],[578,820]],2.16,6,carbon,alloy)
  casing(rect(646,667,308,147,19),2.024,7,black,trim)
  casing(rect(674,679,252,124,11),1.962,4,carbon,trim)
  flat(rect(684,688,232,108,5),1.939,black)
  for (const right of [false,true]) {
    const mx=x=>right ? 1600-x : x
    for(const y of [689,792]) fastener(mx(662),y,1.967)
    for(let i=0;i<6;i++) {
      const x=mx(660)-5, y=711+i*10
      flat(rect(x,y,10,4),1.964,i===0?amber:i===5?ice:0x374e60,true)
    }
    for(let i=0;i<5;i++) {
      const x=mx(616)-15,y=727+i*14
      casing(rect(x,y,30,10,2),1.997,1.4,black,trim)
      flat(rect(x+4,y+3,22,2),1.979,i%2?trim:carbon)
    }
    flat(rect(mx(721)-28,670,56,2),1.979,0x729ab0,true)
  }
}

function flanks({flat,casing,fastener}) {
  for(const right of [false,true]) {
    const mx=x=>right ? 1600-x : x
    const mirror=points=>points.map(([x,y])=>[mx(x),y])
    casing(mirror([[350,728],[382,699],[550,699],[601,737],[601,840],[571,877],
      [373,877],[350,854]]),1.896,7,carbon,trim)
    casing(mirror(rect(376,715,205,121,10)),1.852,5,black,alloy)
    casing(mirror(rect(382,721,193,109,6)),1.818,3,carbon,black)
    for(const x of [369,587]) {
      for(const y of [746,820]) fastener(mx(x),y,1.788)
    }
    for(let i=0;i<6;i++) {
      const x=mx(400+i*31)
      casing(rect(x-12,844,24,19,3),1.774,2,trim,carbon)
      flat(rect(x-7,850,14,3),1.769,i===0||i===3?amber:i===5?ice:0x7393a3,true)
    }
    for(let i=0;i<3;i++) flat(rect(mx(405+i*22)-8,707,16,3),1.842,i===0?amber:trim,i===0)
  }
}

// One shared emissive atlas. Run the avionics at a lower cadence than flight
// physics so the instruments don't require a texture upload on every frame.
function instruments(center,sides) {
  const canvas=document.createElement('canvas')
  canvas.width=1152
  canvas.height=192
  const ctx=canvas.getContext('2d')
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.generateMipmaps=false
  map.minFilter=T.LinearFilter
  const material=new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false})
  function display(parent,displays) {
    const xyz=[],uv=[]
    for(const [i,x,y,w,h,d] of displays) {
      for(const [u,v] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]) {
        xyz.push(...project(x+u*w,y+v*h,d-.056*v))
        uv.push((i+.005+.99*u)/3,1-v)
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    parent.add(new T.Mesh(geo,material))
  }
  display(center,[[1,690,692,220,99,1.932]])
  display(sides,[[0,389,728,179,94,1.808],[2,1032,728,179,94,1.808]])
  const blue='#77eaff',gold='#ffb353',cold='#ddefff',faint='#49768d'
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
  const euler=new T.Euler(0,0,0,'YXZ'),direction=new T.Vector3(),inverse=new T.Quaternion()
  const rad=180/Math.PI
  let previous=-1
  return (time,pose,mission=null)=>{
    if (time>=previous && time-previous<.075) return
    previous=time
    const {throttle,boost,charge,q,bank,pos,nav}=pose
    const gatePos = nav ? nav.targetPos : pose.gate.pos
    euler.setFromQuaternion(q,'YXZ')
    const roll=euler.z+bank,pitch=euler.x
    direction.set(
      Array.isArray(gatePos) ? gatePos[0] : gatePos.x,
      Array.isArray(gatePos) ? gatePos[1] : gatePos.y,
      Array.isArray(gatePos) ? gatePos[2] : gatePos.z
    ).sub(pos).normalize().applyQuaternion(inverse.copy(q).invert())
    ctx.fillStyle='#04121b'
    ctx.fillRect(0,0,1152,192)
    // Left screen: Echo Receiver when Echo active, otherwise Drive & Capacitor reserve.
    const echo = mission?.echo
    if (echo && echo.active) {
      text('ECHO RX',22,38,25,blue)
      text(echo.occluded?'OCCL':echo.inCone?'LOCK':'SCAN',362,38,22,echo.occluded?'#ff6d57':gold,'right')
      line(22,52,362,52,faint)
      for(let j=0;j<2;j++) {
        const amount=j?echo.holdProgress:echo.homingStrength
        const y=77+j*59
        text(j?'FIX':'SIG',22,y+24,23)
        for(let i=0;i<20;i++){
          ctx.fillStyle=i<Math.round(amount*20)?j?gold:blue:'#1b3949'
          ctx.fillRect(83+i*10,y,7,27)
        }
        text(Math.round(amount*100)+'%',365,y+24,26,cold,'right')
      }
    } else {
      const braking = (pose.airbrake || 0) > 0.12
      const modeLbl = braking ? 'BRAKE' : boost > 0.05 ? 'BOOST' : pose.assist === false ? 'DRIFT' : throttle < 0 ? 'REV' : 'CPL'
      text('DRIVE',22,36,24,blue)
      text(Math.round(pose.speed || 0) + ' M/S',196,36,22,cold,'center')
      text(modeLbl,362,36,21,braking ? '#ff8a5b' : gold,'right')
      line(22,50,362,50,faint)
      for(let j=0;j<2;j++) {
        const amount = j ? charge : (braking ? Math.min(1, pose.airbrake || 0) : T.MathUtils.lerp(Math.abs(throttle),1,boost))
        const y = 74 + j * 58
        text(j ? 'CAP' : (braking ? 'BRK' : 'PWR'),22,y+24,22, !j && braking ? '#ff8a5b' : cold)
        for(let i=0;i<20;i++){
          ctx.fillStyle = i < Math.round(amount*20) ? (j ? blue : (braking ? '#ff7c52' : gold)) : '#1b3949'
          ctx.fillRect(83+i*10,y,7,26)
        }
        text(Math.round(amount*100)+'%',365,y+24,24,cold,'right')
      }
    }
    // Central attitude indicator follows the ship's actual quaternion.
    ctx.save()
    ctx.translate(576,96)
    ctx.beginPath()
    ctx.rect(-94,-92,188,184)
    ctx.clip()
    ctx.rotate(roll)
    const offset=T.MathUtils.clamp(pitch*rad*2.1,-84,84)
    ctx.fillStyle='#0c3147'
    ctx.fillRect(-170,offset-260,340,260)
    ctx.fillStyle='#14212d'
    ctx.fillRect(-170,offset,340,260)
    line(-165,offset,165,offset,blue,3)
    for(let i=-6;i<=6;i++) {
      if(!i) continue
      const y=offset+i*21,w=i%2===0?47:22
      line(-w,y,w,y,faint)
    }
    ctx.restore()
    for(const s of [-1,1]){
      line(576+s*66,96,576+s*22,96,gold,5)
      line(576+s*22,96,576+s*12,108,gold,5)
      line(576+s*12,108,576,96,gold,5)
    }
    text('PIT',432,62,20,blue,'center')
    text(Math.round(pitch*rad)+'°',432,98,25,cold,'center')
    text('HDG',432,138,18,faint,'center')
    text(String(Math.round(nav ? nav.headingDeg : 0) % 360).padStart(3,'0')+'°',432,166,22,gold,'center')
    text('BNK',720,62,20,blue,'center')
    text(Math.round(roll*rad)+'°',720,98,25,cold,'center')
    text('MOD',720,138,18,faint,'center')
    text(pose.auto?'AUTO':pose.assist===false?'DRF':'CPL',720,166,21,blue,'center')
    // Right screen: Context-adaptive (Docking alignment -> Nacre descent -> Orbital Nav).
    const dock = mission?.docking
    const nacre = mission?.nacre
    if (dock && (dock.state === 'cleared' || dock.state === 'approaching')) {
      text('DOCKING',789,38,25,blue)
      text(dock.inEnvelope?'LOCK':dock.assisted?'AUTO':'ALIGN',1130,38,22,dock.inEnvelope?'#58e09e':gold,'right')
      line(790,52,1130,52,faint)
      text(Math.round(dock.axialDist)+' M',789,102,36)
      text('CLS '+dock.closureMps.toFixed(1)+' M/S',789,138,20,blue)
      text('ROL '+Math.round(dock.rollErrDeg)+'°',789,168,20,cold)
      // Precision 2-axis docking crosshair
      ctx.save()
      ctx.translate(1071,121)
      line(-44,0,44,0,faint,2)
      line(0,-44,0,44,faint,2)
      const lx=T.MathUtils.clamp(dock.lateralX*2.2,-40,40)
      const ly=T.MathUtils.clamp(-dock.lateralY*2.2,-40,40)
      ctx.strokeStyle=dock.inEnvelope?'#58e09e':gold
      ctx.lineWidth=3
      ctx.strokeRect(lx-9,ly-9,18,18)
      ctx.restore()
    } else if (nacre && nacre.inGravityWell) {
      text('NACRE AGL',789,38,25,blue)
      text(nacre.landed?'LANDED':nacre.safeSlope?'SAFE':'STEEP',1130,38,22,nacre.safeSlope?'#58e09e':'#ff6d57','right')
      line(790,52,1130,52,faint)
      text(Math.max(0,Math.round(nacre.aglM))+' M',789,104,38)
      text('SNK '+nacre.sinkRateMps.toFixed(1)+' M/S',789,140,20,blue)
      text('SLP '+nacre.slopeDeg.toFixed(1)+'°  GR '+Math.round(nacre.gearDeploy*100)+'%',789,170,19,nacre.safeSlope?cold:'#ff9c66')
    } else {
      const gateLabel = nav ? nav.targetGateLabel : worlds[pose.dest()].gate
      const rangeM = nav ? nav.rangeM : pose.distance
      const relDeg = nav ? Math.round(nav.relativeBearingDeg) : Math.round(Math.atan2(direction.x,-direction.z)*rad)
      const angle = nav ? nav.relativeBearingDeg / rad : Math.atan2(direction.x,-direction.z)
      text(gateLabel.toUpperCase(),789,38,25,blue)
      text(pose.auto?'AUTO':pose.assist===false?'DRF':'NAV',1130,38,22,gold,'right')
      line(790,52,1130,52,faint)
      text(distanceText(rangeM).toUpperCase(),789,106,39)
      const hasEta = nav && nav.etaSec !== null && nav.etaSec < 600
      text('REL ' + relDeg + '°',789,144,22,blue)
      text(hasEta ? 'ETA ' + Math.max(1, Math.round(nav.etaSec)) + 'S' : 'ETA --',789,173,18,hasEta ? gold : faint)
      ctx.save()
      ctx.translate(1071,121)
      for(let i=0;i<24;i++){
        line(0,-54,0,i%6?-47:-40,i%6?faint:cold)
        ctx.rotate(Math.PI/12)
      }
      ctx.rotate(angle)
      line(0,30,0,-36,gold,5)
      line(-13,-17,0,-36,gold,5)
      line(13,-17,0,-36,gold,5)
      ctx.restore()
    }
    map.needsUpdate=true
  }
}

export function createCockpit() {
  const group=new T.Group()
  group.name='Arclight pilot station'
  const frame=buildPart('Canopy rails',canopy)
  const canopyGlass=createCanopyGlass()
  frame.add(canopyGlass)
  const center=buildPart('Attitude indicator',centerPanel)
  const sides=buildPart('Drive and navigation',flanks)
  const refresh=instruments(center,sides)
  group.add(frame,center,sides)
  function update(time,dt,flight,aspect,mission=null) {
    const ratio=aspect*9/16
    const width=globalThis.innerWidth||1600, height=globalThis.innerHeight||900
    const compact=width<=600 || aspect<.92
    frame.scale.x=sides.scale.x=ratio
    sides.visible=!compact && width>=1220 && height>610
    center.scale.x=compact?ratio*1.94:ratio
    center.scale.y=compact ? .655 : height<575 ? .77 : .97
    canopyGlass.material.uniforms.uCompact.value = sides.visible ? 0 : 1
    if (flight && flight.q) {
      const sunWorld = _sectorSunDirs[flight.sector | 0] || _sectorSunDirs[0]
      _glassSunView.copy(sunWorld).applyQuaternion(_glassInvQ.copy(flight.q).invert()).normalize()
      canopyGlass.material.uniforms.uSunDirView.value.copy(_glassSunView)
    }
    refresh(time,flight,mission)
  }
  function dispose() {
    group.traverse(obj => {
      if (!obj.isMesh) return
      obj.geometry?.dispose()
      if (obj.material?.map) obj.material.map.dispose()
      obj.material?.dispose()
    })
  }
  return {group,update,dispose}
}
