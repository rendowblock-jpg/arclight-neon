/**
 * ARCLIGHT-NEON — Deterministic G Coin Extraction, Risk-Multiplier & Vault Ledger Simulation
 *
 * Pure zero-allocation hot-loop design:
 *  - Fly within siphon range of Modal-forged Orbital Vault Beacons to extract Unbanked G Coin.
 *  - Chain beacons without crashing to climb the Risk Multiplier (1.0x -> 1.5x -> 2.25x -> 3.0x).
 *  - Dock at any Orbital Station (or trigger Vault Relay inside station perimeter) to bank G Coin
 *    and emit a verifiable Bank Receipt compatible with Cloudflare Worker + D1 authoritative ledger.
 *  - High-speed hull collisions destabilize a fraction of Unbanked Hold (never banked G Coin).
 */

export const GCOIN_STORAGE_KEY = 'arclight.gcoin.v1'

export const MULTIPLIER_STEPS = Object.freeze([1.0, 1.5, 2.25, 3.0])

export const SECTOR_HAZARD_PROFILES = Object.freeze([
  Object.freeze({
    sector: 0,
    code: 'STANDARD',
    label: 'Standard Corridor',
    rewardMult: 1.0,
    collisionLossMult: 1.0,
    badge: ''
  }),
  Object.freeze({
    sector: 1,
    code: 'RING_SHEAR',
    label: 'Ring Shear Corridor',
    rewardMult: 1.15,
    collisionLossMult: 1.15,
    badge: '+15% RING'
  }),
  Object.freeze({
    sector: 2,
    code: 'ION_ABYSS',
    label: 'Ionized Abyss',
    rewardMult: 1.30,
    collisionLossMult: 1.25,
    badge: '+30% ABYSS'
  })
])

export function getSectorHazardProfile(sector) {
  const idx = Number.isInteger(sector) && sector >= 0 && sector < SECTOR_HAZARD_PROFILES.length ? sector : 0
  return SECTOR_HAZARD_PROFILES[idx]
}

export function computeCanonicalBeaconReward(baseReward, streakMultiplier, sector = 0) {
  const hazard = getSectorHazardProfile(sector)
  return Math.round(baseReward * streakMultiplier * hazard.rewardMult)
}

export const GCOIN_RULES = Object.freeze({
  baseSiphonRadiusM: 460,
  baseSiphonSeconds: 2.2,
  siphonDecayPerSec: 0.45,
  beaconCooldownSec: 90,
  stationBankRadiusM: 1200,
  collisionSpeedThresholdMps: 95,
  baseCollisionLossFraction: 0.5,
  maxPlausibleSpeedMps: 2600,
  minSecondsPerBeacon: 1.5
})

export const GCOIN_UPGRADES = Object.freeze([
  {
    id: 'thruster_overdrive',
    name: 'Thruster Overdrive',
    desc: '+8% boost capacitor recharge & thrust responsiveness per level.',
    maxLevel: 3,
    costs: [250, 600, 1200]
  },
  {
    id: 'siphon_array',
    name: 'Siphon Range Array',
    desc: '+160 m vault beacon lock range & +18% faster siphon charge per level.',
    maxLevel: 3,
    costs: [200, 500, 1000]
  },
  {
    id: 'vault_shield',
    name: 'Vault Hold Shield',
    desc: 'Reduces unbanked G Coin lost on high-speed hull impacts (50% -> 35% -> 20% -> 10%).',
    maxLevel: 3,
    costs: [300, 700, 1400]
  }
])

export const GCOIN_BEACONS = Object.freeze([
  // Sector 0 — Kepler Reach (Starter / Fast Loop)
  { id: 'KEP-VAULT-01', name: 'Kepler Spire Alpha', sector: 0, x: -190, y: 65, z: -780, baseReward: 120 },
  { id: 'KEP-VAULT-02', name: 'Meridian Approach Relay', sector: 0, x: -1620, y: 680, z: -3950, baseReward: 150 },
  { id: 'KEP-VAULT-03', name: 'Vesper Gate Vanguard', sector: 0, x: 1080, y: 260, z: -4120, baseReward: 150 },
  // Sector 1 — Vesper Drift (Mid Risk)
  { id: 'VES-VAULT-01', name: 'Drift Relay Prime', sector: 1, x: 160, y: -45, z: -860, baseReward: 180 },
  { id: 'VES-VAULT-02', name: 'Spindle Conduit', sector: 1, x: -2950, y: -440, z: -5100, baseReward: 210 },
  { id: 'VES-VAULT-03', name: 'Outrider Vault', sector: 1, x: 980, y: -290, z: -4450, baseReward: 210 },
  // Sector 2 — Umbra Expanse (High Stakes)
  { id: 'UMB-VAULT-01', name: 'Umbra Deep Beacon', sector: 2, x: -210, y: 110, z: -920, baseReward: 240 },
  { id: 'UMB-VAULT-02', name: 'Cairn High Spire', sector: 2, x: -1680, y: 1780, z: -3890, baseReward: 280 },
  { id: 'UMB-VAULT-03', name: 'Shadow Rift Cache', sector: 2, x: -1220, y: -310, z: -3420, baseReward: 280 }
])

export const BEACON_BY_ID = Object.freeze(
  Object.fromEntries(GCOIN_BEACONS.map(b => [b.id, b]))
)

export function getUpgradeDef(id) {
  return GCOIN_UPGRADES.find(u => u.id === id) || null
}

export function getUpgradeCost(id, currentLevel) {
  const def = getUpgradeDef(id)
  if (!def || currentLevel < 0 || currentLevel >= def.maxLevel) return null
  return def.costs[currentLevel]
}

export function getEffectiveSiphonRadius(upgrades) {
  const lv = Math.max(0, Math.min(3, Number(upgrades?.siphon_array) || 0))
  return GCOIN_RULES.baseSiphonRadiusM + lv * 160
}

export function getEffectiveSiphonDuration(upgrades, craft = null) {
  const lv = Math.max(0, Math.min(3, Number(upgrades?.siphon_array) || 0))
  const craftRate = Number.isFinite(craft?.siphonSpeed) && craft.siphonSpeed > 0 ? craft.siphonSpeed : 1
  return GCOIN_RULES.baseSiphonSeconds / ((1 + lv * 0.18) * craftRate)
}

export function getEffectiveLossFraction(upgrades, craft = null, sector = 0) {
  const lv = Math.max(0, Math.min(3, Number(upgrades?.vault_shield) || 0))
  const table = [0.5, 0.35, 0.2, 0.1]
  const stability = Math.max(0, Math.min(0.4, Number(craft?.holdStability) || 0))
  const hazard = getSectorHazardProfile(sector)
  return Math.min(0.75, Math.max(0.05, table[lv] * (1 - stability) * hazard.collisionLossMult))
}

export function getMultiplierForStreak(streak) {
  const idx = Math.max(0, Math.min(MULTIPLIER_STEPS.length - 1, Math.floor(streak)))
  return MULTIPLIER_STEPS[idx]
}

function makeNonce(pilotId, seq, simTime) {
  const t = Math.round((simTime || 0) * 100)
  return `gc-${pilotId}-${seq}-${t}`
}

export function createGCoinSystem(savedState = null) {
  const initial = savedState && typeof savedState === 'object' ? savedState : {}
  const upgrades = {
    thruster_overdrive: Math.max(0, Math.min(3, Number(initial.upgrades?.thruster_overdrive) || 0)),
    siphon_array: Math.max(0, Math.min(3, Number(initial.upgrades?.siphon_array) || 0)),
    vault_shield: Math.max(0, Math.min(3, Number(initial.upgrades?.vault_shield) || 0))
  }

  const pilotId = typeof initial.pilotId === 'string' && /^[a-z0-9_-]{4,40}$/i.test(initial.pilotId)
    ? initial.pilotId
    : 'pilot_' + Math.random().toString(36).slice(2, 10)

  const state = {
    pilotId,
    bankedG: Math.max(0, Math.floor(Number(initial.bankedG) || 0)),
    unbankedG: 0,
    totalEarnedG: Math.max(0, Math.floor(Number(initial.totalEarnedG) || 0)),
    banksCount: Math.max(0, Math.floor(Number(initial.banksCount) || 0)),
    beaconsSiphonedTotal: Math.max(0, Math.floor(Number(initial.beaconsSiphonedTotal) || 0)),
    streak: 0,
    multiplier: 1.0,
    upgrades,
    receipts: Array.isArray(initial.receipts) ? initial.receipts.slice(-12) : []
  }

  const cooldowns = new Float32Array(GCOIN_BEACONS.length)
  let activeBeaconIdx = -1
  let siphonProgress = 0
  let inRange = false
  let sortieStartSimTime = 0
  let sortieMaxSpeedMps = 0
  let sortieCheckpoints = []
  let receiptSeq = state.banksCount

  // Reusable zero-allocation HUD snapshot object
  const snapshot = {
    bankedG: state.bankedG,
    unbankedG: 0,
    totalEarnedG: state.totalEarnedG,
    streak: 0,
    multiplier: 1.0,
    canBankAtStation: false,
    stationDistM: Infinity,
    siphoning: false,
    siphonProgress: 0,
    activeBeaconId: null,
    activeBeaconName: null,
    activeBeaconReward: 0,
    activeBeaconDistM: Infinity,
    nearestBeaconId: null,
    nearestBeaconName: null,
    nearestBeaconDistM: Infinity,
    nearestBeaconX: 0,
    nearestBeaconY: 0,
    nearestBeaconZ: 0,
    nearestBeaconCooldown: 0,
    sectorHazard: SECTOR_HAZARD_PROFILES[0],
    upgrades: state.upgrades,
    cooldowns
  }

  function emitSnapshot(stationDistM) {
    snapshot.bankedG = state.bankedG
    snapshot.unbankedG = state.unbankedG
    snapshot.totalEarnedG = state.totalEarnedG
    snapshot.streak = state.streak
    snapshot.multiplier = state.multiplier
    snapshot.stationDistM = stationDistM
    snapshot.canBankAtStation = state.unbankedG > 0 && stationDistM <= GCOIN_RULES.stationBankRadiusM
    snapshot.siphoning = inRange && activeBeaconIdx >= 0 && siphonProgress > 0.001
    snapshot.siphonProgress = siphonProgress
    return snapshot
  }

  function tick(dt, simTime, sector, shipPos, speedMps, stationPos, isDocked, onEvent, craft = null) {
    if (dt > 0) {
      for (let i = 0; i < cooldowns.length; i++) {
        if (cooldowns[i] > 0) cooldowns[i] = Math.max(0, cooldowns[i] - dt)
      }
    }

    if (state.unbankedG > 0 && speedMps > sortieMaxSpeedMps) {
      sortieMaxSpeedMps = speedMps
    }

    const sectorHazard = getSectorHazardProfile(sector)
    snapshot.sectorHazard = sectorHazard
    const siphonRadius = getEffectiveSiphonRadius(state.upgrades) + (craft?.reach || 0)
    const siphonDuration = getEffectiveSiphonDuration(state.upgrades, craft)

    let nearestIdx = -1
    let nearestDistSq = Infinity
    let lockIdx = -1
    let lockDistSq = siphonRadius * siphonRadius

    for (let i = 0; i < GCOIN_BEACONS.length; i++) {
      const b = GCOIN_BEACONS[i]
      if (b.sector !== sector) continue
      const dx = b.x - shipPos.x
      const dy = b.y - shipPos.y
      const dz = b.z - shipPos.z
      const d2 = dx * dx + dy * dy + dz * dz
      if (cooldowns[i] <= 0 && d2 < nearestDistSq) {
        nearestDistSq = d2
        nearestIdx = i
      }
      if (cooldowns[i] <= 0 && d2 <= lockDistSq) {
        lockDistSq = d2
        lockIdx = i
      }
    }

    if (nearestIdx >= 0) {
      const nb = GCOIN_BEACONS[nearestIdx]
      snapshot.nearestBeaconId = nb.id
      snapshot.nearestBeaconName = nb.name
      snapshot.nearestBeaconDistM = Math.sqrt(nearestDistSq)
      snapshot.nearestBeaconX = nb.x
      snapshot.nearestBeaconY = nb.y
      snapshot.nearestBeaconZ = nb.z
      snapshot.nearestBeaconCooldown = cooldowns[nearestIdx]
    } else {
      snapshot.nearestBeaconId = null
      snapshot.nearestBeaconName = null
      snapshot.nearestBeaconDistM = Infinity
    }

    const wasInRange = inRange
    inRange = lockIdx >= 0
    if (inRange) {
      if (activeBeaconIdx !== lockIdx) {
        activeBeaconIdx = lockIdx
        siphonProgress = 0
        if (onEvent) {
          const b = GCOIN_BEACONS[lockIdx]
          onEvent({ type: 'siphon-start', beaconId: b.id, beaconName: b.name })
        }
      }
      if (dt > 0) {
        siphonProgress = Math.min(1, siphonProgress + dt / siphonDuration)
      }
      const b = GCOIN_BEACONS[lockIdx]
      snapshot.activeBeaconId = b.id
      snapshot.activeBeaconName = b.name
      snapshot.activeBeaconDistM = Math.sqrt(lockDistSq)
      snapshot.activeBeaconReward = computeCanonicalBeaconReward(b.baseReward, state.multiplier, b.sector)

      if (siphonProgress >= 1) {
        if (sortieCheckpoints.length === 0) {
          sortieStartSimTime = simTime
          sortieMaxSpeedMps = speedMps
        }
        const rewardG = computeCanonicalBeaconReward(b.baseReward, state.multiplier, b.sector)
        state.unbankedG += rewardG
        state.beaconsSiphonedTotal += 1
        sortieCheckpoints.push({
          beaconId: b.id,
          sector: b.sector,
          simTime: Number(simTime.toFixed(2)),
          speedMps: Math.round(speedMps),
          multiplier: state.multiplier,
          rewardG
        })
        state.streak += 1
        state.multiplier = getMultiplierForStreak(state.streak)
        cooldowns[lockIdx] = GCOIN_RULES.beaconCooldownSec
        activeBeaconIdx = -1
        snapshot.activeBeaconId = null
        snapshot.activeBeaconName = null
        snapshot.activeBeaconReward = 0
        snapshot.activeBeaconDistM = Infinity
        siphonProgress = 0
        if (onEvent) {
          onEvent({
            type: 'beacon-siphoned',
            beaconId: b.id,
            beaconName: b.name,
            rewardG,
            unbankedG: state.unbankedG,
            multiplier: state.multiplier,
            streak: state.streak
          })
        }
      }
    } else {
      if (wasInRange && activeBeaconIdx >= 0 && onEvent) {
        const prev = GCOIN_BEACONS[activeBeaconIdx]
        onEvent({ type: 'siphon-cancel', beaconId: prev?.id || null })
      }
      if (dt > 0 && siphonProgress > 0) {
        siphonProgress = Math.max(0, siphonProgress - dt * GCOIN_RULES.siphonDecayPerSec)
      }
      if (siphonProgress <= 0) {
        activeBeaconIdx = -1
        snapshot.activeBeaconId = null
        snapshot.activeBeaconName = null
        snapshot.activeBeaconDistM = Infinity
        snapshot.activeBeaconReward = 0
      }
    }

    let stationDistM = Infinity
    if (stationPos) {
      const sx = stationPos.x - shipPos.x
      const sy = stationPos.y - shipPos.y
      const sz = stationPos.z - shipPos.z
      stationDistM = Math.sqrt(sx * sx + sy * sy + sz * sz)
    }

    // Auto-bank cleanly whenever pilot docks at a station with unbanked haul
    if (isDocked && state.unbankedG > 0) {
      bankUnbanked(simTime, 'docked', onEvent)
    }

    return emitSnapshot(stationDistM)
  }

  function bankUnbanked(simTime, stationId = 'relay', onEvent = null) {
    if (state.unbankedG <= 0) return null
    receiptSeq += 1
    const bankedAmount = state.unbankedG
    const elapsedSec = Math.max(0, Number((simTime - sortieStartSimTime).toFixed(2)))
    const receipt = {
      nonce: makeNonce(state.pilotId, receiptSeq, simTime),
      pilotId: state.pilotId,
      stationId,
      bankedG: bankedAmount,
      elapsedSec,
      maxSpeedMps: Math.round(sortieMaxSpeedMps),
      checkpoints: sortieCheckpoints.slice(),
      createdAt: new Date().toISOString()
    }

    state.bankedG += bankedAmount
    state.totalEarnedG += bankedAmount
    state.banksCount += 1
    state.unbankedG = 0
    state.streak = 0
    state.multiplier = 1.0
    sortieCheckpoints = []
    sortieMaxSpeedMps = 0
    state.receipts.push(receipt)
    if (state.receipts.length > 12) state.receipts.shift()

    if (onEvent) {
      onEvent({
        type: 'vault-banked',
        amountG: bankedAmount,
        bankedG: state.bankedG,
        receipt
      })
    }
    return receipt
  }

  function onHullCollision(impactSpeedMps, onEvent = null, craft = null, sector = 0) {
    if (state.unbankedG <= 0 || impactSpeedMps < GCOIN_RULES.collisionSpeedThresholdMps) {
      return 0
    }
    const lossFraction = getEffectiveLossFraction(state.upgrades, craft, sector)
    const lostG = Math.max(1, Math.floor(state.unbankedG * lossFraction))
    state.unbankedG = Math.max(0, state.unbankedG - lostG)
    state.streak = 0
    state.multiplier = 1.0
    if (onEvent) {
      onEvent({
        type: 'hold-damaged',
        lostG,
        remainingUnbankedG: state.unbankedG
      })
    }
    return lostG
  }

  let upgradeSeq = 0

  function buyUpgrade(upgradeId, onEvent = null) {
    const def = getUpgradeDef(upgradeId)
    if (!def) return { ok: false, reason: 'Unknown upgrade' }
    const currentLv = state.upgrades[upgradeId] || 0
    const cost = getUpgradeCost(upgradeId, currentLv)
    if (cost === null) return { ok: false, reason: 'Already at max level' }
    if (state.bankedG < cost) return { ok: false, reason: 'Insufficient banked G Coin' }
    state.bankedG -= cost
    const nextLv = currentLv + 1
    state.upgrades[upgradeId] = nextLv
    upgradeSeq += 1
    const nonce = `gc-upg-${state.pilotId}-${upgradeId}-lv${nextLv}-${(Date.now() % 1000000000) + upgradeSeq}`
    if (onEvent) {
      onEvent({
        type: 'upgrade-purchased',
        upgradeId,
        level: nextLv,
        cost,
        bankedG: state.bankedG,
        nonce
      })
    }
    return { ok: true, level: nextLv, cost, bankedG: state.bankedG, nonce }
  }

  function applyAuthoritativeLedger(ledger) {
    if (!ledger || typeof ledger !== 'object') return false
    if (ledger.pilotId && ledger.pilotId !== state.pilotId) return false
    const serverBanked = Math.max(0, Math.floor(Number(ledger.bankedG) || 0))
    const serverEarned = Math.max(serverBanked, Math.floor(Number(ledger.totalEarnedG) || 0))
    const serverBanks = Math.max(0, Math.floor(Number(ledger.banksCount) || 0))
    state.bankedG = serverBanked
    state.totalEarnedG = Math.max(state.totalEarnedG, serverEarned)
    state.banksCount = Math.max(state.banksCount, serverBanks)
    if (ledger.upgrades && typeof ledger.upgrades === 'object') {
      for (const u of GCOIN_UPGRADES) {
        const srvLv = Math.max(0, Math.min(u.maxLevel, Math.floor(Number(ledger.upgrades[u.id]) || 0)))
        if (srvLv > (state.upgrades[u.id] || 0)) {
          state.upgrades[u.id] = srvLv
        }
      }
    }
    snapshot.bankedG = state.bankedG
    snapshot.totalEarnedG = state.totalEarnedG
    return true
  }

  function serialize() {
    return {
      schema: 1,
      pilotId: state.pilotId,
      bankedG: state.bankedG,
      totalEarnedG: state.totalEarnedG,
      banksCount: state.banksCount,
      beaconsSiphonedTotal: state.beaconsSiphonedTotal,
      upgrades: { ...state.upgrades },
      receipts: state.receipts.slice(-12)
    }
  }

  return {
    state,
    snapshot,
    tick,
    bankUnbanked,
    onHullCollision,
    buyUpgrade,
    applyAuthoritativeLedger,
    serialize
  }
}

export function loadGCoinFromStorage() {
  try {
    if (typeof localStorage === 'undefined') return null
    const raw = localStorage.getItem(GCOIN_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function saveGCoinToStorage(serialized) {
  try {
    if (typeof localStorage === 'undefined') return false
    localStorage.setItem(GCOIN_STORAGE_KEY, JSON.stringify(serialized))
    return true
  } catch {
    return false
  }
}
