/**
 * ARCLIGHT-NEON — Offline-First Cloud Ledger Sync Queue
 *
 * - Strictly dormant when no API base URL is configured (zero network calls on offline/file:// builds)
 * - Keeps bearer session tokens and pilot session secrets in JS memory only (never localStorage/sessionStorage)
 * - Persists only non-secret pending bank_claim & upgrade_spend items in localStorage (bounded to 32 entries)
 * - Reconciles authoritative D1 balances cleanly on reconnect with exponential backoff & idempotent replay
 */

export const SYNC_QUEUE_STORAGE_KEY = 'arclight.sync.queue.v1'
const MAX_QUEUE_ITEMS = 32
const BASE_BACKOFF_MS = 2000
const MAX_BACKOFF_MS = 60000

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function sanitizeApiBase(raw) {
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (!trimmed || trimmed.length > 256) return null
  let parsed
  try {
    parsed = new URL(trimmed)
  } catch {
    return null
  }
  const isHttps = parsed.protocol === 'https:'
  const isLocalHttp =
    parsed.protocol === 'http:' &&
    (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
  if (!isHttps && !isLocalHttp) return null
  return parsed.origin + parsed.pathname.replace(/\/+$/, '')
}

export function discoverApiBase(explicitBase = null) {
  if (explicitBase) return sanitizeApiBase(explicitBase)
  if (typeof window === 'undefined') return null
  if (window.location?.protocol === 'file:') return null
  if (typeof window.__ARCLIGHT_API_BASE__ === 'string') {
    return sanitizeApiBase(window.__ARCLIGHT_API_BASE__)
  }
  try {
    const meta = document.querySelector('meta[name="arclight-api"]')
    if (meta?.content) return sanitizeApiBase(meta.content)
  } catch {}
  try {
    const q = new URLSearchParams(window.location?.search || '').get('api')
    if (q) return sanitizeApiBase(q)
  } catch {}
  return null
}

function generateMemorySecret() {
  const bytes = new Uint8Array(24)
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes)
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256)
  }
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')
}

function readQueueFromStorage(storage) {
  if (!storage) return []
  try {
    const raw = storage.getItem(SYNC_QUEUE_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(item => item && (item.kind === 'bank_claim' || item.kind === 'upgrade_spend') && typeof item.nonce === 'string')
      .slice(-MAX_QUEUE_ITEMS)
  } catch {
    return []
  }
}

function writeQueueToStorage(storage, queue) {
  if (!storage) return
  try {
    if (!queue.length) {
      storage.removeItem(SYNC_QUEUE_STORAGE_KEY)
    } else {
      storage.setItem(SYNC_QUEUE_STORAGE_KEY, JSON.stringify(queue.slice(-MAX_QUEUE_ITEMS)))
    }
  } catch {}
}

export function createCloudSync({
  apiBase = null,
  pilotId = 'pilot_local',
  callsign = 'Vanguard',
  pilotSecret = null,
  fetchImpl = typeof fetch === 'function' ? fetch.bind(globalThis) : null,
  storage = typeof localStorage !== 'undefined' ? localStorage : null,
  onLedger = null,
  onStatusChange = null,
  now = () => Date.now()
} = {}) {
  const resolvedBase = discoverApiBase(apiBase)
  const enabled = Boolean(resolvedBase && fetchImpl)

  // Sensitive auth material lives strictly in JS closure memory — never persisted to localStorage/sessionStorage
  let bearerToken = null
  let tokenExpSec = 0
  let memorySecret = typeof pilotSecret === 'string' && pilotSecret.length >= 24
    ? pilotSecret
    : generateMemorySecret()

  let queue = readQueueFromStorage(storage)
  let syncing = false
  let failStreak = 0
  let nextRetryAt = 0
  let lastSyncedAt = null
  let lastError = null

  function emitStatus() {
    if (typeof onStatusChange === 'function') {
      onStatusChange(getStatus())
    }
  }

  function persistQueue() {
    writeQueueToStorage(storage, queue)
  }

  function getStatus() {
    return {
      enabled,
      apiBase: resolvedBase,
      authenticated: Boolean(bearerToken && tokenExpSec > Math.floor(now() / 1000) + 30),
      syncing,
      pendingCount: queue.length,
      lastSyncedAt,
      lastError
    }
  }

  async function ensureSession(forceRefresh = false) {
    if (!enabled) return false
    const nowSec = Math.floor(now() / 1000)
    if (!forceRefresh && bearerToken && tokenExpSec > nowSec + 60) return true

    const res = await fetchImpl(resolvedBase + '/api/pilot/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pilotId,
        callsign,
        pilotSecret: memorySecret
      })
    })
    const data = await res.json().catch(() => null)
    if (!res.ok || !data?.ok || typeof data.token !== 'string') {
      lastError = data?.error || 'Unable to authenticate pilot session.'
      bearerToken = null
      tokenExpSec = 0
      return false
    }
    bearerToken = data.token
    tokenExpSec = Number(data.exp) || nowSec + 3600
    lastError = null
    if (data.ledger && typeof onLedger === 'function') {
      onLedger(data.ledger)
    }
    return true
  }

  async function authorizedFetch(pathname, init = {}, retried = false) {
    const authed = await ensureSession(false)
    if (!authed) return { ok: false, status: 401, data: { error: lastError || 'Not authenticated' } }
    const headers = {
      ...(init.headers || {}),
      Authorization: 'Bearer ' + bearerToken
    }
    const res = await fetchImpl(resolvedBase + pathname, { ...init, headers })
    const data = await res.json().catch(() => null)
    if (res.status === 401 && !retried) {
      bearerToken = null
      tokenExpSec = 0
      const reAuthed = await ensureSession(true)
      if (reAuthed) return authorizedFetch(pathname, init, true)
    }
    return { ok: res.ok, status: res.status, data }
  }

  function enqueueBankClaim(receipt) {
    if (!receipt || typeof receipt.nonce !== 'string') return false
    if (queue.some(item => item.nonce === receipt.nonce)) return false
    queue.push({
      kind: 'bank_claim',
      nonce: receipt.nonce,
      payload: receipt,
      queuedAt: now()
    })
    if (queue.length > MAX_QUEUE_ITEMS) queue = queue.slice(-MAX_QUEUE_ITEMS)
    persistQueue()
    emitStatus()
    if (enabled) void flush()
    return true
  }

  function enqueueUpgradeSpend(spend) {
    if (!spend || typeof spend.nonce !== 'string' || typeof spend.upgradeId !== 'string') return false
    if (queue.some(item => item.nonce === spend.nonce)) return false
    queue.push({
      kind: 'upgrade_spend',
      nonce: spend.nonce,
      payload: {
        upgradeId: spend.upgradeId,
        expectedLevel: spend.expectedLevel,
        nonce: spend.nonce
      },
      queuedAt: now()
    })
    if (queue.length > MAX_QUEUE_ITEMS) queue = queue.slice(-MAX_QUEUE_ITEMS)
    persistQueue()
    emitStatus()
    if (enabled) void flush()
    return true
  }

  async function pullLedger() {
    if (!enabled) return { ok: false, offline: true }
    try {
      const res = await authorizedFetch('/api/pilot/ledger', { method: 'GET' })
      if (!res.ok || !res.data?.ok) {
        lastError = res.data?.error || 'Ledger fetch failed.'
        emitStatus()
        return { ok: false, status: res.status, error: lastError }
      }
      lastSyncedAt = now()
      lastError = null
      if (res.data.ledger && typeof onLedger === 'function') {
        onLedger(res.data.ledger)
      }
      emitStatus()
      return { ok: true, ledger: res.data.ledger }
    } catch {
      lastError = 'Network unavailable'
      emitStatus()
      return { ok: false, offline: true }
    }
  }

  async function flush({ force = false } = {}) {
    if (!enabled) return { ok: false, offline: true, flushed: 0, remaining: queue.length }
    if (syncing) return { ok: false, busy: true, flushed: 0, remaining: queue.length }
    if (!force && now() < nextRetryAt) {
      return { ok: false, backoff: true, flushed: 0, remaining: queue.length }
    }

    syncing = true
    emitStatus()
    let flushed = 0
    try {
      while (queue.length > 0) {
        const head = queue[0]
        const endpoint = head.kind === 'bank_claim' ? '/api/gcoin/bank' : '/api/gcoin/upgrade'
        const body = head.kind === 'bank_claim' ? { receipt: head.payload } : head.payload
        const res = await authorizedFetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        })

        if (res.ok && res.data?.ok) {
          queue.shift()
          persistQueue()
          flushed += 1
          failStreak = 0
          nextRetryAt = 0
          lastSyncedAt = now()
          lastError = null
          if (res.data.ledger && typeof onLedger === 'function') {
            onLedger(res.data.ledger)
          }
          continue
        }

        // Permanent validation / conflict rejection: drop poisoned item and reconcile authoritative ledger
        if (res.status === 400 || res.status === 403 || res.status === 409 || res.status === 422) {
          queue.shift()
          persistQueue()
          lastError = res.data?.error || 'Item rejected by authoritative ledger.'
          if (res.data?.ledger && typeof onLedger === 'function') {
            onLedger(res.data.ledger)
          }
          continue
        }

        // Transient server/network failure: retain in queue and back off
        failStreak += 1
        const delay = Math.min(MAX_BACKOFF_MS, BASE_BACKOFF_MS * Math.pow(2, Math.min(5, failStreak - 1)))
        nextRetryAt = now() + delay
        lastError = res.data?.error || `Sync deferred (${res.status})`
        break
      }
      if (queue.length === 0 && flushed === 0 && !lastSyncedAt) {
        await pullLedger()
      }
      return { ok: lastError === null, flushed, remaining: queue.length }
    } catch {
      failStreak += 1
      const delay = Math.min(MAX_BACKOFF_MS, BASE_BACKOFF_MS * Math.pow(2, Math.min(5, failStreak - 1)))
      nextRetryAt = now() + delay
      lastError = 'Offline — queued locally'
      return { ok: false, offline: true, flushed, remaining: queue.length }
    } finally {
      syncing = false
      emitStatus()
    }
  }

  let onlineHandler = null
  if (enabled && typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    onlineHandler = () => { void flush({ force: true }) }
    window.addEventListener('online', onlineHandler)
  }

  function dispose() {
    if (onlineHandler && typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('online', onlineHandler)
      onlineHandler = null
    }
    bearerToken = null
    tokenExpSec = 0
  }

  return {
    get enabled() { return enabled },
    get apiBase() { return resolvedBase },
    get pendingCount() { return queue.length },
    getStatus,
    enqueueBankClaim,
    enqueueUpgradeSpend,
    pullLedger,
    flush,
    dispose
  }
}
