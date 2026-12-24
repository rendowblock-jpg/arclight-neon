import {
  AdditiveBlending, BoxGeometry, Color, CylinderGeometry, DynamicDrawUsage,
  ExtrudeGeometry, Frustum, Group, InstancedMesh, Matrix4, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, Object3D, PlaneGeometry,
  Quaternion, Shape, Sphere, TorusGeometry, Vector3
} from 'three'
import { collapseProtoByMaterialBucket } from './mesh-batch.js'
import { GCOIN_BEACONS } from '../sim/gcoin.js'

const TAU = Math.PI*2
const clamp = x => Math.max(0,Math.min(1,x))
const smooth = x => { x=clamp(x); return x*x*(3-2*x) }

// One metallic bucket for the moving collector jaws and one shared by the
// suspended seals and incoming coins. All geometry is built at boot.
function mint(seal) {
  const proto = new Group()
  const metal = (color,roughness,metalness,emissive) =>
    new MeshStandardMaterial({color,roughness,metalness,emissive})
  const graphite = metal(0x192533,.39,.72,0x050911)
  const steel = metal(0x8c9dab,.29,.8,0x10161e)
  const bronze = metal(0xae5f1e,.32,.85,0x321102)
  const gold = metal(0xffbd46,.22,.87,0xa04c05)
  const light = metal(0xffe8ab,.19,.73,0xffc35f)
  const ion = metal(0x52c4db,.24,.32,0x1aa4c8)
  const add = (geometry,material,z=0) => {
    const m = new Mesh(geometry,material)
    m.position.z = z
    proto.add(m)
    return m
  }
  function block(angle,r,z,w,h,d,material) {
    const m = add(new BoxGeometry(w,h,d),material,z)
    m.position.x = r*Math.cos(angle)
    m.position.y = r*Math.sin(angle)
    m.rotation.z = angle
  }
  function arc(r,t,z,start,len,material) {
    add(new TorusGeometry(r,t,6,Math.max(4,Math.ceil(len*7)),len),material,z).rotation.z=start
  }
  if (seal) {
    add(new CylinderGeometry(.97,.97,.23,32),bronze).rotation.x = Math.PI/2
    add(new CylinderGeometry(.83,.83,.26,32),graphite).rotation.x = Math.PI/2
    arc(.928,.068,.085,0,TAU,gold)
    arc(.79,.023,.145,0,TAU,light)
    // Same cut-corner hallmark as the flight instrument.
    const g = new Shape()
    g.moveTo(.51,.29)
    for (const [x,y] of [[.27,.53],[-.28,.53],[-.54,.27],[-.54,-.27],[-.28,-.53],[.49,-.53],[.49,.06],[-.04,.06],[-.04,-.13],[.29,-.13],[.29,-.32],[-.18,-.32],[-.33,-.17],[-.33,.17],[-.18,.32],[.18,.32],[.34,.16]]) g.lineTo(x,y)
    g.closePath()
    add(new ExtrudeGeometry(g,{depth:.048,bevelThickness:.017,bevelSize:.015,bevelSegments:1}),light,.15)
    for (let i=0;i<24;i++) block(i*TAU/24,.895,.159,.068,.036,.015,i%3 ? bronze : light)
  } else {
    // One of three independent radial locks. Thick chamfered faces, split
    // conducting rails, ceramic insulators and a recessed cyan status strip.
    const shell = new Shape()
    shell.absarc(0,0,1.63,-.82,.82,false)
    shell.absarc(0,0,1.32,.82,-.82,true)
    shell.closePath()
    add(new ExtrudeGeometry(shell,{depth:.28,curveSegments:10,bevelSize:.044,bevelThickness:.046,bevelSegments:1}),graphite,-.14)
    arc(1.33,.045,.18,-.82,1.64,gold)
    arc(1.64,.057,-.09,-.92,1.84,steel)
    arc(1.53,.035,.20,-.69,1.38,bronze)
    for (const s of [-1,1]) {
      arc(1.47,.023,.194,s<0?-.67:.16,.51,light)
      block(s*.779,1.49,0,.46,.15,.53,gold)
      block(s*.779,1.49,.27,.26,.093,.02,steel)
      for(let k=0;k<4;k++) block(s*(.26+k*.086),1.69,0,.11,.062,.23,steel)
    }
    block(0,1.49,0,.64,.28,.56,graphite)
    block(0,1.49,.24,.56,.23,.12,steel)
    block(0,1.47,.31,.46,.14,.06,graphite)
    block(0,1.45,.345,.26,.042,.018,ion)
    block(0,1.76,.01,.15,.40,.58,bronze)
    block(0,1.77,.30,.068,.35,.036,gold)
  }
  const [layer] = collapseProtoByMaterialBucket(proto,{envMapIntensity:1.85})
  return layer
}

function pool(group,geo,mat,count,name) {
  const mesh = new InstancedMesh(geo,mat,count)
  mesh.name = name
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.setColorAt(0,new Color(1,1,1))
  mesh.instanceColor.setUsage(DynamicDrawUsage)
  mesh.frustumCulled=false
  mesh.count=0
  group.add(mesh)
  return mesh
}

export function createGCoinBeaconField() {
  const group = new Group()
  group.name = 'GCoinVaultBeaconField'
  const seal = mint(true), lock = mint(false)
  const coins = pool(group,seal.geometry,seal.material,GCOIN_BEACONS.length+8,'VaultSeals')
  const jaws = pool(group,lock.geometry,lock.material,GCOIN_BEACONS.length*3,'VaultLocks')
  const glow = new MeshBasicMaterial({transparent:true,blending:AdditiveBlending,depthWrite:false})
  glow.onBeforeCompile = shader => {
    shader.vertexShader='varying vec2 haloPt;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n haloPt=position.xy*2.;')
    shader.fragmentShader='varying vec2 haloPt;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
      'float f=max(0.,1.-dot(haloPt,haloPt)); diffuseColor.a*=f*f*f;\n#include <opaque_fragment>')
  }
  const halos = pool(group,new PlaneGeometry(1,1),glow,160,'GCoinBeaconHalos')
  const layers = [jaws,coins,halos]
  const tmp = new Object3D(), star = new Object3D()
  const frame = new Quaternion(), path = new Vector3(), target = new Vector3()
  const view = new Matrix4(), frustum = new Frustum(), bounds = new Sphere()
  const warm = new Color(0xffb334), white = new Color(0xffefa8), cool = new Color(0x51dfff)
  const dim = new Color(.23,.28,.36), clear = new Color(1,1,1), tint = new Color()
  const nodes = GCOIN_BEACONS.map(b=>({b,center:new Vector3(b.x,b.y,b.z),rotation:new Quaternion(),aligned:false}))
  let sector=0, last=-1, flash=0
  function setSector(id) {
    sector=id
    last=-1
    flash=0
    for(const n of nodes) n.aligned=false
  }
  function put(mesh,obj,color) {
    obj.updateMatrix()
    mesh.setMatrixAt(mesh.count,obj.matrix)
    mesh.setColorAt(mesh.count++,color)
  }
  function flare(p,size,color,energy) {
    star.position.copy(p)
    star.scale.setScalar(size)
    put(halos,star,tint.copy(color).multiplyScalar(energy))
  }
  // Cubic approach with a decelerating last few metres. The last bend is
  // in the ship's current local frame so each stream follows a banking wing.
  function sample(u,side,origin,mount,pod) {
    const h = 1-u
    const arcLift = Math.sin(u * Math.PI)
    path.set(side*(pod[0] + h*14 + arcLift*(24 + u*18)), pod[1] + arcLift*15, pod[2] - h*10)
      .applyQuaternion(mount.quaternion).add(mount.position).lerp(origin, h*h*h)
    return path
  }
  function update(time,dt,pose,gc,mount,pod,camera,reduced=false) {
    coins.count=jaws.count=halos.count=0
    view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(view)
    star.quaternion.copy(camera.quaternion)
    flash = Math.max(0,flash-dt)
    if (last>=0 && gc?.cooldowns?.[last]>0) flash=.34
    last=-1
    for (let i=0;i<nodes.length;i++) {
      const n=nodes[i], b=n.b
      if (b.sector!==sector) continue
      const active = gc?.siphoning && gc.activeBeaconId===b.id
      const spent = gc?.cooldowns?.[i]>0
      const charge = active ? gc.siphonProgress : 0
      if (active) last=i
      bounds.center.copy(n.center)
      bounds.radius=54
      // Clear the sight line if the camera passes through the lock.
      const size = smooth((camera.position.distanceTo(n.center)-21)/91)
      if (size>.01 && frustum.intersectsSphere(bounds)) {
        // Gimbal the core towards the approaching pilot. Freeze its bearing
        // during a very close fly-through to avoid a mirrored one-frame flip.
        if (camera.position.distanceToSquared(n.center)>1600 || !n.aligned) {
          view.lookAt(camera.position,n.center,camera.up)
          frame.setFromRotationMatrix(view)
          if (!n.aligned) n.rotation.copy(frame)
          else n.rotation.slerp(frame,1-Math.exp(-dt*3))
          n.aligned=true
        }
        const spin = reduced ? 0 : time*.17+i*.77+(spent?1:charge)*1.8
        for(let k=0;k<3;k++) {
          tmp.position.copy(n.center)
          tmp.quaternion.copy(n.rotation)
          tmp.rotateZ(spin+k*TAU/3)
          tmp.translateX(size*(spent?-6:charge*7))
          tmp.scale.setScalar(22*size)
          put(jaws,tmp,spent?dim:clear)
        }
        if (!spent) {
          tmp.position.copy(n.center)
          tmp.quaternion.copy(n.rotation)
          tmp.rotateY(reduced?0:Math.sin(time*.86+i)*.35)
          tmp.scale.setScalar(21*size*(1-smooth((charge-.83)/.17)))
          if(tmp.scale.x>.05) put(coins,tmp,clear)
          flare(n.center,126*size,warm,.19+charge*.22)
        } else flare(n.center,28*size,cool,.27)
      }
      if (!active || pose.jump) continue
      for (let side=-1;side<=1;side+=2) {
        const count = reduced ? 8 : 42
        for(let k=0;k<count;k++) {
          const t=k/count
          const pos = sample(t,side,n.center,mount,pod)
          const diameter = Math.min(10,pos.distanceTo(camera.position)*.026)
          flare(pos,diameter,warm,.46+charge*.53)
        }
        if (reduced) continue
        // Exactly four paired arrivals. No particles or awards when a
        // contact breaks, even if a partial lock is retained by the sim.
        for(let k=0;k<4;k++) {
          const u=(charge-.16*k)/.52
          if (u<=0 || u>=1) continue
          tmp.position.copy(sample(u,side,n.center,mount,pod))
          tmp.quaternion.copy(camera.quaternion)
          tmp.rotateY(Math.sin(u*TAU+k)*.52)
          const scale = Math.min(6,tmp.position.distanceTo(camera.position)*.038) *
            smooth(u*8)*smooth((1-u)*9)
          if (scale<.015 || tmp.position.distanceToSquared(camera.position)<16) continue
          tmp.scale.setScalar(scale)
          put(coins,tmp,clear)
          flare(tmp.position,scale*5,white,.52)
        }
      }
    }
    if ((last>=0 || flash>0) && mount.visible && !pose.jump) {
      for(let side=-1;side<=1;side+=2) {
        target.set(side*pod[0],pod[1]+.38,pod[2]).applyQuaternion(mount.quaternion).add(mount.position)
        flare(target,3.6+flash*9,warm,.66+flash)
        flare(target,1.2+flash*5,white,1.65)
      }
    }
    for (let i=0;i<layers.length;i++) {
      const mesh=layers[i]
      mesh.visible=mesh.count>0
      if(mesh.visible) {
        mesh.instanceMatrix.needsUpdate=true
        mesh.instanceColor.needsUpdate=true
      }
    }
  }
  return { group,setSector,update,ready:Promise.resolve(true) }
}
