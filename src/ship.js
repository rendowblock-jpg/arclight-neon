import * as THREE from 'three'
import { getPBRTexturesSync } from './view/pbr-textures.js'
import { loadGlbSafe } from './view/glb-loader.js'
import { getCraft, LEGACY } from './world/fleet.js'
import { applyFleetAO } from './view/fleet-ao.js'
import { createLosslessPbrBucketMaterial, mergeStandardMeshEntries } from './view/mesh-batch.js'
import valkyrie from '../assets/models/fleet/07.glb'
import spearhead from '../assets/models/fleet/03.glb'
import phantom from '../assets/models/fleet/04.glb'
import vanguard from '../assets/models/fleet/09.glb'
import reclaimer from '../assets/models/fleet/12.glb'
import mk4HeroGlbUrl from '../assets/models/arclight-mk4-07.glb'

// Coordinates are in metres. The prow points down -Z. Build the airframe as
// material batches so that details and markings add triangles, not draw calls.
const chalk = 0xe9e7da, pearl = 0xfffdef, silver = 0xa4adb1, steel = 0x55626c
const carbon = 0x242a32, shadow = 0x10161d, alloy = 0x889399, gold = 0xff9610
const ion = 0x42dbff, hot = 0xe9ffff

// The grain is generated once and mipmapped. A fixed seed keeps the chipping
// in the same places when the ship is rebuilt, even in a different sector.
function makeGrain() {
  const n = 256, data = new Uint8Array(n*n*4)
  let seed = 12071
  function next() {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  const random = Float32Array.from({length:n*n}, next)
  const at = (x,y) => random[(y&255)*n+(x&255)]
  function noise(x,y) {
    let a=x|0, b=y|0, u=x-a, v=y-b
    u *= u*(3-2*u)
    v *= v*(3-2*v)
    return (at(a,b)*(1-u)+at(a+1,b)*u)*(1-v)+(at(a,b+1)*(1-u)+at(a+1,b+1)*u)*v
  }
  for (let i=0;i<n*n;i++) {
    const x=i%256, y=i>>8
    // Fine patina, mottling at three scales, marks along the direction of
    // travel, then hairline scratches in a separate mask.
    data[4*i] = random[i]*255
    data[4*i+1] = 255*(noise(x/32,y/32)*.45+noise(x/8,y/8)*.33+noise(x/2,y/2)*.22)
    data[4*i+2] = 255*(.64*noise(x/2,y/32)+.36*noise(x,y/8))
  }
  for (let i=0;i<960;i++) {
    const a = next()*256, b=next()*256, length=3+next()**3*34, slope=next()-.5
    for (let j=0;j<length;j++) {
      const index=(((b+j)&255)*n+((a+j*slope)&255))*4+3
      data[index]=Math.max(data[index],(1-j/length)*(90+165*next()))
    }
  }
  const map = new THREE.DataTexture(data,n,n)
  map.generateMipmaps = true
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.magFilter = THREE.LinearFilter
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.needsUpdate = true
  return map
}

// One analytic disc supplies the moving atmospheric reflection for both the
// glazing and the hull without a cubemap capture or a screen-space pass.
function reflectionUniforms() {
  return {
    bodyDisc:{value:new THREE.Vector4(-.63,-.68,-.38,.53)},
    planetLight:{value:new THREE.Color(0x529eef)},
    ionLight:{value:0}
  }
}

function weatherHull(material, heatUniform, craft = getCraft(), reflection=reflectionUniforms()) {
  const grain = makeGrain()
  material.customProgramCacheKey = () => 'arclight-fuselage-v4'
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms,reflection)
    const skin = getPBRTexturesSync()
    shader.uniforms.uSkinColor = { value: skin.shipSkinAlbedo }
    shader.uniforms.uSkinDetail = { value: skin.shipSkinNrm }
    shader.uniforms.grain = { value: grain }
    shader.uniforms.nozzleHeat = heatUniform
    shader.uniforms.driveMount = { value: new THREE.Vector4(...craft.drive) }
    shader.vertexShader = `
      attribute vec4 edgeDistance;
      varying vec4 gap;
      varying vec3 hull;
      varying vec2 sheet;
      varying vec3 skinU;
      varying vec3 skinV;
    ` + shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      gap = edgeDistance;
      hull = position;
      vec3 n = abs(normal);
      sheet = n.z>max(n.x,n.y) ? position.xy : n.x>n.y ? position.yz : position.xz;
      skinU = n.x > max(n.y,n.z) ? normalMatrix[1] : normalMatrix[0];
      skinV = n.z > max(n.x,n.y) ? normalMatrix[1] : normalMatrix[2];
    `)
    shader.fragmentShader = `
      uniform sampler2D grain;
      uniform sampler2D uSkinColor;
      uniform sampler2D uSkinDetail;
      varying vec3 skinU;
      varying vec3 skinV;
      uniform float nozzleHeat;
      uniform vec4 bodyDisc;
      uniform vec3 planetLight;
      uniform float ionLight;
      uniform vec4 driveMount;
      varying vec4 gap;
      varying vec3 hull;
      varying vec2 sheet;
    ` + shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec4 patina = texture2D(grain,sheet*.198);
      vec4 marks = texture2D(grain,sheet*.572+vec2(.37,.63));
      float x = abs(hull.x);
      float height = hull.y;
      float aft = hull.z - driveMount.y + 5.57;
      float collarX = abs(x-driveMount.x) * 1.33 / driveMount.z;
      float d = min(min(gap.x,gap.y),min(gap.z,gap.w));
      float aa = clamp(fwidth(d),.006,.09);
      float span = min(gap.x+gap.z,gap.y+gap.w);
      float plate = smoothstep(.08,.34,span);
      float bolt = length(min(gap.xy,gap.zw)-vec2(.087));
      float screw = smoothstep(.32,.58,span)*(1.-smoothstep(.008,.034+aa*.38,bolt));
      float enamel = smoothstep(.088,.55,diffuseColor.r);
      // One 3.6 m sheet spans several riveted panels. Leave the painted
      // stripes, thin trim and silhouette clean when seen from a distance.
      vec2 skinUV = sheet / 3.6 + vec2(.50,.42);
      vec3 plating = texture2D(uSkinColor,skinUV).rgb;
      vec3 skinDetail = texture2D(uSkinDetail,skinUV).rgb;
      float skinMask = plate * (1.-smoothstep(.085,.39,length(fwidth(sheet))));
      float coating = dot(plating,vec3(.2126,.7152,.0722));
      float cavities = 1.-smoothstep(.33,.72,skinDetail.b);
      float relief = clamp((coating-.14)*1.35 - .36*cavities,-.47,.22);
      diffuseColor.rgb *= 1. + skinMask * relief * mix(.86,.54,enamel);
      float rim = (1.-smoothstep(.001,.021+aa,d))*plate;
      float seam = exp(-d*15.)*plate;
      float stain = patina.g*.62+marks.g*.38;
      float chip = smoothstep(.58,.795,.46*patina.r+.54*patina.g+rim*.35);
      float scuff = clamp(.51*chip*rim+.58*patina.a+.36*marks.a,0.,1.);
      // Scorched ceramic nearest the nozzles, with cooler shadow falling
      // across the narrow liner between each intake and the crew module.
      float soot = smoothstep(2.84,5.02,aft)*(1.-smoothstep(1.03,1.72,collarX));
      float recess = (1.-smoothstep(.04,.8,abs(x-1.836)))*(1.-smoothstep(.38,1.55,height));
      float dirt = .92+.68*(stain-.5)+.31*(patina.b-.5)+.19*(patina.r-.5);
      dirt *= 1.-.46*recess;
      dirt *= 1.-soot*(.23+.36*patina.b);
      dirt *= 1.-seam*(.54+.28*stain);
      dirt *= 1.-.83*screw;
      diffuseColor.rgb *= clamp(dirt,.15,1.12);
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.107,.128,.154),scuff*enamel);
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor = clamp(roughnessFactor + .18*soot + .11*seam
        + skinMask*(.22*cavities-.21*coating) - .11*scuff, .24, .84);
    `).replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      metalnessFactor = mix(.46,.12,enamel) + .25*scuff;
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec2 skinXY = (skinDetail.rg*2.-1.)*vec2(1.,-1.);
      vec3 skinDelta = skinU*skinXY.x + skinV*skinXY.y;
      normal = normalize(normal + (skinDelta-normal*dot(normal,skinDelta))*skinMask*.92);
    `).replace('#include <opaque_fragment>',`
      vec3 v = normalize(vViewPosition);
      vec3 r = inverseTransformDirection(reflect(-v,normal),viewMatrix);
      float grazing = 1.-clamp(dot(v,normal),0.,1.);
      float fresnel = grazing*grazing*grazing;
      float horizon = dot(r,bodyDisc.xyz)-bodyDisc.w;
      float sky = smoothstep(-.18,.16,horizon);
      float strip = 1.-smoothstep(.0,.065+.18*roughnessFactor,abs(horizon));
      float glint = (rim*(.009+.088*chip)+.11*scuff)*(.58+.42*enamel)+screw*.015;
      vec3 halo = mix(planetLight,vec3(.94,.98,1.),.38);
      outgoingLight += (planetLight*sky*.47+halo*strip)*(.044+.225*fresnel)*(1.-.48*enamel);
      // Bare bevels catch a narrow moving line of sky even when the
      // surrounding ceramic is in shade. Reuse the existing panel mask.
      float bevel = rim*(1.-seam*.63)*(.42+.58*chip);
      outgoingLight += vec3(.84,.93,1.)*glint*(1.04+.56*sky);
      outgoingLight += halo*(.19*bevel+.066*fresnel*(.34+enamel));
      outgoingLight += planetLight*strip*fresnel*.13;
      // Spill onto the nozzle liner, falling off in metres from each outlet.
      vec2 nozzleLocal = vec2(collarX,height/driveMount.w);
      float exhaust = smoothstep(4.22,5.66,aft) * (1.-smoothstep(.83,1.73,length(nozzleLocal)));
      outgoingLight += vec3(.021,.45,.95)*exhaust*(.11+ionLight*.57)*(.6+rim*.65);
      // Subtle titanium nozzle collar blackbody thermal glow under sustained boost.
      if (nozzleHeat > 0.005) {
        float collarMask = smoothstep(4.74, 5.46, aft) * (1. - smoothstep(1.06, 1.44, collarX));
        float lipHot = smoothstep(5.26, 5.56, aft);
        vec3 blackbody = mix(vec3(.92, .19, .03), vec3(1.52, .72, .22), clamp(nozzleHeat * .8 + lipHot * .4, 0., 1.));
        outgoingLight += blackbody * nozzleHeat * collarMask * (.48 + .52 * lipHot) * (.75 + .25 * rim);
      }
      #include <opaque_fragment>
    `)
  }
  material.addEventListener('dispose',()=>grain.dispose())
}

function glazeCanopy(material, reflection=reflectionUniforms()) {
  material.customProgramCacheKey = () => 'arclight-canopy'
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms,reflection)
    shader.fragmentShader = 'uniform vec4 bodyDisc; uniform vec3 planetLight;\n' + shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 v = normalize(vViewPosition);
      vec3 r = inverseTransformDirection(reflect(-v,normal),viewMatrix);
      float sky = dot(r,bodyDisc.xyz);
      float limb = bodyDisc.w;
      float air = exp(-abs(sky-limb)*23.);
      float sea = smoothstep(limb-.04,limb+.06,sky);
      float fresnel = 1.-clamp(dot(v,normal),0.,1.);
      fresnel *= fresnel;
      outgoingLight = outgoingLight*.57+(.31+fresnel)*(.38*sea*planetLight+mix(planetLight,vec3(1.),.45)*air);
      outgoingLight += vec3(.43,.66,.86)*fresnel*.38 + vec3(.36,.58,.76)*air*.18;
      #include <opaque_fragment>
    `)
  }
}

function airframe(heatUniform) {
  const finish = [
    new THREE.MeshStandardMaterial({ roughness: .46, metalness: .12, envMapIntensity: .78 }),
    new THREE.MeshPhongMaterial({ specular: 0x96c2d9, shininess: 78, emissive: 0x041120 }),
    new THREE.MeshBasicMaterial({ toneMapped: false })
  ]
  weatherHull(finish[0], heatUniform)
  glazeCanopy(finish[1])
  const batches = finish.map(() => ({ xyz: [], rgb: [], edge: [] }))
  const paint = new THREE.Color()
  let side = 1
  function face(points, color, material = 0, shade = 1) {
    const batch = batches[material]
    paint.setHex(color).multiplyScalar(shade)
    // Distances to the four *outer* edges of each plate. Keep the diagonal
    // that splits a quad into two triangles invisible to the wear shader.
    const margins = material===0 && points.length===4 ? points.map((p,i) =>
      points.map((q,j) => {
        if (i===j || i===(j+1)%4) return 0
        const b=points[(j+1)%4]
        const dx=b[0]-q[0],dy=b[1]-q[1],dz=b[2]-q[2]
        const x=p[0]-q[0],y=p[1]-q[1],z=p[2]-q[2]
        return Math.hypot(y*dz-z*dy,z*dx-x*dz,x*dy-y*dx)/(Math.hypot(dx,dy,dz)||1)
      })
    ) : null
    function vertex(i) {
      const p = points[i]
      if (material===0) batch.edge.push(...(margins ? margins[i] : [1,1,1,1]))
      batch.xyz.push(p[0] * side, p[1], p[2])
      // Bake the falloff at the roots of the nacelles and winglets into
      // the vertices. It stays anchored to the hull during long rolls.
      const x = Math.abs(p[0]), y = p[1], z = p[2]
      const root = Math.max(0, 1-Math.abs(x-1.88)/.97) * Math.max(0, 1.39-y)
      const seam = Math.max(0, 1-Math.abs(x-4.97)/.91) * Math.max(0, 1.46-y)
      const cavity = material === 0 ? Math.min(.72, .63*root+.54*seam) : 0
      const ao = material === 0 ? (1-cavity)*Math.min(1,.784+y*.156) : 1
      const reflected = material === 0 ? Math.max(0,z-4.5)*Math.max(0,1.4-Math.collarX) : 0
      batch.rgb.push(paint.r*ao, paint.g*ao+.039*reflected, paint.b*ao+.11*reflected)
    }
    for (let i = 2; i < points.length; i++) {
      vertex(0)
      vertex(side > 0 ? i - 1 : i)
      vertex(side > 0 ? i : i - 1)
    }
  }

  // A station is [Z, centre X, half-width, floor, roof]. Connecting octagons
  // gives long uninterrupted hard edges even across a tapered section.
  function station([z, x, w, b, t], cut = .24) {
    const u = w * cut, v = (t - b) * cut * .86
    return [[x-w+u,b,z],[x+w-u,b,z],[x+w,b+v,z],[x+w,t-v,z],
      [x+w-u,t,z],[x-w+u,t,z],[x-w,t-v,z],[x-w,b+v,z]]
  }
  function join(a, b, color, material = 0) {
    const ao = [.44, .59, .79, 1, 1, .94, .73, .54]
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8
      face([a[i], a[j], b[j], b[i]], Array.isArray(color) ? color[i] : color, material, material === 2 ? 1 : ao[i])
    }
  }
  function loft(sections, color, cut = .24, material = 0) {
    const rings = sections.map(s => station(s, cut))
    for (let i = 1; i < rings.length; i++) join(rings[i-1], rings[i], color, material)
    const end = Array.isArray(color) ? color[2] : color
    face(rings[0].reverse(), end, material, .67)
    face(rings.at(-1), end, material, material === 2 ? 1 : .86)
  }
  const level = (y, x, z) => typeof y === 'function' ? y(x, z) : y
  const area = points => points.reduce((sum, [x,z], i) => {
    const [u,v] = points[(i+1) % points.length]
    return sum + x*v - z*u
  }, 0)
  function marking(points, y, color, material = 0) {
    const top = points.map(([x,z]) => [x, level(y,x,z) + .008, z])
    face(area(points) > 0 ? top.reverse() : top, color, material)
  }
  function tile(x, z, w, d, y, color, material = 0) {
    marking([[x,z],[x,z+d],[x+w,z+d],[x+w,z]], y, color, material)
  }
  // Chamfered panels follow a plane that can slope along either axis.
  function panel(points, y, depth, color, inset = .05, rim = steel) {
    if (area(points) > 0) points = [...points].reverse()
    const cx = points.reduce((sum,p) => sum + p[0], 0) / points.length
    const cz = points.reduce((sum,p) => sum + p[1], 0) / points.length
    const upper = points.map(([x,z]) => {
      x += (cx-x)*inset
      z += (cz-z)*inset
      return [x, level(y,x,z), z]
    })
    const mid = points.map(([x,z]) => [x, level(y,x,z) - depth*.35, z])
    const base = points.map(([x,z]) => [x, level(y,x,z) - depth, z])
    face(upper, color)
    for (let i = 0; i < points.length; i++) {
      const j = (i+1) % points.length
      face([upper[j],upper[i],mid[i],mid[j]], color, 0, .8)
      face([mid[j],mid[i],base[i],base[j]], rim, 0, .8)
    }
    face(base.reverse(), rim, 0, .42)
  }

  // Pressurised spine, lower keel and overlapping fairings.
  loft([[-8,0,.22,-.06,.22],[-5.3,0,1.06,-.53,.82],[-2.7,0,1.62,-.89,1.19],
    [1.6,0,1.53,-1.06,1.05],[3.3,0,1.04,-.85,.47],[4.16,0,.52,-.33,.18]], carbon, .39)
  loft([[-8.09,0,.19,-.05,.19],[-7.85,0,.32,-.14,.29],[-5.16,0,1.04,-.59,.95],
    [-4.76,0,1.15,-.63,1.01]], chalk, .47)
  const prow = (u,z) => .29+.66*(z+7.85)/2.69
  marking([[-.122,-7.781],[.122,-7.781],[.261,-5.411],[-.261,-5.411]],prow,carbon)
  tile(-.057,-7.628,.114,1.64,(u,z)=>prow(u,z)+.01,gold)
  tile(-.145,-5.849,.29,.18,(u,z)=>prow(u,z)+.01,hot,2)
  loft([[-4.69,0,1.18,-.66,1.03],[-2.85,0,1.56,-.88,1.24],
    [.38,0,1.64,-.83,1.16],[1.09,0,1.43,-.78,1.02]], chalk, .39)
  loft([[-5.2,0,.32,.64,.965],[-3,0,.813,.85,1.69],[-1.7,0,.932,.88,1.91],
    [-.52,0,.824,.87,1.8],[.55,0,.697,.89,1.43]], shadow, .52)
  // A curved laminated canopy, split by two frame hoops.
  function arc(z, w, b, t) {
    return Array.from({length:17}, (_,i) => {
      const a = i*Math.PI/16
      return [w*Math.cos(a), b+(t-b)*Math.sin(a), z]
    })
  }
  const panes = [arc(-5.14,.35,.84,1.026),arc(-3,.955,1.06,1.981),arc(-2.35,1.027,1.102,2.118),
    arc(-1.72,1.09,1.137,2.201),arc(-1.658,1.09,1.135,2.197),arc(-.673,1.002,1.088,2.094),
    arc(-.581,.99,1.068,2.071),arc(.333,.859,1.058,1.756)]
  for (let i=1; i<panes.length; i++) {
    const a = panes[i-1], b = panes[i], frame = i===4 || i===6
    for (let k=0; k<16; k++) {
      const band = Math.min(k,15-k)
      const tint = [0x101923,0x0a2131,0x0c2b3f,0x143146,0x15364d,0x1a3952,0x203e55,0x24445a][band]
      face([a[k],a[k+1],b[k+1],b[k]],frame ? carbon : tint,frame ? 0 : 1)
    }
  }
  loft([[.32,0,.85,.94,1.77],[.76,0,.73,.78,1.62],[1.96,0,.53,.68,1.135]], chalk, .54)
  const fairing = (x,z) => 1.62-.485*(z-.76)/1.2
  tile(-.15,.783,.3,.889,fairing,carbon)
  tile(-.092,.854,.184,.489,(x,z) => fairing(x,z)+.011,gold)
  tile(-.092,1.429,.184,.137,(x,z) => fairing(x,z)+.011,hot,2)
  loft([[1.08,0,1.25,-.71,.974],[2.03,0,1.15,-.63,1.04],[3.45,0,.73,-.48,.46]], steel, .41)
  loft([[2,0,.81,.17,1.094],[3.47,0,.55,.06,.45],[4.04,0,.39,-.17,.236]], chalk, .36)
  const cover = (x,z) => 1.094 - .644*(z-2)/1.47
  tile(-.305,2.13,.61,1.11,cover,shadow)
  for (let i = 0; i < 6; i++) tile(-.268,2.22+i*.175,.536,.061,(x,z) => cover(x,z)+.012,alloy)
  loft([[3.5,0,.49,-.37,.15],[4.26,0,.34,-.25,.094]], carbon, .32)
  loft([[4.26,0,.27,-.091,-.017],[4.285,0,.24,-.089,-.028]], 0xff491d, .23, 2)

  for (side of [1,-1]) {
    // Swept wings and their individual movable-looking trailing edge panels.
    const wing = x => -.06 + .109*x
    const skin = x => wing(x)+.085
    panel([[.57,-5.81],[1.5,-5.23],[7.38,1.73],[7.34,4.34],[4.32,3.1],[.71,2.95]],
      wing,.67,carbon,.033,carbon)
    panel([[1.24,-5.38],[1.55,-5.19],[7.3,1.65],[7.3,2.18],[1.4,-3.82]],x=>skin(x)-.036,.31,silver,.031)
    panel([[4.2,-1.96],[7.28,1.94],[7.23,4.25],[4.26,2.64]],skin,.275,chalk,.037)
    panel([[4.28,2.4],[6.62,3.72],[6.68,4.18],[4.41,3.52]],x => wing(x)+.024,.275,alloy,.04)
    panel([[4.3,2.72],[6.25,3.81],[6.27,4.24],[4.35,3.74]],x => wing(x)+.08,.23,chalk)
    marking([[6.28,.83],[6.86,1.57],[6.86,3.96],[6.28,3.66]],skin,gold)
    marking([[6.09,.61],[6.19,.74],[6.19,3.61],[6.09,3.55]],skin,carbon)
    marking([[5.97,2.55],[7.08,3.19],[7.08,3.23],[5.97,2.59]],x=>skin(x)+.014,steel)
    for (let i=0; i<4; i++) tile(6.97,2.12+i*.14,.158,.071,skin,carbon)
    loft([[1.36,7.21,.07,.42,.71],[1.99,7.27,.19,.26,.87],[4.24,7.27,.17,.28,.82],
      [4.76,7.26,.094,.45,.64]], carbon)
    loft([[1.88,7.26,.15,.46,.85],[3.49,7.27,.2,.47,.91],[3.68,7.27,.19,.47,.87]],chalk)
    loft([[3.73,7.27,.193,.46,.88],[4.21,7.27,.17,.46,.85]],gold)
    loft([[4.24,7.27,.144,.589,.828],[4.49,7.265,.126,.56,.749]],side>0 ? 0x73ffe4 : 0xff4723,.23,2)

    // Wing roots, structural longerons and exposed heat exchangers.
    loft([[-5.36,1.06,.16,-.22,.52],[-2.61,1.98,.98,-.56,.65],
      [1.45,2.04,1.21,-.85,.57],[3.57,2.07,.94,-.65,.32]],carbon)
    loft([[-4.77,1.065,.22,.02,.76],[-2.37,1.437,.39,-.15,1.181],
      [.82,1.388,.404,-.18,1.147],[1.57,1.27,.285,.18,1.007]],pearl,.42)
    loft([[-4.62,1.16,.126,.48,.755],[-2.48,1.58,.15,.81,1.186],
      [.44,1.586,.114,.88,1.17]],gold,.28)
    loft([[.49,1.6,.127,.81,1.131],[1.63,1.42,.16,.45,.994],
      [2.7,1.109,.129,.22,.771],[3.69,.791,.093,.04,.335]],chalk)
    loft([[-1.47,1.94,.24,-.37,.64],[3.63,1.88,.42,-.52,.48]],shadow)
    for (let j=0; j<8; j++) {
      const z = 1.64 + j*.256, y = .79 - j*.038
      loft([[z,1.878,.37,.31,y],[z+.123,1.873,.34,.25,y-.034]],j%3?steel:alloy,.32)
    }
    loft([[2.97,1.62,.183,-.53,.28],[3.68,1.62,.182,-.39,.25]],steel)
    for(let j=0;j<3;j++) {
      const x = 1.37+j*.25
      loft([[3.53,x,.097,-.37,.2],[3.781,x,.092,-.32,.141]],carbon)
      loft([[3.78,x,.041,-.206,.052],[3.81,x,.031,-.18,.04]], j===1 ? hot : ion,.24,2)
    }

    nacelle()
    fin()
  }

  function nacelle() {
    // The lower shell shows through the separation between the upper plates.
    const x = 3.43
    loft([[-3.69,2.72,.48,-.29,.53],[-1.61,3.17,1.13,-.76,.99],
      [.45,x,1.36,-1.014,1.18],[3.83,x,1.41,-1.057,1.036],[4.93,x,1.31,-.99,.898]],carbon)
    loft([[-3.71,2.74,.43,-.18,.62],[-2.79,2.96,.79,-.39,.86],[-1.64,3.17,1.175,-.72,1.103],
      [-.73,3.306,1.298,-.79,1.193]],chalk)
    // Flush inspection lamps and inset louvres in the forward radiators.
    loft([[-3.758,2.74,.334,-.094,.498],[-3.694,2.74,.38,-.125,.536]],carbon)
    loft([[-3.772,2.74,.268,.317,.407],[-3.75,2.74,.291,.281,.439]],hot,.23,2)
    for (let i=0;i<3;i++) {
      const y=.184-.095*i
      loft([[-3.776,2.74,.238,y,y+.04],[-3.744,2.74,.264,y-.015,y+.056]],steel)
    }
    const frontRoof = (u,z)=>.86+.243*(z+2.79)/1.15
    marking([[2.694,-2.646],[3.33,-2.646],[3.588,-1.76],[2.854,-1.76]],frontRoof,carbon)
    for(let j=0;j<4;j++) {
      tile(2.795+j*.042,-2.552+j*.19,.51,.084,(u,z)=>frontRoof(u,z)+.015,steel)
    }
    tile(3.719,-1.485,.344,.635,(u,z)=>1.103+.09*(z+1.64)/.91,gold)
    loft([[-.667,3.31,1.302,-.815,1.19],[-.46,3.342,1.319,-.85,1.202]],gold)
    loft([[-.405,3.35,1.332,-.87,1.21],[.68,x,1.46,-1.02,1.315],
      [1.82,x,1.49,-1.09,1.347]],chalk)
    const forward = (u,z) => 1.21 + .105*(z+.405)/1.085
    tile(3.967,-.311,.389,.937,forward,gold)
    tile(2.776,-.311,.72,.106,forward,steel)
    tile(2.776,-.109,.48,.09,forward,steel)
    loft([[1.893,x,1.497,-1.091,1.353],[3.77,x,1.46,-1.068,1.101]],pearl)
    loft([[3.817,x,1.438,-1.05,1.076],[4.118,x,1.396,-1.025,.985]],silver)
    // Cooling inlets ahead of the service panels.
    const intake = (u,z) => 1.315+(z-.68)*.032/1.14
    marking([[2.654,.779],[3.785,.779],[3.617,1.651],[2.78,1.651]],intake,shadow)
    for (let j=0; j<4; j++) {
      tile(2.719+j*.027,.871+j*.179,.946-j*.054,.072,(u,z) => intake(u,z)+.022,alloy)
    }
    tile(3.967,.74,.389,1.021,intake,gold)
    const roof = (u,z) => 1.353-(z-1.893)*.252/1.877
    tile(3.967,1.919,.389,1.824,roof,gold)
    tile(3.866,1.919,.059,1.824,roof,carbon)
    tile(2.496,1.985,.053,1.582,roof,steel)
    for (let j=0; j<5; j++) tile(2.597+j*.119,3.49,.068,.114,roof,carbon)
    tile(3.335,3.49,.403,.101,roof,carbon)
    // Painted "07" and flight insignia. Shapes follow the slanted roof.
    if (side > 0) {
      tile(2.701,2.154,.113,1.105,roof,carbon)
      tile(3.051,2.154,.113,1.105,roof,carbon)
      tile(2.814,2.154,.237,.158,roof,carbon)
      tile(2.814,3.101,.237,.158,roof,carbon)
      tile(3.261,2.154,.49,.158,roof,carbon)
      marking([[3.621,2.312],[3.751,2.312],[3.475,3.259],[3.344,3.259]],roof,carbon)
    } else {
      marking([[2.674,3.265],[3.032,2.15],[3.247,2.15],[2.89,3.265]],roof,carbon)
      marking([[3.016,3.265],[3.374,2.15],[3.589,2.15],[3.232,3.265]],roof,carbon)
      marking([[3.372,3.265],[3.55,2.702],[3.766,3.265]],roof,gold)
    }
    // Replaceable graphite collar, titanium shroud, then inset light baffles.
    loft([[4.114,x,1.282,-.911,.842],[5.027,x,1.22,-.831,.726]],shadow)
    for (let i=-1; i<=1; i+=2) {
      const p=x+i*1.366
      loft([[3.457,p,.079,-.378,.646],[4.207,p,.098,-.312,.546],
        [4.743,p,.067,-.185,.318]],carbon)
      loft([[3.581,p,.102,-.223,.568],[4.071,p,.119,-.191,.498]],silver)
      loft([[4.113,p,.108,-.167,.449],[4.305,p,.097,-.125,.368]],gold)
    }
    for (let i=0;i<3;i++) {
      const z = 4.18+i*.207, w = 1.347-.016*i
      loft([[z,x,w,-.961,.917],[z+.101,x,w-.023,-.945,.892]], i===0 ? steel : carbon)
    }
    for (let i=0;i<5;i++) {
      const p = x+(i-2)*.392
      loft([[4.03,p,.093,.804,1.028],[4.704,p,.076,.77,.935]],i===2 ? steel : alloy)
      tile(p-.039,4.194,.078,.263,(u,z)=>1.028-.093*(z-4.03)/.674,shadow)
    }
    const collar = station([4.833,x,1.257,-.884,.793])
    const edge = station([5.476,x,1.33,-.942,.854])
    join(collar,edge,[carbon,steel,carbon,alloy,steel,alloy,carbon,steel])
    const bevel = station([5.569,x,1.249,-.86,.77])
    const rim = station([5.569,x,1.138,-.73,.638])
    const throat = station([5.284,x,1.065,-.636,.547])
    join(edge,bevel,silver)
    join(bevel,rim,carbon)
    join(rim,throat,[0x2176a4,0x35afe9,0x155886,0x155688,0x174461,0x135689,0x155886,0x35afe9],2)
    face(throat,0x073467,2)
    for (let i=0;i<3;i++) {
      const y = -.419+i*.383, w = i===1 ? 1.03 : .911
      loft([[5.294,x,w,y-.154,y+.154],[5.392,x,w-.034,y-.139,y+.139]],ion,.135,2)
      loft([[5.393,x,w-.052,y-.095,y+.095],[5.409,x,w-.081,y-.083,y+.083]],hot,.117,2)
      for (const offset of [-.57,0,.57]) {
        loft([[5.412,x+offset,.023,y-.118,y+.118],[5.43,x+offset,.017,y-.096,y+.096]],0x32bdef,.22,2)
      }
    }
    for (let i=0;i<7;i++) {
      const p = x+(i-3)*.279
      loft([[4.91,p,.112,.747,.828],[5.53,p,.101,.722,.903]],i%3===0 ? silver : carbon)
      loft([[4.91,p,.112,-.944,-.741],[5.53,p,.103,-.977,-.842]],steel)
    }
  }

  function fin() {
    // Canted stabilisers with a full-height contrasting rudder and cap.
    const section = (points, width, color) => {
      if (area(points)<0) points = [...points].reverse()
      const wall = sign => points.map(([y,z]) => [4.279+.704*y+width*sign, y, z])
      const a = wall(1), b = wall(-1)
      face(a,color)
      for (let i=0; i<a.length; i++) {
        const j = (i+1) % a.length
        face([a[j],a[i],b[i],b[j]],color,0,.75)
      }
      face(b.reverse(),color)
    }
    section([[.298,.624],[2.519,3.656],[2.519,4.535],[.298,3.936]],.091,carbon)
    section([[.42,.783],[2.276,3.32],[2.276,3.838],[.42,2.884]],.115,chalk)
    section([[.589,3.034],[2.267,3.956],[2.267,4.431],[.589,3.912]],.107,steel)
    section([[2.31,3.351],[2.55,3.669],[2.55,4.572],[2.31,4.502]],.116,gold)
    section([[.55,1.23],[1.069,1.949],[1.069,2.416],[.55,2.106]],.126,gold)
    loft([[1.445,4.86,.11,.359,.764],[2.74,4.927,.226,.351,.849],
      [4.156,4.946,.146,.415,.665]],chalk)
  }

  return batches.map(({xyz, rgb, edge}, i) => {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3))
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(rgb, 3))
    if (edge.length) geometry.setAttribute('edgeDistance', new THREE.Float32BufferAttribute(edge,4))
    geometry.computeVertexNormals()
    if (i===1) {
      // Smooth only the laminated glass. Its rubber frame and the rest of
      // the hull intentionally retain the planar normals of their panels.
      const attr = geometry.attributes.normal, vectors = new Map(), keys = []
      for (let j=0; j<attr.count; j++) {
        const key = xyz.slice(j*3,j*3+3).join(',')
        if (!vectors.has(key)) vectors.set(key,new THREE.Vector3())
        keys.push(key)
        vectors.get(key).add(new THREE.Vector3().fromBufferAttribute(attr,j))
      }
      keys.forEach((key,j)=>{
        const n = vectors.get(key).normalize()
        attr.setXYZ(j,n.x,n.y,n.z)
      })
    }
    finish[i].vertexColors = true
    const mesh = new THREE.Mesh(geometry, finish[i])
    mesh.name = ['Ceramic & titanium', 'Canopy', 'Running lights'][i]
    return mesh
  })
}

// Helper for batched GPU-articulated hardware (airbrake petals & 3-strut landing gear).
function createHardwareBuilder() {
  const pos = []
  const col = []
  const piv = []
  const axisAngle = []
  const slideAttr = []
  const extra = []
  const cTmp = new THREE.Color()

  function face(pts, hex, pivot, axis, maxAngle, extraVal = 0, shade = 1, slide = [0, 0, 0]) {
    cTmp.setHex(hex).multiplyScalar(shade)
    for (let i = 2; i < pts.length; i++) {
      for (const p of [pts[0], pts[i - 1], pts[i]]) {
        pos.push(p[0], p[1], p[2])
        col.push(cTmp.r, cTmp.g, cTmp.b)
        piv.push(pivot[0], pivot[1], pivot[2])
        axisAngle.push(axis[0], axis[1], axis[2], maxAngle)
        slideAttr.push(slide[0], slide[1], slide[2])
        extra.push(extraVal)
      }
    }
  }

  function box(cx, cy, cz, sx, sy, sz, hex, pivot, axis, maxAngle, extraVal = 0, topHex = hex, botHex = hex, slide = [0, 0, 0]) {
    const hx = sx * .5, hy = sy * .5, hz = sz * .5
    const x0 = cx - hx, x1 = cx + hx, y0 = cy - hy, y1 = cy + hy, z0 = cz - hz, z1 = cz + hz
    face([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], topHex, pivot, axis, maxAngle, extraVal, 1.0, slide)
    face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], botHex, pivot, axis, maxAngle, extraVal, .68, slide)
    face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], hex, pivot, axis, maxAngle, extraVal, .88, slide)
    face([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], hex, pivot, axis, maxAngle, extraVal, .76, slide)
    face([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], hex, pivot, axis, maxAngle, extraVal, .84, slide)
    face([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], hex, pivot, axis, maxAngle, extraVal, .78, slide)
  }

  function finish(material) {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    geo.setAttribute('aPivot', new THREE.Float32BufferAttribute(piv, 3))
    geo.setAttribute('aAxisAngle', new THREE.Float32BufferAttribute(axisAngle, 4))
    geo.setAttribute('aSlide', new THREE.Float32BufferAttribute(slideAttr, 3))
    geo.setAttribute('aExtra', new THREE.Float32BufferAttribute(extra, 1))
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
    return new THREE.Mesh(geo, material)
  }

  return { face, box, finish }
}

/**
 * Physically seated 2-stage aerospace thrust-reverser assembly integrated flush into both twin ion nacelles:
 *  - Always physically mounted (zero visible-toggle pop-in/pop-out) in craft-cohesive dark titanium-graphite armor.
 *  - Stowed (`airbrake === 0`): sleek chamfered deflector sleeves sit flush along the nacelle housing, while
 *    hydraulic actuator rods and glowing ceramic deflector liners remain occluded inside the shroud cavity.
 *  - Stage 1 (0..0.52): Flush cowl sleeves glide smoothly aft (+0.82 m) along extending chrome actuator rods.
 *  - Stage 2 (0.24..1.0): Upper & lower clamshell buckets pivot smoothly +/-50 deg inward to cup and choke the
 *    ion exhaust stream while flush dorsal & outboard cascade louver doors hinge open +30 deg, revealing
 *    recessed plasma deflector vanes and forward-angled spill fans.
 */
function buildAirbrakes(airbrakeUniform, brakeLoadUniform, heatUniform, craft) {
  const b = createHardwareBuilder()
  const xAxis = [1, 0, 0]
  const yAxis = [0, 1, 0]
  const zeroPivot = [0, 0, 0]

  // Craft-cohesive aerospace titanium-graphite finish with subtle per-hull accent trim (no jarring tan blocks).
  const gunmetal = 0x3b434f
  const titanium = 0x56606e
  const darkSteel = 0x262c35
  const chromeRod = 0x9aa6b5
  const accentHex = new THREE.Color(craft?.tint || "#ffb849")
    .lerp(new THREE.Color(0x28303b), 0.34)
    .getHex()
  const linerBase = 0x1e242c

  for (const s of [1, -1]) {
    const nx = 3.43 * s

    // 1. UPPER FLUSH-SEATED TARGET CLAMSHELL SLEEVE (stows flush on nacelle top, slides aft +0.82 m, cups +50 deg)
    const topPivot = [nx, 0.80, 5.14]
    const topSlide = [0, -0.14, 0.82]
    // Tapered low-profile outer titanium-graphite cowl sleeve + chamfered crown spine
    b.box(nx, 0.835, 4.96, 2.04, 0.068, 0.78, gunmetal, topPivot, xAxis, 0.88, 0, titanium, darkSteel, topSlide)
    b.box(nx, 0.875, 4.94, 1.56, 0.036, 0.70, darkSteel, topPivot, xAxis, 0.88, 0, gunmetal, darkSteel, topSlide)
    for (const dx of [-0.68, 0, 0.68]) {
      b.box(nx + dx, 0.892, 4.96, 0.11, 0.036, 0.68, darkSteel, topPivot, xAxis, 0.88, 0, titanium, darkSteel, topSlide)
    }
    // Subtle craft-matched trailing lip trim (flush beveled edge)
    b.box(nx, 0.862, 5.30, 1.92, 0.034, 0.11, accentHex, topPivot, xAxis, 0.88, 0, accentHex, darkSteel, topSlide)
    // Slim forged side trunnion hinge arms tucked flush along nozzle flanks
    for (const sideArm of [-1.08, 1.08]) {
      b.box(nx + sideArm, 0.56, 5.06, 0.085, 0.46, 0.36, darkSteel, topPivot, xAxis, 0.88, 0, gunmetal, darkSteel, topSlide)
    }
    // Recessed inner ceramic plasma-deflector liner (extraVal = 1.0 — occluded under cowl when stowed)
    b.box(nx, 0.785, 4.96, 1.84, 0.038, 0.68, linerBase, topPivot, xAxis, 0.88, 1.0, linerBase, accentHex, topSlide)

    // 2. LOWER FLUSH-SEATED TARGET CLAMSHELL SLEEVE (mirror: slides aft +0.82 m, cups -50 deg upward)
    const botPivot = [nx, -0.87, 5.14]
    const botSlide = [0, 0.14, 0.82]
    b.box(nx, -0.905, 4.96, 2.04, 0.068, 0.78, gunmetal, botPivot, xAxis, -0.88, 0, darkSteel, titanium, botSlide)
    b.box(nx, -0.945, 4.94, 1.56, 0.036, 0.70, darkSteel, botPivot, xAxis, -0.88, 0, darkSteel, gunmetal, botSlide)
    for (const dx of [-0.68, 0, 0.68]) {
      b.box(nx + dx, -0.962, 4.96, 0.11, 0.036, 0.68, darkSteel, botPivot, xAxis, -0.88, 0, darkSteel, titanium, botSlide)
    }
    b.box(nx, -0.932, 5.30, 1.92, 0.034, 0.11, accentHex, botPivot, xAxis, -0.88, 0, darkSteel, accentHex, botSlide)
    for (const sideArm of [-1.08, 1.08]) {
      b.box(nx + sideArm, -0.63, 5.06, 0.085, 0.46, 0.36, darkSteel, botPivot, xAxis, -0.88, 0, darkSteel, gunmetal, botSlide)
    }
    b.box(nx, -0.855, 4.96, 1.84, 0.038, 0.68, linerBase, botPivot, xAxis, -0.88, 1.0, accentHex, linerBase, botSlide)

    // 3. TELESCOPING CHROME HYDRAULIC ACTUATOR RODS (extraVal = 4.0)
    // Stowed completely inside nacelle flank sleeve (z = 4.02..4.98), gliding smoothly aft +0.82 m with trunnions.
    for (const sideArm of [-1.06, 1.06]) {
      b.box(nx + sideArm, 0.32, 4.50, 0.066, 0.066, 0.96, chromeRod, zeroPivot, xAxis, 0, 4.0, titanium, darkSteel, [0, 0, 0.82])
      b.box(nx + sideArm, -0.39, 4.50, 0.066, 0.066, 0.96, chromeRod, zeroPivot, xAxis, 0, 4.0, darkSteel, titanium, [0, 0, 0.82])
    }

    // 4. FLUSH DORSAL & OUTBOARD CASCADE REVERSER LOUVER DOORS (extraVal = 2.0) + RECESSED VANES (extraVal = 3.0)
    const dorsalPivot = [nx, 0.81, 3.92]
    b.box(nx, 0.832, 4.22, 1.62, 0.052, 0.56, gunmetal, dorsalPivot, xAxis, -0.52, 2.0, titanium, darkSteel)
    b.box(nx, 0.852, 4.44, 1.54, 0.026, 0.09, accentHex, dorsalPivot, xAxis, -0.52, 2.0, accentHex, darkSteel)
    for (let v = 0; v < 3; v++) {
      b.box(nx, 0.775, 4.05 + v * 0.145, 1.44, 0.034, 0.08, linerBase, zeroPivot, xAxis, 0, 3.0, ion, linerBase)
    }

    const sidePivot = [4.54 * s, -0.04, 3.98]
    b.box(4.565 * s, -0.04, 4.28, 0.056, 0.96, 0.58, gunmetal, sidePivot, yAxis, 0.52 * s, 2.0, titanium, darkSteel)
    b.box(4.585 * s, -0.04, 4.50, 0.028, 0.88, 0.09, accentHex, sidePivot, yAxis, 0.52 * s, 2.0, accentHex, darkSteel)
    for (let v = 0; v < 3; v++) {
      b.box(4.49 * s, -0.04, 4.10 + v * 0.145, 0.034, 0.80, 0.08, linerBase, zeroPivot, yAxis, 0, 3.0, ion, linerBase)
    }
  }

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.74,
    roughness: 0.30
  })
  mat.customProgramCacheKey = () => 'arclight-airbrake-v3'
  mat.onBeforeCompile = shader => {
    const skin = getPBRTexturesSync()
    shader.uniforms.uAirbrake = airbrakeUniform
    shader.uniforms.uBrakeLoad = brakeLoadUniform
    shader.uniforms.uHeat = heatUniform
    shader.uniforms.uSkinAlb = { value: skin.shipSkinAlbedo }
    shader.vertexShader = `
      uniform float uAirbrake;
      attribute vec3 aPivot;
      attribute vec4 aAxisAngle;
      attribute vec3 aSlide;
      attribute float aExtra;
      varying float vPartKind;
      varying vec2 vPanelUv;
      vec3 rotAround(vec3 v, vec3 axis, float a) {
        vec3 k = normalize(axis);
        float c = cos(a), s = sin(a);
        return v * c + cross(k, v) * s + k * dot(k, v) * (1.0 - c);
      }
      float computeAngle(float b, float extra, float maxA) {
        if (extra > 2.5) return 0.0;
        if (extra > 1.5) return smoothstep(0.14, 0.90, b) * maxA;
        return smoothstep(0.24, 1.0, b) * maxA;
      }
    ` + shader.vertexShader
      .replace('#include <beginnormal_vertex>', `
        #include <beginnormal_vertex>
        float angN = computeAngle(uAirbrake, aExtra, aAxisAngle.w);
        if (abs(angN) > 0.0001) {
          objectNormal = rotAround(objectNormal, aAxisAngle.xyz, angN);
        }
      `)
      .replace('#include <begin_vertex>', `
        #include <begin_vertex>
        vPartKind = aExtra;
        vPanelUv = position.xz * 0.35 + position.xy * 0.25;
        float slideT = smoothstep(0.0, 0.52, uAirbrake);
        float swingT = smoothstep(0.24, 1.0, uAirbrake);
        float angP = computeAngle(uAirbrake, aExtra, aAxisAngle.w);
        vec3 offset = vec3(aSlide.x * slideT, aSlide.y * swingT, aSlide.z * slideT);
        vec3 pLocal = transformed;
        if (abs(angP) > 0.0001) {
          pLocal = aPivot + rotAround(pLocal - aPivot, aAxisAngle.xyz, angP);
        }
        transformed = pLocal + offset;
      `)
    shader.fragmentShader = `
      uniform float uAirbrake;
      uniform float uBrakeLoad;
      uniform float uHeat;
      uniform sampler2D uSkinAlb;
      varying float vPartKind;
      varying vec2 vPanelUv;
    ` + shader.fragmentShader
      .replace('#include <color_fragment>', `
        #include <color_fragment>
        vec3 skinTex = texture2D(uSkinAlb, vPanelUv).rgb;
        float grain = dot(skinTex, vec3(0.2126, 0.7152, 0.0722));
        diffuseColor.rgb *= (0.86 + 0.26 * grain);
      `)
      .replace('#include <emissivemap_fragment>', `
        #include <emissivemap_fragment>
        float loadBoost = 0.55 + 1.05 * uBrakeLoad;
        float activeBrake = smoothstep(0.14, 0.55, uAirbrake);
        vec3 thermalSoak = vec3(1.15, 0.38, 0.08) * uHeat * activeBrake * 0.44;
        if (vPartKind > 0.5 && vPartKind < 1.5) {
          float glow = smoothstep(0.22, 0.92, uAirbrake) * loadBoost;
          vec3 plasmaBounce = mix(vec3(0.26, 0.84, 1.25), vec3(0.88, 0.99, 1.42), clamp(uBrakeLoad, 0.0, 1.0));
          vec3 heatEdge = vec3(1.18, 0.48, 0.12) * (0.34 * uBrakeLoad);
          totalEmissiveRadiance += (plasmaBounce + heatEdge) * glow * 1.24 + thermalSoak;
        }
        if (vPartKind > 2.5 && vPartKind < 3.5) {
          float ventGlow = smoothstep(0.18, 0.86, uAirbrake) * loadBoost;
          totalEmissiveRadiance += mix(vec3(0.22, 0.82, 1.32), vec3(0.95, 0.99, 1.48), uBrakeLoad) * ventGlow * 1.55 + thermalSoak;
        }
      `)
  }
  const mesh = b.finish(mat)
  // Transform both the vertex and its hinge so flush buckets stay seated on each craft's exact nacelle contour.
  const attrs = mesh.geometry.attributes
  const [spacing, tail, width, height] = craft.drive
  for (const a of [attrs.position, attrs.aPivot]) {
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i)
      a.setXYZ(i, Math.sign(x) * (spacing + (Math.abs(x)-3.43)*width/1.33),
        (a.getY(i)+.037)*height/.9-.037, a.getZ(i)+tail-5.57)
    }
  }
  attrs.aSlide.applyMatrix3(new THREE.Matrix3().set(1,0,0, 0,height/.9,0, 0,0,1))
  mesh.geometry.computeBoundingSphere()
  mesh.name = 'Thrust reverser clamshells & cascade vents'
  // Permanently seated flush on the twin nacelles (never pops in/out of visibility).
  mesh.visible = true
  return mesh
}

/**
 * Deployable 3-strut hydraulic landing gear (nose + port/starboard main gear) in ONE draw call.
 * Retracts completely invisible when stowed (`gear === 0`) and supports touchdown compression.
 */
function buildLandingGear(gearUniform, compressUniform, craft) {
  const b = createHardwareBuilder()

  const struts = [
    // Nose gear: folds aft cleanly into deep keel bay
    { x: 0, y: -0.56, z: -4.45, drop: 1.76, stowAngle: -1.54, padW: 0.72, padL: 0.92 },
    // Main port & starboard gear: fold forward into nacelle belly wells
    { x: -3.22, y: -0.94, z: 1.92, drop: 1.42, stowAngle: -1.52, padW: 0.88, padL: 1.12 },
    { x: 3.22, y: -0.94, z: 1.92, drop: 1.42, stowAngle: -1.52, padW: 0.88, padL: 1.12 }
  ]

  for (const st of struts) {
    if (st.x) {
      st.x = Math.sign(st.x)*craft.gear
      st.y = -Math.min(craft.drive[3]*.81,.99)
    }
    st.drop = 3.23 + st.y
    const piv = [st.x, st.y, st.z]
    const ax = [1, 0, 0]
    const upperLen = st.drop * 0.56
    const lowerLen = st.drop * 0.52
    // Upper carbon/steel shock housing & drag brace (aExtra = 0)
    b.box(st.x, st.y - upperLen * 0.5, st.z, 0.28, upperLen, 0.28, carbon, piv, ax, st.stowAngle, 0)
    b.box(st.x, st.y - upperLen * 0.42, st.z + (st.x === 0 ? 0.22 : -0.22), 0.14, upperLen * 0.78, 0.14, steel, piv, ax, st.stowAngle, 0)
    // Lower telescoping titanium oleo piston & articulated touchdown footpad (aExtra = 1)
    const footY = st.y - st.drop
    b.box(st.x, footY + lowerLen * 0.55, st.z, 0.16, lowerLen, 0.16, silver, piv, ax, st.stowAngle, 1)
    b.box(st.x, footY + 0.10, st.z, st.padW, 0.14, st.padL, carbon, piv, ax, st.stowAngle, 1, alloy, shadow)
    b.box(st.x, footY + 0.18, st.z, st.padW * 0.74, 0.08, st.padL * 0.74, gold, piv, ax, st.stowAngle, 1)
    // 2 flush pad-contact beacon LED blocks per footpad (aExtra = 2.0, +0 draw calls)
    for (const sx of [-1, 1]) {
      b.box(st.x + sx * (st.padW * 0.46), footY + 0.13, st.z, 0.11, 0.065, st.padL * 0.46, shadow, piv, ax, st.stowAngle, 2.0)
    }
  }

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.58,
    roughness: 0.38,
    envMapIntensity: 0.9
  })
  mat.customProgramCacheKey = () => 'arclight-gear-v2'
  mat.onBeforeCompile = shader => {
    shader.uniforms.uGear = gearUniform
    shader.uniforms.uCompress = compressUniform
    shader.vertexShader = `
      uniform float uGear;
      uniform float uCompress;
      attribute vec3 aPivot;
      attribute vec4 aAxisAngle;
      attribute float aExtra;
      varying float vGearPart;
      vec3 rotGear(vec3 v, vec3 k, float a) {
        float c = cos(a), s = sin(a);
        return v * c + cross(k, v) * s + k * dot(k, v) * (1.0 - c);
      }
    ` + shader.vertexShader
      .replace('#include <beginnormal_vertex>', `
        #include <beginnormal_vertex>
        float swing = (1.0 - smoothstep(0.0, 0.75, uGear)) * aAxisAngle.w;
        objectNormal = rotGear(objectNormal, aAxisAngle.xyz, swing);
      `)
      .replace('#include <begin_vertex>', `
        #include <begin_vertex>
        vGearPart = aExtra;
        float swingAng = (1.0 - smoothstep(0.0, 0.75, uGear)) * aAxisAngle.w;
        float tele = 1.0 - smoothstep(0.55, 1.0, uGear);
        vec3 rel = transformed - aPivot;
        // Retract lower oleo piston & pad beacons cleanly during fold, and compress hydraulically on touchdown.
        rel.y += step(0.5, aExtra) * (tele * 0.42 + uCompress * 0.34);
        transformed = aPivot + rotGear(rel, aAxisAngle.xyz, swingAng);
      `)
    shader.fragmentShader = `
      uniform float uGear;
      uniform float uCompress;
      varying float vGearPart;
    ` + shader.fragmentShader
      .replace('#include <emissivemap_fragment>', `
        #include <emissivemap_fragment>
        if (vGearPart > 1.5) {
          float locked = smoothstep(0.88, 0.94, uGear);
          float wow = smoothstep(0.05, 0.12, uCompress);
          vec3 transitAmber = vec3(1.55, 0.86, 0.14);
          vec3 downCyan = vec3(0.32, 1.32, 1.55);
          vec3 wowEmerald = vec3(0.18, 1.65, 0.72);
          vec3 ledCol = mix(transitAmber, downCyan, locked);
          ledCol = mix(ledCol, wowEmerald, wow * locked);
          totalEmissiveRadiance += ledCol * smoothstep(0.04, 0.18, uGear);
        }
      `)
  }

  const mesh = b.finish(mat)
  mesh.name = 'Landing gear'
  mesh.visible = false
  return mesh
}

/**
 * Volumetric depth-tested forward searchlight cone anchored at Arclight 07's prow housing.
 * Soft Fresnel edge fade eliminates hard geometric cone edges in docking bays & Shadow Basin.
 */
function buildSearchlight(headlightUniform, clockUniform) {
  const outer = new THREE.CylinderGeometry(0.32, 23.0, 148.0, 28, 6, true)
  const inner = new THREE.CylinderGeometry(0.18, 9.2, 108.0, 20, 4, true)
  // Orient cylinders pointing along -Z starting from origin, slightly pitched down (-3.2 deg)
  const orient = (geo, len, layerVal) => {
    geo.translate(0, -len * 0.5, 0)
    geo.rotateX(Math.PI * 0.5 - 0.056)
    const count = geo.attributes.position.count
    const layer = new Float32Array(count)
    layer.fill(layerVal)
    geo.setAttribute('aLayer', new THREE.BufferAttribute(layer, 1))
  }
  orient(outer, 148.0, 0.0)
  orient(inner, 108.0, 1.0)

  // Merge outer + inner into ONE draw call.
  const mergeGeo = new THREE.BufferGeometry()
  const pA = outer.attributes.position.array, pB = inner.attributes.position.array
  const nA = outer.attributes.normal.array, nB = inner.attributes.normal.array
  const uA = outer.attributes.uv.array, uB = inner.attributes.uv.array
  const lA = outer.attributes.aLayer.array, lB = inner.attributes.aLayer.array
  const iA = outer.index.array, iB = inner.index.array
  const vertOffset = pA.length / 3

  const pos = new Float32Array(pA.length + pB.length)
  pos.set(pA, 0); pos.set(pB, pA.length)
  const nrm = new Float32Array(nA.length + nB.length)
  nrm.set(nA, 0); nrm.set(nB, nA.length)
  const uv = new Float32Array(uA.length + uB.length)
  uv.set(uA, 0); uv.set(uB, uA.length)
  const lay = new Float32Array(lA.length + lB.length)
  lay.set(lA, 0); lay.set(lB, lA.length)
  const idx = new Uint32Array(iA.length + iB.length)
  idx.set(iA, 0)
  for (let k = 0; k < iB.length; k++) idx[iA.length + k] = iB[k] + vertOffset

  mergeGeo.setIndex(new THREE.BufferAttribute(idx, 1))
  mergeGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  mergeGeo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3))
  mergeGeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  mergeGeo.setAttribute('aLayer', new THREE.BufferAttribute(lay, 1))
  mergeGeo.computeBoundingSphere()

  outer.dispose()
  inner.dispose()

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false,
    uniforms: {
      uHeadlight: headlightUniform,
      uClock: clockUniform
    },
    vertexShader: `
      attribute float aLayer;
      varying vec2 vUv;
      varying float vLayer;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vLayer = aLayer;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uHeadlight;
      uniform float uClock;
      varying vec2 vUv;
      varying float vLayer;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        // vUv.y = 1.0 at prow lamp housing, 0.0 at far cone tip.
        float along = 1.0 - vUv.y;
        float ndv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
        float softEdge = pow(ndv, mix(2.1, 1.55, vLayer));
        float axialFade = pow(clamp(1.0 - along, 0.0, 1.0), 1.85) * smoothstep(0.0, 0.06, along);
        float dust = 0.88 + 0.12 * sin(along * 26.0 - uClock * 2.4 + vUv.x * 12.566);
        vec3 beamCol = mix(vec3(0.56, 0.84, 1.0), vec3(0.95, 0.99, 1.0), vLayer * 0.65 + (1.0 - along) * 0.35);
        float strength = mix(0.18, 0.34, vLayer);
        float alpha = softEdge * axialFade * dust * strength * uHeadlight;
        if (alpha < 0.003) discard;
        gl_FragColor = vec4(beamCol * alpha, alpha);
      }
    `
  })

  const mesh = new THREE.Mesh(mergeGeo, mat)
  mesh.name = 'Forward searchlight'
  mesh.position.set(0, -0.22, -7.88)
  mesh.visible = false
  return mesh
}

// 12 directional RCS thruster mounts positioned at nose, wingtip & nacelle quads.
const RCS_MOUNTS = [
  // 0..3: Nose quad (pitch & yaw & translation)
  { pos: [0, 0.94, -5.65], dir: [0, 1, 0] },      // 0: nose dorsal (+Y)
  { pos: [0, -0.56, -5.65], dir: [0, -1, 0] },    // 1: nose ventral (-Y)
  { pos: [0.98, 0.18, -5.65], dir: [1, 0, 0] },   // 2: nose starboard (+X)
  { pos: [-0.98, 0.18, -5.65], dir: [-1, 0, 0] }, // 3: nose port (-X)
  // 4..7: Wingtip quad (roll & vertical heave)
  { pos: [7.26, 0.91, 2.95], dir: [0, 1, 0] },    // 4: stbd wingtip dorsal (+Y)
  { pos: [7.26, 0.26, 2.95], dir: [0, -1, 0] },   // 5: stbd wingtip ventral (-Y)
  { pos: [-7.26, 0.91, 2.95], dir: [0, 1, 0] },   // 6: port wingtip dorsal (+Y)
  { pos: [-7.26, 0.26, 2.95], dir: [0, -1, 0] },  // 7: port wingtip ventral (-Y)
  // 8..11: Aft lateral & forward retro-brake quad
  { pos: [4.84, 0.12, 3.62], dir: [1, 0, 0] },    // 8: aft stbd lateral (+X)
  { pos: [-4.84, 0.12, 3.62], dir: [-1, 0, 0] },  // 9: aft port lateral (-X)
  { pos: [2.74, 0.18, -3.76], dir: [0, 0, -1] },  // 10: forward stbd retro (-Z)
  { pos: [-2.74, 0.18, -3.76], dir: [0, 0, -1] }  // 11: forward port retro (-Z)
]

function propulsion(craft) {
  const [spacing, tail, width, height] = craft.drive
  const [tip, tipY, tipZ] = craft.tip
  // All light haloes, both main exhaust ribbons, and all 12 directional RCS
  // micro-plumes share ONE additive pass (1 draw call).
  const origins = [], coords = [], kinds = []
  const rcsDirs = [], rcsSides = [], rcsIndices = []

  function quad(x, y, z, kind, dx = 0, dy = 0, dz = 0, sx = 0, sy = 0, sz = 0, idx = 0) {
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
      origins.push(x, y, z)
      coords.push(u, v)
      kinds.push(kind)
      rcsDirs.push(dx, dy, dz)
      rcsSides.push(sx, sy, sz)
      rcsIndices.push(idx)
    }
  }

  for (const side of [1, -1]) {
    quad(spacing * side, -.037, tail-.07, 0)
    quad(spacing * side, -.037, tail+.18, 1)
    quad(tip * side, tipY, tipZ, 2)
  }

  // Append 12 crossed-plane RCS micro-plume jets (kind = 3) into the exact same pass.
  const vDir = new THREE.Vector3()
  const vSideA = new THREE.Vector3()
  const vSideB = new THREE.Vector3()
  const refZ = new THREE.Vector3(0, 0, 1)
  const refY = new THREE.Vector3(0, 1, 0)
  for (let i = 0; i < RCS_MOUNTS.length; i++) {
    const m = {...RCS_MOUNTS[i]}
    const side = Math.sign(m.pos[0])
    if (i>=10) m.pos = [side*craft.intake[0],craft.intake[1],craft.intake[2]]
    else if (i>=8) m.pos = [side*(spacing+width),0,tail-1.6]
    else if (i>=4) m.pos = [side*tip,tipY+(i%2 ? -.18 : .18),tipZ-.63]
    vDir.set(m.dir[0], m.dir[1], m.dir[2]).normalize()
    const ref = Math.abs(vDir.z) < 0.9 ? refZ : refY
    vSideA.crossVectors(vDir, ref).normalize()
    vSideB.crossVectors(vDir, vSideA).normalize()
    quad(m.pos[0], m.pos[1], m.pos[2], 3, vDir.x, vDir.y, vDir.z, vSideA.x, vSideA.y, vSideA.z, i)
    quad(m.pos[0], m.pos[1], m.pos[2], 3, vDir.x, vDir.y, vDir.z, vSideB.x, vSideB.y, vSideB.z, i)
  }

  // Append 10 crossed-plane volumetric thrust-reverser plasma spill fans (kind = 4) into the exact same draw call.
  const REVERSER_PLUMES = [
    { pos: [3.43, 0.72, 5.66], dir: [0.22, 0.70, -0.68], scale: 1.32 },
    { pos: [3.43, -0.80, 5.66], dir: [0.22, -0.70, -0.68], scale: 1.32 },
    { pos: [3.43, 0.96, 4.46], dir: [0.24, 0.74, -0.63], scale: 1.18 },
    { pos: [4.78, -0.04, 4.52], dir: [0.80, 0.08, -0.59], scale: 1.36 },
    { pos: [4.48, 0.20, 1.22], dir: [0.34, 0.06, -0.94], scale: 1.05 },
    { pos: [-3.43, 0.72, 5.66], dir: [-0.22, 0.70, -0.68], scale: 1.32 },
    { pos: [-3.43, -0.80, 5.66], dir: [-0.22, -0.70, -0.68], scale: 1.32 },
    { pos: [-3.43, 0.96, 4.46], dir: [-0.24, 0.74, -0.63], scale: 1.18 },
    { pos: [-4.78, -0.04, 4.52], dir: [-0.80, 0.08, -0.59], scale: 1.36 },
    { pos: [-4.48, 0.20, 1.22], dir: [-0.34, 0.06, -0.94], scale: 1.05 }
  ]
  for (let i = 0; i < REVERSER_PLUMES.length; i++) {
    const m = REVERSER_PLUMES[i]
    m.pos[0] = Math.sign(m.pos[0])*(spacing + (Math.abs(m.pos[0])-3.43)*width/1.33)
    m.pos[1] *= height/.9
    m.pos[2] += tail-5.57
    vDir.set(m.dir[0], m.dir[1], m.dir[2]).normalize()
    const ref = Math.abs(vDir.y) < 0.85 ? refY : refZ
    vSideA.crossVectors(vDir, ref).normalize()
    vSideB.crossVectors(vDir, vSideA).normalize()
    quad(m.pos[0], m.pos[1], m.pos[2], 4, vDir.x, vDir.y, vDir.z, vSideA.x, vSideA.y, vSideA.z, m.scale)
    quad(m.pos[0], m.pos[1], m.pos[2], 4, vDir.x, vDir.y, vDir.z, vSideB.x, vSideB.y, vSideB.z, m.scale)
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(origins, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(coords, 2))
  geometry.setAttribute('kind', new THREE.Float32BufferAttribute(kinds, 1))
  geometry.setAttribute('rcsDir', new THREE.Float32BufferAttribute(rcsDirs, 3))
  geometry.setAttribute('rcsSide', new THREE.Float32BufferAttribute(rcsSides, 3))
  geometry.setAttribute('rcsIdx', new THREE.Float32BufferAttribute(rcsIndices, 1))

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      driveScale: { value: new THREE.Vector2(width/1.33,height/.9) },
      power: { value: .18 },
      surge: { value: 0 },
      reverser: { value: 0 },
      choke: { value: 0 },
      clock: { value: 0 },
      rcs0: { value: new THREE.Vector4(0, 0, 0, 0) },
      rcs1: { value: new THREE.Vector4(0, 0, 0, 0) },
      rcs2: { value: new THREE.Vector4(0, 0, 0, 0) }
    },
    vertexShader: `
      uniform vec2 driveScale;
      uniform float power, surge, reverser, choke;
      uniform vec4 rcs0, rcs1, rcs2;
      attribute float kind;
      attribute vec3 rcsDir;
      attribute vec3 rcsSide;
      attribute float rcsIdx;
      varying vec2 p;
      varying float channel, wing, rcsAmp;
      float lookupRcs(float id) {
        if (id < 0.5) return rcs0.x;
        if (id < 1.5) return rcs0.y;
        if (id < 2.5) return rcs0.z;
        if (id < 3.5) return rcs0.w;
        if (id < 4.5) return rcs1.x;
        if (id < 5.5) return rcs1.y;
        if (id < 6.5) return rcs1.z;
        if (id < 7.5) return rcs1.w;
        if (id < 8.5) return rcs2.x;
        if (id < 9.5) return rcs2.y;
        if (id < 10.5) return rcs2.z;
        return rcs2.w;
      }
      void main() {
        channel = kind;
        wing = sign(position.x);
        p = uv;
        rcsAmp = 0.0;
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        if (kind < .5) {
          p.y = .5 + .5*uv.y;
          vec3 jet = position;
          float chokeLen = 1.0 - 0.78 * choke;
          jet.z += p.y * (1.96 + power * 3.15 + surge * 5.45) * chokeLen;
          jet.x += driveScale.x * uv.x * (1.81 - .42 * p.y) * (1.0 - 0.22 * choke);
          mv = modelViewMatrix * vec4(jet, 1.);
        } else if (kind < 2.5) {
          float unit = length(modelViewMatrix[0].xyz);
          vec2 size = kind < 1.5 ? vec2(3.64,2.47)*driveScale : vec2(.57,.46);
          mv.xy += unit * uv*size;
          mv.z += unit * (kind < 1.5 ? .55 : .11);
        } else if (kind < 3.5) {
          rcsAmp = lookupRcs(rcsIdx);
          p.y = .5 + .5 * uv.y;
          if (rcsAmp > 0.01) {
            float len = 0.72 + rcsAmp * 1.95;
            float spread = (0.17 + 0.28 * p.y) * (0.76 + 0.48 * rcsAmp);
            vec3 jet = position + rcsDir * (p.y * len) + rcsSide * (uv.x * spread);
            mv = modelViewMatrix * vec4(jet, 1.);
          }
        } else {
          // Thrust-reverser redirected plasma spill fan (velocity-coupled length & fan spread)
          rcsAmp = reverser;
          p.y = .5 + .5 * uv.y;
          if (reverser > 0.01) {
            float sc = rcsIdx;
            float len = (1.35 + reverser * 4.15) * sc;
            float spread = (0.34 + 0.82 * p.y) * (0.68 + 0.62 * reverser) * sc;
            vec3 jet = position + rcsDir * (p.y * len) + rcsSide * (uv.x * spread);
            mv = modelViewMatrix * vec4(jet, 1.);
          }
        }
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float power, surge, reverser, choke, clock;
      varying vec2 p;
      varying float channel, wing, rcsAmp;
      void main() {
        vec3 light = vec3(.034,.485,1.);
        float alpha;
        if (channel < .5) {
          float t = p.y;
          float across = p.x*(1.+t*t*.56);
          float stream = .93+.055*sin(clock*29.-t*41.+1.2*wing+13.*across)
                        +.06*sin(across*38.+t*2.4);
          float plume = exp(-5.65*across*across) * stream;
          float core = (1.-smoothstep(.12,.65,abs(across)))*(1.-t);
          float md = (fract(t * 4.4 - clock * (2.6 + surge * 3.8)) - 0.32) * 5.8;
          float diamonds = exp(-(md * md)) * exp(-9.5 * across * across) * smoothstep(0.03, 0.14, t) * (1.0 - t) * (0.18 * power + 0.72 * surge);
          light = mix(vec3(.012,.185,1.), vec3(.26,.98,1.), clamp(core + diamonds * 0.78, 0.0, 1.0));
          light = mix(light, vec3(.90,1.0,1.0), clamp(diamonds * 0.75 + core * surge * 0.42, 0.0, 1.0));
          light *= (1.0 + core * (0.24 * power + 0.85 * surge));
          alpha = (plume*.80+core*.24+diamonds*.42)*pow(max(1e-4,1.-t),1.42)*(.66+.48*power+.46*surge)*(1.0 - 0.80 * choke);
        } else if (channel < 2.5) {
          float r = dot(p,p);
          float halo = exp(-5.9*r);
          float flare = exp(-p.x*p.x*3.8 - abs(p.y)*45.);
          alpha = (.45*halo + .19*exp(-13.*r) + .27*flare)*(.8+.28*power+.19*surge);
          if (channel > 1.5) {
            light = wing < 0. ? vec3(1.,.033,.003) : vec3(.035,1.,.697);
            alpha = (.76*halo+.36*flare)*(.73+.27*pow(max(1e-4,.5+.5*sin(clock*3.6)),9.));
          }
        } else if (channel < 3.5) {
          if (rcsAmp <= 0.01) discard;
          float t = p.y;
          float across = p.x * (1.0 + t * 0.72);
          float flicker = 0.88 + 0.12 * sin(clock * 52.0 - t * 24.0);
          float dd = (fract(t * 2.5) - 0.35) * 6.0;
          float diamond = 0.84 + 0.34 * exp(-(dd * dd));
          float core = exp(-6.4 * across * across) * pow(max(1e-4, 1.0 - t), 1.32);
          float portFlash = exp(-t * 14.0) * exp(-4.8 * across * across);
          light = mix(vec3(0.28, 0.84, 1.36), vec3(1.12, 1.18, 1.58), clamp(core * (1.0 - t) + portFlash * 0.85, 0.0, 1.0));
          alpha = (core * flicker * diamond * 0.96 + portFlash * 0.72) * rcsAmp;
        } else {
          if (rcsAmp <= 0.01) discard;
          float t = p.y;
          float across = p.x * (1.0 + t * 0.52);
          float turbulence = 0.86 + 0.14 * sin(clock * 64.0 - t * 34.0 + across * 9.0);
          float md = (fract(t * 3.2 - clock * 4.5) - 0.38) * 5.2;
          float mach = 0.78 + 0.38 * exp(-(md * md));
          float fan = exp(-4.2 * across * across) * pow(max(1e-4, 1.0 - t), 1.22);
          float hotCore = exp(-14.0 * across * across) * (1.0 - smoothstep(0.0, 0.55, t));
          float collarHeat = exp(-t * 6.5) * exp(-2.5 * across * across);
          vec3 ionCol = mix(vec3(0.08, 0.56, 1.22), vec3(0.76, 0.97, 1.45), hotCore);
          light = mix(ionCol, vec3(1.18, 0.58, 0.18), collarHeat * 0.34);
          alpha = (fan * 0.74 + hotCore * 0.42) * turbulence * mach * rcsAmp * 0.96;
        }
        gl_FragColor = vec4(light,alpha);
        #include <colorspace_fragment>
      }
    `
  })
  material.forceSinglePass = true
  const fx = new THREE.Mesh(geometry, material)
  fx.name = 'Ion plumes & position lights'
  fx.frustumCulled = false
  return fx
}

// Exported flat plates share indices across their internal triangulation only.
// Interpolate distances to real borders so patina never traces mesh diagonals.
function panelGeometry(source) {
  if (!source.index) throw new Error('Expected indexed fleet hull')
  const index = source.index.array
  const stride = source.attributes.position.count
  const use = new Map()
  const edge = (a,b) => Math.min(a,b)*stride + Math.max(a,b)
  for (let i=0;i<index.length;i+=3) for(let j=0;j<3;j++) {
    const key = edge(index[i+j],index[i+(j+1)%3])
    use.set(key,1+(use.get(key)||0))
  }
  const geo = source.toNonIndexed()
  const positions = geo.attributes.position
  const gap = new Float32Array(positions.count*4).fill(1)
  const a=new THREE.Vector3(), b=new THREE.Vector3(), p=new THREE.Vector3()
  for (let i=0;i<index.length;i+=3) for (let j=0;j<3;j++) {
    const u=i+(j+1)%3, v=i+(j+2)%3
    if (use.get(edge(index[u],index[v]))!==1) continue
    a.fromBufferAttribute(positions,u)
    b.fromBufferAttribute(positions,v).sub(a).normalize()
    p.fromBufferAttribute(positions,i+j).sub(a)
    gap[u*4+j]=gap[v*4+j]=0
    gap[(i+j)*4+j]=p.cross(b).length()
  }
  geo.setAttribute('edgeDistance',new THREE.BufferAttribute(gap,4))
  source.dispose()
  return geo
}


const _shipTmpColor = new THREE.Color()

// Merge Glow + Burn into 1 unlit ShaderMaterial draw call (aBurn=1 scales by uBurnScale).
function mergeFleetGlowBurn(glowMesh, burnMesh, burnScaleUniform) {
  const parts = []
  if (glowMesh?.geometry) parts.push({ mesh: glowMesh, isBurn: 0 })
  if (burnMesh?.geometry) parts.push({ mesh: burnMesh, isBurn: 1 })
  let totalVerts = 0
  const prepared = parts.map(({ mesh, isBurn }) => {
    const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone()
    g.applyMatrix4(mesh.matrixWorld)
    const count = g.attributes.position.count
    totalVerts += count
    return { g, count, isBurn }
  })
  const pos = new Float32Array(totalVerts * 3)
  const col = new Float32Array(totalVerts * 3)
  const burnFlag = new Float32Array(totalVerts)
  let off = 0
  for (let i = 0; i < prepared.length; i++) {
    const { g, count, isBurn } = prepared[i]
    const pAttr = g.attributes.position
    const cAttr = g.attributes.color
    for (let v = 0; v < count; v++) {
      const i3 = (off + v) * 3
      pos[i3] = pAttr.getX(v)
      pos[i3 + 1] = pAttr.getY(v)
      pos[i3 + 2] = pAttr.getZ(v)
      if (cAttr) {
        _shipTmpColor.fromBufferAttribute(cAttr, v)
        col[i3] = _shipTmpColor.r
        col[i3 + 1] = _shipTmpColor.g
        col[i3 + 2] = _shipTmpColor.b
      } else {
        col[i3] = 1; col[i3 + 1] = 1; col[i3 + 2] = 1
      }
      burnFlag[off + v] = isBurn
    }
    off += count
    g.dispose()
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  geo.setAttribute('aBurn', new THREE.BufferAttribute(burnFlag, 1))
  geo.computeBoundingSphere()
  const mat = new THREE.ShaderMaterial({
    toneMapped: false,
    uniforms: { uBurnScale: burnScaleUniform },
    vertexShader: /* glsl */ `
      attribute vec3 color;
      attribute float aBurn;
      varying vec3 vColor;
      varying float vBurn;
      void main() {
        vColor = color;
        vBurn = aBurn;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uBurnScale;
      varying vec3 vColor;
      varying float vBurn;
      void main() {
        float sc = mix(1.0, uBurnScale, step(0.5, vBurn));
        gl_FragColor = vec4(vColor * sc, 1.0);
        #include <colorspace_fragment>
      }
    `
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.name = 'GlowBurn'
  return mesh
}

// Merge 09/12's 4 articulated harvester jaws into 1 GPU-pivoted MeshStandardMaterial call.
function mergeFleetJaws(jawMeshes, jawSpec, jawAngleUniform) {
  const [jx, jy, jz] = jawSpec
  let totalVerts = 0
  const prepared = jawMeshes.map(mesh => {
    const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone()
    g.applyMatrix4(mesh.matrixWorld)
    if (!g.attributes.normal) g.computeVertexNormals()
    const px = mesh.name.startsWith('Left') ? -jx : jx
    const sign = mesh.name.endsWith('Outer') ? -1 : 1
    const count = g.attributes.position.count
    totalVerts += count
    return { g, count, px, py: jy, pz: jz, sign }
  })
  const pos = new Float32Array(totalVerts * 3)
  const nrm = new Float32Array(totalVerts * 3)
  const col = new Float32Array(totalVerts * 3)
  const piv = new Float32Array(totalVerts * 4)
  let off = 0
  for (let i = 0; i < prepared.length; i++) {
    const { g, count, px, py, pz, sign } = prepared[i]
    const pAttr = g.attributes.position
    const nAttr = g.attributes.normal
    const cAttr = g.attributes.color
    for (let v = 0; v < count; v++) {
      const i3 = (off + v) * 3
      const i4 = (off + v) * 4
      pos[i3] = pAttr.getX(v)
      pos[i3 + 1] = pAttr.getY(v)
      pos[i3 + 2] = pAttr.getZ(v)
      nrm[i3] = nAttr.getX(v)
      nrm[i3 + 1] = nAttr.getY(v)
      nrm[i3 + 2] = nAttr.getZ(v)
      if (cAttr) {
        _shipTmpColor.fromBufferAttribute(cAttr, v)
        col[i3] = _shipTmpColor.r
        col[i3 + 1] = _shipTmpColor.g
        col[i3 + 2] = _shipTmpColor.b
      } else {
        col[i3] = 1; col[i3 + 1] = 1; col[i3 + 2] = 1
      }
      piv[i4] = px; piv[i4 + 1] = py; piv[i4 + 2] = pz; piv[i4 + 3] = sign
    }
    off += count
    g.dispose()
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3))
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  geo.setAttribute('aJawPivot', new THREE.BufferAttribute(piv, 4))
  geo.computeBoundingSphere()
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .37 })
  mat.customProgramCacheKey = () => 'arclight-fleet-jaws-v1'
  mat.onBeforeCompile = shader => {
    shader.uniforms.uJawAngle = jawAngleUniform
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', /* glsl */ `
        #include <common>
        attribute vec4 aJawPivot;
        uniform float uJawAngle;
      `)
      .replace('#include <beginnormal_vertex>', /* glsl */ `
        #include <beginnormal_vertex>
        float jawA = uJawAngle * aJawPivot.w;
        float jawC = cos(jawA), jawS = sin(jawA);
        objectNormal = vec3(
          objectNormal.x * jawC + objectNormal.z * jawS,
          objectNormal.y,
          -objectNormal.x * jawS + objectNormal.z * jawC
        );
      `)
      .replace('#include <begin_vertex>', /* glsl */ `
        #include <begin_vertex>
        vec3 jawRel = transformed - aJawPivot.xyz;
        transformed = aJawPivot.xyz + vec3(
          jawRel.x * jawC + jawRel.z * jawS,
          jawRel.y,
          -jawRel.x * jawS + jawRel.z * jawC
        );
      `)
  }
  const mesh = new THREE.Mesh(geo, mat)
  mesh.name = 'FleetJaws'
  return mesh
}

const models = { '07':valkyrie, '03':spearhead, '04':phantom, '09':vanguard, '12':reclaimer, classic:mk4HeroGlbUrl }

export function createShip(craft = getCraft()) {
  const group = new THREE.Group()
  group.name = 'Arclight ' + craft.name

  // Shared preallocated uniform holders (zero per-frame allocations).
  const heatUniform = { value: 0 }
  const reflection = reflectionUniforms()
  const bodyDirection = new THREE.Vector3()
  const airbrakeUniform = { value: 0 }
  const brakeLoadUniform = { value: 0 }
  const gearUniform = { value: 0 }
  const compressUniform = { value: 0 }
  const headlightUniform = { value: 0 }

  const hullMeshes = []
  const drives = propulsion(craft)
  const airbrakes = buildAirbrakes(airbrakeUniform, brakeLoadUniform, heatUniform, craft)
  const landingGear = buildLandingGear(gearUniform, compressUniform, craft)
  const searchlight = buildSearchlight(headlightUniform, drives.material.uniforms.clock)

  group.add(...hullMeshes, airbrakes, landingGear, drives, searchlight)

  const jaws = []
  let hasBatchedJaws = false
  let burn = null
  const burnScaleUniform = { value: 1.0 }
  const jawAngleUniform = { value: 0.0 }
  let grip = 0
  const model = models[craft.id]
  let heroModel = null
  let heroLoaded = false
  let resolveHeroReady = null
  const ready = new Promise(r => { resolveHeroReady = r })
  let upgradeNodes = null
  let upgradeMats = null
  let upgLevels = { siphon: 0, overdrive: 0, shield: 0 }
  const thrusterGridMats = []
  let lastUpgKey = -1

  function applyUpgradeVisibility(upgrades) {
    if (!upgradeNodes) return
    const siphonLv = Math.max(0, Math.min(3, Number(upgrades?.siphon_array) || 0))
    const overdriveLv = Math.max(0, Math.min(3, Number(upgrades?.thruster_overdrive) || 0))
    const shieldLv = Math.max(0, Math.min(3, Number(upgrades?.vault_shield) || 0))
    const key = siphonLv + 4*overdriveLv + 16*shieldLv
    if (key === lastUpgKey) return
    lastUpgKey = key
    upgLevels.siphon = siphonLv
    upgLevels.overdrive = overdriveLv
    upgLevels.shield = shieldLv
    if (upgradeNodes.siphonBase) upgradeNodes.siphonBase.visible = true
    if (upgradeNodes.siphonLv1) upgradeNodes.siphonLv1.visible = siphonLv >= 1
    if (upgradeNodes.overdrive) upgradeNodes.overdrive.visible = overdriveLv >= 1
    if (upgradeNodes.shield) upgradeNodes.shield.visible = shieldLv >= 1
    if (upgradeMats) {
      if (upgradeMats.siphon) upgradeMats.siphon.emissiveIntensity = 0.22 * siphonLv
      if (upgradeMats.overdrive) upgradeMats.overdrive.emissiveIntensity = 0.24 * overdriveLv
      if (upgradeMats.shield) upgradeMats.shield.emissiveIntensity = 0.20 * shieldLv
    }
  }

  if (model) {
    loadGlbSafe(
      model,
      craft.id === '07' ? 'ship' : 'ship-' + craft.id,
      gltf => {
        const root = gltf.scene
        if (!root) throw new Error('Missing airframe scene')
        if (craft !== LEGACY) {
          const shell = root.getObjectByName('Shell')
          const glass = root.getObjectByName('Glass')
          const glow = root.getObjectByName('Glow')
          const burnMesh = root.getObjectByName('Burn')
          if (!shell || !glass || !burnMesh) throw new Error('Incomplete airframe mesh')
          root.updateMatrixWorld(true)
          const metal = new THREE.MeshStandardMaterial({ vertexColors:true, roughness:.42, metalness:.37 })
          const rawJaws = []
          root.traverse(mesh=>{
            if (!mesh.isMesh) return
            mesh.material = metal
            if (craft.jaw && /^(Left|Right)(Outer|Inner)$/.test(mesh.name)) {
              rawJaws.push(mesh)
            }
          })
          // Merge Glow + Burn into 1 draw call across all 5 fleet hulls (-1 call/ship).
          const glowBurn = mergeFleetGlowBurn(glow, burnMesh, burnScaleUniform)
          if (glow?.parent) { glow.parent.remove(glow); glow.geometry.dispose() }
          if (burnMesh.parent) { burnMesh.parent.remove(burnMesh); burnMesh.geometry.dispose() }
          root.add(glowBurn)
          burn = glowBurn
          // Merge 09/12's 4 articulated harvester jaws into 1 GPU-pivoted call (-3 calls).
          if (rawJaws.length > 0 && craft.jaw) {
            const mergedJaws = mergeFleetJaws(rawJaws, craft.jaw, jawAngleUniform)
            for (let i = 0; i < rawJaws.length; i++) {
              rawJaws[i].parent?.remove(rawJaws[i])
              rawJaws[i].geometry.dispose()
            }
            root.add(mergedJaws)
            hasBatchedJaws = true
          }
          applyFleetAO(craft.id,shell.geometry)
          shell.geometry = panelGeometry(shell.geometry)
          shell.material = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42})
          weatherHull(shell.material,heatUniform,craft,reflection)
          glass.material = new THREE.MeshPhongMaterial({vertexColors:true, specular:0xc4e5ff,shininess:93})
          glazeCanopy(glass.material,reflection)
          upgradeNodes = {
            siphonLv1:root.getObjectByName('Siphon'), overdrive:root.getObjectByName('Overdrive'),
            shield:root.getObjectByName('Shield')
          }
          upgradeMats = {}
          if (upgradeNodes.siphonLv1?.isMesh) {
            upgradeMats.siphon = metal.clone()
            upgradeMats.siphon.emissive = new THREE.Color(0xffb849)
            upgradeMats.siphon.emissiveIntensity = 0
            upgradeNodes.siphonLv1.material = upgradeMats.siphon
          }
          if (upgradeNodes.overdrive?.isMesh) {
            upgradeMats.overdrive = metal.clone()
            upgradeMats.overdrive.emissive = new THREE.Color(0x55d8ff)
            upgradeMats.overdrive.emissiveIntensity = 0
            upgradeNodes.overdrive.material = upgradeMats.overdrive
          }
          if (upgradeNodes.shield?.isMesh) {
            upgradeMats.shield = metal.clone()
            upgradeMats.shield.emissive = new THREE.Color(0x58e09e)
            upgradeMats.shield.emissiveIntensity = 0
            upgradeNodes.shield.material = upgradeMats.shield
          }
          applyUpgradeVisibility({})
          heroModel = root
          heroLoaded = true
          group.add(root)
          resolveHeroReady(true)
          return
        }
        root.name = 'ArclightMk4HeroModel'
        root.traverse(child => {
          if (child.isMesh && child.material) {
            child.frustumCulled = true
            const m = child.material
            if (m.isMeshStandardMaterial) {
              m.envMapIntensity = 1.65
              const n = m.name || ''
              if (n.includes('Ceramic') || n.includes('LiveryDeck')) {
                m.emissive?.setHex(0x06090f)
                m.emissiveIntensity = 0.08
                m.roughness = 0.34
                m.metalness = 0.18
              } else if (n.includes('Gold')) {
                m.emissive?.setHex(0x523505)
                m.emissiveIntensity = 0.72
                m.roughness = 0.22
              } else if (n.includes('HeatBlued') || n.includes('Gunmetal')) {
                m.emissive?.setHex(0x070d16)
                m.emissiveIntensity = 0.16
                m.roughness = 0.30
              } else if (n.includes('AmberLivery')) {
                m.emissive?.setHex(0x3a1402)
                m.emissiveIntensity = 0.18
                m.roughness = 0.34
              } else if (n.includes('Canopy')) {
                m.emissive?.setHex(0x05182d)
                m.emissiveIntensity = 0.42
                m.roughness = 0.05
              } else if (n.includes('CyanVectorThruster')) {
                m.emissive?.setHex(0x18e0ff)
                m.emissiveIntensity = 1.65
                thrusterGridMats.push(m)
              } else if (n.includes('NavStrobe')) {
                m.emissive?.setHex(0xff5a12)
                m.emissiveIntensity = 2.2
              }
              m.needsUpdate = true
            }
          }
        })
        // Collapse static untextured Legacy Mk-IV hull primitives into 1 lossless PBR bucket
        // while keeping Upgrade_* groups, textured livery decks, and animated thruster grids intact.
        root.updateMatrixWorld(true)
        const isUpgradeDescendant = obj => {
          let cur = obj
          while (cur && cur !== root) {
            if (cur.name && cur.name.startsWith('Upgrade_')) return true
            cur = cur.parent
          }
          return false
        }
        const mergeEntries = []
        const mergeNodes = []
        root.traverse(child => {
          if (!child.isMesh || !child.material || isUpgradeDescendant(child)) return
          const m = child.material
          if (!m.isMeshStandardMaterial || m.transparent || m.map || m.normalMap || m.emissiveMap) return
          if (thrusterGridMats.includes(m)) return
          mergeEntries.push({ geometry: child.geometry, material: m, matrix: child.matrixWorld.clone() })
          mergeNodes.push(child)
        })
        if (mergeEntries.length > 1) {
          const mergedGeo = mergeStandardMeshEntries(mergeEntries)
          const mergedMat = createLosslessPbrBucketMaterial(1.65)
          const mergedMesh = new THREE.Mesh(mergedGeo, mergedMat)
          mergedMesh.name = 'ArclightMk4_MergedHull'
          for (let i = 0; i < mergeNodes.length; i++) {
            mergeNodes[i].parent?.remove(mergeNodes[i])
            mergeNodes[i].geometry.dispose()
          }
          root.add(mergedMesh)
        }
        upgradeNodes = {
          siphonBase: root.getObjectByName('Upgrade_SiphonPods_Base') || null,
          siphonLv1: root.getObjectByName('Upgrade_SiphonPods_Lv1') || null,
          overdrive: root.getObjectByName('Upgrade_ThrusterOverdrive') || null,
          shield: root.getObjectByName('Upgrade_VaultShield') || null
        }
        // Start with default Lv0 hardware visibility (Sheet E2 brushed-gold siphon pods visible!)
        applyUpgradeVisibility({ siphon_array: 0, thruster_overdrive: 0, vault_shield: 0 })
        heroModel = root
        heroLoaded = true
        group.add(heroModel)
        resolveHeroReady?.(true)
      },
      () => {
        // Offline emergency airframe if the embedded GLB cannot be parsed
        hullMeshes.push(...airframe(heatUniform))
        group.add(...hullMeshes)
        resolveHeroReady?.(false)
      }
    )
  } else {
    resolveHeroReady?.(false)
  }

  const uniforms = drives.material.uniforms
  const rcsTargets = new Float32Array(12)
  const rcsSmooth = new Float32Array(12)

  function update(timeSeconds, dtSeconds, throttle01 = 0, boost01 = 0, extras = {}) {
    uniforms.clock.value = timeSeconds
    const dt = dtSeconds > 0 ? dtSeconds : 0
    const k = dt > 0 ? 1 - Math.exp(-10 * dt) : 1
    // Articulated 2-stage target-clamshell thrust reversers + cascade vents (weighted hydraulic damping)
    const targetBrake = Math.max(0, Math.min(1, extras?.airbrake || 0))
    // Weighted hydraulic actuator inertia (smooth continuous glide out of & back into flush nacelle housings)
    const brakeRate = targetBrake > airbrakeUniform.value ? 4.4 : 3.2
    airbrakeUniform.value += (targetBrake - airbrakeUniform.value) * (dt > 0 ? 1 - Math.exp(-brakeRate * dt) : 1)
    const brakeOpen = airbrakeUniform.value
    airbrakes.visible = true

    // Velocity-coupled braking load: roaring spill plumes at speed, calm standby vent glow once stopped
    const speedMps = extras?.speed ?? (throttle01 * 680)
    const kineticFactor = Math.max(0, Math.min(1, speedMps / 240))
    const targetLoad = brakeOpen * (0.24 + 0.76 * kineticFactor)
    brakeLoadUniform.value += (targetLoad - brakeLoadUniform.value) * (dt > 0 ? 1 - Math.exp(-8.5 * dt) : 1)
    const brakeLoad = brakeLoadUniform.value

    // Main rear ion exhaust chokes as target clamshells swing closed behind the throat, redirecting energy into spill fans
    const chokeStage = Math.max(0, Math.min(1, (brakeOpen - 0.20) / 0.75))
    uniforms.choke.value = chokeStage * chokeStage * (3 - 2 * chokeStage)
    uniforms.reverser.value = brakeLoad * Math.max(0, Math.min(1, (brakeOpen - 0.10) / 0.65))

    const effectivePower = throttle01 * (1 - 0.75 * uniforms.choke.value)
    if (extras.bodyReflection && extras.lightState) {
      const br = extras.bodyReflection
      reflection.bodyDisc.value.set(br.direction.x, br.direction.y, br.direction.z, br.angularCosine)
      reflection.planetLight.value.copy(br.bounceColor)
        .multiplyScalar((.55 + .95 * br.angularSine) * (1 - .76 * extras.lightState.eclipse))
    } else if (extras.planet && extras.lightState) {
      const body=extras.planet
      bodyDirection.subVectors(body.center,group.position)
      const dist=Math.max(1,bodyDirection.length())
      bodyDirection.multiplyScalar(1/dist)
      const angularSine=body.surfaceRadiusM/dist
      reflection.bodyDisc.value.set(bodyDirection.x,bodyDirection.y,bodyDirection.z,
        Math.sqrt(Math.max(0,1-angularSine*angularSine)))
      reflection.planetLight.value.copy(extras.lightState.planetBounceColor)
        .multiplyScalar((.55+.95*angularSine)*(1-.76*extras.lightState.eclipse))
    }
    reflection.ionLight.value = Math.min(1,effectivePower*.53+boost01*.7)
    uniforms.power.value += (effectivePower - uniforms.power.value) * k
    uniforms.surge.value += (boost01 * (1 - 0.88 * brakeOpen) - uniforms.surge.value) * k

    // Nozzle collar thermal glow warms under sustained boost or heavy thrust-reverser braking.
    const heatTarget = Math.max(boost01 > 0.15 ? Math.min(1, boost01) : 0, brakeLoad * 0.82)
    const heatRate = heatTarget > heatUniform.value ? 0.85 : 0.42
    heatUniform.value += (heatTarget - heatUniform.value) * (dt > 0 ? 1 - Math.exp(-heatRate * dt) : 1)

    // Deployable 3-strut landing gear + hydraulic compression.
    const targetGear = Math.max(0, Math.min(1, extras?.gear || 0))
    gearUniform.value += (targetGear - gearUniform.value) * (dt > 0 ? 1 - Math.exp(-4.5 * dt) : 1)
    const targetComp = Math.max(0, Math.min(1, extras?.gearCompression || 0))
    compressUniform.value += (targetComp - compressUniform.value) * (dt > 0 ? 1 - Math.exp(-14 * dt) : 1)
    landingGear.visible = gearUniform.value > 0.002

    // Toggleable volumetric forward searchlight cone.
    const targetHeadlight = Math.max(0, Math.min(1, extras?.headlight || 0))
    headlightUniform.value += (targetHeadlight - headlightUniform.value) * (dt > 0 ? 1 - Math.exp(-9 * dt) : 1)
    searchlight.visible = headlightUniform.value > 0.005

    // 12 directional RCS micro-plume jets mapped 1:1 to rotational & translational impulses.
    rcsTargets.fill(0)
    const rcs = extras?.rcs
    if (rcs) {
      const pitch = rcs.pitch || 0
      const yaw = rcs.yaw || 0
      const roll = rcs.roll || 0
      const sx = rcs.strafeX || 0
      const sy = rcs.strafeY || 0
      const brk = rcs.brake || 0

      // Pitch (+pitch nose up -> nose ventral fires -Y; -pitch nose down -> nose dorsal fires +Y)
      if (pitch < -0.02) rcsTargets[0] = Math.max(rcsTargets[0], Math.min(1, -pitch))
      if (pitch > 0.02) rcsTargets[1] = Math.max(rcsTargets[1], Math.min(1, pitch))
      // Yaw (+yaw turns right -> nose port -X & aft stbd +X; -yaw turns left -> nose stbd +X & aft port -X)
      if (yaw < -0.02) {
        const a = Math.min(1, -yaw)
        rcsTargets[2] = Math.max(rcsTargets[2], a)
        rcsTargets[9] = Math.max(rcsTargets[9], a)
      }
      if (yaw > 0.02) {
        const a = Math.min(1, yaw)
        rcsTargets[3] = Math.max(rcsTargets[3], a)
        rcsTargets[8] = Math.max(rcsTargets[8], a)
      }
      // Roll (+roll CCW -> stbd ventral -Y & port dorsal +Y; -roll CW -> stbd dorsal +Y & port ventral -Y)
      if (roll > 0.02) {
        const a = Math.min(1, roll)
        rcsTargets[5] = Math.max(rcsTargets[5], a)
        rcsTargets[6] = Math.max(rcsTargets[6], a)
      }
      if (roll < -0.02) {
        const a = Math.min(1, -roll)
        rcsTargets[4] = Math.max(rcsTargets[4], a)
        rcsTargets[7] = Math.max(rcsTargets[7], a)
      }
      // Lateral strafe (+X right -> port thrusters fire -X; -X left -> stbd thrusters fire +X)
      if (sx > 0.02) {
        const a = Math.min(1, sx)
        rcsTargets[3] = Math.max(rcsTargets[3], a)
        rcsTargets[9] = Math.max(rcsTargets[9], a)
      }
      if (sx < -0.02) {
        const a = Math.min(1, -sx)
        rcsTargets[2] = Math.max(rcsTargets[2], a)
        rcsTargets[8] = Math.max(rcsTargets[8], a)
      }
      // Vertical strafe (+Y up -> ventral thrusters fire -Y; -Y down -> dorsal thrusters fire +Y)
      if (sy > 0.02) {
        const a = Math.min(1, sy)
        rcsTargets[1] = Math.max(rcsTargets[1], a)
        rcsTargets[5] = Math.max(rcsTargets[5], a)
        rcsTargets[7] = Math.max(rcsTargets[7], a)
      }
      if (sy < -0.02) {
        const a = Math.min(1, -sy)
        rcsTargets[0] = Math.max(rcsTargets[0], a)
        rcsTargets[4] = Math.max(rcsTargets[4], a)
        rcsTargets[6] = Math.max(rcsTargets[6], a)
      }
      // Forward retro-brakes + lateral nozzle spill stabilization
      if (brk > 0.02) {
        const a = Math.min(1, brk)
        rcsTargets[10] = Math.max(rcsTargets[10], a)
        rcsTargets[11] = Math.max(rcsTargets[11], a)
      }
    }
    if (brakeOpen > 0.04) {
      const revBurst = Math.min(1, brakeOpen * (0.45 + 0.55 * Math.min(1, throttle01 * 2.2)))
      rcsTargets[10] = Math.max(rcsTargets[10], revBurst)
      rcsTargets[11] = Math.max(rcsTargets[11], revBurst)
      rcsTargets[8] = Math.max(rcsTargets[8], revBurst * 0.42)
      rcsTargets[9] = Math.max(rcsTargets[9], revBurst * 0.42)
    }
    // Subtle ventral stabilization RCS during Nacre descent / low-AGL hover
    const hoverVentral = Math.max(0, Math.min(1, extras?.hoverVentral || 0))
    if (hoverVentral > 0.01) {
      const vNose = hoverVentral * (0.76 + 0.24 * Math.sin(timeSeconds * 11.3))
      const vWing = hoverVentral * (0.72 + 0.28 * Math.cos(timeSeconds * 9.7))
      rcsTargets[1] = Math.max(rcsTargets[1], vNose)
      rcsTargets[5] = Math.max(rcsTargets[5], vWing)
      rcsTargets[7] = Math.max(rcsTargets[7], vWing)
    }
    // Subtle lateral & retro vernier pulses during assisted docking approach
    const dockAssist = Math.max(0, Math.min(1, extras?.dockAssist || 0))
    if (dockAssist > 0.01) {
      const latWave = Math.sin(timeSeconds * 3.1)
      const latAmt = dockAssist * (0.28 + 0.32 * Math.abs(latWave))
      if (latWave >= 0) {
        rcsTargets[2] = Math.max(rcsTargets[2], latAmt)
        rcsTargets[8] = Math.max(rcsTargets[8], latAmt * 0.85)
      } else {
        rcsTargets[3] = Math.max(rcsTargets[3], latAmt)
        rcsTargets[9] = Math.max(rcsTargets[9], latAmt * 0.85)
      }
      const retroAmt = dockAssist * (0.24 + 0.20 * Math.max(0, Math.cos(timeSeconds * 2.3)))
      rcsTargets[10] = Math.max(rcsTargets[10], retroAmt)
      rcsTargets[11] = Math.max(rcsTargets[11], retroAmt)
    }

    const rcsK = dt > 0 ? 1 - Math.exp(-18 * dt) : 1
    for (let i = 0; i < 12; i++) {
      rcsSmooth[i] += (rcsTargets[i] - rcsSmooth[i]) * rcsK
      if (rcsSmooth[i] < 0.002) rcsSmooth[i] = 0
    }
    uniforms.rcs0.value.set(rcsSmooth[0], rcsSmooth[1], rcsSmooth[2], rcsSmooth[3])
    uniforms.rcs1.value.set(rcsSmooth[4], rcsSmooth[5], rcsSmooth[6], rcsSmooth[7])
    uniforms.rcs2.value.set(rcsSmooth[8], rcsSmooth[9], rcsSmooth[10], rcsSmooth[11])

    if (extras?.upgrades) applyUpgradeVisibility(extras.upgrades)
    if (burn) {
      burnScaleUniform.value = (1.01 + effectivePower * .43 + uniforms.surge.value * .78) * (1 - .7 * uniforms.choke.value)
    }
    if (hasBatchedJaws || jaws.length) {
      const jawMax = craft.id === '09' ? 0.36 : 0.29
      const jawTarget = extras.siphoning ? 1.0 : (extras.clawPreArm ? -0.38 : 0.0)
      grip += (jawTarget - grip) * k
      const siphonProg = Math.max(0, Math.min(1, Number(extras.siphonProgress) || 0))
      const gripBuzz = extras.siphoning ? Math.sin(timeSeconds * 26) * 0.016 * (0.35 + 0.65 * siphonProg) : 0
      const angle = grip * jawMax + gripBuzz
      jawAngleUniform.value = angle
      for (let i = 0; i < jaws.length; i++) {
        jaws[i].rotation.y = (jaws[i].name.endsWith('Outer') ? -1 : 1) * angle
      }
    }
    if (upgradeMats) {
      if (upgradeMats.siphon && upgLevels.siphon > 0) {
        const sp = extras.siphoning ? (0.45 + 0.55 * Math.sin(timeSeconds * 11)) : 0
        upgradeMats.siphon.emissiveIntensity = 0.16 * upgLevels.siphon + sp * (0.35 + 0.18 * upgLevels.siphon)
      }
      if (upgradeMats.overdrive && upgLevels.overdrive > 0) {
        upgradeMats.overdrive.emissiveIntensity = 0.14 * upgLevels.overdrive + (effectivePower * 0.28 + uniforms.surge.value * 0.72) * (0.4 + 0.25 * upgLevels.overdrive)
      }
      if (upgradeMats.shield && upgLevels.shield > 0) {
        const hasCargo = (extras.unbankedG || 0) > 0
        const pulse = hasCargo ? (0.35 + 0.25 * Math.sin(timeSeconds * 4.2)) : 0
        upgradeMats.shield.emissiveIntensity = 0.14 * upgLevels.shield + pulse * (0.3 + 0.2 * upgLevels.shield)
      }
    }
    if (thrusterGridMats.length > 0) {
      const gridGlow = 1.15 + effectivePower * 1.15 + uniforms.surge.value * 1.85
      for (let i = 0; i < thrusterGridMats.length; i++) {
        thrusterGridMats[i].emissiveIntensity = gridGlow
      }
    }
  }

  function dispose() {
    for (let i = 0; i < hullMeshes.length; i++) {
      hullMeshes[i].geometry.dispose()
      hullMeshes[i].material.dispose()
    }
    heroModel?.traverse(node=>{
      if (node.isMesh) {
        node.geometry.dispose()
        node.material.map?.dispose()
        node.material.dispose()
      }
    })
    airbrakes.geometry.dispose()
    airbrakes.material.dispose()
    landingGear.geometry.dispose()
    landingGear.material.dispose()
    drives.geometry.dispose()
    drives.material.dispose()
    searchlight.geometry.dispose()
    searchlight.material.dispose()
  }

  return { group, craft, get model() { return heroModel }, update, dispose, setUpgrades: applyUpgradeVisibility, isHeroLoaded: () => heroLoaded, ready }
}
