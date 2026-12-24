import * as T from 'three'
import { createSky } from './sky.js'
import { loadPBRTextures } from './view/pbr-textures.js'
import { PBR_URLS } from './view/pbr-assets.js'
import { createPlanets, PLANET_BODIES, computeShipBodyReflection } from './view/planets.js'
import { createOrbitalPair, pixelBudget } from './view/orbit.js'
import { createGate } from './gate.js'
import { createField } from './field.js'
import { createShip } from './ship.js'
import { createCockpit } from './cockpit.js'
import { createCameraRig } from './view/camera.js'
import { createLightingRig } from './view/lighting.js'
import { createPostPipeline, classifyGpuRenderer } from './view/postfx.js'
import { createStationSet, createRelayBeacon, createTrafficPool, createSolarExchange } from './view/stations.js'
import { createGCoinBeaconField } from './view/gcoin-beacons.js'
import { createEchoLayer } from './view/echo-fx.js'
import { createNacreWorld } from './view/nacre-mesh.js'
import { createAtmosphereFX } from './view/atmosphere-fx.js'
import { getStationForSector, getSiteById, resolveEntityWorldPos, resolveStationFrame } from './world/expedition.js'
import { NACRE_SECTOR_INDEX, NACRE_CENTER, NACRE_RADIUS } from './world/nacre-terrain.js'
import { WORLD_GRAPH, DURATION, clamp } from './flight.js'

const _tmpPos = new T.Vector3()
const _shipFwd = new T.Vector3()
const _nacreDrawState = { aglM: 9999, dustIntensity: 0, headlight: 0, surfaceGuide: false, basinReturn: false, slopePreview: false }
const _planetProxScratch = {
  bodyId: null, name: null, altitudeM: 999999, surfaceRadiusM: 0, orbitalFloorM: 0,
  hasAtmosphere: false, atmosphereColor: 0,
  inAtmosphere: false, atmoIntensity: 0, inRingPlane: false, ringDensity: 0, normalOut: new T.Vector3()
}
const _shipReflectionScratch = {
  direction: new T.Vector3(0, -1, 0),
  angularSine: 0,
  angularCosine: 1,
  bounceColor: new T.Color(0x6ea8e0),
  dominantId: ''
}
const NACRE_REFLECTION_BODY = Object.freeze({
  id: 'nacre',
  center: NACRE_CENTER,
  surfaceRadiusM: NACRE_RADIUS
})
const _fieldExtras = { lightState: null, headlight: 0, shipPos: null, shipQuat: null, engineGlow: 0 }
const _rigEnv = { atmoIntensity: 0, dustIntensity: 0, gearCompression: 0 }
const _stationFrameScratch = {
  station: null,
  pos: new T.Vector3(),
  vel: new T.Vector3(),
  q: new T.Quaternion(),
  forward: new T.Vector3(),
  approachAxis: new T.Vector3(),
  right: new T.Vector3(),
  up: new T.Vector3()
}

function detectGpuClass(gl) {
  try {
    const ext = gl?.getExtension?.('WEBGL_debug_renderer_info')
    const raw = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl?.getParameter?.(gl.RENDERER)
    return classifyGpuRenderer(raw)
  } catch {
    return 'discrete'
  }
}

export async function createScene(canvas, flight, graph = WORLD_GRAPH, options = {}) {
  const touchDisplay = window.matchMedia('(pointer: coarse)')
  const handheld = touchDisplay.matches
  // Keep hardware MSAA enabled on mobile TBDR GPUs (Apple/Adreno/Mali resolve MSAA in on-chip tile SRAM),
  // preventing jagged edges in Compat tier while shader & vertex optimizations cut GPU load 3-4x.
  const renderer = new T.WebGLRenderer({ canvas, alpha: false, antialias: true, powerPreference: 'high-performance' })
  const gpuClass = detectGpuClass(renderer.getContext())
  const isSoftwareGl = gpuClass === 'software'
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(52, 1, 1, 450000)

  const lighting = createLightingRig(scene, renderer)
  await loadPBRTextures(renderer, PBR_URLS, handheld)
  const sky = await createSky(scene, renderer, handheld)
  const planets = createPlanets(scene, sky.textures, { handheld })
  sky.setLattice(planets.lattice)
  const field = createField(scene, undefined, { handheld })
  const rig = createCameraRig(camera)
  const postfx = createPostPipeline(renderer, scene, camera, { tier: options.tier || 'compat', gpuClass })
  const atmosphere = createAtmosphereFX(scene, { handheld })

  // Authoritative orbital gates
  const maxGates = Math.max(...graph.sectors.map(s => s.gates.length))
  const gates = Array.from({ length: maxGates }, () => {
    const gate = createGate()
    scene.add(gate.group)
    return gate
  })

  // Monumental sector stations (Meridian, Spindle, Cairn), Silent Relay, and living traffic
  const stations = createStationSet()
  scene.add(stations.meridian.group, stations.spindle.group, stations.cairn.group)
  const relay = createRelayBeacon()
  const relayDef = getSiteById('kepler.silent-relay')
  if (relayDef) {
    resolveEntityWorldPos(relayDef, 0, relay.group.position)
  }
  scene.add(relay.group)
  const gcoinBeacons = createGCoinBeaconField()
  scene.add(gcoinBeacons.group)

  const exchange = createSolarExchange()
  scene.add(exchange.group)
  const trafficPool = createTrafficPool(4)
  const orbitalPair = createOrbitalPair()
  scene.add(trafficPool.group)

  // Depth-tested Echo cyberspace layer & continuous Nacre spherical terrain world
  const echoLayer = createEchoLayer(scene)
  const nacreWorld = createNacreWorld(scene)

  const covered = []
  const icy = new T.Color(0x6eeaff)
  const amber = new T.Color(0xffbd72)
  const oldKey = new T.Color(), oldBack = new T.Color()
  let prevSector = -1
  // Keep a single instance per inspected craft, with only the live ship in the flight scene.
  const fleet = new Map()
  function prepareCraft(profile) {
    if (!fleet.has(profile.id)) fleet.set(profile.id, createShip(profile))
    return fleet.get(profile.id)
  }
  let ship = prepareCraft(flight.craft)
  const cockpit = createCockpit(flight.craft)
  camera.add(cockpit.group)
  scene.add(ship.group, camera)

  const state = {
    prepareCraft,
    get activeShip() { return ship },
    get cockpit() { return cockpit },
    mountCraft(next) {
      if (!next.isHeroLoaded()) return false
      scene.remove(ship.group)
      ship = next
      scene.add(ship.group)
      cockpit.setCraft(next.craft)
      if (!next._shadersWarmed && typeof renderer.compile === 'function') {
        const saved = []
        next.group.traverse(obj => {
          if (!obj.visible || obj.frustumCulled) {
            saved.push({ obj, vis: obj.visible, culled: obj.frustumCulled })
            obj.visible = true
            obj.frustumCulled = false
          }
        })
        try {
          renderer.compile(scene, camera)
          next._shadersWarmed = true
        } catch {
          // Safe fallback on mock/headless contexts.
        } finally {
          for (let i = 0; i < saved.length; i++) {
            saved[i].obj.visible = saved[i].vis
            saved[i].obj.frustumCulled = saved[i].culled
          }
        }
      }
      return true
    },
    camera,
    renderer,
    isSoftwareGl,
    gpuClass,
    rig,
    lighting,
    postfx,
    quality: 1,
    ratio: 1,
    tier: options.tier || 'compat',
    get view() { return rig.view },
    set view(v) { rig.view = v },
    get orbitX() { return rig.orbitX },
    set orbitX(v) { rig.orbitX = v },
    get orbitY() { return rig.orbitY },
    set orbitY(v) { rig.orbitY = v },
    get reducedMotion() { return rig.reducedMotion },
    set reducedMotion(v) { rig.reducedMotion = Boolean(v) },
    get photoMode() { return rig.photoMode },
    set photoMode(v) { rig.photoMode = Boolean(v) }
  }

  state.setTier = nextTier => {
    state.tier = nextTier
    postfx.setTier(nextTier)
    state.resize()
  }

  let lastWidth, lastHeight, lastRatio, lastTier
  const _stationUpdateOpts = { docking: false, approachGlow: 0.95, distance: 0 }
  const _stationUpdateMap = {}
  let _lastStationKey = null
  const _shipUpdateOpts = {
    planet: null, bodyReflection: null, lightState: null,
    siphoning: false, siphonProgress: 0, unbankedG: 0, clawPreArm: false,
    airbrake: 0, speed: 0, gear: 0, gearCompression: 0, rcs: null,
    headlight: 0, hoverVentral: 0, dockAssist: 0, upgrades: null
  }
  state.resize = () => {
    const w = innerWidth, h = innerHeight
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const maxPixels = state.tier === 'ultra' ? 4200000 : state.tier === 'balanced' ? 2400000 : 2100000
    const maxDpr = isSoftwareGl ? 1.0 : (state.tier === 'compat' ? 1.25 : gpuClass === 'integrated' ? 1.35 : 1.65)
    state.ratio = pixelBudget(w,h,devicePixelRatio,maxDpr,maxPixels,state.quality,
      touchDisplay.matches && !isSoftwareGl)
    _rigEnv.handheld = touchDisplay.matches
    // The two resize events from browser chrome often report the same
    // dimensions. Resize the backing buffer & FBOs exactly once per new size or tier.
    if (w !== lastWidth || h !== lastHeight || state.ratio !== lastRatio || state.tier !== lastTier) {
      if (w !== lastWidth || h !== lastHeight || state.ratio !== lastRatio) {
        renderer.setDrawingBufferSize(w,h,state.ratio)
      }
      postfx.resize(w, h, state.ratio)
      lastWidth = w
      lastHeight = h
      lastRatio = state.ratio
      lastTier = state.tier
    }
    planets.setDetail(state.tier !== 'compat')
  }
  state.resize()

  // Strictly read-only render pass driven by interpolated pose & mission state.
  state.draw = (time, dt, pose = flight, mission = null) => {
    const { pos, q, sector, speed, boost, bank, warp } = pose
    const sectorObj = graph.sectors[sector] || graph.sectors[0]
    const sectorGates = sectorObj.gates

    if (sector !== prevSector) {
      gates.forEach((gateObj, i) => {
        const g = sectorGates[i]
        gateObj.group.visible = Boolean(g)
        if (!g) return
        gateObj.group.scale.setScalar(g.scale)
        gateObj.group.position.copy(g.pos)
        gateObj.group.rotation.y = g.yaw
      })
      lighting.setSector(sectorObj)
      planets.setSector(sector)
      stations.setActiveSector(sector)
      gcoinBeacons.setSector(sector)
      relay.group.visible = sector === 0
      nacreWorld.setVisible(sector === NACRE_SECTOR_INDEX)
      if (sector === NACRE_SECTOR_INDEX) {
        nacreWorld.setLighting(lighting.getState())
      }
      prevSector = sector
    }

    exchange.update(sector, time)
    const inShadowBasin = sector === NACRE_SECTOR_INDEX && mission?.nacre?.biome === 'shadow-basin' && (mission?.nacre?.aglM ?? 9999) < 350
    lighting.setEclipse(inShadowBasin ? 0.85 : 0)
    const lightState = lighting.getState()
    const autoLight = Boolean(mission?.headlight || inShadowBasin || (mission?.docking?.state === 'approaching' && (mission.docking.axialDist ?? 999) < 180))
    const hlIntensity = autoLight ? 1 : 0
    _shipFwd.set(0, -0.052, -1).normalize().applyQuaternion(q)

    _fieldExtras.lightState = lightState
    _fieldExtras.headlight = hlIntensity
    _fieldExtras.shipPos = pos
    _fieldExtras.shipQuat = q
    _fieldExtras.engineGlow = Math.min(1, clamp(speed / 680) * 0.55 + Math.max(boost, warp) * 0.95)


    planets.update(time, dt, pose, lightState)
    const planetProx = mission?.planet || planets.getProximity(sector, pos, _planetProxScratch)

    // Update active sector station world transform so visual docking bay aligns 1:1 with DockingSystem berth frame
    const activeStation = getStationForSector(sector)
    const stationMesh = activeStation ? stations.byId[activeStation.id] : null
    if (activeStation && stationMesh) {
      const frame = resolveStationFrame(activeStation, time, _stationFrameScratch)
      stationMesh.group.quaternion.copy(frame.q)
      if (stationMesh.dockPortLocal) {
        _tmpPos.copy(stationMesh.dockPortLocal).applyQuaternion(frame.q)
        stationMesh.group.position.copy(frame.pos).sub(_tmpPos)
      } else {
        stationMesh.group.position.copy(frame.pos)
      }
      if (typeof stations.setSearchlight === 'function') {
        stations.setSearchlight(pos, _shipFwd, hlIntensity)
      }
      const deltas = mission?.echo?.worldDeltas
      const sectorEnhanced = sector === 0
        ? Boolean(deltas?.includes('repair-relay') || deltas?.includes('open-mirror-lane'))
        : sector === 1
          ? Boolean(deltas?.includes('predict-gaps') || deltas?.includes('unlock-tender-line'))
          : Boolean(deltas?.includes('activate-surface-guide') || deltas?.includes('record-basin-return'))
      const dockActive = mission?.docking?.stationId === activeStation.id &&
        (mission.docking.state === 'cleared' || mission.docking.state === 'approaching')
      if (_lastStationKey && _lastStationKey !== activeStation.id) delete _stationUpdateMap[_lastStationKey]
      _lastStationKey = activeStation.id
      _stationUpdateOpts.docking = dockActive
      _stationUpdateOpts.approachGlow = dockActive ? 1.48 : (sectorEnhanced ? 1.18 : 0.95)
      _stationUpdateOpts.distance = pos.distanceTo(frame.pos)
      _stationUpdateMap[activeStation.id] = _stationUpdateOpts
      stations.update(time, dt, _stationUpdateMap)
    }

    // Update Silent Relay derelict vs repaired beacon state
    if (relay.group.visible) {
      const repaired = Boolean(mission?.echo?.worldDeltas?.includes('repair-relay'))
      relay.update(time, dt, repaired)
    }
    _rigEnv.cameraScale = ship.craft.camera
    _rigEnv.pilotOffset = ship.craft.id === '12' ? -2.42 : 0

    // Update camera rig (responds to rock proximity, low-orbit atmosphere skim, Nacre surface wash & touchdown shock)
    _rigEnv.atmoIntensity = planetProx?.atmoIntensity || 0
    _rigEnv.dustIntensity = mission?.nacre?.dustIntensity || 0
    _rigEnv.gearCompression = mission?.nacre?.gearCompression || 0
    const { fp, bob } = rig.update(pose, time, dt, innerWidth, innerHeight, _rigEnv)

    // Update living scheduled orbital traffic aligned to current camera
    if (mission?.traffic) {
      trafficPool.update(time, dt, orbitalPair(mission.traffic, PLANET_BODIES[sector][0], time, pos), camera)
    }
    _fieldExtras.camera = camera
    _fieldExtras.reduced = rig.reducedMotion
    field(pose, time, _fieldExtras)
    const motion = rig.reducedMotion ? 0 : 1

    // Update hero Arclight 07 with 2-stage thrust reversers, deceleration kinematics, gear squat, RCS & searchlight
    const brakeOpenNow = pose.airbrake || 0
    const brakeLoad = brakeOpenNow * clamp(speed / 240)
    const gearCompNow = mission?.nacre?.gearCompression || 0
    const hoverVentral = mission?.nacre?.inGravityWell && !mission.nacre.landed && (mission.nacre.aglM ?? 9999) < 180
      ? clamp(1 - (mission.nacre.aglM || 0) / 180) * 0.65
      : 0
    const dockAssist = mission?.docking?.state === 'approaching' ? 0.38 : 0
    ship.group.visible = !fp
    ship.group.position.copy(pos)
    ship.group.quaternion.copy(q)
    ship.group.translateY(bob - gearCompNow * 0.34 + motion * Math.sin(time * 47) * 0.028 * brakeLoad)
    ship.group.translateZ(motion * brakeLoad * 0.32)
    ship.group.rotateZ(bank + motion * (Math.sin(time * 0.54) * 0.012 + Math.cos(time * 41) * 0.006 * brakeLoad))
    ship.group.rotateX(motion * (Math.sin(time * 0.75) * 0.008 - brakeLoad * 0.048))
    gcoinBeacons.update(time, dt, pose, mission?.gcoin, ship.group, ship.craft.pod, camera, rig.reducedMotion)
    const bodyReflection = computeShipBodyReflection(
      sector,
      pos,
      lightState?.planetBounceColor,
      _shipReflectionScratch,
      sector === NACRE_SECTOR_INDEX ? NACRE_REFLECTION_BODY : null
    )
    _shipUpdateOpts.planet = PLANET_BODIES[sector][0]
    _shipUpdateOpts.bodyReflection = bodyReflection
    _shipUpdateOpts.lightState = lightState
    _shipUpdateOpts.siphoning = mission?.gcoin?.siphoning
    _shipUpdateOpts.siphonProgress = mission?.gcoin?.siphonProgress || 0
    _shipUpdateOpts.unbankedG = mission?.gcoin?.unbankedG || 0
    _shipUpdateOpts.clawPreArm = Boolean(ship.craft.jaw && mission?.gcoin && !mission.gcoin.siphoning && Number.isFinite(mission.gcoin.nearestBeaconDistM) && mission.gcoin.nearestBeaconDistM <= (480 + (ship.craft.reach || 0)) * 1.65)
    _shipUpdateOpts.airbrake = brakeOpenNow
    _shipUpdateOpts.speed = speed
    _shipUpdateOpts.gear = mission?.nacre?.gearDeploy || 0
    _shipUpdateOpts.gearCompression = gearCompNow
    _shipUpdateOpts.rcs = pose.rcs
    _shipUpdateOpts.headlight = hlIntensity
    _shipUpdateOpts.hoverVentral = hoverVentral
    _shipUpdateOpts.dockAssist = dockAssist
    _shipUpdateOpts.upgrades = mission?.gcoin?.upgrades
    ship.update(time, dt, clamp(Math.max(pose.throttle || 0, pose.assist ? speed/680 : 0)), Math.max(boost, warp), _shipUpdateOpts)
    for (let i = 0; i < sectorGates.length; i++) {
      const g = sectorGates[i]
      const distance = _tmpPos.subVectors(pos,g.pos).length()
      const axial = _tmpPos.dot(g.axis)
      gates[i].group.visible = !pose.jump || pose.jump > DURATION * .5
      gates[i].update(time, dt, 1 - T.MathUtils.smoothstep(distance, 1600, 3800), axial, rig.reducedMotion)
    }

    // Update depth-tested Echo cyberspace shaders & continuous Nacre terrain
    const echoRender = mission?.echoRender || { active: false }
    echoLayer.update(time, dt, echoRender, rig.reducedMotion)
    const wave = echoLayer.getScanUniforms()
    stations.setScanWave(wave)
    field.setScanWave(wave)

    if (sector === NACRE_SECTOR_INDEX) {
      nacreWorld.setLighting(lightState)
      nacreWorld.setScanWave(echoLayer.getScanUniforms())
      const deltas = mission?.echo?.worldDeltas
      _nacreDrawState.aglM = mission?.nacre?.aglM ?? 9999
      _nacreDrawState.dustIntensity = mission?.nacre?.dustIntensity ?? 0
      _nacreDrawState.headlight = hlIntensity
      _nacreDrawState.surfaceGuide = Boolean(deltas?.includes('activate-surface-guide'))
      _nacreDrawState.basinReturn = Boolean(deltas?.includes('record-basin-return'))
      _nacreDrawState.slopePreview = Boolean(deltas?.includes('reveal-slope-preview'))
      nacreWorld.update(time, dt, pose, _nacreDrawState, Boolean(echoRender.active))
    }

    atmosphere.update(time, pose, camera, rig.reducedMotion, planetProx, canvas.height)

    cockpit.group.visible = fp
    if (fp) {
      const scale = Math.tan(camera.fov * Math.PI / 360) / Math.tan(26 * Math.PI / 180)
      cockpit.group.scale.set(scale, scale, 1)
      cockpit.update(time, dt, pose, camera.aspect, mission, lightState)
    }

    sky(sector, time, canvas.height, sector === NACRE_SECTOR_INDEX, camera.position)
    if (!pose.jump) {
      postfx.render()
      return
    }
    // Keep the ship, cockpit and streaks. Hide the entire outside sky
    // while the sealed tunnel is opaque, including the sector handover.
    const progress = pose.jump / DURATION
    if (progress < .775) {
      for (const obj of scene.children) {
        if (!obj.visible || obj === camera || obj === ship.group || obj.isLight ||
            obj === atmosphere.passage || obj.name === 'velocity_streaks') continue
        covered.push(obj)
        obj.visible = false
      }
    }
    const { key, back } = lighting
    oldKey.copy(key.color)
    oldBack.copy(back.color)
    const warm = T.MathUtils.smoothstep(progress,.69,.91)
    const strength = (1 - T.MathUtils.smoothstep(progress,.92,1)) * (rig.reducedMotion ? .3 : .88)
    key.color.lerp(icy,strength).lerp(amber,warm*strength)
    back.color.lerp(icy,strength).lerp(amber,warm*strength)
    try {
      postfx.render()
    } finally {
      key.color.copy(oldKey)
      back.color.copy(oldBack)
      while (covered.length) covered.pop().visible = true
    }
  }

  state.stats = () => {
    const sc = postfx.getLastSceneStats()
    const actual = postfx.getSceneTargetSize()
    return {
      calls: sc.calls || renderer.info.render.calls,
      triangles: sc.triangles || renderer.info.render.triangles,
      width: actual?.[0] ?? canvas.width,
      height: actual?.[1] ?? canvas.height,
      tier: state.tier
    }
  }

  // Keep the selected airframe, vault geometry, and Solar Exchange Mk.II behind a single boot barrier.
  await Promise.all([
    ship.ready,
    Promise.race([gcoinBeacons.ready, new Promise(r=>setTimeout(r,4000))]),
    Promise.race([exchange.ready, new Promise(r=>setTimeout(r,4000))])
  ])
  state.models = { 'solar-exchange-mk2': { loaded: exchange.isHeroLoaded() } }
  // Pre-build all 3 sector PMREM environment cubemaps behind the boot barrier so entering
  // Vesper or Umbra mid-flight swaps cached IBL textures in <0.1 ms with zero GPU stall.
  lighting.warmUp?.()

  // Pre-compile EVERY mesh, hidden upgrade, sector landmark, cockpit, and count===0 InstancedMesh
  // (vault spires, medallions, halos, asteroid LODs, traffic, drones, ice) behind the boot barrier
  // so mid-flight encounters and sector jumps trigger zero D3D11/ANGLE shader compile stalls.
  if (typeof renderer.compileAsync === 'function' || typeof renderer.compile === 'function') {
    const savedState = []
    const warmIdMat = new T.Matrix4()
    scene.traverse(obj => {
      const needVis = !obj.visible
      const needCull = obj.frustumCulled === true
      const needInst = Boolean(obj.isInstancedMesh && obj.count === 0)
      if (needVis || needCull || needInst) {
        savedState.push({
          obj,
          vis: obj.visible,
          culled: obj.frustumCulled,
          count: needInst ? obj.count : -1
        })
        if (needVis) obj.visible = true
        if (needCull) obj.frustumCulled = false
        if (needInst) {
          obj.setMatrixAt(0, warmIdMat)
          obj.count = 1
        }
      }
    })
    try {
      if (typeof renderer.compileAsync === 'function') {
        try {
          await renderer.compileAsync(scene, camera)
        } catch {
          if (typeof renderer.compile === 'function') renderer.compile(scene, camera)
        }
      } else {
        renderer.compile(scene, camera)
      }
      // Upload every sector VBO/IBO/VAO and GPU texture (Vesper, Umbra, Nacre, stations, clutter)
      // behind the boot curtain via a 16x16 offscreen render target (zero canvas flash, ~256 px ALU).
      if (typeof renderer.render === 'function' && typeof renderer.setRenderTarget === 'function') {
        const warmRT = new T.WebGLRenderTarget(16, 16, { depthBuffer: true, stencilBuffer: false })
        const prevTarget = typeof renderer.getRenderTarget === 'function' ? renderer.getRenderTarget() : null
        try {
          renderer.setRenderTarget(warmRT)
          renderer.render(scene, camera)
        } finally {
          renderer.setRenderTarget(prevTarget)
          warmRT.dispose()
        }
      }
      if (ship) ship._shadersWarmed = true
      postfx.warmUp?.()
    } catch {
      // Safe fallback on headless or mock GL contexts.
    } finally {
      for (let i = 0; i < savedState.length; i++) {
        const s = savedState[i]
        s.obj.visible = s.vis
        s.obj.frustumCulled = s.culled
        if (s.count >= 0) s.obj.count = s.count
      }
    }
  }

  return state
}
