import test from 'node:test'
import assert from 'node:assert/strict'
import { createGCoinSystem, GCOIN_BEACONS } from '../src/sim/gcoin.js'
import { createCloudSync, sanitizeApiBase, SYNC_QUEUE_STORAGE_KEY } from '../src/sim/cloud-sync.js'
import { issuePilotToken, verifyPilotToken, sanitizeCallsign } from '../worker/auth.js'
import { verifyUpgradeSpend, buildD1UpgradeBatch } from '../worker/gcoin-verifier.js'
import { createWorkerHandler } from '../worker/index.js'

const TEST_SECRET = 'arclight-test-signing-secret-32chars-min!'
const TEST_ORIGIN = 'https://arclight-neon.pages.dev'

/**
 * Faithful in-memory Cloudflare D1 mock supporting prepared parameterized queries,
 * first(), all(), run(), and batch() for our exact schema tables.
 */
function createMockD1() {
  const pilots = new Map()
  const ledger = new Map()
  const upgrades = new Map() // key: pilot_id::upgrade_id

  function exec(sql, params) {
    const q = sql.replace(/\s+/g, ' ').trim()

    if (q.startsWith('SELECT pilot_id, callsign, secret_hash FROM pilots WHERE pilot_id = ?1')) {
      const p = pilots.get(params[0])
      return { first: p ? { pilot_id: p.pilot_id, callsign: p.callsign, secret_hash: p.secret_hash } : null }
    }
    if (q.startsWith('SELECT pilot_id, callsign, banked_g, total_earned_g, banks_count, updated_at FROM pilots WHERE pilot_id = ?1')) {
      const p = pilots.get(params[0])
      return { first: p ? { ...p } : null }
    }
    if (q.startsWith('SELECT callsign, total_earned_g, banks_count FROM pilots WHERE total_earned_g > 0')) {
      const results = Array.from(pilots.values())
        .filter(p => p.total_earned_g > 0)
        .sort((a, b) => b.total_earned_g - a.total_earned_g)
        .slice(0, 25)
        .map(p => ({ callsign: p.callsign, total_earned_g: p.total_earned_g, banks_count: p.banks_count }))
      return { results }
    }
    if (q.startsWith('INSERT INTO pilots (pilot_id, callsign, secret_hash, banked_g, total_earned_g, banks_count) VALUES (?1, ?2, ?3, 0, 0, 0)')) {
      const [pilot_id, callsign, secret_hash] = params
      if (pilots.has(pilot_id)) throw new Error('UNIQUE constraint failed: pilots.pilot_id')
      pilots.set(pilot_id, { pilot_id, callsign, secret_hash, banked_g: 0, total_earned_g: 0, banks_count: 0, updated_at: new Date().toISOString() })
      return { meta: { changes: 1 } }
    }
    if (q.startsWith('UPDATE pilots SET callsign = ?2')) {
      const p = pilots.get(params[0])
      if (!p) return { meta: { changes: 0 } }
      p.callsign = params[1]
      p.updated_at = new Date().toISOString()
      return { meta: { changes: 1 } }
    }
    if (q.startsWith('UPDATE pilots SET secret_hash = ?2, callsign = ?3')) {
      const p = pilots.get(params[0])
      if (!p || p.secret_hash !== null) return { meta: { changes: 0 } }
      p.secret_hash = params[1]
      p.callsign = params[2]
      return { meta: { changes: 1 } }
    }
    if (q.startsWith('INSERT INTO pilots (pilot_id, banked_g, total_earned_g, banks_count) VALUES (?1, ?2, ?2, 1) ON CONFLICT(pilot_id)')) {
      const [pilot_id, amt] = params
      const existing = pilots.get(pilot_id)
      if (!existing) {
        pilots.set(pilot_id, { pilot_id, callsign: 'Vanguard', secret_hash: null, banked_g: amt, total_earned_g: amt, banks_count: 1, updated_at: new Date().toISOString() })
      } else {
        existing.banked_g += amt
        existing.total_earned_g += amt
        existing.banks_count += 1
        existing.updated_at = new Date().toISOString()
      }
      return { meta: { changes: 1 } }
    }
    if (q.startsWith('UPDATE pilots SET banked_g = banked_g - ?2')) {
      const [pilot_id, cost] = params
      const p = pilots.get(pilot_id)
      if (!p || p.banked_g < cost) return { meta: { changes: 0 } }
      p.banked_g -= cost
      p.updated_at = new Date().toISOString()
      return { meta: { changes: 1 } }
    }
    if (q.startsWith('SELECT upgrade_id, level FROM pilot_upgrades WHERE pilot_id = ?1')) {
      const results = []
      for (const [key, level] of upgrades.entries()) {
        const [pid, uid] = key.split('::')
        if (pid === params[0]) results.push({ upgrade_id: uid, level })
      }
      return { results }
    }
    if (q.startsWith('INSERT INTO pilot_upgrades (pilot_id, upgrade_id, level) VALUES (?1, ?2, ?3)')) {
      const [pid, uid, lv] = params
      upgrades.set(pid + '::' + uid, lv)
      return { meta: { changes: 1 } }
    }
    if (q.startsWith('SELECT nonce, pilot_id, delta_g FROM gcoin_ledger WHERE nonce = ?1')) {
      const row = ledger.get(params[0]) || null
      return { first: row ? { nonce: row.nonce, pilot_id: row.pilot_id, delta_g: row.delta_g } : null }
    }
    if (q.startsWith('SELECT nonce, entry_kind, delta_g, station_id, elapsed_sec, created_at FROM gcoin_ledger WHERE pilot_id = ?1')) {
      const results = Array.from(ledger.values())
        .filter(r => r.pilot_id === params[0])
        .reverse()
        .slice(0, 20)
      return { results }
    }
    if (q.startsWith('INSERT INTO gcoin_ledger')) {
      const isBank = q.includes("'bank_claim'")
      const nonce = params[0]
      if (ledger.has(nonce)) throw new Error('UNIQUE constraint failed: gcoin_ledger.nonce')
      if (isBank) {
        ledger.set(nonce, {
          nonce,
          pilot_id: params[1],
          entry_kind: 'bank_claim',
          delta_g: params[2],
          station_id: params[3],
          elapsed_sec: params[4],
          max_speed_mps: params[5],
          checkpoints_json: params[6],
          created_at: new Date().toISOString()
        })
      } else {
        ledger.set(nonce, {
          nonce,
          pilot_id: params[1],
          entry_kind: 'upgrade_spend',
          delta_g: params[2],
          station_id: params[3],
          elapsed_sec: 0,
          max_speed_mps: 0,
          checkpoints_json: params[4],
          created_at: new Date().toISOString()
        })
      }
      return { meta: { changes: 1 } }
    }
    throw new Error('Unhandled mock D1 SQL: ' + q)
  }

  return {
    pilots,
    ledger,
    upgrades,
    prepare(sql) {
      let bound = []
      const stmt = {
        bind(...args) { bound = args; return stmt },
        async first() { return exec(sql, bound).first ?? null },
        async all() { return { results: exec(sql, bound).results || [] } },
        async run() { return exec(sql, bound) }
      }
      return stmt
    },
    async batch(stmts) {
      const out = []
      for (const st of stmts) out.push(await st.run())
      return out
    }
  }
}

function makeMemoryStorage() {
  const map = new Map()
  return {
    getItem(k) { return map.has(k) ? map.get(k) : null },
    setItem(k, v) { map.set(k, String(v)) },
    removeItem(k) { map.delete(k) },
    keys() { return Array.from(map.keys()) },
    snapshot() { return Object.fromEntries(map.entries()) }
  }
}

function makeValidReceipt(pilotId = 'pilot_alpha01') {
  const sys = createGCoinSystem({ pilotId, bankedG: 0 })
  const b0 = GCOIN_BEACONS[0]
  const b1 = GCOIN_BEACONS[1]
  for (let i = 0; i < 23; i++) {
    sys.tick(0.1, i * 0.1, 0, { x: b0.x, y: b0.y, z: b0.z }, 240, { x: -3360, y: 1460, z: -7940 }, false)
  }
  for (let i = 0; i < 23; i++) {
    sys.tick(0.1, 12 + i * 0.1, 0, { x: b1.x, y: b1.y, z: b1.z }, 420, { x: -3360, y: 1460, z: -7940 }, false)
  }
  return sys.bankUnbanked(20, 'kepler.meridian')
}

test('Web Crypto pilot auth signs, verifies, rejects tampering/expiry, and sanitizes callsigns', async () => {
  const now = 1_750_000_000_000
  const issued = await issuePilotToken({ pilotId: 'pilot_nav07', callsign: 'Valkyrie-07' }, TEST_SECRET, { ttlSec: 300, nowMs: now })
  const ok = await verifyPilotToken(issued.token, TEST_SECRET, { nowMs: now + 60_000 })
  assert.equal(ok.valid, true)
  assert.equal(ok.pilotId, 'pilot_nav07')
  assert.equal(ok.callsign, 'Valkyrie-07')

  // Tampered payload rejected
  const [payload, sig] = issued.token.split('.')
  const tampered = payload.slice(0, -2) + 'AA' + '.' + sig
  assert.equal((await verifyPilotToken(tampered, TEST_SECRET, { nowMs: now })).valid, false)

  // Expired token rejected
  const expired = await verifyPilotToken(issued.token, TEST_SECRET, { nowMs: now + 301_000 })
  assert.equal(expired.valid, false)
  assert.equal(expired.code, 'TOKEN_EXPIRED')

  // Unsafe HTML callsign stripped / rejected back to safe fallback
  assert.equal(sanitizeCallsign('<script>alert(1)</script>'), 'Vanguard')
  assert.equal(sanitizeCallsign('Nova_09'), 'Nova_09')
})

test('Worker enforces allowlist CORS, pilot secret ownership, server-authoritative bank & upgrade ledger, and rate limits', async () => {
  const db = createMockD1()
  let clockMs = 1_750_000_000_000
  const handler = createWorkerHandler({ rateLimitMax: 20, now: () => clockMs })
  const env = {
    ARCLIGHT_DB: db,
    SESSION_SECRET: TEST_SECRET,
    ALLOWED_ORIGINS: TEST_ORIGIN
  }

  // 1. Health check works
  const healthRes = await handler(new Request('https://api.arclight.test/api/health', { headers: { Origin: TEST_ORIGIN } }), env)
  assert.equal(healthRes.status, 200)
  assert.equal(healthRes.headers.get('access-control-allow-origin'), TEST_ORIGIN)
  const health = await healthRes.json()
  assert.equal(health.d1Bound, true)
  assert.equal(health.authConfigured, true)

  // 2. Disallowed origin is blocked (403) and NEVER gets wildcard CORS
  const badCors = await handler(
    new Request('https://api.arclight.test/api/pilot/ledger', {
      method: 'GET',
      headers: { Origin: 'https://evil.example' }
    }),
    env
  )
  assert.equal(badCors.status, 403)
  assert.equal(badCors.headers.get('access-control-allow-origin'), null)

  // 3. Register pilot with client secret
  const pilotSecret = 'sec_pilot_alpha01_high_entropy_key_998877'
  const regRes = await handler(
    new Request('https://api.arclight.test/api/pilot/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: TEST_ORIGIN },
      body: JSON.stringify({ pilotId: 'pilot_alpha01', callsign: 'Astra-07', pilotSecret })
    }),
    env
  )
  assert.equal(regRes.status, 200)
  const regData = await regRes.json()
  assert.equal(regData.ok, true)
  const token = regData.token

  // 4. Pilot takeover attempt with wrong pilotSecret fails (401)
  const hijackRes = await handler(
    new Request('https://api.arclight.test/api/pilot/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: TEST_ORIGIN },
      body: JSON.stringify({ pilotId: 'pilot_alpha01', pilotSecret: 'wrong_secret_trying_to_hijack_pilot_000' })
    }),
    env
  )
  assert.equal(hijackRes.status, 401)

  // 5. Bank valid G Coin receipt (345 G)
  const receipt = makeValidReceipt('pilot_alpha01')
  const bankRes = await handler(
    new Request('https://api.arclight.test/api/gcoin/bank', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token, Origin: TEST_ORIGIN },
      body: JSON.stringify({ receipt })
    }),
    env
  )
  assert.equal(bankRes.status, 200)
  const bankData = await bankRes.json()
  assert.equal(bankData.ok, true)
  assert.equal(bankData.alreadyClaimed, false)
  assert.equal(bankData.ledger.bankedG, 345)

  // 6. Replaying the same receipt is idempotent (does NOT double-credit)
  const replayRes = await handler(
    new Request('https://api.arclight.test/api/gcoin/bank', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token, Origin: TEST_ORIGIN },
      body: JSON.stringify({ receipt })
    }),
    env
  )
  assert.equal(replayRes.status, 200)
  const replayData = await replayRes.json()
  assert.equal(replayData.alreadyClaimed, true)
  assert.equal(replayData.ledger.bankedG, 345)

  // 7. Claiming another pilotId's receipt fails with 403 PILOT_MISMATCH
  const otherReceipt = makeValidReceipt('pilot_other99')
  const spoofRes = await handler(
    new Request('https://api.arclight.test/api/gcoin/bank', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token, Origin: TEST_ORIGIN },
      body: JSON.stringify({ receipt: otherReceipt })
    }),
    env
  )
  assert.equal(spoofRes.status, 403)

  // 8. Purchase canonical upgrade Lv 1 (vault_shield costs 300 G -> leaves 45 G)
  const upgNonce = 'gc-upg-pilot_alpha01-vault_shield-lv1-1001'
  const upgRes = await handler(
    new Request('https://api.arclight.test/api/gcoin/upgrade', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token, Origin: TEST_ORIGIN },
      body: JSON.stringify({ upgradeId: 'vault_shield', expectedLevel: 1, nonce: upgNonce })
    }),
    env
  )
  assert.equal(upgRes.status, 200)
  const upgData = await upgRes.json()
  assert.equal(upgData.ok, true)
  assert.equal(upgData.level, 1)
  assert.equal(upgData.costG, 300)
  assert.equal(upgData.ledger.bankedG, 45)
  assert.equal(upgData.ledger.upgrades.vault_shield, 1)

  // 9. Second upgrade with insufficient funds rejected (409) and does not corrupt upgrades
  const poorRes = await handler(
    new Request('https://api.arclight.test/api/gcoin/upgrade', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token, Origin: TEST_ORIGIN },
      body: JSON.stringify({ upgradeId: 'siphon_array', expectedLevel: 1, nonce: 'gc-upg-pilot_alpha01-siphon_array-lv1-1002' })
    }),
    env
  )
  assert.equal(poorRes.status, 409)
  assert.equal(db.pilots.get('pilot_alpha01').banked_g, 45)

  // 10. Leaderboard exposes callsign + lifetime G only
  const lbRes = await handler(new Request('https://api.arclight.test/api/leaderboard', { headers: { Origin: TEST_ORIGIN } }), env)
  const lb = await lbRes.json()
  assert.equal(lb.entries.length, 1)
  assert.equal(lb.entries[0].callsign, 'Astra-07')
  assert.equal(lb.entries[0].totalEarnedG, 345)
  assert.equal(lb.entries[0].secret_hash, undefined)
})

test('Worker rate limiter returns 429 after burst and recovers after window', async () => {
  const db = createMockD1()
  let clockMs = 1_750_000_000_000
  const handler = createWorkerHandler({ rateLimitMax: 3, rateWindowMs: 10_000, now: () => clockMs })
  const env = { ARCLIGHT_DB: db, SESSION_SECRET: TEST_SECRET, ALLOWED_ORIGINS: TEST_ORIGIN }
  for (let i = 0; i < 3; i++) {
    const r = await handler(new Request('https://api.arclight.test/api/health'), env)
    assert.equal(r.status, 200)
  }
  const blocked = await handler(new Request('https://api.arclight.test/api/health'), env)
  assert.equal(blocked.status, 429)
  clockMs += 11_000
  const recovered = await handler(new Request('https://api.arclight.test/api/health'), env)
  assert.equal(recovered.status, 200)
})

test('Client createCloudSync queues offline, flushes to Worker on reconnect, never writes tokens to storage, and reconciles gcoin', async () => {
  // Rejects unsafe schemes
  assert.equal(sanitizeApiBase('javascript:alert(1)'), null)
  assert.equal(sanitizeApiBase('http://untrusted.example.com'), null)
  assert.equal(sanitizeApiBase('https://ledger.arclight.example/'), 'https://ledger.arclight.example')
  assert.equal(sanitizeApiBase('http://127.0.0.1:8787/'), 'http://127.0.0.1:8787')

  // Dormant when apiBase is unconfigured (zero network calls)
  let dormantCalls = 0
  const dormant = createCloudSync({
    apiBase: null,
    fetchImpl: async () => { dormantCalls++; return new Response('{}') },
    storage: makeMemoryStorage()
  })
  assert.equal(dormant.enabled, false)
  assert.equal((await dormant.flush()).offline, true)
  assert.equal(dormantCalls, 0)

  // Full end-to-end offline queue -> reconnect flush against live Worker handler
  const db = createMockD1()
  const handler = createWorkerHandler()
  const env = { ARCLIGHT_DB: db, SESSION_SECRET: TEST_SECRET, ALLOWED_ORIGINS: TEST_ORIGIN }
  let online = false
  const storage = makeMemoryStorage()
  const sys = createGCoinSystem({ pilotId: 'pilot_sync01', bankedG: 0 })

  const sync = createCloudSync({
    apiBase: 'https://api.arclight.test',
    pilotId: 'pilot_sync01',
    callsign: 'Valkyrie-07',
    storage,
    fetchImpl: async (url, init = {}) => {
      if (!online) throw new Error('Offline')
      const req = new Request(url, {
        method: init.method || 'GET',
        headers: { ...(init.headers || {}), Origin: TEST_ORIGIN },
        body: init.body
      })
      return handler(req, env)
    },
    onLedger(ledger) {
      sys.applyAuthoritativeLedger(ledger)
    }
  })

  // Siphon + bank while offline -> queued in storage
  const receipt = makeValidReceipt('pilot_sync01')
  sys.state.bankedG = receipt.bankedG
  sync.enqueueBankClaim(receipt)
  await new Promise(r => setTimeout(r, 15))
  assert.equal(sync.pendingCount, 1)

  // Buy upgrade while offline -> queued after bank claim
  const upg = sys.buyUpgrade('vault_shield')
  assert.equal(upg.ok, true)
  sync.enqueueUpgradeSpend({ pilotId: 'pilot_sync01', upgradeId: 'vault_shield', expectedLevel: upg.level, nonce: upg.nonce })
  await new Promise(r => setTimeout(r, 15))
  assert.equal(sync.pendingCount, 2)

  // Verify zero bearer tokens or secrets leaked into localStorage
  const storedRaw = JSON.stringify(storage.snapshot())
  assert.ok(!storedRaw.includes('Bearer'))
  assert.ok(!storedRaw.includes('pilotSecret'))
  assert.ok(storage.getItem(SYNC_QUEUE_STORAGE_KEY))

  // Reconnect and flush queue cleanly
  online = true
  const flushRes = await sync.flush({ force: true })
  assert.equal(flushRes.ok, true)
  assert.equal(flushRes.flushed, 2)
  assert.equal(flushRes.remaining, 0)
  assert.equal(storage.getItem(SYNC_QUEUE_STORAGE_KEY), null)
  assert.equal(sys.state.bankedG, 45)
  assert.equal(sys.state.upgrades.vault_shield, 1)
  assert.equal(db.pilots.get('pilot_sync01').banked_g, 45)
  assert.equal(db.upgrades.get('pilot_sync01::vault_shield'), 1)

  // Pure upgrade verifier checks
  const badUpgrade = verifyUpgradeSpend({ pilotId: 'pilot_sync01', upgradeId: 'nope', nonce: 'gc-upg-pilot_sync01-nope-lv1-1' }, {}, 9999)
  assert.equal(badUpgrade.code, 'UNKNOWN_UPGRADE')
  const batch = buildD1UpgradeBatch({ pilotId: 'pilot_sync01', upgradeId: 'vault_shield', nextLevel: 2, costG: 650, nonce: 'gc-upg-pilot_sync01-vault_shield-lv2-2' })
  assert.equal(batch.length, 3)
  assert.ok(batch[0].sql.includes('WHERE pilot_id = ?1 AND banked_g >= ?2'))
  sync.dispose()
})
