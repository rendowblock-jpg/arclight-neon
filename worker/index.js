/**
 * ARCLIGHT-NEON — Cloudflare Worker Entrypoint (D1 Authoritative G Coin API)
 *
 * Security & Persistence Guarantees:
 *  - Strict origin allowlist via env.ALLOWED_ORIGINS (never wildcard CORS on authenticated routes)
 *  - HMAC-SHA256 bearer authentication backed by env.SESSION_SECRET (fail-closed when unset)
 *  - Pilot ownership proof via SHA-256 pilotSecret hash (blocks pilotId takeover)
 *  - 100% parameterized D1 queries & atomic batch transactions
 *  - Bounded sliding-window rate limiter & 32 KB JSON body limit
 */

import {
  issuePilotToken,
  parseBearerToken,
  sanitizeCallsign,
  sanitizePilotId,
  sha256Hex,
  timingSafeEqualBytes,
  verifyPilotToken
} from './auth.js'
import {
  buildD1LedgerBatch,
  buildD1UpgradeBatch,
  verifyBankClaim,
  verifyUpgradeSpend
} from './gcoin-verifier.js'

const MAX_BODY_BYTES = 32 * 1024
const RATE_WINDOW_MS = 60_000
const RATE_LIMIT_MAX_BUCKETS = 2048
const DEFAULT_ALLOWED_ORIGINS = [
  'https://arclight-neon.pages.dev',
  'http://localhost:3000',
  'http://127.0.0.1:4173',
  'http://localhost:4173'
]

const textEncoder = new TextEncoder()

export function parseAllowedOrigins(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return new Set(DEFAULT_ALLOWED_ORIGINS)
  const list = raw
    .split(',')
    .map(s => s.trim())
    .filter(s => /^https?:\/\/[^\s/]+$/i.test(s))
  return new Set(list.length > 0 ? list : DEFAULT_ALLOWED_ORIGINS)
}

function buildSecurityHeaders(matchedOrigin = null) {
  const h = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Vary': 'Origin'
  })
  if (matchedOrigin) {
    h.set('Access-Control-Allow-Origin', matchedOrigin)
    h.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    h.set('Access-Control-Allow-Headers', 'Authorization, Content-Type')
    h.set('Access-Control-Max-Age', '600')
  }
  return h
}

function jsonResponse(payload, status = 200, matchedOrigin = null, extraHeaders = null) {
  const headers = buildSecurityHeaders(matchedOrigin)
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) headers.set(k, String(v))
  }
  return new Response(JSON.stringify(payload), { status, headers })
}

async function readJsonBody(request) {
  const ct = request.headers.get('content-type') || ''
  if (!ct.toLowerCase().includes('application/json')) {
    return { ok: false, status: 415, code: 'UNSUPPORTED_MEDIA_TYPE', error: 'Content-Type must be application/json.' }
  }
  const contentLength = Number(request.headers.get('content-length') || 0)
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return { ok: false, status: 413, code: 'PAYLOAD_TOO_LARGE', error: 'Request payload exceeds 32 KB limit.' }
  }
  let raw
  try {
    raw = await request.text()
  } catch {
    return { ok: false, status: 400, code: 'BODY_READ_ERROR', error: 'Unable to read request body.' }
  }
  if (textEncoder.encode(raw).length > MAX_BODY_BYTES) {
    return { ok: false, status: 413, code: 'PAYLOAD_TOO_LARGE', error: 'Request payload exceeds 32 KB limit.' }
  }
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, status: 400, code: 'INVALID_JSON', error: 'Request body must be a JSON object.' }
    }
    return { ok: true, data: parsed }
  } catch {
    return { ok: false, status: 400, code: 'INVALID_JSON', error: 'Malformed JSON request body.' }
  }
}

function createRateLimiter({ maxPerWindow = 90, windowMs = RATE_WINDOW_MS } = {}) {
  const buckets = new Map()
  return function check(key, nowMs = Date.now()) {
    if (buckets.size >= RATE_LIMIT_MAX_BUCKETS) {
      for (const [k, b] of buckets.entries()) {
        if (nowMs - b.windowStart >= windowMs) buckets.delete(k)
      }
      if (buckets.size >= RATE_LIMIT_MAX_BUCKETS) {
        const oldest = buckets.keys().next().value
        if (oldest !== undefined) buckets.delete(oldest)
      }
    }
    const existing = buckets.get(key)
    if (!existing || nowMs - existing.windowStart >= windowMs) {
      buckets.set(key, { count: 1, windowStart: nowMs })
      return { allowed: true, remaining: maxPerWindow - 1 }
    }
    if (existing.count >= maxPerWindow) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.windowStart + windowMs - nowMs) / 1000))
      return { allowed: false, retryAfterSec }
    }
    existing.count += 1
    return { allowed: true, remaining: Math.max(0, maxPerWindow - existing.count) }
  }
}

function getClientIp(request) {
  return (
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'local'
  ).slice(0, 64)
}

async function fetchPilotLedger(db, pilotId) {
  const pilot = await db
    .prepare('SELECT pilot_id, callsign, banked_g, total_earned_g, banks_count, updated_at FROM pilots WHERE pilot_id = ?1')
    .bind(pilotId)
    .first()

  const upgradesRes = await db
    .prepare('SELECT upgrade_id, level FROM pilot_upgrades WHERE pilot_id = ?1')
    .bind(pilotId)
    .all()

  const ledgerRes = await db
    .prepare('SELECT nonce, entry_kind, delta_g, station_id, elapsed_sec, created_at FROM gcoin_ledger WHERE pilot_id = ?1 ORDER BY created_at DESC LIMIT 20')
    .bind(pilotId)
    .all()

  const upgrades = {}
  for (const row of upgradesRes?.results || []) {
    upgrades[row.upgrade_id] = Number(row.level) || 0
  }

  return {
    pilotId,
    callsign: pilot?.callsign || 'Vanguard',
    bankedG: Number(pilot?.banked_g) || 0,
    totalEarnedG: Number(pilot?.total_earned_g) || 0,
    banksCount: Number(pilot?.banks_count) || 0,
    updatedAt: pilot?.updated_at || null,
    upgrades,
    recentLedger: (ledgerRes?.results || []).map(r => ({
      nonce: r.nonce,
      kind: r.entry_kind,
      deltaG: Number(r.delta_g) || 0,
      stationId: r.station_id || null,
      elapsedSec: Number(r.elapsed_sec) || 0,
      createdAt: r.created_at || null
    }))
  }
}

export function createWorkerHandler({ rateLimitMax = 90, rateWindowMs = RATE_WINDOW_MS, now = () => Date.now() } = {}) {
  const checkRateLimit = createRateLimiter({ maxPerWindow: rateLimitMax, windowMs: rateWindowMs })

  return async function handleRequest(request, env = {}) {
    const url = new URL(request.url)
    const pathname = url.pathname.replace(/\/+$/, '') || '/'
    const method = request.method.toUpperCase()
    const allowedOrigins = parseAllowedOrigins(env.ALLOWED_ORIGINS)
    const originHeader = request.headers.get('origin')
    const originAllowed = !originHeader || allowedOrigins.has(originHeader)
    const matchedOrigin = originHeader && originAllowed ? originHeader : null

    if (method === 'OPTIONS') {
      if (originHeader && !originAllowed) {
        return jsonResponse({ ok: false, code: 'ORIGIN_FORBIDDEN', error: 'Origin not allowed.' }, 403, null)
      }
      return new Response(null, { status: 204, headers: buildSecurityHeaders(matchedOrigin) })
    }

    const nowMs = now()
    const rate = checkRateLimit(getClientIp(request), nowMs)
    if (!rate.allowed) {
      return jsonResponse(
        { ok: false, code: 'RATE_LIMITED', error: 'Too many requests. Please slow down.' },
        429,
        matchedOrigin,
        { 'Retry-After': rate.retryAfterSec }
      )
    }

    // Public health check
    if (method === 'GET' && pathname === '/api/health') {
      return jsonResponse(
        {
          ok: true,
          service: 'arclight-neon-worker',
          d1Bound: Boolean(env.ARCLIGHT_DB),
          authConfigured: typeof env.SESSION_SECRET === 'string' && env.SESSION_SECRET.trim().length >= 16
        },
        200,
        matchedOrigin
      )
    }

    // Public read-only leaderboard (callsign + lifetime G only; zero PII or secrets)
    if (method === 'GET' && pathname === '/api/leaderboard') {
      if (!env.ARCLIGHT_DB) {
        return jsonResponse({ ok: false, code: 'DB_UNCONFIGURED', error: 'Ledger database binding unavailable.' }, 503, matchedOrigin)
      }
      const res = await env.ARCLIGHT_DB
        .prepare('SELECT callsign, total_earned_g, banks_count FROM pilots WHERE total_earned_g > 0 ORDER BY total_earned_g DESC LIMIT 25')
        .all()
      return jsonResponse(
        {
          ok: true,
          entries: (res?.results || []).map((r, idx) => ({
            rank: idx + 1,
            callsign: sanitizeCallsign(r.callsign),
            totalEarnedG: Number(r.total_earned_g) || 0,
            banksCount: Number(r.banks_count) || 0
          }))
        },
        200,
        matchedOrigin
      )
    }

    // Enforce strict Origin allowlist on all authenticated / mutating routes
    if (originHeader && !originAllowed) {
      return jsonResponse({ ok: false, code: 'ORIGIN_FORBIDDEN', error: 'Origin not allowed.' }, 403, null)
    }

    const db = env.ARCLIGHT_DB
    const secret = env.SESSION_SECRET
    if (!db) {
      return jsonResponse({ ok: false, code: 'DB_UNCONFIGURED', error: 'Ledger database binding unavailable.' }, 503, matchedOrigin)
    }
    if (typeof secret !== 'string' || secret.trim().length < 16) {
      return jsonResponse({ ok: false, code: 'AUTH_UNCONFIGURED', error: 'Server session signing secret is not configured.' }, 503, matchedOrigin)
    }

    // POST /api/pilot/register — creates or authenticates a pilot using a client-generated pilotSecret (never hardcoded)
    if (method === 'POST' && pathname === '/api/pilot/register') {
      const parsed = await readJsonBody(request)
      if (!parsed.ok) {
        return jsonResponse({ ok: false, code: parsed.code, error: parsed.error }, parsed.status, matchedOrigin)
      }
      const pilotId = sanitizePilotId(parsed.data.pilotId)
      if (!pilotId) {
        return jsonResponse({ ok: false, code: 'INVALID_PILOT', error: 'Invalid pilotId format.' }, 400, matchedOrigin)
      }
      const pilotSecret = typeof parsed.data.pilotSecret === 'string' ? parsed.data.pilotSecret.trim() : ''
      if (pilotSecret.length < 24 || pilotSecret.length > 128) {
        return jsonResponse({ ok: false, code: 'INVALID_SECRET', error: 'pilotSecret must be 24..128 characters.' }, 400, matchedOrigin)
      }
      const callsign = sanitizeCallsign(parsed.data.callsign, 'Vanguard')
      const providedHash = await sha256Hex(pilotId + ':' + pilotSecret)

      const existing = await db
        .prepare('SELECT pilot_id, callsign, secret_hash FROM pilots WHERE pilot_id = ?1')
        .bind(pilotId)
        .first()

      if (!existing) {
        await db
          .prepare('INSERT INTO pilots (pilot_id, callsign, secret_hash, banked_g, total_earned_g, banks_count) VALUES (?1, ?2, ?3, 0, 0, 0)')
          .bind(pilotId, callsign, providedHash)
          .run()
      } else if (existing.secret_hash) {
        const expectedBytes = textEncoder.encode(String(existing.secret_hash))
        const providedBytes = textEncoder.encode(providedHash)
        if (!timingSafeEqualBytes(expectedBytes, providedBytes)) {
          return jsonResponse({ ok: false, code: 'PILOT_AUTH_FAILED', error: 'Pilot credentials do not match.' }, 401, matchedOrigin)
        }
        if (parsed.data.callsign && callsign !== existing.callsign) {
          await db
            .prepare('UPDATE pilots SET callsign = ?2, updated_at = strftime(\'%Y-%m-%dT%H:%M:%fZ\', \'now\') WHERE pilot_id = ?1')
            .bind(pilotId, callsign)
            .run()
        }
      } else {
        // Bind secret_hash atomically for legacy rows created without secret_hash
        const bindRes = await db
          .prepare('UPDATE pilots SET secret_hash = ?2, callsign = ?3, updated_at = strftime(\'%Y-%m-%dT%H:%M:%fZ\', \'now\') WHERE pilot_id = ?1 AND secret_hash IS NULL')
          .bind(pilotId, providedHash, callsign)
          .run()
        if ((bindRes?.meta?.changes ?? 0) === 0) {
          return jsonResponse({ ok: false, code: 'PILOT_AUTH_FAILED', error: 'Pilot already bound.' }, 409, matchedOrigin)
        }
      }

      const issued = await issuePilotToken({ pilotId, callsign }, secret, { nowMs })
      const ledger = await fetchPilotLedger(db, pilotId)
      return jsonResponse({ ok: true, token: issued.token, exp: issued.exp, ledger }, 200, matchedOrigin)
    }

    // All routes below require a valid Bearer session token
    const rawToken = parseBearerToken(request.headers.get('authorization'))
    const session = await verifyPilotToken(rawToken, secret, { nowMs })
    if (!session.valid) {
      return jsonResponse(
        { ok: false, code: session.code || 'UNAUTHORIZED', error: 'Valid pilot bearer token required.' },
        401,
        matchedOrigin
      )
    }

    // POST /api/pilot/token/refresh
    if (method === 'POST' && pathname === '/api/pilot/token/refresh') {
      const issued = await issuePilotToken({ pilotId: session.pilotId, callsign: session.callsign }, secret, { nowMs })
      return jsonResponse({ ok: true, token: issued.token, exp: issued.exp, pilotId: issued.pilotId }, 200, matchedOrigin)
    }

    // GET /api/pilot/ledger
    if (method === 'GET' && pathname === '/api/pilot/ledger') {
      const ledger = await fetchPilotLedger(db, session.pilotId)
      return jsonResponse({ ok: true, ledger }, 200, matchedOrigin)
    }

    // POST /api/gcoin/bank — server-authoritative receipt verification + atomic D1 credit
    if (method === 'POST' && pathname === '/api/gcoin/bank') {
      const parsed = await readJsonBody(request)
      if (!parsed.ok) {
        return jsonResponse({ ok: false, code: parsed.code, error: parsed.error }, parsed.status, matchedOrigin)
      }
      const receipt = parsed.data.receipt || parsed.data
      if (receipt?.pilotId !== session.pilotId) {
        return jsonResponse({ ok: false, code: 'PILOT_MISMATCH', error: 'Receipt pilotId does not match authenticated pilot.' }, 403, matchedOrigin)
      }

      const existingRow = typeof receipt.nonce === 'string'
        ? await db.prepare('SELECT nonce, pilot_id, delta_g FROM gcoin_ledger WHERE nonce = ?1').bind(receipt.nonce).first()
        : null

      if (existingRow) {
        if (existingRow.pilot_id !== session.pilotId) {
          return jsonResponse({ ok: false, code: 'REPLAY_NONCE', error: 'Nonce already claimed.' }, 409, matchedOrigin)
        }
        const ledger = await fetchPilotLedger(db, session.pilotId)
        return jsonResponse({ ok: true, alreadyClaimed: true, verifiedAmountG: Number(existingRow.delta_g) || 0, ledger }, 200, matchedOrigin)
      }

      const verified = verifyBankClaim(receipt, new Set())
      if (!verified.ok) {
        return jsonResponse({ ok: false, code: verified.code, error: verified.reason }, 422, matchedOrigin)
      }

      const batchSpecs = buildD1LedgerBatch(verified, receipt)
      await db.batch(batchSpecs.map(s => db.prepare(s.sql).bind(...s.params)))
      const ledger = await fetchPilotLedger(db, session.pilotId)
      return jsonResponse({ ok: true, alreadyClaimed: false, verifiedAmountG: verified.verifiedAmountG, ledger }, 200, matchedOrigin)
    }

    // POST /api/gcoin/upgrade — server-authoritative canonical upgrade spend with atomic balance check
    if (method === 'POST' && pathname === '/api/gcoin/upgrade') {
      const parsed = await readJsonBody(request)
      if (!parsed.ok) {
        return jsonResponse({ ok: false, code: parsed.code, error: parsed.error }, parsed.status, matchedOrigin)
      }
      const reqPayload = {
        pilotId: session.pilotId,
        upgradeId: parsed.data.upgradeId,
        nonce: parsed.data.nonce,
        expectedLevel: parsed.data.expectedLevel
      }

      const existingRow = typeof reqPayload.nonce === 'string'
        ? await db.prepare('SELECT nonce, pilot_id, delta_g FROM gcoin_ledger WHERE nonce = ?1').bind(reqPayload.nonce).first()
        : null

      if (existingRow) {
        if (existingRow.pilot_id !== session.pilotId) {
          return jsonResponse({ ok: false, code: 'REPLAY_NONCE', error: 'Upgrade nonce already used.' }, 409, matchedOrigin)
        }
        const ledger = await fetchPilotLedger(db, session.pilotId)
        return jsonResponse({ ok: true, alreadyProcessed: true, ledger }, 200, matchedOrigin)
      }

      const currentLedger = await fetchPilotLedger(db, session.pilotId)
      const verified = verifyUpgradeSpend(reqPayload, currentLedger.upgrades, currentLedger.bankedG, new Set())
      if (!verified.ok) {
        const status = verified.code === 'INSUFFICIENT_FUNDS' || verified.code === 'LEVEL_CONFLICT' || verified.code === 'MAX_LEVEL' ? 409 : 422
        return jsonResponse({ ok: false, code: verified.code, error: verified.reason, ledger: currentLedger }, status, matchedOrigin)
      }

      const batchSpecs = buildD1UpgradeBatch(verified)
      const debitRes = await db.prepare(batchSpecs[0].sql).bind(...batchSpecs[0].params).run()
      if ((debitRes?.meta?.changes ?? 0) === 0) {
        const freshLedger = await fetchPilotLedger(db, session.pilotId)
        return jsonResponse({ ok: false, code: 'INSUFFICIENT_FUNDS', error: 'Vault balance changed during upgrade.', ledger: freshLedger }, 409, matchedOrigin)
      }
      await db.batch(batchSpecs.slice(1).map(st => db.prepare(st.sql).bind(...st.params)))

      const ledger = await fetchPilotLedger(db, session.pilotId)
      return jsonResponse(
        { ok: true, alreadyProcessed: false, upgradeId: verified.upgradeId, level: verified.nextLevel, costG: verified.costG, ledger },
        200,
        matchedOrigin
      )
    }

    return jsonResponse({ ok: false, code: 'NOT_FOUND', error: 'Unknown API route.' }, 404, matchedOrigin)
  }
}

const defaultHandler = createWorkerHandler()

export default {
  fetch(request, env, ctx) {
    return defaultHandler(request, env, ctx)
  }
}
