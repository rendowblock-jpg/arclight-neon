import { decodeDataUrlToBuffer } from '../src/view/glb-loader.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { createGCoinSystem, GCOIN_BEACONS } from '../src/sim/gcoin.js'
import { verifyBankClaim, buildD1LedgerBatch } from '../worker/gcoin-verifier.js'

test('siphoning chained G Coin beacons escalates streak multiplier and banks cleanly at station', () => {
  const sys = createGCoinSystem({ pilotId: 'pilot_test01', bankedG: 0 })
  const b0 = GCOIN_BEACONS[0]
  const b1 = GCOIN_BEACONS[1]
  const events = []

  // Fly into beacon 0 and hold for 2.3s
  for (let i = 0; i < 23; i++) {
    sys.tick(0.1, i * 0.1, 0, { x: b0.x, y: b0.y, z: b0.z }, 240, { x: -3360, y: 1460, z: -7940 }, false, e => events.push(e))
  }
  assert.equal(sys.state.unbankedG, 120)
  assert.equal(sys.state.multiplier, 1.5)

  // Fly into beacon 1 10s later and hold for 2.3s (earns 150 * 1.5 = 225)
  for (let i = 0; i < 23; i++) {
    sys.tick(0.1, 12 + i * 0.1, 0, { x: b1.x, y: b1.y, z: b1.z }, 480, { x: -3360, y: 1460, z: -7940 }, false, e => events.push(e))
  }
  assert.equal(sys.state.unbankedG, 345)
  assert.equal(sys.state.multiplier, 2.25)

  // Dock at Meridian Station -> auto-banks 345 G and produces valid server receipt
  sys.tick(0.1, 20, 0, { x: -3360, y: 1460, z: -7940 }, 12, { x: -3360, y: 1460, z: -7940 }, true, e => events.push(e))
  assert.equal(sys.state.unbankedG, 0)
  assert.equal(sys.state.bankedG, 345)
  assert.equal(sys.state.multiplier, 1.0)
  assert.equal(sys.state.receipts.length, 1)

  const receipt = sys.state.receipts[0]
  const verified = verifyBankClaim(receipt)
  assert.equal(verified.ok, true)
  assert.equal(verified.verifiedAmountG, 345)

  const batch = buildD1LedgerBatch(verified, receipt)
  assert.equal(batch.length, 2)
  assert.equal(batch[0].params[1], 345)
})

test('hull collision damages only unbanked G Coin and respects Vault Shield upgrades', () => {
  const sys = createGCoinSystem({ pilotId: 'pilot_shield', bankedG: 500 })
  const b0 = GCOIN_BEACONS[0]
  for (let i = 0; i < 25; i++) {
    sys.tick(0.1, i * 0.1, 0, { x: b0.x, y: b0.y, z: b0.z }, 200, { x: -3360, y: 1460, z: -7940 }, false)
  }
  assert.equal(sys.state.unbankedG, 120)
  const lost = sys.onHullCollision(180)
  assert.equal(lost, 60)
  assert.equal(sys.state.unbankedG, 60)
  assert.equal(sys.state.bankedG, 500) // Banked vault untouched

  // Buy Vault Shield Lv1 (cost 300)
  const buy = sys.buyUpgrade('vault_shield')
  assert.equal(buy.ok, true)
  assert.equal(sys.state.bankedG, 200)
  assert.equal(sys.state.upgrades.vault_shield, 1)
})

test('server verifier rejects replayed nonces, speed hacks, and inflated rewards', () => {
  const sys = createGCoinSystem({ pilotId: 'pilot_cheat', bankedG: 0 })
  const b0 = GCOIN_BEACONS[0]
  for (let i = 0; i < 25; i++) {
    sys.tick(0.1, i * 0.1, 0, { x: b0.x, y: b0.y, z: b0.z }, 300, { x: -3360, y: 1460, z: -7940 }, false)
  }
  const receipt = sys.bankUnbanked(5.0, 'kepler.meridian')
  const seen = new Set([receipt.nonce])
  assert.equal(verifyBankClaim(receipt, seen).code, 'REPLAY_NONCE')

  const speedHack = { ...receipt, nonce: 'gc-pilot_cheat-99-500', maxSpeedMps: 9999 }
  assert.equal(verifyBankClaim(speedHack).code, 'SPEED_BOUNDS')

  const inflated = { ...receipt, nonce: 'gc-pilot_cheat-98-500', bankedG: 99999 }
  assert.equal(verifyBankClaim(inflated).code, 'TOTAL_MISMATCH')
})

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Flight } from '../src/flight.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

test('Cycle 2 Modal-forged GLB hero assets exist with valid glTF 2.0 binary headers', () => {
  const models = [
    'assets/models/gcoin-vault-beacon.glb',
    'assets/models/gcoin-medallion.glb',
    'assets/models/arclight-mk4-07.glb'
  ]
  for (const rel of models) {
    const abs = path.join(ROOT, rel)
    assert.ok(fs.existsSync(abs), `missing forged GLB asset: ${rel}`)
    const buf = fs.readFileSync(abs)
    assert.ok(buf.length > 50_000, `${rel} unexpectedly small (${buf.length} bytes)`)
    assert.equal(buf.subarray(0, 4).toString('ascii'), 'glTF', `${rel} invalid glTF magic header`)
  }
})

test('Thruster Overdrive upgrade scales boost capacitor regen and top boost speed cleanly', () => {
  const baseFlight = new Flight()
  const upgFlight = new Flight()
  baseFlight.charge = 0.25
  upgFlight.charge = 0.25

  // Recharge comparison (no boost pressed)
  for (let i = 0; i < 60; i++) {
    baseFlight.tick(1 / 60, { thrusterTier: 0 })
    upgFlight.tick(1 / 60, { thrusterTier: 3 })
  }
  assert.ok(
    upgFlight.charge > baseFlight.charge + 0.04,
    `Tier 3 Thruster Overdrive should recharge capacitor faster (${upgFlight.charge} vs ${baseFlight.charge})`
  )

  // Boost top speed comparison
  baseFlight.charge = 1
  upgFlight.charge = 1
  for (let i = 0; i < 180; i++) {
    baseFlight.tick(1 / 60, { boost: true, thrust: 1, thrusterTier: 0 })
    upgFlight.tick(1 / 60, { boost: true, thrust: 1, thrusterTier: 3 })
  }
  assert.ok(
    upgFlight.speed > baseFlight.speed + 120,
    `Tier 3 Thruster Overdrive should reach higher boost velocity (${upgFlight.speed} vs ${baseFlight.speed})`
  )
})

test('decodeDataUrlToBuffer decodes base64 GLB header directly without network fetch', () => {
  // "glTF" magic bytes = 0x67 0x6C 0x54 0x46 -> base64 "Z2xURg=="
  const buf = decodeDataUrlToBuffer('data:model/gltf-binary;base64,Z2xURg==')
  assert.ok(buf instanceof ArrayBuffer)
  assert.equal(buf.byteLength, 4)
  const view = new Uint8Array(buf)
  assert.equal(String.fromCharCode(...view), 'glTF')
  assert.equal(decodeDataUrlToBuffer('https://example.com/model.glb'), null)
})
