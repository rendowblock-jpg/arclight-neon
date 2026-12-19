/**
 * ARCLIGHT-NEON — Server-Authoritative Cloudflare Worker G Coin Bank & Upgrade Verifier
 *
 * Pure validation & anti-cheat bounds checker:
 *  - Recomputes exact expected G Coin reward from canonical BEACON_BY_ID & MULTIPLIER_STEPS
 *  - Rejects replayed nonces, tampered rewards, impossible flight speeds, and bot-fast beacon chains
 *  - Validates canonical upgrade tiers & costs from GCOIN_UPGRADES
 *  - Emits parameterized D1 statements (zero string concatenation)
 */

import {
  BEACON_BY_ID,
  GCOIN_RULES,
  GCOIN_UPGRADES,
  computeCanonicalBeaconReward,
  getMultiplierForStreak,
  getUpgradeCost
} from '../src/sim/gcoin.js'

const NONCE_RE = /^gc-[a-z0-9_-]{4,40}-[0-9]{1,10}-[0-9]{1,12}$/i
const UPGRADE_NONCE_RE = /^gc-upg-[a-z0-9_-]{4,40}-[a-z0-9_]{3,32}-lv[1-3]-[0-9]{1,12}$/i
const PILOT_RE = /^[a-z0-9_-]{4,40}$/i

const UPGRADE_BY_ID = Object.fromEntries(GCOIN_UPGRADES.map(u => [u.id, u]))

export function verifyBankClaim(receipt, existingNonces = new Set()) {
  if (!receipt || typeof receipt !== 'object') {
    return { ok: false, code: 'INVALID_PAYLOAD', reason: 'Receipt must be an object.' }
  }
  if (typeof receipt.nonce !== 'string' || !NONCE_RE.test(receipt.nonce)) {
    return { ok: false, code: 'INVALID_NONCE', reason: 'Malformed receipt nonce.' }
  }
  if (existingNonces.has(receipt.nonce)) {
    return { ok: false, code: 'REPLAY_NONCE', reason: 'Receipt nonce has already been claimed.' }
  }
  if (typeof receipt.pilotId !== 'string' || !PILOT_RE.test(receipt.pilotId)) {
    return { ok: false, code: 'INVALID_PILOT', reason: 'Invalid pilot identifier.' }
  }
  if (!Array.isArray(receipt.checkpoints) || receipt.checkpoints.length === 0 || receipt.checkpoints.length > 24) {
    return { ok: false, code: 'INVALID_CHECKPOINTS', reason: 'Receipt must contain 1..24 checkpoints.' }
  }
  if (!Number.isFinite(receipt.maxSpeedMps) || receipt.maxSpeedMps < 0 || receipt.maxSpeedMps > GCOIN_RULES.maxPlausibleSpeedMps) {
    return { ok: false, code: 'SPEED_BOUNDS', reason: 'Reported speed exceeds physics envelope.' }
  }

  const minElapsed = Math.max(0, (receipt.checkpoints.length - 1) * GCOIN_RULES.minSecondsPerBeacon)
  if (!Number.isFinite(receipt.elapsedSec) || receipt.elapsedSec < minElapsed) {
    return { ok: false, code: 'TIME_BOUNDS', reason: 'Sortie elapsed time is implausibly short.' }
  }

  let expectedTotal = 0
  let prevSimTime = -Infinity
  for (let i = 0; i < receipt.checkpoints.length; i++) {
    const cp = receipt.checkpoints[i]
    const canonical = cp && typeof cp.beaconId === 'string' ? BEACON_BY_ID[cp.beaconId] : null
    if (!canonical) {
      return { ok: false, code: 'UNKNOWN_BEACON', reason: `Unknown beacon at index ${i}.` }
    }
    if (!Number.isFinite(cp.simTime) || cp.simTime < prevSimTime) {
      return { ok: false, code: 'NON_MONOTONIC_TIME', reason: 'Checkpoint timestamps must be monotonic.' }
    }
    if (i > 0 && cp.simTime - prevSimTime < GCOIN_RULES.minSecondsPerBeacon) {
      return { ok: false, code: 'BEACON_RATE', reason: 'Consecutive beacons siphoned faster than physics allows.' }
    }
    if (!Number.isFinite(cp.speedMps) || cp.speedMps < 0 || cp.speedMps > GCOIN_RULES.maxPlausibleSpeedMps) {
      return { ok: false, code: 'CHECKPOINT_SPEED', reason: 'Checkpoint speed exceeds physics cap.' }
    }
    const expectedMult = getMultiplierForStreak(i)
    const expectedReward = computeCanonicalBeaconReward(canonical.baseReward, expectedMult, canonical.sector)
    if (cp.rewardG !== expectedReward) {
      return { ok: false, code: 'REWARD_MISMATCH', reason: `Tampered checkpoint reward at index ${i}.` }
    }
    expectedTotal += expectedReward
    prevSimTime = cp.simTime
  }

  // Note: If pilot took hull collision damage mid-sortie, bankedG may be <= expectedTotal, never > expectedTotal.
  if (!Number.isInteger(receipt.bankedG) || receipt.bankedG <= 0 || receipt.bankedG > expectedTotal) {
    return { ok: false, code: 'TOTAL_MISMATCH', reason: 'Claimed bankedG exceeds canonical sortie maximum.' }
  }

  return {
    ok: true,
    verifiedAmountG: receipt.bankedG,
    maxCanonicalG: expectedTotal,
    nonce: receipt.nonce,
    pilotId: receipt.pilotId
  }
}

export function verifyUpgradeSpend(payload, currentUpgrades = {}, bankedG = 0, existingNonces = new Set()) {
  if (!payload || typeof payload !== 'object') {
    return { ok: false, code: 'INVALID_PAYLOAD', reason: 'Upgrade request must be an object.' }
  }
  if (typeof payload.pilotId !== 'string' || !PILOT_RE.test(payload.pilotId)) {
    return { ok: false, code: 'INVALID_PILOT', reason: 'Invalid pilot identifier.' }
  }
  if (typeof payload.nonce !== 'string' || !UPGRADE_NONCE_RE.test(payload.nonce)) {
    return { ok: false, code: 'INVALID_NONCE', reason: 'Malformed upgrade nonce.' }
  }
  if (existingNonces.has(payload.nonce)) {
    return { ok: false, code: 'REPLAY_NONCE', reason: 'Upgrade nonce has already been processed.' }
  }
  const def = typeof payload.upgradeId === 'string' ? UPGRADE_BY_ID[payload.upgradeId] : null
  if (!def) {
    return { ok: false, code: 'UNKNOWN_UPGRADE', reason: 'Unknown ship upgrade identifier.' }
  }
  const currentLevel = Math.max(0, Math.min(def.maxLevel, Math.floor(Number(currentUpgrades?.[def.id]) || 0)))
  const nextLevel = currentLevel + 1
  if (payload.expectedLevel !== undefined && payload.expectedLevel !== nextLevel) {
    return { ok: false, code: 'LEVEL_CONFLICT', reason: `Expected upgrade level ${nextLevel}, received ${payload.expectedLevel}.` }
  }
  const canonicalCost = getUpgradeCost(def.id, currentLevel)
  if (canonicalCost === null) {
    return { ok: false, code: 'MAX_LEVEL', reason: 'Upgrade is already at maximum level.' }
  }
  const available = Math.max(0, Math.floor(Number(bankedG) || 0))
  if (available < canonicalCost) {
    return { ok: false, code: 'INSUFFICIENT_FUNDS', reason: `Requires ${canonicalCost} G, vault has ${available} G.` }
  }
  return {
    ok: true,
    pilotId: payload.pilotId,
    upgradeId: def.id,
    nextLevel,
    costG: canonicalCost,
    nonce: payload.nonce
  }
}

export function buildD1LedgerBatch(verifiedClaim, receipt) {
  return [
    {
      sql: 'INSERT INTO pilots (pilot_id, banked_g, total_earned_g, banks_count) VALUES (?1, ?2, ?2, 1) ON CONFLICT(pilot_id) DO UPDATE SET banked_g = banked_g + ?2, total_earned_g = total_earned_g + ?2, banks_count = banks_count + 1, updated_at = strftime(\'%Y-%m-%dT%H:%M:%fZ\', \'now\')',
      params: [verifiedClaim.pilotId, verifiedClaim.verifiedAmountG]
    },
    {
      sql: 'INSERT INTO gcoin_ledger (nonce, pilot_id, entry_kind, delta_g, station_id, elapsed_sec, max_speed_mps, checkpoints_json) VALUES (?1, ?2, \'bank_claim\', ?3, ?4, ?5, ?6, ?7)',
      params: [
        verifiedClaim.nonce,
        verifiedClaim.pilotId,
        verifiedClaim.verifiedAmountG,
        String(receipt.stationId || 'relay').slice(0, 48),
        receipt.elapsedSec,
        receipt.maxSpeedMps,
        JSON.stringify(receipt.checkpoints)
      ]
    }
  ]
}

export function buildD1UpgradeBatch(verifiedSpend) {
  return [
    {
      sql: 'UPDATE pilots SET banked_g = banked_g - ?2, updated_at = strftime(\'%Y-%m-%dT%H:%M:%fZ\', \'now\') WHERE pilot_id = ?1 AND banked_g >= ?2',
      params: [verifiedSpend.pilotId, verifiedSpend.costG]
    },
    {
      sql: 'INSERT INTO pilot_upgrades (pilot_id, upgrade_id, level) VALUES (?1, ?2, ?3) ON CONFLICT(pilot_id, upgrade_id) DO UPDATE SET level = ?3, updated_at = strftime(\'%Y-%m-%dT%H:%M:%fZ\', \'now\')',
      params: [verifiedSpend.pilotId, verifiedSpend.upgradeId, verifiedSpend.nextLevel]
    },
    {
      sql: 'INSERT INTO gcoin_ledger (nonce, pilot_id, entry_kind, delta_g, station_id, elapsed_sec, max_speed_mps, checkpoints_json) VALUES (?1, ?2, \'upgrade_spend\', ?3, ?4, 0, 0, ?5)',
      params: [
        verifiedSpend.nonce,
        verifiedSpend.pilotId,
        -verifiedSpend.costG,
        'hangar',
        JSON.stringify({ upgradeId: verifiedSpend.upgradeId, level: verifiedSpend.nextLevel })
      ]
    }
  ]
}
