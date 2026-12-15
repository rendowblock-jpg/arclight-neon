import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Vector3 } from 'three'
import { Flight, BOOST } from '../src/flight.js'
import { DEFAULT_ROCK_CATALOG } from '../src/world/rocks.js'
import { sweepSegmentSphere, findEarliestContact } from '../src/sim/contacts.js'
import { createField } from '../src/field.js'

function runCrossingFixture(hz, drawCallsPerStep = 0) {
  const alerts = []
  const f = new Flight(ev => { if (ev === 'alert') alerts.push(ev) })
  const field = drawCallsPerStep > 0 ? createField(new Scene()) : null
  f.reset(0)
  f.pos.set(980, -178, -1540)
  f.vel.set(0, 0, -BOOST)
  f.boost = 1
  const dt = 1 / hz
  const steps = Math.round(0.05 * hz)
  for (let i = 0; i < steps; i++) {
    f.tick(dt, { boost: true })
    for (let d = 0; d < drawCallsPerStep; d++) {
      field(f, (i + 1) * dt)
    }
  }
  return { f, alerts }
}

test('B01: deterministic rock catalog preserves authored Kepler fixture rock and IDs', () => {
  const keplerRocks = DEFAULT_ROCK_CATALOG.forSector(0).rocks
  const fixture = keplerRocks[5]
  assert.equal(fixture.id, 'kepler.rock.005')
  assert.deepEqual(fixture.pos.toArray(), [980, -178, -1580])
  assert.equal(fixture.r, 19)
  assert.ok(Math.abs(fixture.collisionRadius - 29.95) < 1e-9)
})

test('A02/B02: 19 m asteroid crossing at 20 Hz headless triggers one swept impact', () => {
  const { f, alerts } = runCrossingFixture(20, 0)
  assert.equal(alerts.length, 1)
  assert.ok(f.pos.z > -1580, `ship tunneled to z=${f.pos.z}`)
  assert.ok(f.vel.z > 0)
  assert.ok(Math.abs(f.speed - f.vel.length()) < 1e-6)
})

test('A02/B02: 19 m asteroid crossing at 120 Hz headless triggers one swept impact', () => {
  const { f, alerts } = runCrossingFixture(120, 0)
  assert.equal(alerts.length, 1)
  assert.ok(f.pos.z > -1580)
  assert.ok(f.vel.z > 0)
  assert.ok(Math.abs(f.speed - f.vel.length()) < 1e-6)
})

test('B01: scene field draw is strictly read-only (0, 1, and 4 draws per step match)', () => {
  const r0 = runCrossingFixture(120, 0)
  const r1 = runCrossingFixture(120, 1)
  const r4 = runCrossingFixture(120, 4)
  assert.deepEqual(r1.f.pos.toArray(), r0.f.pos.toArray())
  assert.deepEqual(r4.f.pos.toArray(), r0.f.pos.toArray())
  assert.deepEqual(r1.f.vel.toArray(), r0.f.vel.toArray())
  assert.deepEqual(r4.f.vel.toArray(), r0.f.vel.toArray())
  assert.equal(r1.alerts.length, 1)
  assert.equal(r4.alerts.length, 1)
})

test('B02: sweepSegmentSphere handles miss by 1 m, tangent graze, exact contact, center overlap, and separating motion', () => {
  const center = new Vector3(0, 0, -100)
  const R = 30

  // Miss by 1 metre laterally
  const miss = sweepSegmentSphere(new Vector3(R + 1, 0, 0), new Vector3(R + 1, 0, -200), center, R)
  assert.equal(miss, null)

  // Just-inside tangent (R - 0.05)
  const graze = sweepSegmentSphere(new Vector3(R - 0.05, 0, 0), new Vector3(R - 0.05, 0, -200), center, R)
  assert.ok(graze && graze.t > 0 && graze.t < 1)
  assert.ok(Number.isFinite(graze.normal.x) && Math.abs(graze.normal.length() - 1) < 1e-6)

  // Exact tangent contact
  const exact = sweepSegmentSphere(new Vector3(R, 0, 0), new Vector3(R, 0, -200), center, R)
  assert.ok(exact && Math.abs(exact.t - 0.5) < 1e-6)

  // Starting at exact center with zero velocity -> deterministic finite depenetration
  const centerStatic = sweepSegmentSphere(center.clone(), center.clone(), center, R)
  assert.ok(centerStatic && centerStatic.t === 0 && centerStatic.overlap === true)
  assert.ok(Math.abs(centerStatic.normal.length() - 1) < 1e-6)

  // Starting inside moving strictly outward (separating) -> no spurious bounce
  const separating = sweepSegmentSphere(new Vector3(0, 0, -100 + R), new Vector3(0, 0, -100 + R + 10), center, R)
  assert.equal(separating, null)
})

test('B02: starting inside asteroid center resolves with finite values and zero immediate re-penetration', () => {
  const alerts = []
  const f = new Flight(e => { if (e === 'alert') alerts.push(e) })
  f.reset(0)
  f.pos.set(980, -178, -1580)
  f.vel.set(0, 0, 0)
  f.tick(1 / 120)
  assert.ok(f.pos.toArray().every(Number.isFinite))
  assert.ok(f.vel.toArray().every(Number.isFinite))
  const dist = f.pos.distanceTo(new Vector3(980, -178, -1580))
  assert.ok(dist >= 29.95, `expected depenetration >= 29.95 m, got ${dist}`)
  assert.equal(alerts.length, 1)
  // Subsequent idle tick must not re-penetrate or re-alert
  f.tick(1 / 120)
  assert.equal(alerts.length, 1)
})

test('B02: sector switch uses active sector rocks (no phantom Kepler rock in Vesper)', () => {
  const alerts = []
  const f = new Flight(e => { if (e === 'alert') alerts.push(e) })
  f.reset(1) // Vesper Drift
  f.pos.set(980, -178, -1540)
  f.vel.set(0, 0, -BOOST)
  f.boost = 1
  f.tick(0.05, { boost: true })
  assert.equal(alerts.length, 0)
})

test('B02: equal-time dual contacts break ties deterministically by stable ID', () => {
  const rA = { id: 'kepler.rock.010', pos: new Vector3(-30, 0, -100), r: 20, collisionRadius: 30 }
  const rB = { id: 'kepler.rock.002', pos: new Vector3(30, 0, -100), r: 20, collisionRadius: 30 }
  const hit1 = findEarliestContact(new Vector3(0, 0, 0), new Vector3(0, 0, -200), [rA, rB], [])
  const hit2 = findEarliestContact(new Vector3(0, 0, 0), new Vector3(0, 0, -200), [rB, rA], [])
  assert.equal(hit1.id, 'kepler.rock.002')
  assert.equal(hit2.id, 'kepler.rock.002')
})

test('B02: gate and asteroid along the same movement segment resolve strictly by earliest time', () => {
  const gate = {
    id: 'test-gate',
    pos: new Vector3(0, 0, -100),
    axis: new Vector3(0, 0, 1),
    scale: 10,
    rimHalfDepth: 160
  }

  // Case 1: Asteroid BEFORE gate -> asteroid wins
  const rockBefore = { id: 'rock.before', pos: new Vector3(0, 0, -50), r: 10, collisionRadius: 20 }
  const hit1 = findEarliestContact(new Vector3(0, 0, 0), new Vector3(0, 0, -200), [rockBefore], [gate])
  assert.equal(hit1.kind, 'rock')
  assert.equal(hit1.id, 'rock.before')

  // Case 2: Gate BEFORE asteroid -> gate jump wins
  const rockAfter = { id: 'rock.after', pos: new Vector3(0, 0, -160), r: 10, collisionRadius: 20 }
  const hit2 = findEarliestContact(new Vector3(0, 0, 0), new Vector3(0, 0, -200), [rockAfter], [gate])
  assert.equal(hit2.kind, 'gate-jump')
  assert.equal(hit2.id, 'test-gate')
})
