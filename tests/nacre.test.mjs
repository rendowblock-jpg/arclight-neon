import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3, Quaternion } from 'three'
import { Flight, BOOST } from '../src/flight.js'
import { SIM_HZ, SIM_DT } from '../src/sim/clock.js'
import {
  NACRE_SECTOR_INDEX,
  NACRE_CENTER,
  NACRE_RADIUS,
  NACRE_ROT_SPEED,
  NACRE_HANDOVER_ALT,
  NACRE_SURFACE_GRAVITY,
  NACRE_SAFE_SLOPE_DEG,
  NACRE_ANCHORS,
  sampleNacreHeight,
  sampleNacreSurface,
  nacreLocalToSector,
  sectorToNacreLocal
} from '../src/world/nacre-terrain.js'
import {
  NacreFlightController,
  GEAR_AUTO_DEPLOY_ALT,
  GEAR_CLEARANCE_DEPLOYED,
  GEAR_CLEARANCE_RETRACTED,
  TOUCHDOWN_MAX_SINK_MPS
} from '../src/sim/nacre.js'

const UP = new Vector3(0, 1, 0)
const FWD = new Vector3(0, 0, -1)

function makeShipInUmbra() {
  const events = []
  const flight = new Flight(() => {}, {
    onEvent: e => events.push(e)
  })
  flight.reset(NACRE_SECTOR_INDEX)
  const nacre = new NacreFlightController()
  return { flight, nacre, events }
}

/**
 * Places ship directly above body-fixed `localDir` at `altitudeAboveSurface` metres at `timeSec`,
 * with ship +Y aligned to local radial up (belly facing Nacre).
 */
function placeAboveLocalDir(flight, localDir, altitudeAboveSurface, timeSec = 0) {
  const dir = localDir.clone().normalize()
  const surf = sampleNacreSurface(dir)
  const r = surf.radiusM + altitudeAboveSurface
  const localPos = dir.clone().multiplyScalar(r)
  nacreLocalToSector(localPos, timeSec, flight.pos)
  flight.vel.set(0, 0, 0)
  flight.speed = 0
  flight.throttle = 0
  flight.boost = 0
  flight.rate.set(0, 0, 0)

  const localUpSector = flight.pos.clone().sub(NACRE_CENTER).normalize()
  flight.q.setFromUnitVectors(UP, localUpSector).normalize()
  return { surf, localUpSector }
}

function assertAllFinite(flight, snap, label = '') {
  for (const v of [flight.pos, flight.vel, flight.rate]) {
    assert.ok(Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z), `non-finite vec3 ${label}`)
  }
  assert.ok(
    Number.isFinite(flight.q.x) && Number.isFinite(flight.q.y) &&
    Number.isFinite(flight.q.z) && Number.isFinite(flight.q.w),
    `non-finite quaternion ${label}`
  )
  assert.ok(Number.isFinite(flight.speed), `non-finite flight.speed ${label}`)
  assert.ok(Number.isFinite(snap.aglM), `non-finite aglM ${label}`)
  assert.ok(Number.isFinite(snap.radialDistM), `non-finite radialDistM ${label}`)
  assert.ok(Number.isFinite(snap.sinkRateMps), `non-finite sinkRateMps ${label}`)
  assert.ok(Number.isFinite(snap.lateralSpeedMps), `non-finite lateralSpeedMps ${label}`)
  assert.ok(Number.isFinite(snap.slopeDeg), `non-finite slopeDeg ${label}`)
  assert.ok(Number.isFinite(snap.gearDeploy) && snap.gearDeploy >= 0 && snap.gearDeploy <= 1, `bad gearDeploy ${label}`)
  assert.ok(Number.isFinite(snap.gearCompression) && snap.gearCompression >= 0 && snap.gearCompression <= 1, `bad gearCompression ${label}`)
  assert.ok(Number.isFinite(snap.dustIntensity) && snap.dustIntensity >= 0 && snap.dustIntensity <= 1, `bad dustIntensity ${label}`)
  assert.equal(snap.localUp.length, 3, `localUp tuple length ${label}`)
  assert.ok(snap.localUp.every(Number.isFinite), `non-finite localUp ${label}`)
}

test('Nacre terrain: deterministic heightfield, flat rim-pad (< 1.5 deg), deep shadow-basin (< -90 m), exact frame round-trip', () => {
  // Determinism across 120 Fibonacci sphere directions
  for (let i = 0; i < 120; i++) {
    const y = 1 - (i / 119) * 2
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = i * 2.399963229728653
    const dir = new Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).normalize()

    const hA = sampleNacreHeight(dir.x, dir.y, dir.z)
    const hB = sampleNacreHeight(dir.x, dir.y, dir.z)
    assert.equal(hA, hB)

    const sA = sampleNacreSurface(dir)
    const sB = sampleNacreSurface(dir)
    assert.equal(sA.heightM, sB.heightM)
    assert.equal(sA.radiusM, sB.radiusM)
    assert.equal(sA.slopeDeg, sB.slopeDeg)
    assert.equal(sA.biome, sB.biome)
    assert.equal(sA.padId, sB.padId)
    assert.deepEqual(sA.normal.toArray(), sB.normal.toArray())
  }

  // Rim Observatory pad flatness
  const rim = NACRE_ANCHORS['rim-pad']
  const rimSurf = sampleNacreSurface(rim.unitDir)
  assert.equal(rimSurf.biome, 'rim-pad')
  assert.equal(rimSurf.padId, 'rim-pad')
  assert.ok(rimSurf.slopeDeg < 1.5, `expected rim-pad slope < 1.5 deg, got ${rimSurf.slopeDeg}`)
  assert.ok(Math.abs(rimSurf.heightM - 42) < 1, `expected rim-pad elevation ~42 m, got ${rimSurf.heightM}`)

  // Shadow Basin canyon depth
  const basin = NACRE_ANCHORS['shadow-basin']
  const basinSurf = sampleNacreSurface(basin.unitDir)
  assert.equal(basinSurf.biome, 'shadow-basin')
  assert.equal(basinSurf.padId, 'shadow-basin')
  assert.ok(basinSurf.heightM < -90, `expected shadow-basin depth < -90 m, got ${basinSurf.heightM}`)
  assert.ok(basinSurf.slopeDeg < 1.5, `expected shadow-basin floor pad slope < 1.5 deg, got ${basinSurf.slopeDeg}`)

  // Rotating coordinate round-trip accuracy
  for (const t of [0, 7.25, 312.5, 4200]) {
    const sectorPos = nacreLocalToSector(rim.localPos, t)
    const recovered = sectorToNacreLocal(sectorPos, t)
    assert.ok(recovered.distanceTo(rim.localPos) < 1e-9, `round-trip error at t=${t}`)
  }
})

test('Nacre controller: inactive outside Umbra sector and returns frozen telemetry schema in Umbra', () => {
  const flight = new Flight()
  const nacre = new NacreFlightController()

  for (const sector of [0, 1]) {
    flight.reset(sector)
    const posBefore = flight.pos.clone()
    const velBefore = flight.vel.clone()
    const qBefore = flight.q.clone()
    const snap = nacre.tick(SIM_DT, flight, {}, 1.0)
    assert.equal(snap.active, false)
    assert.equal(snap.inGravityWell, false)
    assert.equal(snap.landed, false)
    assert.ok(Object.isFrozen(snap))
    assert.ok(flight.pos.equals(posBefore))
    assert.ok(flight.vel.equals(velBefore))
    assert.ok(flight.q.equals(qBefore))
  }

  flight.reset(NACRE_SECTOR_INDEX)
  const snap = nacre.tick(SIM_DT, flight, {}, 1.0)
  assert.equal(snap.active, true)
  assert.ok(Object.isFrozen(snap))
  assert.ok(Object.isFrozen(snap.localUp))
  for (const key of [
    'active', 'inGravityWell', 'aglM', 'radialDistM', 'sinkRateMps',
    'lateralSpeedMps', 'slopeDeg', 'safeSlope', 'gearDeploy', 'gearCompression',
    'landed', 'padId', 'biome', 'dustIntensity', 'localUp', 'landingAssist', 'warning'
  ]) {
    assert.ok(key in snap, `telemetry snapshot missing field: ${key}`)
  }
})

test('Nacre gravity: inverse-square radial acceleration activates smoothly below handover altitude', () => {
  const { flight, nacre } = makeShipInUmbra()
  flight.setAssist(false) // pure decoupled Newtonian check

  // Above handover (> 1800 m above mean radius): zero gravity
  placeAboveLocalDir(flight, NACRE_ANCHORS['rim-pad'].unitDir, 2600, 0)
  let t = 0
  for (let i = 0; i < 12; i++) {
    t += SIM_DT
    flight.tick(SIM_DT, {})
    const snap = nacre.tick(SIM_DT, flight, {}, t)
    assert.equal(snap.inGravityWell, false)
  }
  assert.ok(flight.vel.length() < 1e-9, 'no gravity should act above handover altitude')

  // Well inside gravity well (600 m above surface -> r ≈ 2242 m, frameBlend === 1)
  nacre.reset()
  placeAboveLocalDir(flight, NACRE_ANCHORS['rim-pad'].unitDir, 600, 0)
  const rStart = flight.pos.distanceTo(NACRE_CENTER)
  const expectedG = NACRE_SURFACE_GRAVITY * (NACRE_RADIUS / rStart) ** 2
  const localUp = flight.pos.clone().sub(NACRE_CENTER).normalize()

  t = 0
  for (let i = 0; i < SIM_HZ; i++) {
    t += SIM_DT
    flight.tick(SIM_DT, {})
    const snap = nacre.tick(SIM_DT, flight, {}, t)
    assert.equal(snap.inGravityWell, true)
    assertAllFinite(flight, snap, `grav-tick-${i}`)
  }

  // Over 1 second of freefall, radial speed should match g * 1.0 s tightly (accounting for slight r change)
  const inwardSpeed = -flight.vel.dot(localUp)
  assert.ok(
    Math.abs(inwardSpeed - expectedG) / expectedG < 0.02,
    `expected inward speed ~${expectedG.toFixed(4)} m/s, got ${inwardSpeed.toFixed(4)} m/s`
  )
})

test('Nacre swept collision: high-speed BOOST dive toward center rebounds cleanly with zero terrain clipping (120 Hz and 20 Hz)', () => {
  for (const hz of [120, 20]) {
    const dt = 1 / hz
    const { flight, nacre, events } = makeShipInUmbra()
    const rimDir = NACRE_ANCHORS['rim-pad'].unitDir
    placeAboveLocalDir(flight, rimDir, 450, 0)

    // Aim ship nose directly at NACRE_CENTER and launch at full BOOST speed (1650 m/s)
    const diveDir = NACRE_CENTER.clone().sub(flight.pos).normalize()
    flight.q.setFromUnitVectors(FWD, diveDir).normalize()
    flight.vel.copy(diveDir).multiplyScalar(BOOST)
    flight.boost = 1
    flight.speed = BOOST

    let sawBounceOutward = false
    let sawSinkWarning = false
    let minClearanceMargin = Infinity
    let t = 0

    for (let i = 0; i < 3 * hz; i++) {
      t += dt
      flight.tick(dt, { boost: true })
      const snap = nacre.tick(dt, flight, { boost: true }, t)
      assertAllFinite(flight, snap, `dive-${hz}hz-${i}`)

      // Verify exact terrain radius clearance at ship's body-fixed direction on every tick
      const localPos = sectorToNacreLocal(flight.pos, t)
      const surf = sampleNacreSurface(localPos)
      const expectedClearance = GEAR_CLEARANCE_RETRACTED + (GEAR_CLEARANCE_DEPLOYED - GEAR_CLEARANCE_RETRACTED) * snap.gearDeploy
      const margin = snap.radialDistM - (surf.radiusM + expectedClearance)
      if (margin < minClearanceMargin) minClearanceMargin = margin
      assert.ok(
        margin >= -1e-4,
        `ship clipped terrain at ${hz} Hz tick ${i}: radial=${snap.radialDistM}, minAllowed=${surf.radiusM + expectedClearance}, margin=${margin}`
      )

      assert.equal(snap.landed, false, 'high-speed BOOST dive must never lock as landed')
      if (snap.sinkWarning && snap.warning === 'HIGH SINK RATE') sawSinkWarning = true
      const localUp = flight.pos.clone().sub(NACRE_CENTER).normalize()
      if (events.some(e => e.kind === 'alert') && flight.vel.dot(localUp) > 50) {
        sawBounceOutward = true
      }
    }

    assert.ok(events.some(e => e.kind === 'alert'), `expected alert event on BOOST dive (${hz} Hz)`)
    assert.equal(events.some(e => e.kind === 'touchdown'), false, 'BOOST dive must never emit touchdown')
    assert.ok(sawSinkWarning, `expected sinkWarning / HIGH SINK RATE (${hz} Hz)`)
    assert.ok(sawBounceOutward, `expected clean elastic rebound outward (${hz} Hz)`)
    assert.ok(minClearanceMargin >= -1e-4, `min clearance margin violated: ${minClearanceMargin}`)
  }
})

test('Nacre gear-retracted contact: explicit setGear(false) enforces 2.1 m hull clearance and rejects touchdown', () => {
  const { flight, nacre, events } = makeShipInUmbra()
  placeAboveLocalDir(flight, NACRE_ANCHORS['rim-pad'].unitDir, 15, 0)
  nacre.setGear(false) // force landing gear retracted

  let t = 0
  for (let i = 0; i < 6 * SIM_HZ; i++) {
    t += SIM_DT
    flight.tick(SIM_DT, { strafeY: -0.04 })
    const snap = nacre.tick(SIM_DT, flight, { strafeY: -0.04 }, t)
    assertAllFinite(flight, snap, `belly-${i}`)
    assert.equal(snap.gearDeploy, 0)
    assert.equal(snap.landed, false)

    const localPos = sectorToNacreLocal(flight.pos, t)
    const surf = sampleNacreSurface(localPos)
    assert.ok(
      snap.radialDistM >= surf.radiusM + GEAR_CLEARANCE_RETRACTED - 1e-4,
      `clipped retracted hull clearance: ${snap.radialDistM} < ${surf.radiusM + GEAR_CLEARANCE_RETRACTED}`
    )
  }
  assert.ok(events.some(e => e.kind === 'alert'), 'belly contact with retracted gear must emit alert')
  assert.equal(events.some(e => e.kind === 'touchdown'), false)
})

test('Nacre orbital descent (ASSISTED): 4500 m -> handover -> gear deploy -> flare -> soft touchdown on rim-pad & spin hold', () => {
  const { flight, nacre, events } = makeShipInUmbra()
  const rimDir = NACRE_ANCHORS['rim-pad'].unitDir

  // Spawn at 4500 m AGL with slight lateral offset & tilted attitude to verify full alignment + lateral nulling
  const offsetDir = rimDir.clone().add(new Vector3(0.06, -0.03, 0.02)).normalize()
  placeAboveLocalDir(flight, offsetDir, 4500, 0)
  flight.q.setFromAxisAngle(new Vector3(1, 0.3, 0.2).normalize(), 1.1).normalize()

  let snap = nacre.tick(0, flight, {}, 0)
  assert.equal(snap.inGravityWell, false)
  assert.ok(snap.aglM > 4400)
  assert.equal(snap.gearDeploy, 0)

  assert.equal(nacre.setLandingAssist(true, 'rim-pad'), true)

  let crossedHandover = false
  let sawGearDeploying = false
  let sawSafeCruiseSink = false
  let sawFlareSink = false
  let prevVel = flight.vel.clone()
  let maxHandoverDv = 0
  let t = 0

  for (let i = 0; i < 120 * SIM_HZ; i++) {
    const prevInWell = snap.inGravityWell
    t += SIM_DT
    flight.tick(SIM_DT, {})
    snap = nacre.tick(SIM_DT, flight, {}, t)
    assertAllFinite(flight, snap, `assist-rim-${i}`)

    if (!prevInWell && snap.inGravityWell) {
      crossedHandover = true
      maxHandoverDv = flight.vel.distanceTo(prevVel)
    }
    if (snap.aglM < GEAR_AUTO_DEPLOY_ALT && snap.gearDeploy > 0.05 && snap.gearDeploy < 0.99) {
      sawGearDeploying = true
    }
    if (snap.aglM > 40 && snap.aglM < 110 && snap.sinkRateMps > 3.5 && snap.sinkRateMps < 5.5) {
      sawSafeCruiseSink = true
    }
    if (snap.aglM > 1 && snap.aglM < 10 && snap.sinkRateMps > 0.8 && snap.sinkRateMps < 2.6) {
      sawFlareSink = true
    }
    prevVel.copy(flight.vel)
    if (snap.landed) break
  }

  assert.ok(crossedHandover, 'should smoothly cross orbital handover altitude')
  assert.ok(maxHandoverDv < 2.0, `seam jump at handover boundary: dv=${maxHandoverDv}`)
  assert.ok(sawGearDeploying, 'gear should animate smoothly below 140 m AGL')
  assert.ok(sawSafeCruiseSink, 'assisted landing should hold ~4.5 m/s safe descent rate')
  assert.ok(sawFlareSink, 'assisted landing should flare down toward ~1.5 m/s near touchdown')
  assert.equal(snap.landed, true, 'assisted landing must lock smoothly onto rim-pad')
  assert.equal(snap.padId, 'rim-pad')
  assert.equal(snap.biome, 'rim-pad')
  assert.equal(snap.aglM, 0)
  assert.equal(snap.landingAssist, false)
  assert.ok(snap.gearDeploy > 0.99)
  assert.ok(snap.gearCompression > 0.3, `expected hydraulic compression on touchdown, got ${snap.gearCompression}`)

  // Ship belly should be closely aligned with local radial up
  const shipUp = UP.clone().applyQuaternion(flight.q)
  const localUp = new Vector3(...snap.localUp)
  assert.ok(shipUp.dot(localUp) > 0.98, `expected upright alignment, dot=${shipUp.dot(localUp)}`)

  const touchdowns = events.filter(e => e.kind === 'touchdown')
  assert.equal(touchdowns.length, 1, 'touchdown event must emit exactly once')
  assert.equal(touchdowns[0].subjectId, 'rim-pad')

  // Verify surface hold rotates cleanly with Nacre's spin for 5 seconds without re-emitting touchdown
  const landedPosStart = flight.pos.clone()
  const landedLocalStart = sectorToNacreLocal(landedPosStart, t)
  const landedQStart = flight.q.clone()
  for (let i = 0; i < 5 * SIM_HZ; i++) {
    t += SIM_DT
    flight.tick(SIM_DT, {})
    snap = nacre.tick(SIM_DT, flight, {}, t)
    assert.equal(snap.landed, true)
    assert.equal(snap.padId, 'rim-pad')
    assert.equal(snap.aglM, 0)
    assert.equal(snap.sinkRateMps, 0)
    assert.equal(snap.lateralSpeedMps, 0)
  }
  const landedLocalEnd = sectorToNacreLocal(flight.pos, t)
  assert.ok(landedLocalEnd.distanceTo(landedLocalStart) < 1e-4, 'landed ship must remain body-fixed on Nacre')
  assert.ok(flight.pos.distanceTo(landedPosStart) > 5.0, 'landed ship must rotate through sector space with Nacre spin')
  const expectedSpinQ = new Quaternion().setFromAxisAngle(UP, NACRE_ROT_SPEED * 5).multiply(landedQStart)
  assert.ok(
    flight.q.angleTo(expectedSpinQ) < 1e-4,
    `ship orientation must track exact Nacre spin, err=${flight.q.angleTo(expectedSpinQ)}`
  )
  assert.equal(events.filter(e => e.kind === 'touchdown').length, 1, 'touchdown must never re-emit while resting')
})

test('Nacre assisted landing: targets shadow-basin canyon floor cleanly and cancels immediately on manual override', () => {
  // 1. Manual override cancels assisted landing on the exact same tick
  for (const overrideInput of [{ strafeY: 0.5 }, { thrust: 0.5 }, { yaw: 0.5 }, { brake: true }, { abort: true }]) {
    const { flight, nacre, events } = makeShipInUmbra()
    placeAboveLocalDir(flight, NACRE_ANCHORS['shadow-basin'].unitDir, 300, 0)
    nacre.setLandingAssist(true, 'shadow-basin')
    let snap = nacre.tick(SIM_DT, flight, {}, SIM_DT)
    assert.equal(snap.landingAssist, true)
    flight.tick(SIM_DT, overrideInput)
    snap = nacre.tick(SIM_DT, flight, overrideInput, 2 * SIM_DT)
    assert.equal(snap.landingAssist, false, `override ${JSON.stringify(overrideInput)} must cancel landingAssist`)
    assert.ok(events.some(e => e.kind === 'disengage' && e.subjectId === 'landing-assist'))
  }

  // 2. Full assisted descent into Shadow Basin canyon floor
  const { flight, nacre, events } = makeShipInUmbra()
  placeAboveLocalDir(flight, NACRE_ANCHORS['shadow-basin'].unitDir, 450, 0)
  nacre.setLandingAssist(true, 'shadow-basin')

  let t = 0
  let snap = null
  for (let i = 0; i < 90 * SIM_HZ; i++) {
    t += SIM_DT
    flight.tick(SIM_DT, {})
    snap = nacre.tick(SIM_DT, flight, {}, t)
    assertAllFinite(flight, snap, `basin-${i}`)
    if (snap.landed) break
  }

  assert.equal(snap.landed, true)
  assert.equal(snap.padId, 'shadow-basin')
  assert.equal(snap.biome, 'shadow-basin')
  assert.ok(snap.radialDistM < NACRE_RADIUS - 80, 'should be deep inside Shadow Basin canyon')
  assert.equal(events.filter(e => e.kind === 'touchdown').length, 1)
  assert.equal(events.filter(e => e.kind === 'alert').length, 0)
})

test('Nacre orbital descent (MANUAL): 4500 m -> handover -> auto gear deploy -> manual soft touchdown on rim-pad', () => {
  const { flight, nacre, events } = makeShipInUmbra()
  const rimDir = NACRE_ANCHORS['rim-pad'].unitDir

  // Start at 4500 m AGL directly above rim-pad's position at t = 0
  placeAboveLocalDir(flight, rimDir, 4500, 0)

  let snap = nacre.tick(0, flight, {}, 0)
  assert.equal(snap.inGravityWell, false)
  assert.equal(snap.gearDeploy, 0)
  assert.equal(snap.landingAssist, false)

  let crossedHandover = false
  let gearAutoDeployed = false
  let sawDustNearGround = false
  let t = 0

  // Pilot descends manually using vertical RCS (strafeY) and retro-brake — landingAssist stays OFF the entire time!
  for (let i = 0; i < 90 * SIM_HZ; i++) {
    // Simple pilot vertical descent schedule using ONLY manual RCS inputs:
    // Fast descent from orbit, slow down smoothly approaching 140 m, gentle 3 m/s touchdown flare!
    let input = {}
    if (snap.aglM > 500) {
      input = { strafeY: -1 } // ~140 m/s manual RCS descent
    } else if (snap.aglM > 120) {
      if (snap.sinkRateMps > 45) input = { brake: true }
      else input = { strafeY: -0.3 }
    } else if (snap.aglM > 25) {
      if (snap.sinkRateMps > 7) input = { brake: true }
      else if (snap.sinkRateMps < 4) input = { strafeY: -0.05 }
    } else {
      // Final manual flare: keep sink rate safely between 1.5 and 3.5 m/s
      if (snap.sinkRateMps > 3.5) input = { strafeY: 0.04 }
      else if (snap.sinkRateMps < 1.5) input = { strafeY: -0.03 }
    }

    const prevInWell = snap.inGravityWell
    t += SIM_DT
    flight.tick(SIM_DT, input)
    snap = nacre.tick(SIM_DT, flight, input, t)
    assertAllFinite(flight, snap, `manual-rim-${i}`)
    assert.equal(snap.landingAssist, false)

    if (!prevInWell && snap.inGravityWell) crossedHandover = true
    if (snap.aglM < GEAR_AUTO_DEPLOY_ALT && snap.gearDeploy > 0.9) gearAutoDeployed = true
    if (snap.aglM < 30 && snap.dustIntensity > 0.05) sawDustNearGround = true
    if (snap.landed) break
  }

  assert.ok(crossedHandover, 'manual descent must cross handover altitude')
  assert.ok(gearAutoDeployed, 'landing gear must auto-deploy below 140 m AGL during manual descent')
  assert.ok(sawDustNearGround, 'surface dust plume should activate near regolith during descent')
  assert.equal(snap.landed, true, 'manual soft descent should lock onto rim-pad')
  assert.equal(snap.padId, 'rim-pad')
  assert.equal(snap.biome, 'rim-pad')
  assert.equal(events.filter(e => e.kind === 'touchdown').length, 1)
  assert.equal(events.filter(e => e.kind === 'alert').length, 0)
})

test('Nacre steep slope rejection: cannot lock onto steep crater/canyon wall (> 14 deg), rebounds with warning and alert', () => {
  const { flight, nacre, events } = makeShipInUmbra()

  // Locate a steep crater/canyon wall deterministically (> 22 deg slope)
  let steepDir = null
  let steepSlope = 0
  for (let i = 0; i < 2000; i++) {
    const y = 1 - (i / 1999) * 2
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const th = i * 2.399963229728653
    const d = new Vector3(Math.cos(th) * r, y, Math.sin(th) * r).normalize()
    const s = sampleNacreSurface(d)
    if (s.slopeDeg > 25) {
      steepDir = d
      steepSlope = s.slopeDeg
      break
    }
  }
  assert.ok(steepDir && steepSlope > NACRE_SAFE_SLOPE_DEG, 'must locate steep terrain wall > 14 deg')

  placeAboveLocalDir(flight, steepDir, 22, 0)
  nacre.setGear(true)
  // Pre-deploy struts fully
  nacre.gearDeploy = 1

  let sawSlopeWarning = false
  let sawRebound = false
  let t = 0

  // Descend slowly (safe sink rate <= 4 m/s, zero lateral speed, full gear deployed) onto the steep wall!
  for (let i = 0; i < 8 * SIM_HZ; i++) {
    const input = { strafeY: -0.028 } // ~3.9 m/s gentle descent
    t += SIM_DT
    flight.tick(SIM_DT, input)
    const snap = nacre.tick(SIM_DT, flight, input, t)
    assertAllFinite(flight, snap, `steep-${i}`)

    assert.equal(snap.landed, false, 'ship must NEVER lock onto steep slope > 14 deg')

    const localPos = sectorToNacreLocal(flight.pos, t)
    const surf = sampleNacreSurface(localPos)
    const minR = surf.radiusM + GEAR_CLEARANCE_DEPLOYED
    assert.ok(snap.radialDistM >= minR - 1e-4, `clipped steep wall: ${snap.radialDistM} < ${minR}`)

    if (snap.slopeWarning && snap.warning === 'STEEP SLOPE') sawSlopeWarning = true
    if (events.some(e => e.kind === 'alert') && snap.sinkRateMps < -0.5) sawRebound = true
  }

  assert.ok(sawSlopeWarning, 'expected slopeWarning / STEEP SLOPE warning')
  assert.ok(sawRebound, 'expected elastic rebound away from steep crater wall')
  assert.ok(events.some(e => e.kind === 'alert'), 'steep slope rejection must emit alert event')
  assert.equal(events.some(e => e.kind === 'touchdown'), false, 'steep slope must never emit touchdown')
})

test('Nacre liftoff & uninterrupted ascent back to orbit (> 2000 m AGL, inGravityWell === false) with zero NaN or seam jumps', () => {
  // First verify all three liftoff triggers (strafeY, thrust, boost) cleanly unlock landed hold
  for (const [label, trigger] of [
    ['strafeY', { strafeY: 0.5 }],
    ['thrust', { thrust: 0.5 }],
    ['boost', { boost: true }]
  ]) {
    const { flight, nacre, events } = makeShipInUmbra()
    placeAboveLocalDir(flight, NACRE_ANCHORS['rim-pad'].unitDir, 12, 0)
    nacre.setLandingAssist(true, 'rim-pad')
    let t = 0
    let snap = null
    for (let i = 0; i < 15 * SIM_HZ; i++) {
      t += SIM_DT
      flight.tick(SIM_DT, {})
      snap = nacre.tick(SIM_DT, flight, {}, t)
      if (snap.landed) break
    }
    assert.equal(snap.landed, true, `pre-liftoff landing failed for ${label}`)

    // Gear retraction interlock while landed
    nacre.setGear(false)
    assert.notEqual(nacre.gearOverride, false, 'must not retract gear while landed')

    // Trigger liftoff
    t += SIM_DT
    flight.tick(SIM_DT, trigger)
    snap = nacre.tick(SIM_DT, flight, trigger, t)
    assert.equal(snap.landed, false, `${label} must unlock surface hold`)
    assert.equal(events.filter(e => e.kind === 'liftoff').length, 1, `${label} must emit liftoff once`)
  }

  // Full uninterrupted ascent from rim-pad back through 1800 m handover to > 2000 m AGL
  const { flight, nacre, events } = makeShipInUmbra()
  placeAboveLocalDir(flight, NACRE_ANCHORS['rim-pad'].unitDir, 14, 0)
  nacre.setLandingAssist(true, 'rim-pad')

  let t = 0
  let snap = null
  for (let i = 0; i < 20 * SIM_HZ; i++) {
    t += SIM_DT
    flight.tick(SIM_DT, {})
    snap = nacre.tick(SIM_DT, flight, {}, t)
    if (snap.landed) break
  }
  assert.equal(snap.landed, true)
  assert.equal(snap.padId, 'rim-pad')

  // Lift off with upward RCS and climb continuously past 2000 m AGL
  let prevPos = flight.pos.clone()
  let prevStep = null
  let maxStepJumpNearHandover = 0
  let crossedHandoverOut = false
  let prevInWell = true

  for (let i = 0; i < 25 * SIM_HZ; i++) {
    t += SIM_DT
    const input = { strafeY: 1 }
    flight.tick(SIM_DT, input)
    snap = nacre.tick(SIM_DT, flight, input, t)
    assertAllFinite(flight, snap, `ascent-${i}`)

    const step = flight.pos.clone().sub(prevPos)
    if (prevStep && snap.aglM > 1400 && snap.aglM < 2100) {
      const jump = step.distanceTo(prevStep)
      if (jump > maxStepJumpNearHandover) maxStepJumpNearHandover = jump
    }
    if (prevInWell && !snap.inGravityWell) crossedHandoverOut = true
    prevInWell = snap.inGravityWell
    prevStep = step
    prevPos.copy(flight.pos)

    if (snap.aglM > 2100 && !snap.inGravityWell) break
  }

  assert.equal(events.filter(e => e.kind === 'liftoff').length, 1, 'liftoff event should fire exactly once')
  assert.ok(crossedHandoverOut, 'ascent must transition smoothly out of gravity well')
  assert.ok(snap.aglM > 2000, `expected final aglM > 2000 m, got ${snap.aglM}`)
  assert.equal(snap.inGravityWell, false, 'inGravityWell must be false above handover altitude')
  assert.equal(snap.landed, false)
  assert.equal(snap.gearDeploy, 0, 'landing gear should auto-retract back to 0 during ascent to orbit')
  assert.ok(
    maxStepJumpNearHandover < 0.05,
    `expected seamless continuity across orbital handover, got max step delta ${maxStepJumpNearHandover} m`
  )
})

test('Nacre generic surface landing: flat regolith outside named pads records padId === "surface"', () => {
  const { flight, nacre, events } = makeShipInUmbra()

  // Find a flat regolith location outside rim-pad and shadow-basin (slopeDeg < 5)
  let flatRegolithDir = null
  for (let i = 0; i < 2000; i++) {
    const y = 1 - (i / 1999) * 2
    const r = Math.sqrt(Math.max(0, 1 - y * y))
    const th = i * 2.399963229728653
    const d = new Vector3(Math.cos(th) * r, y, Math.sin(th) * r).normalize()
    const s = sampleNacreSurface(d)
    if (s.biome === 'regolith' && s.padId === null && s.slopeDeg < 4) {
      flatRegolithDir = d
      break
    }
  }
  assert.ok(flatRegolithDir, 'must locate flat regolith site outside named pads')

  placeAboveLocalDir(flight, flatRegolithDir, 18, 0)
  nacre.setGear(true)
  nacre.gearDeploy = 1

  let t = 0
  let snap = null
  for (let i = 0; i < 12 * SIM_HZ; i++) {
    t += SIM_DT
    const input = { strafeY: -0.02 }
    flight.tick(SIM_DT, input)
    snap = nacre.tick(SIM_DT, flight, input, t)
    assertAllFinite(flight, snap, `regolith-${i}`)
    if (snap.landed) break
  }

  assert.equal(snap.landed, true)
  assert.equal(snap.padId, 'surface')
  assert.equal(snap.biome, 'regolith')
  assert.equal(events.filter(e => e.kind === 'touchdown').length, 1)
  assert.equal(events.filter(e => e.kind === 'touchdown')[0].subjectId, 'surface')
})

test('Nacre thrust liftoff climbs cleanly from rim-pad back above orbital handover', () => {
  const { flight, nacre, events } = makeShipInUmbra()
  placeAboveLocalDir(flight, NACRE_ANCHORS['rim-pad'].unitDir, 12, 0)
  nacre.setLandingAssist(true, 'rim-pad')

  let t = 0
  let snap = null
  for (let i = 0; i < 20 * SIM_HZ; i++) {
    t += SIM_DT
    flight.tick(SIM_DT, {})
    snap = nacre.tick(SIM_DT, flight, {}, t)
    if (snap.landed) break
  }
  assert.equal(snap.landed, true)

  for (let i = 0; i < 15 * SIM_HZ; i++) {
    t += SIM_DT
    const input = { thrust: 1 }
    flight.tick(SIM_DT, input)
    snap = nacre.tick(SIM_DT, flight, input, t)
    assertAllFinite(flight, snap, `thrust-ascent-${i}`)
    if (snap.aglM > 2050 && !snap.inGravityWell) break
  }

  assert.equal(events.filter(e => e.kind === 'liftoff').length, 1)
  assert.ok(snap.aglM > 2000, `expected thrust ascent > 2000 m AGL, got ${snap.aglM}`)
  assert.equal(snap.inGravityWell, false)
  assert.equal(snap.landed, false)
})

test('Nacre lateral speed rejection: skimming pad at > 6 m/s rejects lock with alert and zero clipping', () => {
  const { flight, nacre, events } = makeShipInUmbra()
  placeAboveLocalDir(flight, NACRE_ANCHORS['rim-pad'].unitDir, 10, 0)
  nacre.setGear(true)
  nacre.gearDeploy = 1

  // Skim sideways across rim-pad at ~20 m/s lateral while descending gently at ~3 m/s
  let t = 0
  let sawLateralReject = false
  for (let i = 0; i < 4 * SIM_HZ; i++) {
    t += SIM_DT
    const input = { strafeX: 0.25, strafeY: -0.025 }
    flight.tick(SIM_DT, input)
    const snap = nacre.tick(SIM_DT, flight, input, t)
    assertAllFinite(flight, snap, `lateral-${i}`)
    assert.equal(snap.landed, false, 'lateral speed > 6 m/s must reject touchdown lock')
    const localPos = sectorToNacreLocal(flight.pos, t)
    const surf = sampleNacreSurface(localPos)
    assert.ok(snap.radialDistM >= surf.radiusM + GEAR_CLEARANCE_DEPLOYED - 1e-4)
    if (snap.warning === 'HIGH LATERAL SPEED') sawLateralReject = true
  }

  assert.ok(sawLateralReject, 'expected HIGH LATERAL SPEED warning')
  assert.ok(events.some(e => e.kind === 'alert'), 'lateral overspeed scrape must emit alert')
  assert.equal(events.some(e => e.kind === 'touchdown'), false)
})

test('Nacre standalone tick: works cleanly without calling flight.tick() (direct gravity, assist & touchdown)', () => {
  const { flight, nacre, events } = makeShipInUmbra()
  placeAboveLocalDir(flight, NACRE_ANCHORS['rim-pad'].unitDir, 60, 0)
  nacre.setLandingAssist(true, 'rim-pad')

  let t = 0
  let snap = null
  for (let i = 0; i < 30 * SIM_HZ; i++) {
    t += SIM_DT
    snap = nacre.tick(SIM_DT, flight, {}, t)
    assertAllFinite(flight, snap, `standalone-${i}`)
    if (snap.landed) break
  }

  assert.equal(snap.landed, true)
  assert.equal(snap.padId, 'rim-pad')
  assert.equal(events.filter(e => e.kind === 'touchdown').length, 1)
})

test('Nacre simulation determinism and state snapshot clone/restore', () => {
  function runDescent() {
    const { flight, nacre, events } = makeShipInUmbra()
    placeAboveLocalDir(flight, NACRE_ANCHORS['rim-pad'].unitDir, 180, 0)
    nacre.setLandingAssist(true, 'rim-pad')
    let t = 0
    let snap = null
    for (let i = 0; i < 60 * SIM_HZ; i++) {
      t += SIM_DT
      flight.tick(SIM_DT, {})
      snap = nacre.tick(SIM_DT, flight, {}, t)
      if (snap.landed) break
    }
    return {
      pos: flight.pos.toArray(),
      vel: flight.vel.toArray(),
      q: flight.q.toArray(),
      snap,
      eventKinds: events.map(e => `${e.tick}:${e.kind}:${e.subjectId}`),
      saved: nacre.cloneState()
    }
  }

  const a = runDescent()
  const b = runDescent()
  assert.deepEqual(a.pos, b.pos)
  assert.deepEqual(a.vel, b.vel)
  assert.deepEqual(a.q, b.q)
  assert.deepEqual(a.eventKinds, b.eventKinds)
  assert.equal(a.snap.landed, true)
  assert.equal(a.snap.padId, 'rim-pad')

  const restored = new NacreFlightController()
  restored.restoreState(a.saved)
  assert.equal(restored.landed, true)
  assert.equal(restored.padId, 'rim-pad')
  assert.equal(restored.gearDeploy, a.saved.gearDeploy)
})
