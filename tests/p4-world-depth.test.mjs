import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Vector3 } from 'three'
import {
  GCOIN_BEACONS,
  SECTOR_HAZARD_PROFILES,
  computeCanonicalBeaconReward,
  createGCoinSystem,
  getEffectiveLossFraction,
  getSectorHazardProfile
} from '../src/sim/gcoin.js'
import { verifyBankClaim } from '../worker/gcoin-verifier.js'
import {
  ORBITAL_PATROL_PROFILES,
  createOrbitalPair,
  getOrbitalPatrolProfile
} from '../src/view/orbit.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

test('P4 sector hazard profiles scale monotonically across Kepler -> Vesper -> Umbra', () => {
  assert.equal(SECTOR_HAZARD_PROFILES.length, 3)
  const s0 = getSectorHazardProfile(0)
  const s1 = getSectorHazardProfile(1)
  const s2 = getSectorHazardProfile(2)
  assert.equal(s0.rewardMult, 1.0)
  assert.equal(s0.badge, '')
  assert.equal(s1.rewardMult, 1.15)
  assert.equal(s1.badge, '+15% RING')
  assert.equal(s2.rewardMult, 1.30)
  assert.equal(s2.badge, '+30% ABYSS')
  assert.ok(s0.collisionLossMult < s1.collisionLossMult && s1.collisionLossMult < s2.collisionLossMult)
  assert.equal(getSectorHazardProfile(-1), s0)
  assert.equal(getSectorHazardProfile(99), s0)
})

test('P4 Vesper & Umbra beacon siphons match Cloudflare Worker verifier canonically', () => {
  const ves0 = GCOIN_BEACONS.find(b => b.id === 'VES-VAULT-01')
  const ves1 = GCOIN_BEACONS.find(b => b.id === 'VES-VAULT-02')
  const umb0 = GCOIN_BEACONS.find(b => b.id === 'UMB-VAULT-01')
  assert.ok(ves0 && ves1 && umb0)

  const sys = createGCoinSystem({ pilotId: 'pilot_p4test' })
  // Siphon two chained beacons in Vesper Drift (Sector 1, +15% ring hazard bonus)
  let t = 10
  for (let i = 0; i < 30; i++) {
    t += 0.1
    sys.tick(0.1, t, 1, { x: ves0.x, y: ves0.y, z: ves0.z }, 140, null, false)
  }
  const expectedV0 = computeCanonicalBeaconReward(ves0.baseReward, 1.0, 1)
  assert.equal(expectedV0, Math.round(180 * 1.15))
  assert.equal(sys.snapshot.unbankedG, expectedV0)
  assert.equal(sys.snapshot.sectorHazard.badge, '+15% RING')

  t += 6
  for (let i = 0; i < 30; i++) {
    t += 0.1
    sys.tick(0.1, t, 1, { x: ves1.x, y: ves1.y, z: ves1.z }, 165, null, false)
  }
  const expectedV1 = computeCanonicalBeaconReward(ves1.baseReward, 1.5, 1)
  assert.equal(sys.snapshot.unbankedG, expectedV0 + expectedV1)

  const vesReceipt = sys.bankUnbanked(t + 4, 'spindle')
  assert.ok(vesReceipt)
  const vesCheck = verifyBankClaim(vesReceipt, new Set())
  assert.equal(vesCheck.ok, true, `Vesper claim should verify: ${vesCheck.reason}`)
  assert.equal(vesCheck.verifiedAmountG, expectedV0 + expectedV1)

  // Siphon one beacon in Umbra Expanse (Sector 2, +30% ionized abyss bonus)
  t += 12
  for (let i = 0; i < 30; i++) {
    t += 0.1
    sys.tick(0.1, t, 2, { x: umb0.x, y: umb0.y, z: umb0.z }, 190, null, false)
  }
  const expectedU0 = computeCanonicalBeaconReward(umb0.baseReward, 1.0, 2)
  assert.equal(expectedU0, Math.round(240 * 1.30))
  assert.equal(sys.snapshot.sectorHazard.badge, '+30% ABYSS')

  const umbReceipt = sys.bankUnbanked(t + 3, 'cairn')
  const umbCheck = verifyBankClaim(umbReceipt, new Set([vesReceipt.nonce]))
  assert.equal(umbCheck.ok, true, `Umbra claim should verify: ${umbCheck.reason}`)
  assert.equal(umbCheck.verifiedAmountG, expectedU0)

  // Tampering a Sector 0 receipt with Umbra's +30% multiplier must still fail verification
  const tampered = structuredClone(umbReceipt)
  tampered.nonce = 'gc-pilot_p4test-99-99999'
  tampered.checkpoints[0].beaconId = 'KEP-VAULT-01'
  const badCheck = verifyBankClaim(tampered, new Set())
  assert.equal(badCheck.ok, false)
  assert.equal(badCheck.code, 'REWARD_MISMATCH')
})

test('P4 sector hazard stakes increase hull collision loss in Vesper & Umbra while staying bounded', () => {
  const f0 = getEffectiveLossFraction({}, null, 0)
  const f1 = getEffectiveLossFraction({}, null, 1)
  const f2 = getEffectiveLossFraction({}, null, 2)
  assert.equal(f0, 0.5)
  assert.ok(f1 > f0 && f2 > f1 && f2 <= 0.75)

  const sysKepler = createGCoinSystem({ pilotId: 'pilot_col0' })
  const sysUmbra = createGCoinSystem({ pilotId: 'pilot_col2' })
  const b0 = GCOIN_BEACONS[0]
  for (let i = 0; i < 30; i++) {
    sysKepler.tick(0.1, i * 0.1, 0, { x: b0.x, y: b0.y, z: b0.z }, 90, null, false)
    sysUmbra.tick(0.1, i * 0.1, 0, { x: b0.x, y: b0.y, z: b0.z }, 90, null, false)
  }
  const lostKepler = sysKepler.onHullCollision(220, null, null, 0)
  const lostUmbra = sysUmbra.onHullCollision(220, null, null, 2)
  assert.ok(lostUmbra > lostKepler, `Umbra collision loss (${lostUmbra}) should exceed Kepler (${lostKepler})`)
})

test('P4 living orbital patrol profiles differentiate Kepler, Vesper, and Umbra cleanly', () => {
  assert.notEqual(getOrbitalPatrolProfile('kepler').idPrefix, getOrbitalPatrolProfile('vesper').idPrefix)
  assert.notEqual(getOrbitalPatrolProfile('vesper').idPrefix, getOrbitalPatrolProfile('umbra').idPrefix)
  assert.equal(Object.keys(ORBITAL_PATROL_PROFILES).length, 3)

  const pair = createOrbitalPair()
  for (const id of ['kepler', 'vesper', 'umbra']) {
    const body = {
      id,
      kind: 'planet',
      center: new Vector3(0, 0, -30000),
      direction: new Vector3(0, 0, -1),
      orbitalFloorRadiusM: 26000
    }
    const eye = new Vector3(0, 0, -4000)
    const out = pair([], body, 12, eye)
    assert.equal(out.length, 2, `${id} should produce 2 orbital patrol ships near eye`)
    assert.ok(out[0].id.startsWith(ORBITAL_PATROL_PROFILES[id].idPrefix))
    assert.ok(out[1].id.startsWith(ORBITAL_PATROL_PROFILES[id].idPrefix))
  }
})

test('P4 shaders and HUD layout retain safety invariants and P4 enhancements', () => {
  const planets = fs.readFileSync(path.join(ROOT, 'src/view/planets.js'), 'utf8')
  const field = fs.readFileSync(path.join(ROOT, 'src/field.js'), 'utf8')
  const atmo = fs.readFileSync(path.join(ROOT, 'src/view/atmosphere-fx.js'), 'utf8')
  const css = fs.readFileSync(path.join(ROOT, 'src/ui.css'), 'utf8')

  assert.match(planets, /aerialHaze/, 'Kepler Compat shader should include altitude-coupled aerial haze')
  assert.match(planets, /metroCluster/, 'Kepler Compat shader should resolve low-orbit city micro-grids')
  assert.match(planets, /magmaEmber/, 'Umbra Compat shader should include subtle caldera rift embers')
  assert.match(field, /midBand/, 'field.js should include 150 m - 900 m intermediate-range relief boost')
  assert.match(field, /smoothstep\(65\.0,\s*960\.0,\s*vCamDist\)/, 'field.js should sustain mineral glints across 150-900 m')
  assert.match(atmo, /uAccentColor/, 'atmosphere-fx.js should carry sector accent dust shimmer')
  assert.match(css, /#gcoinHud\{[^}]*calc\(clamp\(20px,3\.7vh,52px\) \+ 76px\)/, 'ui.css should position #gcoinHud cleanly below header')
})
