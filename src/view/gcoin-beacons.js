import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  RingGeometry,
  TorusGeometry
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import beaconGlbUrl from '../../assets/models/gcoin-vault-beacon.glb'
import { GCOIN_BEACONS } from '../sim/gcoin.js'

const BEACON_SCALE = 15.5

function createFallbackCore() {
  const g = new Group()
  const hull = new Mesh(
    new OctahedronGeometry(1.1, 0),
    new MeshStandardMaterial({ color: 0x1e2836, metalness: 0.88, roughness: 0.3 })
  )
  const ring = new Mesh(
    new TorusGeometry(1.75, 0.12, 10, 28),
    new MeshStandardMaterial({ color: 0xf4bc32, metalness: 0.94, roughness: 0.24, emissive: 0x452d04, emissiveIntensity: 0.6 })
  )
  ring.rotation.x = 0.45
  const core = new Mesh(
    new CylinderGeometry(0.95, 0.95, 0.35, 12),
    new MeshBasicMaterial({ color: 0x42ecff })
  )
  g.add(hull, ring, core)
  return g
}

export function createGCoinBeaconField() {
  const group = new Group()
  group.name = 'GCoinVaultBeaconField'

  const haloGeo = new RingGeometry(2.35, 2.75, 36)
  const nodes = GCOIN_BEACONS.map((def, index) => {
    const holder = new Group()
    holder.name = 'GCoinBeacon_' + def.id
    holder.position.set(def.x, def.y, def.z)
    holder.scale.setScalar(BEACON_SCALE)

    const spinGroup = new Group()
    const fallback = createFallbackCore()
    spinGroup.add(fallback)
    holder.add(spinGroup)

    const haloMat = new MeshBasicMaterial({
      color: 0x59dcff,
      transparent: true,
      opacity: 0.42,
      side: DoubleSide,
      blending: AdditiveBlending,
      depthWrite: false
    })
    const halo = new Mesh(haloGeo, haloMat)
    halo.rotation.x = Math.PI * 0.5
    holder.add(halo)

    const goldRingMat = new MeshBasicMaterial({
      color: 0xffc84a,
      transparent: true,
      opacity: 0.34,
      side: DoubleSide,
      blending: AdditiveBlending,
      depthWrite: false
    })
    const outerHalo = new Mesh(haloGeo, goldRingMat)
    outerHalo.scale.setScalar(1.38)
    outerHalo.rotation.set(0.75, 0.4, 0)
    holder.add(outerHalo)

    holder.visible = def.sector === 0
    group.add(holder)

    return {
      index,
      def,
      holder,
      spinGroup,
      fallback,
      model: null,
      halo,
      haloMat,
      outerHalo,
      goldRingMat
    }
  })

  // Dynamic quantum siphon energy tether beam (zero per-frame allocations)
  const beamPos = new Float32Array(6)
  const beamGeo = new BufferGeometry()
  beamGeo.setAttribute('position', new BufferAttribute(beamPos, 3))
  const beamMat = new LineBasicMaterial({
    color: 0x62f0ff,
    transparent: true,
    opacity: 0.85,
    blending: AdditiveBlending
  })
  const beam = new Line(beamGeo, beamMat)
  beam.frustumCulled = false
  beam.visible = false
  group.add(beam)

  let loaded = false
  const loader = new GLTFLoader()
  if (typeof beaconGlbUrl === 'string' && beaconGlbUrl.length > 0) {
    loader.load(
      beaconGlbUrl,
      gltf => {
        const proto = gltf.scene
        if (!proto) return
        // Ensure emissive materials pop smoothly against space HDR
        proto.traverse(child => {
          if (child.isMesh && child.material) {
            child.frustumCulled = true
            const m = child.material
            if (m.isMeshStandardMaterial) {
              m.envMapIntensity = 2.1
              if (m.name && m.name.includes('Gold')) {
                m.emissive?.setHex(0x4a3106)
                m.emissiveIntensity = 0.75
                m.roughness = 0.24
              } else if (m.name && m.name.includes('Obsidian')) {
                m.emissive?.setHex(0x0b1624)
                m.emissiveIntensity = 0.45
              } else if (m.name && m.name.includes('Gunmetal')) {
                m.emissive?.setHex(0x132030)
                m.emissiveIntensity = 0.5
              }
              m.needsUpdate = true
            }
          }
        })
        for (const node of nodes) {
          const clone = proto.clone(true)
          node.spinGroup.remove(node.fallback)
          node.spinGroup.add(clone)
          node.model = clone
        }
        loaded = true
      },
      undefined,
      () => {
        // Keep clean procedural fallback on error
      }
    )
  }

  let activeSector = 0

  function setSector(sector) {
    activeSector = sector
    for (let i = 0; i < nodes.length; i++) {
      nodes[i].holder.visible = nodes[i].def.sector === sector
    }
    beam.visible = false
  }

  function update(time, dt, pose, gcoin) {
    const cooldowns = gcoin?.cooldowns
    const activeId = gcoin?.siphoning ? gcoin.activeBeaconId : null
    let beamDrawn = false

    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i]
      if (node.def.sector !== activeSector) continue

      const cd = cooldowns ? cooldowns[i] : 0
      const onCooldown = cd > 0
      const isSiphoning = activeId === node.def.id
      const spinRate = isSiphoning ? 1.85 : onCooldown ? 0.14 : 0.42

      node.spinGroup.rotation.y += dt * spinRate
      node.outerHalo.rotation.z -= dt * (isSiphoning ? 2.4 : 0.55)
      node.holder.position.y = node.def.y + Math.sin(time * 0.9 + i * 1.7) * 5.5

      const pulse = 0.5 + 0.5 * Math.sin(time * (isSiphoning ? 7.5 : 2.2) + i)
      node.haloMat.opacity = onCooldown ? 0.08 : (isSiphoning ? 0.65 + pulse * 0.3 : 0.28 + pulse * 0.22)
      node.goldRingMat.opacity = onCooldown ? 0.06 : (isSiphoning ? 0.55 + pulse * 0.3 : 0.22 + pulse * 0.18)
      const haloScale = isSiphoning ? 1.18 + pulse * 0.22 : 1.0 + pulse * 0.06
      node.halo.scale.setScalar(haloScale)

      if (isSiphoning && pose?.pos) {
        beamPos[0] = pose.pos.x
        beamPos[1] = pose.pos.y
        beamPos[2] = pose.pos.z
        beamPos[3] = node.holder.position.x
        beamPos[4] = node.holder.position.y
        beamPos[5] = node.holder.position.z
        beamGeo.attributes.position.needsUpdate = true
        beam.visible = true
        beamDrawn = true
      }
    }

    if (!beamDrawn) beam.visible = false
  }

  return {
    group,
    setSector,
    update,
    isLoaded: () => loaded
  }
}
