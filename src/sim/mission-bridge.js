import { Vector3 } from 'three'
import { EchoSystem } from './echo.js'
import { DockingSystem, TrafficScheduler } from './docking.js'
import { NacreFlightController } from './nacre.js'
import {
  EXPEDITION_DATA,
  getStationForSector,
  getSiteById,
  getStationById,
  resolveEntityWorldPos,
  resolveStationFrame
} from '../world/expedition.js'
import { NACRE_ANCHORS, NACRE_SECTOR_INDEX, nacreLocalToSector } from '../world/nacre-terrain.js'
import { getPlanetProximity, PLANET_BODIES } from '../view/planets.js'

const _wp = new Vector3()
const _echoMPos = new Vector3()
const _echoRPos = new Vector3()
const _echoMid = new Vector3()

// Stage above the actual pad surface, inside the 1,200 m landing-assist envelope.
function padEntryPosition(anchor, timeSec, out) {
  _wp.copy(anchor.unitDir).multiplyScalar(anchor.radiusM + 700)
  return nacreLocalToSector(_wp, timeSec, out)
}

/**
 * Pure headless coordinator tying Echo survey, Station Docking, Living Traffic,
 * and Nacre orbit-to-surface physics into one coherent tick and view snapshot.
 */
export class MissionBridge {
  constructor(options = {}) {
    this.onEvent = typeof options.onEvent === 'function' ? options.onEvent : () => {}
    this.echo = new EchoSystem({
      onEvent: ev => this.onEvent(ev)
    })
    this.docking = new DockingSystem({
      onEvent: ev => this.onEvent(ev)
    })
    this.traffic = new TrafficScheduler()
    this.nacre = new NacreFlightController({
      onEvent: ev => this.onEvent(ev)
    })

    this.customWaypoint = null // { id, name, kind, sectorIndex, pos: Vector3, entity }
    this.pendingAutopilot = null // { targetId, sectorIndex, name, gateId, phase }
    this.finaleActive = false
    this.finaleReplay = null
    this.lastEchoSnap = null
    this.lastDockSnap = null
    this.lastNacreSnap = null
    this.lastTraffic = []
    this.headlight = false
    this._planetProx = {
      bodyId: null, name: null, altitudeM: 999999, surfaceRadiusM: 0, orbitalFloorM: 0,
      inAtmosphere: false, atmoIntensity: 0, inRingPlane: false, ringDensity: 0, normalOut: new Vector3()
    }
  }

  toggleEcho() {
    this.echo.toggle()
    return this.echo.active
  }

  toggleHeadlight() {
    this.headlight = !this.headlight
    return this.headlight
  }

  toggleGear() {
    const deployed = (this.lastNacreSnap?.gearDeploy ?? 0) > 0.5
    this.nacre.setGear(!deployed)
    return !deployed
  }

  trackEntityById(id, timeSec = 0) {
    if (!id) {
      this.customWaypoint = null
      return null
    }
    const site = getSiteById(id)
    if (site) {
      this.echo.selectSite(site.id)
      const pos = resolveEntityWorldPos(site, timeSec, new Vector3())
      this.customWaypoint = {
        id: site.id,
        name: site.name,
        kind: 'site',
        sectorIndex: site.sectorIndex,
        pos,
        entity: site,
        anchor: site.frame === 'nacre' ? site.anchorData : null
      }
      return this.customWaypoint
    }
    const station = getStationById(id)
    if (station) {
      const pos = resolveEntityWorldPos(station, timeSec, new Vector3())
      this.customWaypoint = {
        id: station.id,
        name: station.name + ' Station',
        kind: 'station',
        sectorIndex: station.sectorIndex,
        pos,
        entity: station
      }
      return this.customWaypoint
    }
    if (id === 'rim-pad' || id === 'shadow-basin') {
      const anchor = NACRE_ANCHORS[id]
      if (anchor) {
        const pos = nacreLocalToSector(anchor.localPos, timeSec, new Vector3())
        this.customWaypoint = {
          id,
          name: anchor.name,
          kind: 'pad',
          sectorIndex: NACRE_SECTOR_INDEX,
          pos,
          anchor
        }
        return this.customWaypoint
      }
    }
    return null
  }

  clearPendingAutopilot() {
    this.pendingAutopilot = null
  }

  /**
   * Plots a continuous autopilot route to any local or remote station, Echo site, or Nacre pad.
   * Remote targets automatically fly through the connecting sector gate and resume their live
   * approach upon arrival (preserving rotating Nacre target coordinates), unless cancelled first.
   */
  planAutopilot(flight, targetId, timeSec = 0) {
    if (!flight || flight.jump || !targetId) {
      this.clearPendingAutopilot()
      return { ok: false, mode: 'none' }
    }
    const goal = this.buildAutopilotGoal(targetId, timeSec)
    if (!goal) {
      this.clearPendingAutopilot()
      return { ok: false, mode: 'none' }
    }
    this.nacre.setLandingAssist(false)
    if (this.docking.state === 'cleared' || this.docking.state === 'approaching') {
      this.docking.abort('autopilot')
    }
    if (goal.sectorIndex === flight.sector) {
      this.clearPendingAutopilot()
      flight.autopilotTo(goal)
      return { ok: true, mode: 'direct', goal }
    }
    const routeIdx = flight.gates.findIndex((_, idx) => flight.dest(idx) === goal.sectorIndex)
    if (routeIdx < 0) {
      this.clearPendingAutopilot()
      return { ok: false, mode: 'unreachable', goal }
    }
    // Keep HUD focused on the departure gate during transit, then re-resolve live coordinates on arrival.
    this.customWaypoint = null
    if (flight.auto) flight.autopilot(false)
    flight.select(routeIdx)
    this.pendingAutopilot = {
      targetId: goal.id,
      sectorIndex: goal.sectorIndex,
      name: goal.name,
      gateId: flight.gate.id,
      phase: 'approaching-gate'
    }
    flight.autopilot(true)
    return { ok: true, mode: 'cross-sector', goal, gateIndex: routeIdx, gate: flight.gate }
  }

  /**
   * Computes a safe, obstacle-aware autopilot staging point for any station, Echo site, or Nacre pad.
   */
  buildAutopilotGoal(id, timeSec = 0) {
    const wp = this.trackEntityById(id, timeSec)
    if (!wp) return null
    if (wp.kind === 'station' && wp.entity) {
      const frame = resolveStationFrame(wp.entity, timeSec)
      if (frame) {
        const stagePos = frame.pos.clone().addScaledVector(frame.approachAxis, wp.entity.stagingDistM || 420)
        return {
          id: wp.id,
          name: wp.name,
          kind: 'station',
          sectorIndex: wp.sectorIndex,
          pos: stagePos,
          stopDistM: 120
        }
      }
    }
    if (wp.anchor) {
      return {
        id: wp.id,
        name: wp.name,
        kind: 'pad',
        sectorIndex: wp.sectorIndex,
        pos: padEntryPosition(wp.anchor, timeSec, new Vector3()),
        stopDistM: 180
      }
    }
    return {
      id: wp.id,
      name: wp.name,
      kind: wp.kind,
      sectorIndex: wp.sectorIndex,
      pos: wp.pos.clone(),
      // Leave room to coast to a stop inside the Echo inspection sphere.
      stopDistM: this.echo.inspectDistanceM - 30
    }
  }

  /**
   * Computes the single smart contextual action available on [Enter] based on proximity and state.
   */
  getContextAction(flight, timeSec = 0) {
    const dock = this.lastDockSnap || this.docking.getSnapshot()
    const nacre = this.lastNacreSnap
    const echo = this.lastEchoSnap

    // 1. Docked at a station
    if (dock.state === 'docked') {
      const hasRecorded = echo?.allSites?.some(s => s.state === 'recorded')
      if (hasRecorded) {
        return { id: 'transmit', label: 'Transmit Echo Recording', key: 'Enter', kind: 'amber' }
      }
      if (dock.stationId === EXPEDITION_DATA.finale.dock && echo?.finale?.mainAvailable && !this.finaleActive) {
        const label = echo.finale.alternateAvailable && !echo.finale.alternateCompleted
          ? 'Align Complete Constellation · 9/9'
          : echo.finale.mainCompleted
            ? 'Replay Constellation Ribbon'
            : 'Align Constellation · Finale'
        return { id: 'finale', label, key: 'Enter', kind: 'cyan' }
      }
      return { id: 'undock', label: 'Undock from Bay', key: 'Enter', kind: 'cyan' }
    }

    // 2. Docking clearance / approach active
    if (dock.state === 'cleared' || dock.state === 'approaching') {
      if (dock.assisted) {
        return { id: 'dock-abort', label: 'Abort Dock Assist', key: 'Enter', kind: 'amber' }
      }
      return { id: 'dock-assist', label: 'Engage Dock Assist', key: 'Enter', kind: 'cyan' }
    }

    // 3. Landed on Nacre
    if (nacre?.landed) {
      const observing = nacre.padId === 'rim-pad' && echo?.selectedSiteId === 'umbra.rim' &&
        echo.selectedState !== 'recorded' && echo.selectedState !== 'filed'
      const label = observing
        ? (echo.active ? 'Liftoff · Cancel observation' : 'Liftoff · X to observe Rim')
        : 'Ignite Liftoff Thrusters'
      return { id: 'liftoff', label, key: 'Enter', kind: 'amber' }
    }

    // 4. Inside Nacre gravity well
    if (nacre?.inGravityWell) {
      if (nacre.landingAssist) {
        return { id: 'land-abort', label: 'Cancel Landing Assist', key: 'Enter', kind: 'amber' }
      }
      if (nacre.aglM < 1200 && this.customWaypoint?.kind !== 'station') {
        return { id: 'land-assist', label: 'Engage Landing Assist', key: 'Enter', kind: 'cyan' }
      }
    }

    // 5. Within clearance range of the sector's station
    const station = getStationForSector(flight.sector)
    if (station && !flight.jump) {
      resolveEntityWorldPos(station, timeSec, _wp)
      const dist = flight.pos.distanceTo(_wp)
      if (dist <= (station.clearanceRangeM || 4500)) {
        return { id: 'dock-clearance', label: `Request Clearance · ${station.name}`, key: 'Enter', kind: 'cyan' }
      }
    }

    return null
  }

  executeContextAction(flight, timeSec = 0) {
    const ctx = this.getContextAction(flight, timeSec)
    if (!ctx) return null

    if (ctx.id === 'dock-clearance') {
      const res = this.docking.requestClearance(flight, timeSec)
      return { ...ctx, result: res }
    }
    if (ctx.id === 'dock-assist') {
      this.nacre.setLandingAssist(false)
      if (flight.auto) flight.autopilot(false)
      this.docking.engageAssist(true)
      return { ...ctx, ok: true }
    }
    if (ctx.id === 'dock-abort') {
      this.docking.abort('pilot-abort')
      return { ...ctx, ok: true }
    }
    if (ctx.id === 'transmit') {
      const res = this.echo.fileAtStation(this.docking.stationId)
      return { ...ctx, result: res, saveNeeded: Boolean(res?.ok && !res.alreadyFiled) }
    }
    if (ctx.id === 'finale') {
      const result = this.echo.triggerFinale(this.docking.stationId)
      if (!result.ok) return { ...ctx, result }
      this.finaleReplay = result.replay
      this.finaleActive = true
      this.echo.setActive(true)
      return { ...ctx, ok: true, tier: result.tier, replay: this.finaleReplay, saveNeeded: true }
    }
    if (ctx.id === 'undock') {
      this.finaleActive = false
      this.finaleReplay = null
      const res = this.docking.undock(flight, timeSec)
      return { ...ctx, result: res }
    }
    if (ctx.id === 'land-assist') {
      const pad = this.customWaypoint?.anchor?.id ?? null
      if (flight.auto) flight.autopilot(false)
      this.nacre.setLandingAssist(true, pad)
      return { ...ctx, ok: true }
    }
    if (ctx.id === 'land-abort') {
      this.nacre.setLandingAssist(false)
      return { ...ctx, ok: true }
    }
    if (ctx.id === 'liftoff') {
      // Use the same pad release, grace period and event as manual vertical thrust.
      this.lastNacreSnap = this.nacre.tick(0, flight, { strafeY: 1 }, timeSec)
      return { ...ctx, ok: true }
    }
    return null
  }

  tick(dt, flight, input, rockCatalog, timeSec, isTouring = false) {
    // Isolated J tour never records discoveries or mutates expedition state.
    if (!isTouring) {
      const dock = this.docking.tick(dt, flight, input, timeSec)
      // Cairn's docking controller already follows its rotating orbital frame.
      // Keep the terrain sweep and telemetry, but don't integrate lunar forces twice.
      const berthControlled = dock.state === 'approaching' || dock.state === 'docked' || dock.state === 'undocking'
      const tracked = this.customWaypoint
      const velocityTarget = input?.matchVel && tracked?.sectorIndex === flight.sector &&
        (tracked.entity?.frame === 'nacre' || tracked.anchor) ? tracked.pos : null
      this.lastNacreSnap = this.nacre.tick(dt, flight, input, timeSec, berthControlled, velocityTarget)
      this.echo.tick(dt, flight, rockCatalog, timeSec, this.lastNacreSnap)
    } else {
      this.lastNacreSnap = this.nacre.getTelemetry()
    }

    this.lastDockSnap = this.docking.getSnapshot()
    if (this.finaleActive && this.lastDockSnap.state !== 'docked') {
      this.finaleActive = false
      this.finaleReplay = null
    }
    if (!isTouring && this.pendingAutopilot) {
      const p = this.pendingAutopilot
      if (p.phase === 'approaching-gate') {
        if (flight.jump > 0) {
          p.phase = 'jumping'
        } else if (!flight.auto || flight.autoGoal || flight.gate?.id !== p.gateId) {
          this.pendingAutopilot = null
        }
      } else if (p.phase === 'jumping' && !flight.jump) {
        this.pendingAutopilot = null
        if (flight.sector === p.sectorIndex) {
          const resumedGoal = this.buildAutopilotGoal(p.targetId, timeSec)
          if (resumedGoal) {
            flight.autopilotTo(resumedGoal)
            this.onEvent({
              kind: 'autopilot-resumed',
              subjectId: resumedGoal.id,
              payload: {
                id: resumedGoal.id,
                name: resumedGoal.name,
                kind: resumedGoal.kind,
                sectorIndex: resumedGoal.sectorIndex
              }
            })
          }
        }
      }
    }
    this.lastEchoSnap = this.echo.getSnapshot(flight, timeSec, rockCatalog)
    this.lastTraffic = this.traffic.getActors(flight.sector, timeSec, this.lastEchoSnap.worldDeltas)

    // Physical 3D planet proximity + soft orbital thermal-entry floor envelope (prevents clipping into non-landable worlds)
    const planetProx = getPlanetProximity(flight.sector, flight.pos, this._planetProx)
    if (!isTouring && !flight.jump && planetProx && planetProx.bodyId && planetProx.altitudeM < planetProx.orbitalFloorM) {
      const body = PLANET_BODIES.byId[planetProx.bodyId]
      if (body) {
        const floorR = planetProx.surfaceRadiusM + planetProx.orbitalFloorM
        flight.pos.copy(body.center).addScaledVector(planetProx.normalOut, floorR)
        const vn = flight.vel.dot(planetProx.normalOut)
        if (vn < 0) {
          flight.vel.addScaledVector(planetProx.normalOut, -vn * 1.15 + 22)
        }
        flight.shake = Math.max(flight.shake, 0.24)
        planetProx.altitudeM = planetProx.orbitalFloorM
        planetProx.inAtmosphere = true
        planetProx.atmoIntensity = 1
      }
    }

    // Keep rotating Nacre waypoint & live autopilot staging positions fresh.
    if (!isTouring && this.customWaypoint) {
      if (this.customWaypoint.sectorIndex !== flight.sector) {
        this.customWaypoint = null
      } else if (this.customWaypoint.entity) {
        resolveEntityWorldPos(this.customWaypoint.entity, timeSec, this.customWaypoint.pos)
      } else if (this.customWaypoint.anchor) {
        nacreLocalToSector(this.customWaypoint.anchor.localPos, timeSec, this.customWaypoint.pos)
      }
    }
    if (flight.auto && flight.autoGoal && this.customWaypoint && flight.autoGoal.id === this.customWaypoint.id) {
      if (this.customWaypoint.kind === 'station' && this.customWaypoint.entity?.frame === 'nacre') {
        const frame = resolveStationFrame(this.customWaypoint.entity, timeSec)
        if (frame) flight.autoGoal.pos.copy(frame.pos).addScaledVector(frame.approachAxis, this.customWaypoint.entity.stagingDistM || 420)
      } else if (this.customWaypoint.anchor) {
        padEntryPosition(this.customWaypoint.anchor, timeSec, flight.autoGoal.pos)
      }
    }

    return {
      echo: this.lastEchoSnap,
      docking: this.lastDockSnap,
      nacre: this.lastNacreSnap,
      traffic: this.lastTraffic,
      planet: planetProx ? {
        bodyId: planetProx.bodyId,
        name: planetProx.name,
        altitudeM: planetProx.altitudeM,
        orbitalFloorM: planetProx.orbitalFloorM,
        inAtmosphere: planetProx.inAtmosphere,
        atmoIntensity: planetProx.atmoIntensity,
        inRingPlane: planetProx.inRingPlane,
        ringDensity: planetProx.ringDensity
      } : null,
      waypoint: isTouring ? null : this.customWaypoint,
      contextAction: isTouring ? null : this.getContextAction(flight, timeSec)
    }
  }

  /**
   * Adapts EchoSystem snapshot into the exact shape consumed by src/view/echo-fx.js.
   */
  toEchoRenderSnapshot(pose, timeSec = 0) {
    const e = this.lastEchoSnap
    if (!e) return { active: false }
    const unc = e.uncertaintyEllipsoid
    const solved = e.selectedState === 'located' || e.selectedState === 'recorded' || e.selectedState === 'filed'
    const ribbons = []

    // Project verified/inferred orbital return ribbons for every recorded or filed site in the active sector
    // so returning after a reload visibly weaves your charted discoveries into the station network.
    const sectorStation = getStationForSector(pose.sector)
    if (sectorStation && Array.isArray(e.allSites)) {
      const mPos = resolveEntityWorldPos(sectorStation, timeSec, _echoMPos)
      for (let i = 0; i < e.allSites.length; i++) {
        const siteSnap = e.allSites[i]
        if (siteSnap.sectorIndex !== pose.sector) continue
        if (siteSnap.state !== 'recorded' && siteSnap.state !== 'filed') continue
        const siteDef = getSiteById(siteSnap.id)
        if (siteDef) {
          resolveEntityWorldPos(siteDef, timeSec, _echoRPos)
        } else if (Array.isArray(siteSnap.worldPos)) {
          _echoRPos.set(siteSnap.worldPos[0], siteSnap.worldPos[1], siteSnap.worldPos[2])
        } else {
          continue
        }
        _echoMid.lerpVectors(_echoRPos, mPos, 0.5)
        const span = _echoRPos.distanceTo(mPos)
        _echoMid.y += Math.min(1150, Math.max(360, span * 0.085))
        ribbons.push({
          id: siteSnap.id,
          style: siteSnap.state === 'filed' ? 'verified' : 'inferred',
          points: [
            [_echoRPos.x, _echoRPos.y, _echoRPos.z],
            [_echoMid.x, _echoMid.y, _echoMid.z],
            [mPos.x, mPos.y, mPos.z]
          ]
        })
      }
    }

    const finalePoints = this.finaleActive && this.finaleReplay
      ? this.finaleReplay.points.filter(p => p.sector === pose.sector).map(p => p.pos)
      : null

    return {
      active: Boolean(e.active || this.finaleActive),
      scanOrigin: pose.pos,
      bearings: (e.bearingRays || []).map(b => ({
        origin: b.origin,
        dir: b.dir,
        length: b.lengthM
      })),
      uncertainty: unc && unc.radiusM > 0 ? {
        center: unc.center,
        radii: [unc.semiMinorM || unc.radiusM, unc.semiMinorM || unc.radiusM, unc.semiMajorM || unc.radiusM],
        confidence: solved ? 1 : (e.selectedState === 'one_bearing' ? 0.5 : 0.1),
        solved
      } : null,
      ribbons,
      finaleRibbon: finalePoints && finalePoints.length >= 2 ? { points: finalePoints, visible: true } : null
    }
  }

  /**
   * Adapts current mission state for src/view/holomap.js.
   */
  toHolomapSnapshot(pose, simTime) {
    const e = this.lastEchoSnap
    const sitesMap = {}
    for (const s of (e?.allSites || [])) {
      sitesMap[s.id] = { state: s.state, bearingCount: s.bearingCount }
    }
    return {
      simTime,
      ship: {
        sector: pose.sector,
        pos: pose.pos.toArray(),
        vel: pose.vel.toArray(),
        headingDeg: pose.nav?.headingDeg || 0
      },
      nav: pose.nav,
      echo: {
        bearings: e?.bearingRays || [],
        sites: sitesMap,
        activeSignalId: e?.selectedSiteId || null
      },
      traffic: this.lastTraffic || []
    }
  }

  /**
   * Adapts Echo snapshot for src/view/journal.js.
   */
  toJournalProps(saveStatus, sectorIndex) {
    const e = this.lastEchoSnap
    const sitesMap = {}
    for (const s of (e?.allSites || [])) {
      sitesMap[s.id] = { state: s.state, bearingCount: s.bearingCount }
    }
    return {
      expeditionData: EXPEDITION_DATA,
      echoSnapshot: {
        sites: sitesMap,
        receipts: e?.receipts || [],
        finale: e?.finale || null
      },
      saveStatus,
      currentSectorIndex: sectorIndex
    }
  }

  serializeVoyage(flight) {
    const dock = this.docking.getSnapshot()
    const anchor = dock.state === 'docked'
      ? { id: dock.stationId, kind: 'docked', sector: flight.sectorInfo.id }
      : { id: `${flight.sectorInfo.id}.spawn`, kind: 'free', sector: flight.sectorInfo.id }
    const saved = this.echo.serialize({
      anchor,
      vessel: {
        hull: 'arclight-07',
        charge: flight.charge,
        assist: flight.assist
      }
    })
    saved.worldTick = flight.tickIndex
    saved.vessel.jumps = flight.jumps
    saved.vessel.targetId = flight.gate.id
    for (const signal of Object.values(saved.signals)) {
      if (signal.state === 'one_bearing') signal.state = 'one-bearing'
    }
    saved.flightRibbon = saved.ribbon.map(({ sectorId, pos, tick, t }) => ({ sector: sectorId, pos, tick, t }))
    delete saved.ribbon
    return saved
  }

  hydrateVoyage(saved, flight, timeSec = 0) {
    if (!saved) return
    const sector = EXPEDITION_DATA.sectors.find(s => s.id === saved.anchor.sector)
    if (!sector || saved.content !== EXPEDITION_DATA.contentId) throw new Error('Incompatible expedition')
    const docked = saved.anchor.kind === 'docked'
    if (docked && getStationForSector(sector.index)?.id !== saved.anchor.id) throw new Error('Invalid docking station')
    const signals = {}
    for (const [id, signal] of Object.entries(saved.signals)) {
      const site = getSiteById(id)
      if (!site) throw new Error('Unknown survey site')
      const entry = { ...signal }
      if (entry.state === 'one-bearing') entry.state = 'one_bearing'
      if (Array.isArray(entry.fix)) entry.fix = { point: entry.fix, frame: site.frame }
      if (entry.state === 'one_bearing' && entry.bearings?.length !== 1) throw new Error('Missing survey bearing')
      if (entry.state === 'located' && !entry.fix) throw new Error('Missing survey fix')
      signals[id] = entry
    }
    const ribbon = (saved.flightRibbon || []).map(point => {
      const sector = EXPEDITION_DATA.sectors.find(s => s.id === point.sector)
      if (!sector) throw new Error('Unknown flight ribbon sector')
      return { ...point, sector: sector.index }
    })
    // Prepare a fresh set of controllers before replacing the current session.
    const restored = new MissionBridge({ onEvent: this.onEvent })
    restored.echo.hydrate({ ...saved, signals, ribbon })
    if (flight) {
      // Never resume an unsafe descent, jump, collision or untrusted imported pose.
      flight.reset(sector.index)
      flight.tickIndex = saved.worldTick
      flight.jumps = saved.vessel.jumps ?? 0
      flight.charge = saved.vessel.charge
      flight.assist = saved.vessel.assist
      const target = flight.gates.findIndex(g => g.id === saved.vessel.targetId)
      if (target >= 0) flight.select(target)
      if (docked) {
        restored.docking.stationId = saved.anchor.id
        restored.docking.state = 'docked'
        restored.docking.tick(0, flight, {}, timeSec)
      }
      restored.lastEchoSnap = restored.echo.getSnapshot(flight, timeSec)
    }
    Object.assign(this, restored)
  }
}
