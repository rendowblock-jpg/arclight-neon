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
        // The photon ring and its accretion streams stay registered to the
        // gate while the recessed throat opens. Keep the centre optically deep.
        float fill = smoothstep(.08,.83,energy-.16*(1.-r));
        float R = r * (1.+1.65*contact);
        float twist = 1.21*log(.055+R) - phase*.77;
        vec2 dir = vec2(cos(a+twist),sin(a+twist));
        vec2 p = dir * (.35+.62*R);
        vec2 flow = texture2D(mist,p+vec2(0.,.085*phase)).rg-.5;
        vec4 lane = texture2D(mist,p*1.94+flow*.38+vec2(.11*phase,0.));
        vec4 grain = texture2D(mist,p*5.+flow*.72+lane.rg*.19-vec2(0.,.17*phase));
        float ang = a+twist+.39*flow.x+.15*(lane.g-.5);
        float spiral = sin(5.*ang+lane.r*3.7+1.18*grain.g+flow.y*4.3);
        float stream = smoothstep(.18,.98,spiral*.29+.63*lane.r+.69*flow.y+.31*grain.g);
        float ridge = abs(sin(10.*ang+lane.r*3.+grain.g*.86));
        float thread = .009/(.009+ridge*ridge);
        float iris = .205+.028*flow.x+.016*(lane.g-.5);
        float d = R-iris;
        float arc = .00032/(.00032+d*d);
        float core = smoothstep(-.03,.11,d);
        float fringe = abs(sin(4.*ang+5.*R+5.*lane.g+grain.g*1.7));
        float bolt = .0014/(.0014+fringe*fringe);
        vec3 plasma = mix(vec3(.16,.016,.62),vec3(.004,.45,1.18),smoothstep(.19,.69,lane.g+flow.x));
        vec3 ice = vec3(.14,.82,1.44);
        vec3 col = vec3(.0005,.0015,.009);
        col += core*(plasma*(stream*stream*(.62+grain.r)+.023)+ice*(thread*stream*.65
          +smoothstep(.35,.94,grain.a)+bolt*stream*1.6*(1.-calm)));
        col += ice*arc*(.45+1.3*stream+.18*grain.g);
        col += vec3(.015,.4,1.)*lip*(.35+energy+grain.r);
        col += vec3(.43,.86,1.)*smoothstep(.61,1.,contact)*(arc*2.+stream*.46+core*.06)*(1.-calm);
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
        float radius = (94.+3.*sin(17.*v+7.*t+3.*a))*(1.-smoothstep(.81,1.,v));
        vec2 bend = vec2(sin(8.*v+3.*t),cos(6.*v+4.*t))*vec2(12.,8.)*v*(1.-calm);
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
        // The flow advances down the actual depth rings. Angular repeats
        // are integral so there is no seam at the top of the passage.
        float u = wall.x;
        float a = 6.2831853*u;
        float z = 2.4*v+1.92*t;
        vec2 track = vec2(u+v*.38-t*.095,z*.52);
        vec2 curl = texture2D(mist,track).rg-.5;
        vec4 n = texture2D(mist,track*vec2(3.,2.2)+curl*.39+vec2(0.,.36*t));
        vec4 fil = texture2D(mist,track*vec2(8.,4.7)+curl*.71+n.rg*.22);
        float shear = a+v*2.65-t*.63+curl.g*.42+n.g*.14;
        float wave = sin(5.*shear+2.55*n.r+.78*fil.g+2.9*curl.y);
        float dust = smoothstep(.27,.99,.62*n.r+.43*fil.g+.52*curl.x+.235*wave);
        float filaments = abs(sin(13.*shear+3.4*n.r+fil.g));
        float thread = .004/(.004+filaments*filaments);
        float spark = smoothstep(.2,.93,fil.a);
        float fold = sin(32.*v+24.*t+2.*a+2.8*curl.y+1.2*n.g);
        float shock = .005/(.005+fold*fold);
        float iris = .786+.015*curl.x;
        float d = iris-v;
        float edge = smoothstep(-.015,.1,d);
        vec3 ice = vec3(.12,.79,1.48);
        vec3 gas = mix(vec3(.24,.025,.68),vec3(.002,.40,1.2),smoothstep(.28,.76,n.g+.65*curl.y));
        vec3 col = vec3(.00055,.001,.007);
        col += edge*(gas*(.018+dust*dust*(.69+fil.r*.55))+
          ice*(dust*(.67*thread+.28*shock)+spark*.77));
        float lens = .00023/(.00023+d*d);
        col += ice*lens*(.17+.74*dust+.07*wave);
        // A front runs out from the pupil at capture, then a second front
        // uncovers the *real* destination, centre first, after sector handover.
        float entry = 1.-smoothstep(.02,.24,progress);
        float pulse = v-.84+4.8*t+.055*curl.x;
        col += vec3(.34,.82,1.23)*entry*(.008/(.005+pulse*pulse)+.18*dust+.025)*(1.-calm);
        float open = smoothstep(.775,.997,progress);
        float delta = 1.075-v-1.20*open+.042*curl.g;
        float reveal = smoothstep(-.045,.045,delta);
        float hot = smoothstep(.60,.82,progress);
        float flare = .003/(.002+delta*delta);
        col += vec3(1.4,.65,.23)*hot*(flare*(.68+fil.g)+.004/(.002+(1.-v)*(1.-v)))*(1.-calm);
        col *= 1.-calm*.68;
        gl_FragColor = vec4(col,mix(reveal,1.-open,calm));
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
