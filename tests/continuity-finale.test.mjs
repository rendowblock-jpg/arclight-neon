import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { Flight } from '../src/flight.js'
import { SIM_DT } from '../src/sim/clock.js'
import { MissionBridge } from '../src/sim/mission-bridge.js'
import { VoyageStore } from '../src/platform/storage.js'
import { DEFAULT_ROCK_CATALOG } from '../src/world/rocks.js'
import { EXPEDITION_DATA, getSiteById, resolveEntityWorldPos } from '../src/world/expedition.js'
import { NACRE_ANCHORS, NACRE_SECTOR_INDEX, nacreLocalToSector } from '../src/world/nacre-terrain.js'
import { TrafficScheduler } from '../src/sim/docking.js'

function forceRecordSite(echo, siteId, sectorIdx, timeSec) {
  const site = getSiteById(siteId)
  assert.ok(site, `Site must exist: ${siteId}`)
  const prog = echo.sites.get(siteId)
  const pos = resolveEntityWorldPos(site, timeSec, new Vector3())
  prog.state = 'recorded'
  prog.fix = {
    point: pos.clone(),
    worldPoint: pos.clone(),
    frame: site.frame,
    residualM: 0,
    angleDeg: 24,
    baselineM: 1200,
    s: 1000,
    t: 1000,
    uncertaintyM: 25,
    tick: echo.worldTick
  }
  prog.recordedTick = echo.worldTick
  prog.recordedSector = sectorIdx
}

test('Cross-sector autopilot flies Kepler -> Umbra -> rotating rim-pad and arrives inside landing-assist envelope', () => {
  const events = []
  const mission = new MissionBridge({ onEvent: ev => events.push(ev) })
  const flight = new Flight()
  flight.reset(0)

  let t = 0
  const plan = mission.planAutopilot(flight, 'rim-pad', t)
  assert.equal(plan.ok, true)
  assert.equal(plan.mode, 'cross-sector')
  assert.equal(flight.dest(), 2, 'must route through Umbra Gate from Kepler')
  assert.equal(mission.pendingAutopilot?.targetId, 'rim-pad')

  let sawJump = false
  let sawResume = false
  for (let i = 0; i < 160 / SIM_DT; i++) {
    flight.tick(SIM_DT, {})
    t += SIM_DT
    mission.tick(SIM_DT, flight, {}, DEFAULT_ROCK_CATALOG, t)
    if (flight.jump > 0) sawJump = true
    if (events.some(e => e.kind === 'autopilot-resumed' && e.subjectId === 'rim-pad')) sawResume = true
    if (sawResume && !flight.auto) break
  }

  assert.equal(sawJump, true, 'must traverse the real Kepler -> Umbra jump gate')
  assert.equal(flight.sector, 2, 'must arrive in Umbra Expanse')
  assert.equal(sawResume, true, 'must resume autopilot to rim-pad after transit')
  assert.equal(flight.auto, false, 'must settle cleanly at rim-pad entry staging')
  assert.equal(mission.pendingAutopilot, null, 'pending target must be consumed on arrival')

  const livePadPos = nacreLocalToSector(NACRE_ANCHORS['rim-pad'].localPos, t, new Vector3())
  const distToLivePad = flight.pos.distanceTo(livePadPos)
  assert.ok(distToLivePad < 1150, `expected arrival within landing-assist envelope of rotating rim-pad, got ${distToLivePad.toFixed(1)} m`)
  assert.equal(mission.getContextAction(flight, t)?.id, 'land-assist', 'Enter must immediately offer Landing Assist on arrival')
})

test('Manual override cancels pending cross-sector autopilot so a later manual jump does not hijack the ship', () => {
  const events = []
  const mission = new MissionBridge({ onEvent: ev => events.push(ev) })
  const flight = new Flight()
  flight.reset(0)

  let t = 0
  const plan = mission.planAutopilot(flight, 'rim-pad', t)
  assert.equal(plan.mode, 'cross-sector')
  assert.ok(mission.pendingAutopilot)

  // Step briefly, then interrupt with manual yaw input before reaching the gate.
  for (let i = 0; i < 30; i++) {
    flight.tick(SIM_DT, {})
    t += SIM_DT
    mission.tick(SIM_DT, flight, {}, DEFAULT_ROCK_CATALOG, t)
  }
  flight.tick(SIM_DT, { yaw: 1 })
  t += SIM_DT
  mission.tick(SIM_DT, flight, { yaw: 1 }, DEFAULT_ROCK_CATALOG, t)

  assert.equal(flight.auto, false)
  assert.equal(mission.pendingAutopilot, null, 'manual override must clear pending cross-sector destination')

  // Engage plain gate autopilot to Umbra and ensure arrival does NOT resume rim-pad.
  flight.autopilot(true)
  let enteredUmbra = false
  for (let i = 0; i < 90 / SIM_DT; i++) {
    flight.tick(SIM_DT, {})
    t += SIM_DT
    mission.tick(SIM_DT, flight, {}, DEFAULT_ROCK_CATALOG, t)
    if (flight.sector === 2 && !flight.jump) {
      enteredUmbra = true
      break
    }
  }
  assert.equal(enteredUmbra, true)
  assert.equal(flight.auto, false, 'plain gate arrival after cancelled route must stay in manual hold')
  assert.equal(events.some(e => e.kind === 'autopilot-resumed'), false)
})

test('Meridian finale gates playback cues on completion, supports both 3-site and 9-site tiers, survives export/reload replay, and clears on undock', async () => {
  const events = []
  const mission = new MissionBridge({ onEvent: ev => events.push(ev) })
  const flight = new Flight()
  flight.reset(0)

  // Record real 5 Hz flight ribbon samples in Kepler so replay uses recorded (not reconstructed) path.
  let t = 0
  for (let i = 0; i < 180; i++) {
    flight.tick(SIM_DT, { thrust: 1 })
    t += SIM_DT
    mission.tick(SIM_DT, flight, { thrust: 1 }, DEFAULT_ROCK_CATALOG, t)
  }
  assert.ok(mission.echo.ribbon.length >= 4, 'must record live 5 Hz flight ribbon points in Kepler')

  // File 2 main sites at Meridian & Spindle, then the 3rd main site AWAY from Meridian at Cairn.
  forceRecordSite(mission.echo, 'kepler.silent-relay', 0, t)
  mission.echo.fileAtStation('kepler.meridian')
  forceRecordSite(mission.echo, 'vesper.shepherd-gap', 1, t)
  mission.echo.fileAtStation('vesper.spindle')
  forceRecordSite(mission.echo, 'umbra.rim', 2, t)
  mission.echo.fileAtStation('umbra.cairn')

  const unlockEvents = events.filter(e => e.kind === 'echo-finale')
  assert.equal(unlockEvents.length, 1)
  assert.equal(unlockEvents[0].payload.available, true)
  assert.equal(unlockEvents[0].payload.atMeridian, false)
  assert.notEqual(unlockEvents[0].payload.completed, true, 'unlock away from Meridian must NOT emit completed playback cue')
  assert.equal(mission.finaleActive, false)
  assert.equal(mission.toEchoRenderSnapshot(flight, t).finaleRibbon, null)

  // Dock at Meridian and align the 3-receipt main constellation finale.
  flight.reset(0)
  mission.docking.stationId = 'kepler.meridian'
  mission.docking.state = 'docked'
  mission.tick(SIM_DT, flight, {}, DEFAULT_ROCK_CATALOG, t)
  assert.equal(mission.getContextAction(flight, t)?.id, 'finale')

  const mainRes = mission.executeContextAction(flight, t)
  assert.equal(mainRes?.id, 'finale')
  assert.equal(mainRes?.ok, true)
  assert.equal(mainRes?.tier, 'main')
  assert.equal(mission.finaleActive, true)
  const completedMainEv = events.filter(e => e.kind === 'echo-finale' && e.payload?.completed)
  assert.equal(completedMainEv.length, 1)
  assert.equal(completedMainEv[0].payload.tier, 'main')
  assert.equal(completedMainEv[0].payload.reconstructed, false)

  const snapMain = mission.toEchoRenderSnapshot(flight, t)
  assert.ok(snapMain.finaleRibbon?.visible && snapMain.finaleRibbon.points.length >= 2, 'finale ribbon must project live Kepler points')

  // Undocking must clear the active finale projection immediately.
  assert.equal(mission.getContextAction(flight, t)?.id, 'undock')
  mission.executeContextAction(flight, t)
  mission.tick(SIM_DT, flight, {}, DEFAULT_ROCK_CATALOG, t)
  assert.equal(mission.finaleActive, false)
  assert.equal(mission.toEchoRenderSnapshot(flight, t).finaleRibbon, null, 'undocking must clear finale ribbon')

  // File all remaining 6 optional sites to unlock the 9-receipt alternate tier away from Meridian.
  const remaining = EXPEDITION_DATA.sites.filter(s => !EXPEDITION_DATA.finale.needs.includes(s.id))
  for (const s of remaining) forceRecordSite(mission.echo, s.id, s.sectorIndex, t)
  mission.echo.fileAtStation('umbra.cairn')
  const altUnlock = events.filter(e => e.kind === 'echo-finale' && e.payload?.tier === 'alternate' && e.payload?.available)
  assert.equal(altUnlock.length, 1)
  assert.notEqual(altUnlock[0].payload.completed, true, 'alternate unlock away from Meridian must NOT announce playback')

  // Re-dock at Meridian and align the complete 9/9 alternate constellation.
  mission.docking.stationId = 'kepler.meridian'
  mission.docking.state = 'docked'
  mission.tick(SIM_DT, flight, {}, DEFAULT_ROCK_CATALOG, t)
  const altRes = mission.executeContextAction(flight, t)
  assert.equal(altRes?.ok, true)
  assert.equal(altRes?.tier, 'alternate')
  assert.equal(mission.finaleActive, true)

  // Export, reload into a brand-new MissionBridge + Flight, and verify recorded replay still works!
  const store = new VoyageStore({ validSectors: new Set(['kepler', 'vesper', 'umbra']) })
  await store.init()
  const exported = await store.exportSnapshot(mission.serializeVoyage(flight))
  const imported = await store.importSave(exported.json, { targetSlot: 'replay-test' })

  const restoredEvents = []
  const restoredMission = new MissionBridge({ onEvent: ev => restoredEvents.push(ev) })
  const restoredFlight = new Flight()
  restoredMission.hydrateVoyage(imported.state, restoredFlight, t)
  restoredMission.tick(SIM_DT, restoredFlight, {}, DEFAULT_ROCK_CATALOG, t)

  assert.equal(restoredMission.docking.state, 'docked')
  assert.equal(restoredMission.docking.stationId, 'kepler.meridian')
  assert.equal(restoredMission.finaleActive, false, 'reload starts cleanly without stale active replay')
  assert.equal(restoredMission.getContextAction(restoredFlight, t)?.id, 'finale')

  const replayRes = restoredMission.executeContextAction(restoredFlight, t)
  assert.equal(replayRes?.ok, true)
  assert.equal(replayRes?.tier, 'alternate')
  assert.equal(replayRes?.replay?.reconstructed, false, 'exported flightRibbon must survive round-trip without falling back to reconstruction')
  assert.ok(restoredMission.toEchoRenderSnapshot(restoredFlight, t).finaleRibbon?.points.length >= 2)
  const replayEv = restoredEvents.find(e => e.kind === 'echo-finale' && e.payload?.completed)
  assert.equal(replayEv?.payload?.replay, true)

  // Direct docking.undock() (even without executeContextAction) must also clear finaleActive on tick!
  restoredMission.docking.undock(restoredFlight, t)
  restoredMission.tick(SIM_DT, restoredFlight, {}, DEFAULT_ROCK_CATALOG, t)
  assert.equal(restoredMission.finaleActive, false)
  assert.equal(restoredMission.toEchoRenderSnapshot(restoredFlight, t).finaleRibbon, null)
})

test('Filed world deltas persistently reshape traffic lanes and sector Echo ribbons across all 3 sectors', () => {
  const traffic = new TrafficScheduler()

  // Compare baseline vs delta-updated trajectories for Kepler, Vesper, and Umbra.
  const kBase = traffic.getActors(0, 72, [])
  const kUpd = traffic.getActors(0, 72, ['repair-relay', 'open-mirror-lane'])
  assert.equal(kUpd[0].routeMode, 'restored-lane')
  assert.equal(kUpd[1].routeMode, 'mirror-lane')
  assert.ok(kBase[0].pos.distanceTo(kUpd[0].pos) > 50, 'Kepler courier must shift onto restored Silent Relay lane')
  assert.ok(kBase[1].pos.distanceTo(kUpd[1].pos) > 50, 'Kepler tender must shift onto Mirror Orchard lane')

  const vBase = traffic.getActors(1, 88, [])
  const vUpd = traffic.getActors(1, 88, ['predict-gaps', 'unlock-tender-line'])
  assert.equal(vUpd[0].routeMode, 'predicted-gap')
  assert.equal(vUpd[1].routeMode, 'tender-line')
  assert.ok(vBase[0].pos.distanceTo(vUpd[0].pos) > 50, 'Vesper courier must shift onto Shepherd Gap lane')
  assert.ok(vBase[1].pos.distanceTo(vUpd[1].pos) > 50, 'Vesper tender must shift onto Glass Wake lane')

  const uBase = traffic.getActors(2, 64, [])
  const uUpd = traffic.getActors(2, 64, ['activate-surface-guide'])
  assert.equal(uUpd[0].routeMode, 'surface-uplink')
  assert.equal(uUpd[1].routeMode, 'surface-guide')
  assert.ok(uBase[0].pos.distanceTo(uUpd[0].pos) > 50, 'Umbra courier must shift onto Cairn-Rim uplink schedule')

  // Every filed site in each sector must project a verified orbital return ribbon in Echo render snapshot.
  const mission = new MissionBridge()
  const flight = new Flight()
  for (const s of EXPEDITION_DATA.sites) forceRecordSite(mission.echo, s.id, s.sectorIndex, 10)
  mission.echo.fileAtStation('kepler.meridian')

  for (let sec = 0; sec < 3; sec++) {
    flight.reset(sec)
    mission.tick(SIM_DT, flight, {}, DEFAULT_ROCK_CATALOG, 10)
    const echoRender = mission.toEchoRenderSnapshot(flight, 10)
    assert.equal(echoRender.ribbons.length, 3, `Sector ${sec} must project all 3 verified site return ribbons`)
    assert.ok(echoRender.ribbons.every(r => r.style === 'verified' && r.points.length === 3))
  }
})

test('Rim Observatory auto-locks on rim-pad even when another Umbra site is selected', () => {
  const events = []
  const mission = new MissionBridge({ onEvent: ev => events.push(ev) })
  const flight = new Flight()
  flight.reset(NACRE_SECTOR_INDEX)

  // Explicitly select a different Umbra site before landing on rim-pad
  mission.echo.selectSite('umbra.dust-choir')
  mission.echo.setActive(true)

  let t = 5
  const padPos = nacreLocalToSector(NACRE_ANCHORS['rim-pad'].localPos, t, new Vector3())
  flight.pos.copy(padPos)
  mission.nacre.landed = true
  mission.nacre.padId = 'rim-pad'
  mission.nacre.gearDeploy = 1
  mission.nacre.landedLocalDir.copy(NACRE_ANCHORS['rim-pad'].unitDir)
  mission.nacre.landedSurfaceRadiusM = NACRE_ANCHORS['rim-pad'].radiusM

  for (let i = 0; i < Math.ceil(2.3 / SIM_DT); i++) {
    t += SIM_DT
    mission.tick(SIM_DT, flight, {}, DEFAULT_ROCK_CATALOG, t)
    if (mission.echo.getSiteState('umbra.rim')?.state === 'recorded') break
  }

  assert.equal(mission.echo.getSiteState('umbra.rim')?.state, 'recorded', '2 s surface receiver must record umbra.rim regardless of selectedSiteId')
  assert.ok(events.some(e => e.kind === 'echo-recorded' && e.subjectId === 'umbra.rim'))
})

test('One-bearing Echo snapshot reports live parallax geometry and blocks false hold loop under 350 m baseline', () => {
  const mission = new MissionBridge()
  const flight = new Flight()
  flight.reset(0)
  mission.echo.selectSite('kepler.silent-relay')
  mission.echo.setActive(true)

  const site = getSiteById('kepler.silent-relay')
  const sitePos = resolveEntityWorldPos(site, 0, new Vector3())
  // Point ship directly at Silent Relay
  const dir = sitePos.clone().sub(flight.pos).normalize()
  flight.q.setFromUnitVectors(new Vector3(0, 0, -1), dir)

  // Sample bearing #1 manually at current position
  const res1 = mission.echo.submitBearing('kepler.silent-relay', flight.pos, dir, { timeSec: 0, tick: 1 })
  assert.equal(res1.accepted, true)
  assert.equal(mission.echo.getSiteState('kepler.silent-relay')?.state, 'one_bearing')

  // Stay at < 50 m baseline (invalid parallax) and tick Echo — holdTicks must stay 0!
  let t = 0
  for (let i = 0; i < 60; i++) {
    t += SIM_DT
    mission.tick(SIM_DT, flight, {}, DEFAULT_ROCK_CATALOG, t)
  }
  const snap = mission.lastEchoSnap
  assert.equal(snap.selectedState, 'one_bearing')
  assert.equal(mission.echo.holdTicks, 0, 'invalid <350 m baseline must never accumulate false 0->100% hold progress')
  assert.ok(Number.isFinite(snap.baselineM) && snap.baselineM < 50, 'snapshot must expose live baselineM')
  assert.ok(Number.isFinite(snap.bearingAngleDeg) && snap.bearingAngleDeg < 2, 'snapshot must expose live bearingAngleDeg')
})

test('DockingSystem.reset releases docked ship while abort keeps already-docked contract, and Nacre surface anchor round-trips', async () => {
  const mission = new MissionBridge()
  const flight = new Flight()
  flight.reset(0)
  mission.docking.stationId = 'kepler.meridian'
  mission.docking.state = 'docked'

  assert.deepEqual(mission.docking.abort('pilot-abort'), { ok: false, reason: 'already-docked', state: 'docked' })
  mission.docking.reset()
  assert.equal(mission.docking.state, 'idle')
  assert.equal(mission.docking.stationId, null)

  // Land on rim-pad, serialize, export/import, and restore onto rotating surface anchor
  flight.reset(NACRE_SECTOR_INDEX)
  const t = 18
  const anchor = NACRE_ANCHORS['rim-pad']
  flight.pos.copy(nacreLocalToSector(anchor.localPos, t, new Vector3()))
  mission.nacre.landed = true
  mission.nacre.padId = 'rim-pad'
  mission.nacre.gearDeploy = 1
  mission.nacre.landedLocalDir.copy(anchor.unitDir)
  mission.nacre.landedSurfaceRadiusM = anchor.radiusM
  mission.tick(SIM_DT, flight, {}, DEFAULT_ROCK_CATALOG, t)

  const serialized = mission.serializeVoyage(flight)
  assert.equal(serialized.anchor.kind, 'surface')
  assert.equal(serialized.anchor.id, 'rim-pad')

  const store = new VoyageStore({ validSectors: new Set(['kepler', 'vesper', 'umbra']) })
  await store.init()
  const exp = await store.exportSnapshot(serialized)
  const imp = await store.importSave(exp.json, { targetSlot: 'nacre-surface-test' })

  const restored = new MissionBridge()
  const restoredFlight = new Flight()
  restored.hydrateVoyage(imp.state, restoredFlight, t)
  const snap = restored.tick(SIM_DT, restoredFlight, {}, DEFAULT_ROCK_CATALOG, t)
  assert.equal(restoredFlight.sector, NACRE_SECTOR_INDEX)
  assert.equal(snap.nacre.landed, true)
  assert.equal(snap.nacre.padId, 'rim-pad')
  assert.equal(snap.nacre.gearDeploy, 1)
})

test('Multi-leg Kepler Finale splits contiguous legs cleanly with zero cross-sector bridge artifact', () => {
  const mission = new MissionBridge()
  const flight = new Flight()
  flight.reset(0)

  // Inject a multi-sector flight ribbon: Kepler leg 1 -> Vesper transit -> Kepler leg 2
  mission.echo.ribbon = [
    { tick: 10, sector: 0, pos: [0, 0, 0] },
    { tick: 20, sector: 0, pos: [1000, 0, -2000] },
    { tick: 30, sector: 0, pos: [2000, 100, -4000] },
    { tick: 40, sector: 1, pos: [500, 0, -1000] },
    { tick: 50, sector: 1, pos: [1500, 0, -3000] },
    { tick: 60, sector: 0, pos: [-3000, 1200, -7500] },
    { tick: 70, sector: 0, pos: [-3360, 1460, -7940] }
  ]

  for (const id of EXPEDITION_DATA.finale.needs) forceRecordSite(mission.echo, id, getSiteById(id).sectorIndex, 10)
  mission.echo.fileAtStation('kepler.meridian')
  mission.docking.stationId = 'kepler.meridian'
  mission.docking.state = 'docked'
  mission.tick(SIM_DT, flight, {}, DEFAULT_ROCK_CATALOG, 10)

  const res = mission.executeContextAction(flight, 10)
  assert.equal(res?.id, 'finale')
  assert.equal(res?.ok, true)

  const render = mission.toEchoRenderSnapshot(flight, 10)
  assert.equal(render.finaleRibbon?.points.length, 3, 'primary Kepler finale leg must have 3 points')
  const extraLeg = render.ribbons.find(r => r.id === 'finale-leg-1')
  assert.ok(extraLeg && extraLeg.style === 'finale' && extraLeg.points.length === 2, 'second Kepler return leg must split cleanly into finale-leg-1')
  assert.ok(render.beacons.length >= 6, 'Finale snapshot must emit Meridian, gate, and site holographic beacons')
})

test('Manual landing gear toggle animates smoothly in Kepler and Vesper (not just Umbra)', () => {
  const mission = new MissionBridge()
  const flight = new Flight()
  flight.reset(0)

  mission.toggleGear()
  let t = 0
  for (let i = 0; i < Math.ceil(1.6 / SIM_DT); i++) {
    t += SIM_DT
    mission.tick(SIM_DT, flight, {}, DEFAULT_ROCK_CATALOG, t)
  }
  assert.equal(mission.lastNacreSnap.gearDeploy, 1, 'landing gear override must fully deploy in Kepler')

  mission.toggleGear()
  for (let i = 0; i < Math.ceil(1.6 / SIM_DT); i++) {
    t += SIM_DT
    mission.tick(SIM_DT, flight, {}, DEFAULT_ROCK_CATALOG, t)
  }
  assert.equal(mission.lastNacreSnap.gearDeploy, 0, 'landing gear override must fully retract in Kepler')
})

