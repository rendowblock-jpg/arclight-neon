import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  Matrix4,
  Frustum,
  Sphere,
  DynamicDrawUsage,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  OctahedronGeometry,
  RingGeometry,
  TorusGeometry,
  Vector3
} from 'three'
import { loadGlbSafe } from './glb-loader.js'
import { collapseProtoByMaterialBucket } from './mesh-batch.js'
import beaconGlbUrl from '../../assets/models/gcoin-vault-beacon.glb'
import medallionGlbUrl from '../../assets/models/gcoin-medallion.glb'
import { GCOIN_BEACONS } from '../sim/gcoin.js'

const BEACON_SCALE = 15.5
const AMBIENT_COIN_COUNT = 3
const MAGNETIC_POOL_SIZE = 16

// Preallocated scratch vectors & colors for zero-allocation 120 Hz beacon/coin updates
const _podOffset = new Vector3()
const _podWorld = new Vector3()
const _ctrlPt = new Vector3()
const _arcPos = new Vector3()
const _cyanHaloColor = new Color(0x59dcff)
const _goldHaloColor = new Color(0xffc84a)
const _haloColorTmp = new Color()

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

// Lossless bucketed instanced pool: collapses untextured PBR/emitter GLB primitives into 1
// vertex-attributed Standard draw call while keeping textured circuit decals intact.
function makePool(group, proto, capacity) {
  const collapsed = collapseProtoByMaterialBucket(proto, { envMapIntensity: 2.2 })
  const layers = []
  const temp = new Matrix4()
  for (let i = 0; i < collapsed.length; i++) {
    const entry = collapsed[i]
    const mesh = new InstancedMesh(entry.geometry, entry.material, capacity)
    mesh.count = 0
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    mesh.frustumCulled = false // the field culls holders before filling the pool
    group.add(mesh)
    layers.push({ mesh, local: entry.local })
  }
  return {
    layerCount: layers.length,
    begin() {
      for (let i = 0; i < layers.length; i++) layers[i].mesh.count = 0
    },
    add(holder) {
      for (let i = 0; i < layers.length; i++) {
        const { mesh, local } = layers[i]
        mesh.setMatrixAt(mesh.count++, temp.multiplyMatrices(holder.matrixWorld, local))
      }
    },
    finish() {
      for (let i = 0; i < layers.length; i++) {
        const mesh = layers[i].mesh
        mesh.visible = mesh.count > 0
        if (mesh.visible) mesh.instanceMatrix.needsUpdate = true
      }
    }
  }
}

export function createGCoinBeaconField() {
  const group = new Group()
  group.name = 'GCoinVaultBeaconField'

  // Single instanced additive halo pool for all beacon inner + outer rings (6 -> 1 draw call).
  // Additive blending adds rgb * opacity linearly, so scaling instanceColor by opacity is exact.
  const haloGeo = new RingGeometry(2.58, 2.68, 48)
  const haloSharedMat = new MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 1.0,
    side: DoubleSide,
    blending: AdditiveBlending,
    depthWrite: false
  })
  const haloPool = new InstancedMesh(haloGeo, haloSharedMat, GCOIN_BEACONS.length * 2)
  haloPool.name = 'GCoinBeaconHalos'
  haloPool.count = 0
  haloPool.visible = false
  haloPool.frustumCulled = false
  haloPool.instanceMatrix.setUsage(DynamicDrawUsage)
  haloPool.setColorAt(0, _cyanHaloColor)
  if (haloPool.instanceColor) haloPool.instanceColor.setUsage(DynamicDrawUsage)
  group.add(haloPool)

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

    // Lightweight transform anchors (zero individual draw calls — rendered via haloPool).
    const halo = new Object3D()
    halo.rotation.x = Math.PI * 0.5
    holder.add(halo)

    const outerHalo = new Object3D()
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
      phase: index,
      fallback,
      model: null,
      halo,
      outerHalo,
      haloOpacity: 0.42,
      goldOpacity: 0.34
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

  const frustum = new Frustum(), projection = new Matrix4(), bounds = new Sphere()
  let spires, medallions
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
        spires = makePool(group, proto, nodes.length)
        for (const node of nodes) node.spinGroup.remove(node.fallback)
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
        medallions = makePool(group, proto, nodes.length * AMBIENT_COIN_COUNT + MAGNETIC_POOL_SIZE)
        for (const node of nodes) {
          for (const oc of node.orbitCoins) oc.holder.remove(oc.fallback)
        }
        for (const mc of magneticCoins) mc.holder.remove(mc.fallback)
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
    spawnTimer = 0
  }

  function update(time, dt, pose, gcoin, mount, pod, camera) {
    // Align both beams and the last metre of collection with the banked, animated hull.

    const cooldowns = gcoin?.cooldowns
    const activeId = gcoin?.siphoning ? gcoin.activeBeaconId : null
    let beamDrawn = false
    let activeNode = null

    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i]
      if (node.def.sector !== activeSector) continue

      const cd = cooldowns ? cooldowns[i] : 0
      const onCooldown = cd > 0
      const cameraDistance = node.holder.position.distanceTo(camera.position)
      const coinScale = .36 * Math.max(0, Math.min(1, (3200 - cameraDistance) / 1250))
      const isSiphoning = activeId === node.def.id
      const spinRate = isSiphoning ? 1.95 : onCooldown ? 0.14 : 0.44

      node.spinGroup.rotation.y += dt * spinRate
      node.outerHalo.rotation.z -= dt * (isSiphoning ? 2.5 : 0.55)
      node.holder.position.y = node.def.y + Math.sin(time * 0.9 + i * 1.7) * 5.5

      // Orbiting 3D physical G Coin medallions hovering visibly around every ready Spire
      node.orbitGroup.visible = !onCooldown && coinScale > 0
      if (node.orbitGroup.visible) {
        const orbitSpd = isSiphoning ? 2.8 : 0.85
        node.phase += dt * orbitSpd
        for (let c = 0; c < node.orbitCoins.length; c++) {
          const ang = node.phase + c * ((Math.PI * 2) / AMBIENT_COIN_COUNT)
          const r = isSiphoning ? 2.45 : 2.95
          const oc = node.orbitCoins[c].holder
          oc.scale.setScalar(coinScale)
          oc.position.set(Math.cos(ang) * r, Math.sin(time * 1.8 + c * 2.1) * 0.55, Math.sin(ang) * r)
          oc.rotation.y = time * 2.4 + c
          oc.rotation.x = Math.sin(time * 1.3 + c) * 0.25
        }
      }

      const pulse = 0.5 + 0.5 * Math.sin(time * (isSiphoning ? 7.5 : 2.2) + i)
      node.haloOpacity = onCooldown ? 0.05 : (isSiphoning ? 0.42 + pulse * 0.20 : 0.18 + pulse * 0.14)
      node.goldOpacity = onCooldown ? 0.04 : (isSiphoning ? 0.34 + pulse * 0.18 : 0.14 + pulse * 0.10)
      const haloScale = isSiphoning ? 1.18 + pulse * 0.22 : 1.0 + pulse * 0.06
      node.halo.scale.setScalar(haloScale)

      if (isSiphoning && pose?.pos) {
        activeNode = node
        lastSourceX = node.holder.position.x
        lastSourceY = node.holder.position.y
        lastSourceZ = node.holder.position.z

        // Connect glowing siphon beam to BOTH under-wing brushed-gold G-Coin Siphon Pods!
        _podOffset.set(pod[0], pod[1], pod[2])
        _podOffset.applyQuaternion(mount.quaternion)
        beamPos[0] = mount.position.x + _podOffset.x
        beamPos[1] = mount.position.y + _podOffset.y
        beamPos[2] = mount.position.z + _podOffset.z
        beamPos[3] = lastSourceX
        beamPos[4] = lastSourceY
        beamPos[5] = lastSourceZ
        beamPos[6] = lastSourceX
        beamPos[7] = lastSourceY
        beamPos[8] = lastSourceZ
        _podOffset.set(-pod[0], pod[1], pod[2])
        _podOffset.applyQuaternion(mount.quaternion)
        beamPos[9] = mount.position.x + _podOffset.x
        beamPos[10] = mount.position.y + _podOffset.y
        beamPos[11] = mount.position.z + _podOffset.z
        beamGeo.attributes.position.needsUpdate = true
        beam.visible = true
        beamDrawn = true
      }
    }

    if (!beamDrawn) beam.visible = false

    // Trigger celebratory magnetic coin burst if a beacon just finished siphoning
    if (lastSiphoningId && !activeId && nodes.some(node => node.def.id === lastSiphoningId && cooldowns?.[node.index] > 0)) {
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
        _podOffset.set(pod[0] * mc.podSide, pod[1], pod[2])
        _podOffset.applyQuaternion(mount.quaternion)
        _podWorld.copy(mount.position).add(_podOffset)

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

    projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(projection)
    spires?.begin()
    medallions?.begin()
    let haloCount = 0
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i]
      if (!n.holder.visible) continue
      bounds.center.copy(n.holder.position)
      bounds.radius = BEACON_SCALE * 4
      if (!frustum.intersectsSphere(bounds)) continue
      n.holder.updateMatrixWorld(true)
      spires?.add(n.spinGroup)
      // Batch inner cyan + outer gold additive halos into 1 draw call
      haloPool.setMatrixAt(haloCount, n.halo.matrixWorld)
      haloPool.setColorAt(haloCount, _haloColorTmp.copy(_cyanHaloColor).multiplyScalar(n.haloOpacity))
      haloCount++
      haloPool.setMatrixAt(haloCount, n.outerHalo.matrixWorld)
      haloPool.setColorAt(haloCount, _haloColorTmp.copy(_goldHaloColor).multiplyScalar(n.goldOpacity))
      haloCount++
      if (n.orbitGroup.visible) {
        for (let j = 0; j < n.orbitCoins.length; j++) medallions?.add(n.orbitCoins[j].holder)
      }
    }
    for (let i = 0; i < magneticCoins.length; i++) {
      const mc = magneticCoins[i]
      if (!mc.active) continue
      mc.holder.updateMatrixWorld(true)
      medallions?.add(mc.holder)
    }
    haloPool.count = haloCount
    haloPool.visible = haloCount > 0
    if (haloPool.visible) {
      haloPool.instanceMatrix.needsUpdate = true
      if (haloPool.instanceColor) haloPool.instanceColor.needsUpdate = true
    }
    spires?.finish()
    medallions?.finish()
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
