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
  TorusGeometry,
  Vector3
} from 'three'
import { loadGlbSafe } from './glb-loader.js'
import beaconGlbUrl from '../../assets/models/gcoin-vault-beacon.glb'
import medallionGlbUrl from '../../assets/models/gcoin-medallion.glb'
import { GCOIN_BEACONS } from '../sim/gcoin.js'

const BEACON_SCALE = 15.5
const AMBIENT_COIN_COUNT = 3
const MAGNETIC_POOL_SIZE = 16

// Preallocated scratch vectors for zero-allocation 120 Hz magnetic coin trajectories
const _podOffset = new Vector3()
const _podWorld = new Vector3()
const _ctrlPt = new Vector3()
const _arcPos = new Vector3()

function tuneVaultMaterials(proto) {
  proto.traverse(child => {
    if (child.isMesh && child.material) {
      child.frustumCulled = true
      const m = child.material
      if (m.isMeshStandardMaterial) {
        m.envMapIntensity = 2.2
        const n = m.name || ''
        if (n.includes('Gold')) {
          m.emissive?.setHex(0x563906)
          m.emissiveIntensity = 0.85
          m.roughness = 0.24
        } else if (n.includes('Obsidian') || n.includes('Grime')) {
          m.emissive?.setHex(0x0c1828)
          m.emissiveIntensity = 0.50
        } else if (n.includes('Gunmetal')) {
          m.emissive?.setHex(0x162436)
          m.emissiveIntensity = 0.55
        } else if (n.includes('Circuit')) {
          m.emissiveIntensity = 1.65
        } else if (n.includes('Cyan') || n.includes('Plasma')) {
          m.emissiveIntensity = 2.2
        } else if (n.includes('Amber') || n.includes('Strobe')) {
          m.emissiveIntensity = 2.0
        }
        m.needsUpdate = true
      }
    }
  })
}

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

function createFallbackCoin() {
  const coin = new Mesh(
    new CylinderGeometry(0.85, 0.85, 0.24, 8),
    new MeshStandardMaterial({
      color: 0xf6c338,
      metalness: 0.94,
      roughness: 0.22,
      emissive: 0x5c3e06,
      emissiveIntensity: 0.85
    })
  )
  coin.rotation.x = Math.PI * 0.5
  return coin
}

export function createGCoinBeaconField() {
  const group = new Group()
  group.name = 'GCoinVaultBeaconField'

  const haloGeo = new RingGeometry(2.58, 2.68, 48)
  const nodes = GCOIN_BEACONS.map((def, index) => {
    const holder = new Group()
    holder.name = 'GCoinBeacon_' + def.id
    holder.position.set(def.x, def.y, def.z)
    holder.scale.setScalar(BEACON_SCALE)

    const spinGroup = new Group()
    const fallback = createFallbackCore()
    spinGroup.add(fallback)
    holder.add(spinGroup)

    // 3 ambient physical 3D G Coin medallions orbiting each active Vault Spire
    const orbitGroup = new Group()
    const orbitCoins = []
    for (let c = 0; c < AMBIENT_COIN_COUNT; c++) {
      const coinHolder = new Group()
      const fbCoin = createFallbackCoin()
      coinHolder.add(fbCoin)
      coinHolder.scale.setScalar(0.36)
      orbitGroup.add(coinHolder)
      orbitCoins.push({ holder: coinHolder, fallback: fbCoin, model: null })
    }
    holder.add(orbitGroup)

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
      orbitGroup,
      orbitCoins,
      fallback,
      model: null,
      halo,
      haloMat,
      outerHalo,
      goldRingMat
    }
  })

  // Zero-allocation pool of 16 magnetic physical 3D G Coin medallions streaming into Arclight's siphon pods
  const magneticCoins = []
  for (let i = 0; i < MAGNETIC_POOL_SIZE; i++) {
    const holder = new Group()
    holder.visible = false
    const fb = createFallbackCoin()
    holder.add(fb)
    group.add(holder)
    magneticCoins.push({
      holder,
      fallback: fb,
      model: null,
      active: false,
      t: 0,
      duration: 0.95,
      podSide: i % 2 === 0 ? 1 : -1,
      arcLift: 14 + (i % 5) * 6,
      arcSide: ((i % 3) - 1) * 18,
      startX: 0,
      startY: 0,
      startZ: 0
    })
  }

  // Dual curved quantum siphon energy beams from Vault Spire to Arclight's Left & Right Siphon Pods
  const beamPos = new Float32Array(12)
  const beamGeo = new BufferGeometry()
  beamGeo.setAttribute('position', new BufferAttribute(beamPos, 3))
  const beamMat = new LineBasicMaterial({
    color: 0x62f0ff,
    transparent: true,
    opacity: 0.88,
    blending: AdditiveBlending
  })
  const beam = new Line(beamGeo, beamMat)
  beam.frustumCulled = false
  beam.visible = false
  group.add(beam)

  let loaded = false
  let medallionLoaded = false
  let resolveBeacon = null
  let resolveMedallion = null
  const beaconReady = new Promise(r => { resolveBeacon = r })
  const medallionReady = new Promise(r => { resolveMedallion = r })
  const ready = Promise.all([beaconReady, medallionReady])
  if (typeof beaconGlbUrl === 'string' && beaconGlbUrl.length > 0) {
    loadGlbSafe(
      beaconGlbUrl,
      'beacon',
      gltf => {
        const proto = gltf.scene
        if (!proto) return
        tuneVaultMaterials(proto)
        for (const node of nodes) {
          const clone = proto.clone(true)
          node.spinGroup.remove(node.fallback)
          node.spinGroup.add(clone)
          node.model = clone
        }
        loaded = true
        resolveBeacon?.(true)
      },
      () => {
        // Keep clean procedural fallback on error
        resolveBeacon?.(false)
      }
    )
  } else {
    resolveBeacon?.(false)
  }

  if (typeof medallionGlbUrl === 'string' && medallionGlbUrl.length > 0) {
    loadGlbSafe(
      medallionGlbUrl,
      'medallion',
      gltf => {
        const proto = gltf.scene
        if (!proto) return
        tuneVaultMaterials(proto)
        for (const node of nodes) {
          for (const oc of node.orbitCoins) {
            const clone = proto.clone(true)
            oc.holder.remove(oc.fallback)
            oc.holder.add(clone)
            oc.model = clone
          }
        }
        for (const mc of magneticCoins) {
          const clone = proto.clone(true)
          mc.holder.remove(mc.fallback)
          mc.holder.add(clone)
          mc.model = clone
        }
        medallionLoaded = true
        resolveMedallion?.(true)
      },
      () => {
        // Keep fallback gold coin mesh on error
        resolveMedallion?.(false)
      }
    )
  } else {
    resolveMedallion?.(false)
  }

  let activeSector = 0
  let spawnTimer = 0
  let burstTimer = 0
  let lastSiphoningId = null
  let lastSourceX = 0
  let lastSourceY = 0
  let lastSourceZ = 0

  function spawnMagneticCoin(sx, sy, sz, idxSeed) {
    for (let i = 0; i < magneticCoins.length; i++) {
      const mc = magneticCoins[i]
      if (!mc.active) {
        mc.active = true
        mc.t = 0
        mc.duration = 0.72 + ((i + idxSeed) % 4) * 0.14
        mc.startX = sx + (((i * 7) % 11) - 5) * 2.6
        mc.startY = sy + (((i * 5) % 9) - 4) * 2.4
        mc.startZ = sz + (((i * 3) % 11) - 5) * 2.6
        mc.holder.position.set(mc.startX, mc.startY, mc.startZ)
        mc.holder.scale.setScalar(0.1)
        mc.holder.visible = true
        return
      }
    }
  }

  function setSector(sector) {
    activeSector = sector
    for (let i = 0; i < nodes.length; i++) {
      nodes[i].holder.visible = nodes[i].def.sector === sector
    }
    for (let i = 0; i < magneticCoins.length; i++) {
      magneticCoins[i].active = false
      magneticCoins[i].holder.visible = false
    }
    beam.visible = false
    burstTimer = 0
    lastSiphoningId = null
  }

  function update(time, dt, pose, gcoin) {
    const cooldowns = gcoin?.cooldowns
    const activeId = gcoin?.siphoning ? gcoin.activeBeaconId : null
    let beamDrawn = false
    let activeNode = null

    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i]
      if (node.def.sector !== activeSector) continue

      const cd = cooldowns ? cooldowns[i] : 0
      const onCooldown = cd > 0
      const isSiphoning = activeId === node.def.id
      const spinRate = isSiphoning ? 1.95 : onCooldown ? 0.14 : 0.44

      node.spinGroup.rotation.y += dt * spinRate
      node.outerHalo.rotation.z -= dt * (isSiphoning ? 2.5 : 0.55)
      node.holder.position.y = node.def.y + Math.sin(time * 0.9 + i * 1.7) * 5.5

      // Orbiting 3D physical G Coin medallions hovering visibly around every ready Spire
      node.orbitGroup.visible = !onCooldown
      if (!onCooldown) {
        const orbitSpd = isSiphoning ? 2.8 : 0.85
        for (let c = 0; c < node.orbitCoins.length; c++) {
          const ang = time * orbitSpd + c * ((Math.PI * 2) / AMBIENT_COIN_COUNT) + i
          const r = isSiphoning ? 2.45 : 2.95
          const oc = node.orbitCoins[c].holder
          oc.position.set(Math.cos(ang) * r, Math.sin(time * 1.8 + c * 2.1) * 0.55, Math.sin(ang) * r)
          oc.rotation.y = time * 2.4 + c
          oc.rotation.x = Math.sin(time * 1.3 + c) * 0.25
        }
      }

      const pulse = 0.5 + 0.5 * Math.sin(time * (isSiphoning ? 7.5 : 2.2) + i)
      node.haloMat.opacity = onCooldown ? 0.05 : (isSiphoning ? 0.42 + pulse * 0.20 : 0.18 + pulse * 0.14)
      node.goldRingMat.opacity = onCooldown ? 0.04 : (isSiphoning ? 0.34 + pulse * 0.18 : 0.14 + pulse * 0.10)
      const haloScale = isSiphoning ? 1.18 + pulse * 0.22 : 1.0 + pulse * 0.06
      node.halo.scale.setScalar(haloScale)

      if (isSiphoning && pose?.pos) {
        activeNode = node
        lastSourceX = node.holder.position.x
        lastSourceY = node.holder.position.y
        lastSourceZ = node.holder.position.z

        // Connect glowing siphon beam to BOTH under-wing brushed-gold G-Coin Siphon Pods!
        _podOffset.set(5.65, -0.26, 1.75)
        if (pose.q) _podOffset.applyQuaternion(pose.q)
        beamPos[0] = pose.pos.x + _podOffset.x
        beamPos[1] = pose.pos.y + _podOffset.y
        beamPos[2] = pose.pos.z + _podOffset.z
        beamPos[3] = lastSourceX
        beamPos[4] = lastSourceY
        beamPos[5] = lastSourceZ
        beamPos[6] = lastSourceX
        beamPos[7] = lastSourceY
        beamPos[8] = lastSourceZ
        _podOffset.set(-5.65, -0.26, 1.75)
        if (pose.q) _podOffset.applyQuaternion(pose.q)
        beamPos[9] = pose.pos.x + _podOffset.x
        beamPos[10] = pose.pos.y + _podOffset.y
        beamPos[11] = pose.pos.z + _podOffset.z
        beamGeo.attributes.position.needsUpdate = true
        beam.visible = true
        beamDrawn = true
      }
    }

    if (!beamDrawn) beam.visible = false

    // Trigger celebratory magnetic coin burst if a beacon just finished siphoning
    if (lastSiphoningId && !activeId) {
      burstTimer = 0.85
    }
    lastSiphoningId = activeId

    if (activeNode) {
      spawnTimer += dt
      if (spawnTimer >= 0.095) {
        spawnTimer = 0
        spawnMagneticCoin(lastSourceX, lastSourceY, lastSourceZ, Math.floor(time * 10))
      }
    } else if (burstTimer > 0) {
      burstTimer = Math.max(0, burstTimer - dt)
      spawnTimer += dt
      if (spawnTimer >= 0.06) {
        spawnTimer = 0
        spawnMagneticCoin(lastSourceX, lastSourceY, lastSourceZ, Math.floor(time * 13))
      }
    }

    // Animate all active magnetic flying 3D G Coins along curved Bézier trajectories into Arclight's siphon pods
    if (pose?.pos) {
      for (let i = 0; i < magneticCoins.length; i++) {
        const mc = magneticCoins[i]
        if (!mc.active) continue
        mc.t += dt / mc.duration
        if (mc.t >= 1) {
          mc.active = false
          mc.holder.visible = false
          continue
        }
        const u = mc.t
        const inv = 1 - u
        // Compute world target right inside Arclight 07's port or starboard under-wing gold siphon pod
        _podOffset.set(5.65 * mc.podSide, -0.26, 1.75)
        if (pose.q) _podOffset.applyQuaternion(pose.q)
        _podWorld.copy(pose.pos).add(_podOffset)

        // Elevated curved midpoint so coins visibly arc through space around the ship!
        _ctrlPt.set(
          (mc.startX + _podWorld.x) * 0.5 + mc.arcSide * mc.podSide,
          (mc.startY + _podWorld.y) * 0.5 + mc.arcLift,
          (mc.startZ + _podWorld.z) * 0.5
        )

        // Quadratic Bézier evaluation (zero heap allocations)
        const b0 = inv * inv
        const b1 = 2 * inv * u
        const b2 = u * u
        _arcPos.set(
          b0 * mc.startX + b1 * _ctrlPt.x + b2 * _podWorld.x,
          b0 * mc.startY + b1 * _ctrlPt.y + b2 * _podWorld.y,
          b0 * mc.startZ + b1 * _ctrlPt.z + b2 * _podWorld.z
        )
        mc.holder.position.copy(_arcPos)
        mc.holder.rotation.y += dt * 9.5
        mc.holder.rotation.x += dt * 4.2
        // Scale pops big mid-flight so the embossed 3D gold "G" is unmistakably visible, then zips into pod
        const sc = u < 0.2 ? (u / 0.2) * 3.4 : u > 0.82 ? ((1 - u) / 0.18) * 3.4 : 3.4
        mc.holder.scale.setScalar(Math.max(0.1, sc))
      }
    }
  }

  return {
    group,
    setSector,
    update,
    isLoaded: () => loaded,
    isMedallionLoaded: () => medallionLoaded,
    ready
  }
}
