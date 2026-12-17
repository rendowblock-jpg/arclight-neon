import * as T from 'three'
import { randStream } from '../world/rng.js'
import { DURATION } from '../flight.js'

// Two independent, periodic cloud fields, fine grain and pin lights. One
// mip chain for both gates and the throat, independent of session RNG.
let clouds
export function portalTexture() {
  if (clouds) return clouds
  const n = 256, random = randStream(91871)
  const bytes = new Uint8Array(n*n*4)
  const field = new Float32Array(n*n)
  const lattice = new Float32Array(n*n)
  for (let c=0; c<2; c++) {
    field.fill(0)
    for (let m=4; m<=n; m*=2) {
      for (let k=0; k<m*m; k++) lattice[k] = random()-.5
      const weight = .62 * (4/m)**.73
      for (let y=0; y<n; y++) {
        const j = Math.floor(y*m/n), v = y*m/n-j
        const a = m*j, b = m*((j+1)%m), fy = v*v*(3-2*v)
        for (let x=0; x<n; x++) {
          const i = Math.floor(x*m/n), l = (i+1)%m, u = x*m/n-i
          const fx = u*u*(3-2*u)
          const p = lattice[a+i]*(1-fx)+lattice[a+l]*fx
          const q = lattice[b+i]*(1-fx)+lattice[b+l]*fx
          field[y*n+x] += weight*(p+(q-p)*fy)
        }
      }
    }
    for (let i=0; i<n*n; i++) bytes[i*4+c] = Math.round(255*T.MathUtils.clamp(.5+field[i],0,1))
  }
  for (let i=0; i<n*n; i++) {
    bytes[i*4+2] = 256*random()
    bytes[i*4+3] = random()>.992 ? 255 : 0
  }
  clouds = new T.DataTexture(bytes,n,n)
  clouds.wrapS = clouds.wrapT = T.RepeatWrapping
  clouds.minFilter = T.LinearMipmapLinearFilter
  clouds.magFilter = T.LinearFilter
  clouds.generateMipmaps = clouds.needsUpdate = true
  return clouds
}

// The aperture lives in gate space. A signed recess lets the mouth face
// either approach direction. The physical lip stays on the collision plane.
export function createApertureVeil() {
  const geo = new T.RingGeometry(.001,105,96,24)
  const mat = new T.ShaderMaterial({
    side:T.DoubleSide, forceSinglePass:true, transparent:true, depthWrite:false,
    uniforms:{
      mist:{value:portalTexture()}, energy:{value:0}, phase:{value:0},
      recess:{value:0}, contact:{value:0}, calm:{value:0}
    },
    vertexShader: `
      uniform float recess;
      varying vec2 point;
      void main(){
        point = position.xy / 74.2;
        vec3 p = position;
        p.z += recess * (1.0 - smoothstep(.0,1.,length(point)));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.);
      }
    `,
    fragmentShader: `
      varying vec2 point;
      uniform sampler2D mist;
      uniform float energy, phase, contact, calm;
      void main(){
        float r = length(point);
        float a = r>.0001 ? atan(point.y,point.x) : 0.;
        float lip = smoothstep(.77,1.,r);
        if (r>1.) {
          // A short conductor discharge curls away from the active rim.
          if (calm>.5 || energy<.22) discard;
          float x = r-1.;
          float life = smoothstep(.22,.74,energy)*(1.-smoothstep(.08,.39,x));
          vec2 kink = texture2D(mist, vec2(4.*x,phase*.67)).rg-.5;
          float bolt = abs(sin(3.*a+phase*.44+(kink.r+.35*kink.g)*smoothstep(0.,.09,x)));
          float flare = .0018/(.0018+bolt*bolt);
          float power = life*flare*(.7+.29*sin(9.*phase+2.*a));
          gl_FragColor = vec4(.1+flare,.53+flare,1.7,power);
          #include <colorspace_fragment>
          return;
        }
        if (energy<.001 && lip<.001) discard;
        float fill = smoothstep(.07,.74,energy-.23*(1.-r));
        // Spiral the sampling domain, rather than painting evenly spaced spokes.
        float radius = r * (1.+contact*3.8);
        float twist = 1.46*log(.065+radius) - phase*.77;
        vec2 dir = vec2(cos(a+twist),sin(a+twist));
        vec2 p = dir * (.28+.86*radius);
        vec2 flow = texture2D(mist,p+vec2(.19*radius,.1*phase)).rg-.5;
        vec4 lane = texture2D(mist,p*1.9+flow*.56+vec2(.17*phase,0.));
        vec4 grain = texture2D(mist,p*4.+flow*.48+lane.rg*.22-vec2(.0,.26*phase));
        vec4 eddy = texture2D(mist,point*2.3+grain.gr*.27+vec2(.09*phase,.16*phase));
        float band = sin(6.*(a+twist)+flow.x*6.+lane.g*3.3+grain.r);
        float gas = smoothstep(.31,.92,.43*grain.g+.61*lane.r+.105*band+.24*flow.y+.19*(eddy.r-.5));
        float core = smoothstep(.01,.23,radius);
        float ribbon = .019/(.019+abs(lane.g+.36*flow.y+grain.r*.24-.595));
        float arc = abs(sin(a*4.-r*3.+phase*1.7+eddy.g*2.4+grain.g));
        float lightning = (.012/(.012+arc))*smoothstep(.28,.87,r)*energy*(1.-calm);
        vec3 ink = vec3(.001,.004,.019);
        vec3 plasma = mix(vec3(.23,.018,.63),vec3(.001,.56,1.38),smoothstep(.18,.55,lane.g+flow.x*.44));
        vec3 col = ink + core*(plasma*(gas*gas*1.41+gas*.14)+vec3(.09,.55,1.)*ribbon*(.45+gas));
        col += vec3(.51,.87,1.)*(lightning*3.+smoothstep(.24,.7,grain.a)*core+gas*gas*gas*.31);
        col += vec3(.05,.52,1.1)*lip*(.4+energy+grain.r);
        col += contact*contact*vec3(.12,.48,.94)*(.21+gas+grain.g*.45)*(1.-calm);
        float opacity = max(lip*(.35+.55*energy),mix(smoothstep(.65,.93,r)*energy,1.,fill));
        gl_FragColor = vec4(col,opacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  })
  const mesh = new T.Mesh(geo,mat)
  mesh.name = 'gate_aperture_veil'
  return mesh
}

// Parameterize a closed-ended tube in camera space. Distribute rings by
// depth, with a long taper at the horizon. No render targets or scene copies.
export function createPassage() {
  const material = new T.ShaderMaterial({
    transparent:true, side:T.DoubleSide, forceSinglePass:true, depthWrite:false,
    uniforms:{ mist:{value:portalTexture()}, progress:{value:0}, calm:{value:0} },
    vertexShader: `
      uniform float progress, calm;
      varying vec2 wall;
      void main(){
        float v = uv.y;
        float a = uv.x * 6.2831853;
        float z = 5.+1350.*v*v;
        float t = progress*(1.-calm);
        float radius = (94.+5.*sin(17.*v+7.*t+3.*a))*(1.-smoothstep(.81,1.,v));
        vec2 bend = vec2(sin(8.*v+3.*t),cos(6.*v+4.*t))*vec2(25.,18.)*v*(1.-calm);
        vec2 xy = radius*vec2(cos(a),sin(a))+bend;
        wall = vec2(uv.x,v);
        gl_Position = projectionMatrix*vec4(xy,-z,1.);
      }
    `,
    fragmentShader: `
      varying vec2 wall;
      uniform sampler2D mist;
      uniform float progress, calm;
      void main(){
        float v = wall.y;
        float t = progress*(1.-calm);
        float z = v*1.4+t*1.5;
        float edge = 1.-smoothstep(.75,.94,v);
        vec2 st = vec2(wall.x*2.+v*.74-t*.14,z);
        vec2 curl = texture2D(mist,st).rg-.5;
        vec4 n = texture2D(mist,st*vec2(2.,1.8)+curl*.38+vec2(-v*2.1+t*.38,-t));
        vec4 fil = texture2D(mist,st*vec2(4.,3.)+curl*.62+n.rg*.2);
        float dust = smoothstep(.30,.86,.59*n.r+.45*fil.g+.55*curl.x);
        float strand = .018/(.018+abs(n.g+curl.y*.44+.17*fil.r-.57));
        float star = smoothstep(.15,.85,fil.a);
        vec3 nebula = mix(vec3(.03,.49,.82),vec3(.48,.14,.87),smoothstep(.27,.71,fil.r+curl.y));
        nebula = mix(nebula,vec3(1.,.41,.20),smoothstep(.61,.90,n.r+curl.y)*.64);
        vec3 col = vec3(.002,.003,.012)+edge*(nebula*(dust*dust*.92+.12*strand+.026)
          +vec3(.4,.76,1.)*(.55*strand*dust+1.4*star));
        // Electrical compression on entry. The warm opening expands from the vanishing point.
        float entry = 1.-smoothstep(.01,.21,progress);
        float exitPhase = smoothstep(.69,.96,progress);
        float center = 1.-v;
        float hot = exitPhase*exitPhase/(.004+center*center*8.);
        float glow = entry*(.22+v*v*2.7+dust*.68)+hot;
        col += mix(vec3(.27,.69,1.),vec3(1.,.47,.12),smoothstep(.0,.65,exitPhase))*glow*(1.-calm);
        col *= 1.-calm*.65;
        float fade = 1.-smoothstep(.84,.998,progress);
        gl_FragColor = vec4(col,fade);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(1,1,64,48),material)
  mesh.name = 'Gate passage'
  mesh.frustumCulled = mesh.visible = false
  mesh.renderOrder = -10
  function update(elapsed, reduced) {
    mesh.visible = elapsed>0
    material.uniforms.progress.value = elapsed/DURATION
    material.uniforms.calm.value = reduced ? 1 : 0
  }
  return { mesh, update }
}
