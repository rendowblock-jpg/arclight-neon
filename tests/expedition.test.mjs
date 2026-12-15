import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Vector3, Quaternion, Matrix4 } from 'three'
import { Flight } from '../src/flight.js'
import { SIM_DT, SIM_HZ } from '../src/sim/clock.js'
import { DEFAULT_ROCK_CATALOG } from '../src/world/rocks.js'
import { NACRE_ANCHORS, nacreLocalToSector } from '../src/world/nacre-terrain.js'
import {
  EXPEDITION_DATA,
  compileExpeditionData,
  getStationForSector,
  getStationById,
  getSitesForSector,
  getSiteById,
  resolveEntityWorldPos,
  resolveEntityWorldVelocity,
  resolveStationFrame
} from '../src/world/expedition.js'
import {
  triangulateRays,
  EchoSystem,
  ECHO_HOLD_TICKS,
  ECHO_RIBBON_MAX_POINTS,
  VOYAGE_FORMAT,
  VOYAGE_SCHEMA
} from '../src/sim/echo.js'
import {
  DockingSystem,
  TrafficScheduler,
  DOCK_UNDOCK_CLEAR_DIST_M,
  DOCK_ASSIST_MAX_JERK
} from '../src/sim/docking.js'

const Y_AXIS = new Vector3(0, 1, 0)
const ZERO = new Vector3(0, 0, 0)

function aimShipAt(flight, targetWorldPos, rollRad = 0) {
  const dir = new Vector3().subVectors(targetWorldPos, flight.pos).normalize()
  const look = new Matrix4().lookAt(ZERO, dir, Y_AXIS)
  flight.q.setFromRotationMatrix(look).normalize()
  if (rollRad !== 0) {
    flight.q.multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), rollRad)).normalize()
  }
}

// ---------------------------------------------------------------------------
// 1. Expedition Catalog & Nacre Anchor Resolution
// ---------------------------------------------------------------------------

test('Expedition catalog matches handoff/expedition.json and resolves rotating Nacre anchors', () => {
  const fixture = JSON.parse(readFileSync(new URL('../handoff/expedition.json', import.meta.url), 'utf8'))

  assert.equal(EXPEDITION_DATA.sectors.length, 3)
  assert.equal(EXPEDITION_DATA.stations.length, 3)
  assert.equal(EXPEDITION_DATA.sites.length, 9)

  // Verify every sector, station, and site matches handoff/expedition.json metadata.
  for (let i = 0; i < fixture.sectors.length; i++) {
    const fSec = fixture.sectors[i]
    const station = getStationForSector(i)
    assert.ok(station, `station missing for sector ${i}`)
    assert.equal(station.id, fSec.station.id)
    assert.equal(station.name, fSec.station.name)
    assert.equal(station.frame, fSec.station.frame)
    if (fSec.station.positionM) {
      assert.deepEqual(station.pos.toArray(), fSec.station.positionM)
    }

    const sites = getSitesForSector(i)
    assert.equal(sites.length, fSec.sites.length)
    for (let j = 0; j < fSec.sites.length; j++) {
      const fs = fSec.sites[j]
      const compiled = getSiteById(fs.id)
      assert.ok(compiled, `missing compiled site ${fs.id}`)
      assert.equal(compiled.name, fs.name)
      assert.equal(compiled.frame, fs.frame)
      assert.equal(compiled.action, fs.action)
      assert.equal(compiled.effect, fs.effect)
      assert.equal(compiled.main, Boolean(fs.main))
      assert.equal(compiled.optional, !fs.main)
      if (fs.positionM) {
        assert.deepEqual(compiled.pos.toArray(), fs.positionM)
      }
    }
  }

  // Verify Nacre anchors resolve identically to nacreLocalToSector across timestamps.
  const nacreEntities = [
    [getStationById('umbra.cairn'), 'orbital-depot'],
    [getSiteById('umbra.rim'), 'rim-pad'],
    [getSiteById('umbra.basin'), 'shadow-basin']
  ]
  for (const [entity, anchorName] of nacreEntities) {
    assert.equal(entity.frame, 'nacre')
    assert.equal(entity.anchor, anchorName)
    const p0 = resolveEntityWorldPos(entity, 0)
    const p600 = resolveEntityWorldPos(entity, 600)
    const expected600 = nacreLocalToSector(NACRE_ANCHORS[anchorName].localPos, 600)
    assert.ok(p600.distanceTo(expected600) < 1e-9, `Nacre anchor ${anchorName} rotation mismatch`)
    assert.ok(p0.distanceTo(p600) > 100, `Nacre anchor ${anchorName} must rotate with time`)

    // Verify analytical velocity matches central finite difference of resolveEntityWorldPos.
    const dt = 0.01
    const vNum = resolveEntityWorldPos(entity, 300 + dt)
      .sub(resolveEntityWorldPos(entity, 300 - dt))
      .divideScalar(2 * dt)
    const vAna = resolveEntityWorldVelocity(entity, 300)
    assert.ok(vAna.distanceTo(vNum) < 1e-4, `Nacre velocity mismatch for ${anchorName}`)
  }

  // Static sites remain constant across timestamps.
  const relay = getSiteById('kepler.silent-relay')
  assert.ok(resolveEntityWorldPos(relay, 0).distanceTo(resolveEntityWorldPos(relay, 999)) === 0)

  // Compiler rejects unresolved Nacre anchors.
  const broken = structuredClone({
    schema: 1,
    sectors: [
      {
        id: 'umbra',
        name: 'Umbra',
        station: { id: 'umbra.cairn', name: 'Cairn', frame: 'nacre', anchor: 'does-not-exist' },
        sites: []
      }
    ]
  })
  assert.throws(() => compileExpeditionData(broken), /Unresolved Nacre anchor/)
})

// ---------------------------------------------------------------------------
// 2. Skew-Ray Triangulation Math (Kepler 23.20 deg Fixture & Edge Rejections)
// ---------------------------------------------------------------------------

test('triangulateRays achieves < 0.01 m accuracy on Kepler 23.20° fixture and rejects degenerate rays', () => {
  const fixture = JSON.parse(readFileSync(new URL('../handoff/expedition.json', import.meta.url), 'utf8'))
  const relayPos = new Vector3(...fixture.sectors[0].sites[0].positionM) // [2400, 360, -3900]
  const p = new Vector3(...fixture.firstExpedition.samplesM[0])          // [0, 0, 0]
  const q = new Vector3(...fixture.firstExpedition.samplesM[1])          // [1700, 300, 680]
  const u = relayPos.clone().sub(p).normalize()
  const v = relayPos.clone().sub(q).normalize()

  const res = triangulateRays(p, u, q, v)
  assert.ok(res, 'Kepler fixture rays must triangulate')
  assert.ok(res.point.distanceTo(relayPos) < 0.01, `expected < 0.01 m error, got ${res.point.distanceTo(relayPos)}`)
  assert.ok(res.residualM < 0.01, `expected residual < 0.01 m, got ${res.residualM}`)
  assert.ok(Math.abs(res.angleDeg - 23.20) < 0.02, `expected ~23.20°, got ${res.angleDeg.toFixed(4)}°`)
  assert.ok(res.s > 0 && res.t > 0)

  // Skew rays with exact 10 m vertical separation return midpoint and residualM = 10 m.
  const skew = triangulateRays(
    new Vector3(0, 0, 0), new Vector3(1, 0, 0),
    new Vector3(100, 10, 100), new Vector3(0, 0, -1)
  )
  assert.ok(skew)
  assert.ok(skew.point.distanceTo(new Vector3(100, 5, 0)) < 1e-9)
  assert.ok(Math.abs(skew.residualM - 10) < 1e-9)
  assert.ok(Math.abs(skew.angleDeg - 90) < 1e-9)

  // Parallel rays -> null.
  assert.equal(
    triangulateRays(new Vector3(0, 0, 0), new Vector3(0, 0, -1), new Vector3(500, 0, 0), new Vector3(0, 0, -1)),
    null
  )
  // Anti-parallel rays -> null.
  assert.equal(
    triangulateRays(new Vector3(0, 0, 0), new Vector3(0, 0, -1), new Vector3(500, 0, 0), new Vector3(0, 0, 1)),
    null
  )
  // Diverging rays (intersection behind origins: s < 0 or t < 0) -> null.
  assert.equal(
    triangulateRays(new Vector3(0, 0, 0), new Vector3(-1, 0, -1), new Vector3(500, 0, 0), new Vector3(1, 0, -1)),
    null
  )
  // Non-finite inputs -> null.
  assert.equal(
    triangulateRays(new Vector3(NaN, 0, 0), new Vector3(1, 0, 0), new Vector3(0, 0, 0), new Vector3(0, 1, 0)),
    null
  )
  assert.equal(
    triangulateRays(new Vector3(0, 0, 0), new Vector3(0, 0, 0), new Vector3(100, 0, 0), new Vector3(0, 1, 0)),
    null
  )
})

// ---------------------------------------------------------------------------
// 3. Rejection of Duplicate, Short-Baseline, Straight-Line, Wide-Angle & Occluded Bearings
// ---------------------------------------------------------------------------

test('EchoSystem rejects duplicate, < 350 m baseline, straight-line, > 155° wide, and rock-occluded bearings', () => {
  const relay = getSiteById('kepler.silent-relay')
  const relayPos = relay.pos.clone()
  const echo = new EchoSystem()
  const flight = new Flight()
  flight.reset(0)
  echo.setActive(true)

  // Acquire bearing #1 at [0, 0, 0] via 240 continuous ticks at 120 Hz.
  flight.pos.set(0, 0, 0)
  aimShipAt(flight, relayPos)
  for (let i = 0; i < ECHO_HOLD_TICKS; i++) {
    echo.tick(SIM_DT, flight, DEFAULT_ROCK_CATALOG, i * SIM_DT)
  }
  assert.equal(echo.getSiteState(relay.id).state, 'one_bearing')
  assert.equal(echo.getSiteState(relay.id).bearings.length, 1)

  // 3a. Duplicate bearing at the same origin (0 m baseline) -> rejected.
  for (let i = 0; i < ECHO_HOLD_TICKS; i++) {
    echo.tick(SIM_DT, flight, DEFAULT_ROCK_CATALOG, (240 + i) * SIM_DT)
  }
  assert.equal(echo.getSiteState(relay.id).state, 'one_bearing')
  assert.equal(echo.getSiteState(relay.id).bearings.length, 1)
  assert.equal(echo.lastRejectReason, 'low-baseline')

  // 3b. Short lateral baseline (300 m < 350 m) -> rejected.
  flight.pos.set(300, 0, 0)
  aimShipAt(flight, relayPos)
  for (let i = 0; i < ECHO_HOLD_TICKS; i++) {
    echo.tick(SIM_DT, flight, DEFAULT_ROCK_CATALOG, (480 + i) * SIM_DT)
  }
  assert.equal(echo.getSiteState(relay.id).state, 'one_bearing')
  assert.equal(echo.lastRejectReason, 'low-baseline')

  // 3c. Straight-line approach toward the relay (baseline > 2000 m, angle 0° < 12°) -> rejected.
  flight.pos.copy(relayPos).multiplyScalar(0.5)
  aimShipAt(flight, relayPos)
  for (let i = 0; i < ECHO_HOLD_TICKS; i++) {
    echo.tick(SIM_DT, flight, DEFAULT_ROCK_CATALOG, (720 + i) * SIM_DT)
  }
  assert.equal(echo.getSiteState(relay.id).state, 'one_bearing')
  assert.equal(echo.lastRejectReason, 'narrow-angle')

  // 3d. Opposite-side bearing (> 155° ray angle) -> rejected.
  const oppositeOrigin = relayPos.clone().multiplyScalar(2.0).add(new Vector3(50, 0, 0))
  const oppositeDir = relayPos.clone().sub(oppositeOrigin).normalize()
  const wideRes = echo.submitBearing(relay.id, oppositeOrigin, oppositeDir)
  assert.equal(wideRes.accepted, false)
  assert.equal(wideRes.reason, 'wide-angle')
  assert.equal(echo.getSiteState(relay.id).state, 'one_bearing')

  // 3d2. High-residual skew bearing -> rejected.
  const skewedOrigin = new Vector3(1700, 300, 680)
  const skewedDir = relayPos.clone().add(new Vector3(0, 900, 0)).sub(skewedOrigin).normalize()
  const resHigh = echo.submitBearing(relay.id, skewedOrigin, skewedDir, { uncertaintyM: 25 })
  assert.equal(resHigh.accepted, false)
  assert.equal(resHigh.reason, 'high-residual')
  assert.equal(echo.getSiteState(relay.id).state, 'one_bearing')

  // 3d3. Pointing cone boundary: 7° off-axis resets holdTicks; 5° off-axis advances holdTicks.
  flight.pos.set(1700, 300, 680)
  aimShipAt(flight, relayPos)
  flight.q.multiply(new Quaternion().setFromAxisAngle(Y_AXIS, 5 * Math.PI / 180)).normalize()
  for (let i = 0; i < 30; i++) echo.tick(SIM_DT, flight, DEFAULT_ROCK_CATALOG, 8 + i * SIM_DT)
  assert.equal(echo.holdTicks, 30, '5° off-axis is inside 6° cone and must advance holdTicks')
  aimShipAt(flight, relayPos)
  flight.q.multiply(new Quaternion().setFromAxisAngle(Y_AXIS, 7.5 * Math.PI / 180)).normalize()
  echo.tick(SIM_DT, flight, DEFAULT_ROCK_CATALOG, 8.5)
  assert.equal(echo.holdTicks, 0, '7.5° off-axis is outside 6° cone and must reset holdTicks')

  // 3e. Rock occlusion blocks bearing acquisition completely.
  const sample2Pos = new Vector3(1700, 300, 680)
  const blockerPos = sample2Pos.clone().lerp(relayPos, 0.5)
  const blockingRock = { id: 'test.blocker', index: 0, pos: blockerPos, r: 80, collisionRadius: 94 }
  const occludedCatalog = {
    forSector: () => ({
      rocks: [blockingRock],
      querySegment: () => [blockingRock]
    })
  }
  flight.pos.copy(sample2Pos)
  aimShipAt(flight, relayPos)
  for (let i = 0; i < ECHO_HOLD_TICKS + 40; i++) {
    echo.tick(SIM_DT, flight, occludedCatalog, (960 + i) * SIM_DT)
  }
  assert.equal(echo.getSiteState(relay.id).state, 'one_bearing', 'occluded ray must never complete triangulation')
  assert.equal(echo.holdTicks, 0)
  const occSnap = echo.getSnapshot(flight, 10, occludedCatalog)
  assert.equal(occSnap.occluded, true)
  assert.ok(occSnap.homingStrength < 0.2, 'occluded homing strength should be strongly attenuated')
})

// ---------------------------------------------------------------------------
// 4. Full State Machine (available -> one_bearing -> located -> recorded -> filed),
//    Idempotent Re-Delivery, Nacre Rotating Triangulation & Serialize/Hydrate
// ---------------------------------------------------------------------------

test('EchoSystem completes full Kepler mission lifecycle, idempotent filing, and arclight.voyage v1 round-trip', () => {
  const events = []
  const echo = new EchoSystem({ onEvent: e => events.push(e) })
  const flight = new Flight()
  flight.reset(0)

  const relay = getSiteById('kepler.silent-relay')
  const relayPos = relay.pos.clone()

  // Toggle Echo active.
  assert.equal(echo.toggle(), true)
  assert.equal(events.at(-1).kind, 'echo-toggle')

  // Bearing 1 at [0, 0, 0] (240 ticks).
  flight.pos.set(0, 0, 0)
  aimShipAt(flight, relayPos)
  for (let i = 0; i < ECHO_HOLD_TICKS; i++) {
    echo.tick(SIM_DT, flight, DEFAULT_ROCK_CATALOG, i * SIM_DT)
  }
  assert.equal(echo.getSiteState(relay.id).state, 'one_bearing')
  assert.ok(events.some(e => e.kind === 'echo-sample'))

  // Snapshot exposes bearing ray, uncertainty ellipsoid, homing strength, stereo pan, and hint.
  const midSnap = echo.getSnapshot(flight, 2.0)
  assert.equal(midSnap.bearingRays.length, 1)
  assert.ok(midSnap.uncertaintyEllipsoid && midSnap.uncertaintyEllipsoid.suggestedMoveDir)
  assert.ok(midSnap.homingStrength > 0.5 && midSnap.homingStrength <= 1)
  assert.ok(Math.abs(midSnap.stereoPan) < 0.05)
  assert.ok(midSnap.hintText.length > 0)

  // Check stereo pan shifts right when ship nose yaws left of target.
  aimShipAt(flight, relayPos)
  flight.q.multiply(new Quaternion().setFromAxisAngle(Y_AXIS, 0.5)).normalize()
  const panRightSnap = echo.getSnapshot(flight, 2.0)
  assert.ok(panRightSnap.stereoPan > 0.3, `expected positive right stereo pan, got ${panRightSnap.stereoPan}`)

  // Bearing 2 at [1700, 300, 680] (240 ticks) -> located!
  flight.pos.set(1700, 300, 680)
  aimShipAt(flight, relayPos)
  for (let i = 0; i < ECHO_HOLD_TICKS; i++) {
    echo.tick(SIM_DT, flight, DEFAULT_ROCK_CATALOG, (240 + i) * SIM_DT)
  }
  const progAfterFix = echo.getSiteState(relay.id)
  assert.equal(progAfterFix.state, 'located')
  assert.ok(progAfterFix.fix.worldPoint.distanceTo(relayPos) < 0.01)
  assert.ok(Math.abs(progAfterFix.fix.angleDeg - 23.20) < 0.02)
  assert.ok(events.some(e => e.kind === 'echo-fix'))

  // Close-orbit inspection: overspeed (> 12 m/s) must NOT accumulate arc.
  const orbitR = 120
  flight.pos.set(relayPos.x + orbitR, relayPos.y, relayPos.z)
  flight.vel.set(0, 0, 20) // > 12 m/s
  for (let i = 0; i < 60; i++) {
    const ang = (i / 60) * 0.5
    flight.pos.set(relayPos.x + Math.cos(ang) * orbitR, relayPos.y, relayPos.z + Math.sin(ang) * orbitR)
    echo.tick(SIM_DT, flight, DEFAULT_ROCK_CATALOG, 5 + i * SIM_DT)
  }
  assert.equal(echo.getSiteState(relay.id).inspection.arcRad, 0, 'overspeed must not progress inspection')

  // Now drop speed to 8 m/s (<= 12 m/s) and traverse 25°, then inject brief occlusion and verify partial preservation.
  flight.vel.set(0, 0, 8)
  const stepsPart1 = 60
  for (let i = 0; i <= stepsPart1; i++) {
    const ang = (i / stepsPart1) * (25 * Math.PI / 180)
    flight.pos.set(relayPos.x + Math.cos(ang) * orbitR, relayPos.y, relayPos.z + Math.sin(ang) * orbitR)
    echo.tick(SIM_DT, flight, DEFAULT_ROCK_CATALOG, 6 + i * SIM_DT)
  }
  const partialArc = echo.getSiteState(relay.id).inspection.arcRad
  assert.ok(partialArc > 0.35 && partialArc < Math.PI / 4, `expected ~25° partial arc, got ${partialArc}`)

  // Brief occlusion preserves partial progress without resetting.
  const occRock = { id: 'occ.inspect', index: 0, pos: flight.pos.clone().lerp(relayPos, 0.5), r: 40 }
  echo.tick(SIM_DT, flight, { forSector: () => ({ rocks: [occRock], querySegment: () => [occRock] }) }, 7.0)
  assert.equal(echo.getSiteState(relay.id).inspection.arcRad, partialArc, 'partial progress must be preserved on occlusion')

  // Complete remaining ~25° arc cleanly -> transitions to 'recorded'!
  for (let i = 0; i <= stepsPart1; i++) {
    const ang = (25 + (i / stepsPart1) * 25) * (Math.PI / 180)
    flight.pos.set(relayPos.x + Math.cos(ang) * orbitR, relayPos.y, relayPos.z + Math.sin(ang) * orbitR)
    echo.tick(SIM_DT, flight, DEFAULT_ROCK_CATALOG, 7.2 + i * SIM_DT)
  }
  assert.equal(echo.getSiteState(relay.id).state, 'recorded')
  assert.ok(events.some(e => e.kind === 'echo-inspect'))
  assert.ok(events.some(e => e.kind === 'echo-recorded'))

  // File at Meridian Station -> transitions to 'filed', commits receipt + delta + reward hint once.
  const file1 = echo.fileAtStation('kepler.meridian')
  assert.equal(file1.ok, true)
  assert.equal(file1.alreadyFiled, false)
  assert.equal(file1.receiptId, 'kepler.silent-relay.v1')
  assert.deepEqual(file1.deltas, ['repair-relay'])
  assert.deepEqual(file1.hints, ['vesper.shepherd-gap'])
  assert.equal(echo.getSiteState(relay.id).state, 'filed')
  assert.equal(echo.getSiteState('vesper.shepherd-gap').state, 'available', 'hint must never award Vesper discovery')
  assert.ok(events.some(e => e.kind === 'echo-filed'))

  // Idempotent repeat delivery returns original receipt and adds ZERO duplicates!
  const fileCountBefore = events.filter(e => e.kind === 'echo-filed').length
  const file2 = echo.fileAtStation('kepler.meridian')
  assert.equal(file2.ok, true)
  assert.equal(file2.alreadyFiled, true)
  assert.equal(file2.receiptId, 'kepler.silent-relay.v1')
  assert.equal(echo.receipts.length, 1)
  assert.equal(echo.worldDeltas.length, 1)
  assert.equal(echo.hints.length, 1)
  assert.equal(events.filter(e => e.kind === 'echo-filed').length, fileCountBefore)

  // Serialize / Hydrate round-trip matching arclight.voyage v1 format.
  const saved = echo.serialize({
    anchor: { id: 'kepler.meridian', kind: 'docked', sector: 'kepler' },
    vessel: { hull: 'arclight-07', charge: 0.84, assist: true }
  })
  assert.equal(saved.format, VOYAGE_FORMAT)
  assert.equal(saved.schema, VOYAGE_SCHEMA)
  assert.equal(saved.content, 'kr-slice.1')
  assert.deepEqual(saved.receipts, ['kepler.silent-relay.v1'])
  assert.deepEqual(saved.deltas, ['repair-relay'])
  assert.deepEqual(saved.hints, ['vesper.shepherd-gap'])
  assert.equal(saved.signals['kepler.silent-relay'].state, 'filed')

  // Round-trip through JSON to verify pure serializable data.
  const restored = new EchoSystem()
  restored.hydrate(JSON.parse(JSON.stringify(saved)))
  assert.equal(restored.getSiteState('kepler.silent-relay').state, 'filed')
  assert.deepEqual(restored.receipts, ['kepler.silent-relay.v1'])
  assert.deepEqual(restored.worldDeltas, ['repair-relay'])
  assert.deepEqual(restored.hints, ['vesper.shepherd-gap'])
  assert.equal(restored.ribbon.length, echo.ribbon.length)

  // Minimal docs/05-CONTENT.md save fixture hydrates cleanly too.
  const minimalDocSave = {
    format: 'arclight.voyage',
    schema: 1,
    content: 'kr-slice.1',
    generator: 1,
    slot: 'pilot-01',
    revision: 17,
    worldTick: 75600,
    anchor: { id: 'kepler.meridian', kind: 'docked', sector: 'kepler' },
    vessel: { hull: 'arclight-07', charge: 0.84, assist: true },
    signals: { 'kepler.silent-relay': { state: 'filed' } },
    receipts: ['kepler.silent-relay.v1'],
    deltas: ['repair-relay'],
    hints: ['vesper.shepherd-gap']
  }
  const fromMinimal = new EchoSystem()
  fromMinimal.hydrate(minimalDocSave)
  assert.equal(fromMinimal.getSiteState('kepler.silent-relay').state, 'filed')
  assert.equal(fromMinimal.revision, 17)
  assert.equal(fromMinimal.worldTick, 75600)

  // Future schema rejected cleanly without throwing away validity guarantees.
  assert.throws(() => fromMinimal.hydrate({ ...minimalDocSave, schema: 99 }), /Unsupported voyage schema/)
})

test('EchoSystem compensates rotating Nacre frame when triangulating Umbra Rim Observatory across time', () => {
  const echo = new EchoSystem()
  const rim = getSiteById('umbra.rim')

  // Bearing 1 at t = 0
  const targetT0 = resolveEntityWorldPos(rim, 0)
  const p0 = targetT0.clone().add(new Vector3(1200, 600, 1200))
  const u0 = targetT0.clone().sub(p0).normalize()
  const r1 = echo.submitBearing(rim.id, p0, u0, { timeSec: 0, tick: 100 })
  assert.equal(r1.accepted, true)

  // Bearing 2 at t = 180 s (after Nacre has rotated significantly!)
  const targetT180 = resolveEntityWorldPos(rim, 180)
  assert.ok(targetT180.distanceTo(targetT0) > 200, 'Nacre site should rotate > 200 m over 180 s')
  const p1 = targetT180.clone().add(new Vector3(-900, 750, 1400))
  const u1 = targetT180.clone().sub(p1).normalize()
  const r2 = echo.submitBearing(rim.id, p1, u1, { timeSec: 180, tick: 21700 })
  assert.equal(r2.accepted, true)
  assert.equal(r2.state, 'located')
  assert.ok(r2.fix.residualM < 0.01, `expected < 0.01 m rotating-frame residual, got ${r2.fix.residualM}`)
  assert.ok(r2.fix.worldPoint.distanceTo(targetT180) < 0.01)
})

// ---------------------------------------------------------------------------
// 5. 3-Receipt Main Finale, 9-Receipt Alternate Finale & Bounded 5 Hz Ribbon
// ---------------------------------------------------------------------------

test('EchoSystem tracks 3-receipt main finale, 9-receipt alternate finale, survey reconstruction, and bounded 5 Hz ribbon', () => {
  const events = []
  const echo = new EchoSystem({ onEvent: e => events.push(e) })

  function completeSiteToFiled(siteId) {
    const site = getSiteById(siteId)
    const target = resolveEntityWorldPos(site, 0)
    const p1 = target.clone().add(new Vector3(1500, 400, 1500))
    const p2 = target.clone().add(new Vector3(-1100, 500, 1800))
    assert.equal(echo.submitBearing(siteId, p1, target.clone().sub(p1).normalize(), { timeSec: 0 }).accepted, true)
    assert.equal(echo.submitBearing(siteId, p2, target.clone().sub(p2).normalize(), { timeSec: 0 }).accepted, true)

    // Complete 45° close-orbit inspection.
    const f = new Flight()
    f.reset(site.sectorIndex)
    f.vel.set(0, 0, 6)
    const r = 100
    for (let i = 0; i <= 40; i++) {
      const ang = (i / 40) * (50 * Math.PI / 180)
      f.pos.set(target.x + Math.cos(ang) * r, target.y, target.z + Math.sin(ang) * r)
      echo.tick(SIM_DT, f, null, 0)
    }
    assert.equal(echo.getSiteState(siteId).state, 'recorded')
    const filed = echo.fileAtStation(site.dockId, siteId)
    assert.equal(filed.ok, true)
    assert.equal(echo.getSiteState(siteId).state, 'filed')
  }

  // Complete first 2 critical sites -> finale still locked.
  completeSiteToFiled('kepler.silent-relay')
  completeSiteToFiled('vesper.shepherd-gap')
  assert.equal(echo.getFinaleStatus().mainAvailable, false)
  assert.equal(echo.getFinaleStatus().mode, 'locked')
  assert.equal(echo.triggerFinale('kepler.meridian').ok, false)

  // Complete 3rd critical site (umbra.rim) -> 3-receipt main finale unlocks!
  completeSiteToFiled('umbra.rim')
  const mainStatus = echo.getFinaleStatus()
  assert.equal(mainStatus.mainAvailable, true)
  assert.equal(mainStatus.alternateAvailable, false)
  assert.equal(mainStatus.mode, 'main')
  assert.ok(events.some(e => e.kind === 'echo-finale' && e.payload.tier === 'main'))

  // Wrong station cannot trigger Meridian finale; Meridian can.
  assert.equal(echo.triggerFinale('umbra.cairn').ok, false)
  const mainFinale = echo.triggerFinale('kepler.meridian')
  assert.equal(mainFinale.ok, true)
  assert.equal(mainFinale.tier, 'main')
  assert.equal(mainFinale.reconstructedFromSurveys, false)
  assert.ok(mainFinale.replay.points.length > 0)

  // Complete remaining 6 optional sites -> 9-receipt alternate finale unlocks!
  for (const s of EXPEDITION_DATA.sites) {
    if (echo.getSiteState(s.id).state !== 'filed') {
      completeSiteToFiled(s.id)
    }
  }
  const altStatus = echo.getFinaleStatus()
  assert.equal(altStatus.totalFiledCount, 9)
  assert.equal(altStatus.alternateAvailable, true)
  assert.equal(altStatus.mode, 'alternate')
  assert.equal(echo.receipts.length, 9)
  const altFinale = echo.triggerFinale('kepler.meridian')
  assert.equal(altFinale.ok, true)
  assert.equal(altFinale.tier, 'alternate')

  // Save migration with no ribbon substitutes clearly labelled reconstruction from survey positions.
  const migratedSave = echo.serialize()
  migratedSave.ribbon = []
  const migrated = new EchoSystem()
  migrated.hydrate(migratedSave)
  assert.equal(migrated.getFinaleStatus().reconstructedFromSurveys, true)
  const recon = migrated.buildFinaleReplay()
  assert.equal(recon.reconstructed, true)
  assert.ok(recon.points.length >= 9)

  // Bounded 5 Hz flight ribbon decimation test: fly 240 seconds @ 120 Hz (1,200 raw 5 Hz samples).
  const ribbonEcho = new EchoSystem({ maxPoints: ECHO_RIBBON_MAX_POINTS })
  const f = new Flight()
  f.reset(0)
  const totalSec = 240
  const totalTicks = totalSec * SIM_HZ
  for (let tick = 1; tick <= totalTicks; tick++) {
    const t = tick * SIM_DT
    if (tick === 80 * SIM_HZ) f.sector = 1
    if (tick === 160 * SIM_HZ) f.sector = 2
    f.pos.set(t * 25, Math.sin(t * 0.1) * 80, -t * 40)
    ribbonEcho.tick(SIM_DT, f, null, t)
    assert.ok(
      ribbonEcho.ribbon.length <= ECHO_RIBBON_MAX_POINTS,
      `ribbon exceeded maxPoints (${ribbonEcho.ribbon.length} > ${ECHO_RIBBON_MAX_POINTS})`
    )
  }
  assert.ok(ribbonEcho.ribbon.length > 300 && ribbonEcho.ribbon.length <= ECHO_RIBBON_MAX_POINTS)
  // Monotonic timestamps and all 3 sectors preserved across decimation.
  const seenSectors = new Set()
  for (let i = 0; i < ribbonEcho.ribbon.length; i++) {
    seenSectors.add(ribbonEcho.ribbon[i].sector)
    if (i > 0) {
      assert.ok(ribbonEcho.ribbon[i].t >= ribbonEcho.ribbon[i - 1].t, 'ribbon timestamps must be monotonic')
    }
  }
  assert.deepEqual([...seenSectors].sort(), [0, 1, 2], 'decimation must preserve sector transitions')
})

// ---------------------------------------------------------------------------
// 6. Station Docking (Manual Capture, Overspeed/Misalignment Rejection,
//    Jerk-Limited Assisted Approach, Instant Abort, and Safe Undock)
// ---------------------------------------------------------------------------

test('DockingSystem enforces manual capture envelope, overspeed/roll rejection, assisted spline, abort, and undock', () => {
  const events = []
  const dock = new DockingSystem({ onEvent: e => events.push(e) })
  const flight = new Flight()
  flight.reset(0) // Kepler Reach -> kepler.meridian

  const meridian = getStationForSector(0)
  const frame = resolveStationFrame(meridian, 0)

  // Too far away -> clearance rejected.
  flight.pos.set(0, 0, 0)
  const farRes = dock.requestClearance(flight, 0)
  assert.equal(farRes.ok, false)
  assert.equal(farRes.reason, 'out-of-range')

  // Move within clearance range (500 m out along approach corridor) -> cleared!
  flight.pos.copy(frame.pos).addScaledVector(frame.approachAxis, 500)
  flight.q.copy(frame.q)
  flight.vel.set(0, 0, 0)
  const clr = dock.requestClearance(flight, 0)
  assert.equal(clr.ok, true)
  assert.equal(dock.state, 'cleared')
  assert.equal(dock.stationId, 'kepler.meridian')

  // 6a. Overspeed rejection inside capture box (closure = 18 m/s > 10 m/s).
  flight.pos.copy(frame.pos).addScaledVector(frame.approachAxis, 12)
  flight.q.copy(frame.q)
  flight.vel.copy(frame.forward).multiplyScalar(18) // closing at 18 m/s
  const overSnap = dock.tick(SIM_DT, flight, {}, 0.1)
  assert.equal(overSnap.state, 'cleared', 'overspeed must not dock')
  assert.equal(overSnap.abortReason, 'overspeed')
  assert.equal(overSnap.inEnvelope, false)
  assert.ok(events.some(e => e.kind === 'dock-rejected' && e.payload.reason === 'overspeed'))

  // 6b. Roll misalignment rejection inside capture box (rollErr = 20° >= 12°).
  flight.pos.copy(frame.pos).addScaledVector(frame.approachAxis, 12)
  flight.q.copy(frame.q).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), 20 * Math.PI / 180))
  flight.vel.copy(frame.forward).multiplyScalar(5)
  const rollSnap = dock.tick(SIM_DT, flight, {}, 0.2)
  assert.equal(rollSnap.state, 'cleared')
  assert.equal(rollSnap.abortReason, 'roll-misaligned')

  // 6c. Manual soft-capture inside valid envelope (axial 12 m < 18, lateral 3 m < 8, roll 4° < 12, closure 6 <= 10).
  flight.pos.copy(frame.pos)
    .addScaledVector(frame.approachAxis, 12)
    .addScaledVector(frame.right, 3)
  flight.q.copy(frame.q).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), 4 * Math.PI / 180))
  flight.vel.copy(frame.forward).multiplyScalar(6)
  const capSnap = dock.tick(SIM_DT, flight, {}, 0.3)
  assert.equal(capSnap.state, 'docked')
  assert.equal(capSnap.abortReason, null)
  assert.ok(flight.pos.distanceTo(frame.pos) < 1e-6)
  assert.ok(events.some(e => e.kind === 'dock-captured' && e.payload.assisted === false))

  // Cannot abort after clamps locked.
  assert.equal(dock.abort().ok, false)

  // 6d. Safe undock push-out along bay outward axis.
  const undockRes = dock.undock(flight, 0.4)
  assert.equal(undockRes.ok, true)
  assert.equal(dock.state, 'undocking')
  for (let i = 0; i < 6 * SIM_HZ && dock.state === 'undocking'; i++) {
    dock.tick(SIM_DT, flight, {}, 0.4 + i * SIM_DT)
  }
  assert.equal(dock.state, 'idle')
  assert.equal(dock.stationId, null)
  const postUndockLocal = flight.pos.clone().sub(frame.pos).applyQuaternion(frame.q.clone().invert())
  assert.ok(postUndockLocal.z >= DOCK_UNDOCK_CLEAR_DIST_M - 0.5, `expected axial >= 85 m, got ${postUndockLocal.z}`)
  assert.ok(Math.hypot(postUndockLocal.x, postUndockLocal.y) < 1.0, 'undock should push straight along bay axis')
  assert.ok(events.some(e => e.kind === 'dock-undocked'))

  // 6e. Assisted approach spline: smooth jerk-limited capture from off-axis rolled pose.
  flight.pos.copy(frame.pos)
    .addScaledVector(frame.approachAxis, 340)
    .addScaledVector(frame.right, 65)
    .addScaledVector(frame.up, -35)
  flight.q.copy(frame.q).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), 35 * Math.PI / 180))
  flight.vel.set(0, 0, 0)
  assert.equal(dock.requestClearance(flight, 10).ok, true)
  assert.equal(dock.engageAssist(true).ok, true)
  assert.equal(dock.state, 'approaching')
  assert.equal(dock.assisted, true)

  let prevVel = flight.vel.clone()
  let prevAcc = new Vector3()
  let maxObservedJerk = 0
  for (let i = 1; i <= 35 * SIM_HZ && dock.state === 'approaching'; i++) {
    dock.tick(SIM_DT, flight, {}, 10 + i * SIM_DT)
    if (dock.state === 'approaching') {
      const curAcc = flight.vel.clone().sub(prevVel).divideScalar(SIM_DT)
      if (i > 2) {
        const jerk = curAcc.clone().sub(prevAcc).length() / SIM_DT
        if (jerk > maxObservedJerk) maxObservedJerk = jerk
      }
      prevAcc.copy(curAcc)
      prevVel.copy(flight.vel)
    }
  }
  assert.equal(dock.state, 'docked', `assisted spline should capture cleanly (ended ${dock.state}, axial=${dock.axialDist.toFixed(1)}, lat=${Math.hypot(dock.lateralX, dock.lateralY).toFixed(1)})`)
  assert.ok(maxObservedJerk <= DOCK_ASSIST_MAX_JERK + 1.0, `jerk exceeded limit: ${maxObservedJerk.toFixed(2)} > ${DOCK_ASSIST_MAX_JERK}`)

  // 6f. Instant abort on manual override and explicit abort().
  assert.equal(dock.undock(flight, 50).ok, true)
  for (let i = 0; i < 6 * SIM_HZ && dock.state === 'undocking'; i++) dock.tick(SIM_DT, flight, {}, 50 + i * SIM_DT)
  assert.equal(dock.requestClearance(flight, 60).ok, true)
  assert.equal(dock.engageAssist(true).ok, true)
  assert.equal(dock.state, 'approaching')

  // Manual yaw input aborts on the very same tick.
  const abortSnap = dock.tick(SIM_DT, flight, { yaw: 0.4 }, 60 + SIM_DT)
  assert.equal(abortSnap.state, 'idle')
  assert.equal(abortSnap.assisted, false)
  assert.equal(abortSnap.abortReason, 'manual-override')

  // Explicit abort() from cleared state.
  assert.equal(dock.requestClearance(flight, 61).ok, true)
  const expAbort = dock.abort()
  assert.equal(expAbort.ok, true)
  assert.equal(dock.state, 'idle')
  assert.equal(dock.abortReason, 'pilot-abort')
})

test('DockingSystem locks seamlessly to rotating Nacre-frame station Cairn in Umbra', () => {
  const dock = new DockingSystem()
  const flight = new Flight()
  flight.reset(2) // Umbra Expanse -> umbra.cairn

  const cairn = getStationForSector(2)
  const frame0 = resolveStationFrame(cairn, 0)
  flight.pos.copy(frame0.pos).addScaledVector(frame0.approachAxis, 10)
  flight.q.copy(frame0.q)
  flight.vel.copy(frame0.vel).addScaledVector(frame0.forward, 4)

  assert.equal(dock.requestClearance(flight, 0).ok, true)
  dock.tick(SIM_DT, flight, {}, 0)
  assert.equal(dock.state, 'docked')

  // Advance 120 seconds while docked: ship rotates identically with Cairn in Nacre frame.
  dock.tick(SIM_DT, flight, {}, 120)
  const frame120 = resolveStationFrame(cairn, 120)
  assert.ok(flight.pos.distanceTo(frame120.pos) < 1e-6)
  assert.ok(flight.vel.distanceTo(frame120.vel) < 1e-6)
  assert.ok(flight.pos.distanceTo(frame0.pos) > 100)

  // Assisted docking also converges cleanly onto rotating Cairn from behind & off-axis.
  const dock2 = new DockingSystem()
  const f2 = new Flight()
  f2.reset(2)
  const frame200 = resolveStationFrame(cairn, 200)
  f2.pos.copy(frame200.pos)
    .addScaledVector(frame200.approachAxis, -100)
    .addScaledVector(frame200.right, 90)
  f2.q.copy(frame200.q)
  f2.vel.copy(frame200.vel)
  assert.equal(dock2.requestClearance(f2, 200).ok, true)
  assert.equal(dock2.engageAssist(true).ok, true)
  for (let i = 1; i <= 40 * SIM_HZ && dock2.state === 'approaching'; i++) {
    dock2.tick(SIM_DT, f2, {}, 200 + i * SIM_DT)
  }
  assert.equal(dock2.state, 'docked', 'assisted spline should stage around station and capture on rotating Cairn')
})

// ---------------------------------------------------------------------------
// 7. Living Traffic Scheduler (Determinism, Right-of-Way & repair-relay Delta)
// ---------------------------------------------------------------------------

test('TrafficScheduler is deterministic, enforces conflict-free right-of-way, and reacts to repair-relay delta', () => {
  const scheduler = new TrafficScheduler()

  // Determinism & 2 actors per sector (1 courier + 1 tender) across all 3 sectors.
  for (let sec = 0; sec < 3; sec++) {
    const a1 = scheduler.getActors(sec, 42.5, [])
    const a2 = scheduler.getActors(sec, 42.5, [])
    assert.equal(a1.length, 2)
    assert.equal(a1[0].role, 'courier')
    assert.equal(a1[1].role, 'tender')
    for (let k = 0; k < 2; k++) {
      assert.equal(a1[k].id, a2[k].id)
      assert.equal(a1[k].phase, a2[k].phase)
      assert.equal(a1[k].bayReserved, a2[k].bayReserved)
      assert.deepEqual(a1[k].pos.toArray(), a2[k].pos.toArray())
      assert.deepEqual(a1[k].vel.toArray(), a2[k].vel.toArray())
      assert.deepEqual(a1[k].navLights, a2[k].navLights)
    }
  }

  // Right-of-way mutual exclusion sweep: at most ONE actor reserves the bay at any timestamp.
  let observedCourierReserve = false
  let observedTenderReserve = false
  let observedTenderYield = false

  for (let sec = 0; sec < 3; sec++) {
    for (let t = 0; t < 1200; t += 1) {
      const actors = scheduler.getActors(sec, t, [])
      const reservedCount = actors.filter(a => a.bayReserved).length
      assert.ok(reservedCount <= 1, `bay reservation conflict in sector ${sec} at t=${t}`)
      if (actors[0].bayReserved) observedCourierReserve = true
      if (actors[1].bayReserved) observedTenderReserve = true
      if (actors[1].yielding) observedTenderYield = true
    }
  }
  assert.equal(observedCourierReserve, true, 'courier should reserve bay during outbound launch window')
  assert.equal(observedTenderReserve, true, 'tender should reserve bay during final approach window')
  assert.equal(observedTenderYield, true, 'tender should yield right-of-way when courier holds the bay')

  // Player right-of-way: when player holds docking clearance, traffic yields the bay immediately.
  let bayTime = null
  for (let t = 0; t < 300; t++) {
    if (scheduler.isBayReserved(0, t, []).reserved) {
      bayTime = t
      break
    }
  }
  assert.notEqual(bayTime, null)
  const playerDocking = { stationId: 'kepler.meridian', state: 'cleared' }
  const yieldingActors = scheduler.getActors(0, bayTime, [], { playerDocking })
  assert.equal(yieldingActors.filter(a => a.bayReserved).length, 0, 'traffic must yield bay to cleared player')
  assert.ok(yieldingActors.some(a => a.yielding && a.phase === 'holding-yield'))

  // Persistent reaction to 'repair-relay' delta on Kepler outbound courier (Array and Set).
  const beforeRepair = scheduler.getActors(0, 80, [])
  const afterRepair = scheduler.getActors(0, 80, ['repair-relay'])
  const afterRepairSet = scheduler.getActors('kepler', 80, new Set(['repair-relay']))
  const cBefore = beforeRepair[0]
  const cAfter = afterRepair[0]
  assert.equal(cBefore.relayRepaired, false)
  assert.equal(cBefore.routeMode, 'detour')
  assert.equal(cBefore.transponderActive, false)
  assert.equal(cAfter.relayRepaired, true)
  assert.equal(cAfter.routeMode, 'restored-lane')
  assert.equal(cAfter.transponderActive, true)
  assert.equal(cAfter.navLights.strobe, 'cyan-beacon')
  assert.ok(cBefore.pos.distanceTo(cAfter.pos) > 500, 'repaired relay must alter courier trajectory onto restored lane')
  assert.deepEqual(cAfter.pos.toArray(), afterRepairSet[0].pos.toArray())

  // Never spawns inside the player ship envelope when shipPos is supplied.
  const guarded = scheduler.getActors(0, 80, ['repair-relay'], { shipPos: cAfter.pos.clone() })
  assert.ok(guarded[0].pos.distanceTo(cAfter.pos) >= 120, 'traffic actor must keep safe separation from player ship')
})
