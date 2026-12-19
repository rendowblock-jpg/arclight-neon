/**
 * ARCLIGHT-NEON — Web Crypto Pilot Authentication & Session Tokens
 *
 * Pure Web Crypto (crypto.subtle) implementation compatible with Cloudflare Workers
 * and Node.js 20+. Never hardcodes signing secrets; requires a server-side secret
 * injected via Worker env (wrangler secret put SESSION_SECRET).
 */

export const PILOT_ID_RE = /^[a-z0-9_-]{4,40}$/i
export const CALLSIGN_RE = /^[a-z0-9 _.-]{2,24}$/i
export const DEFAULT_TOKEN_TTL_SEC = 60 * 60 * 12 // 12 hours

const textEncoder = new TextEncoder()
const textDecoder = new TextDecoder()

function bytesToBase64Url(bytes) {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
  const b64 = typeof btoa === 'function'
    ? btoa(binary)
    : Buffer.from(bytes).toString('base64')
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function base64UrlToBytes(b64url) {
  if (typeof b64url !== 'string' || !/^[A-Za-z0-9_-]+$/.test(b64url)) return null
  const padLen = (4 - (b64url.length % 4)) % 4
  const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(padLen)
  if (typeof atob === 'function') {
    const bin = atob(b64)
    const out = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
    return out
  }
  return new Uint8Array(Buffer.from(b64, 'base64'))
}

export function timingSafeEqualBytes(a, b) {
  if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array)) return false
  if (a.length !== b.length || a.length === 0) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i]
  return diff === 0
}

export function sanitizePilotId(raw) {
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim()
  return PILOT_ID_RE.test(trimmed) ? trimmed : null
}

export function sanitizeCallsign(raw, fallback = 'Vanguard') {
  if (typeof raw !== 'string') return fallback
  const cleaned = raw.replace(/[<>\"&'\r\n\t\0]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24)
  if (cleaned.length < 2 || !CALLSIGN_RE.test(cleaned)) return fallback
  return cleaned
}

async function importHmacKey(secret) {
  if (typeof secret !== 'string' || secret.trim().length < 16) {
    throw new Error('SESSION_SECRET must be configured with at least 16 characters.')
  }
  return crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  )
}

export async function sha256Hex(input) {
  const digest = await crypto.subtle.digest('SHA-256', textEncoder.encode(String(input)))
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('')
}

export function randomTokenId(byteLen = 12) {
  const bytes = new Uint8Array(byteLen)
  crypto.getRandomValues(bytes)
  return bytesToBase64Url(bytes)
}

export async function issuePilotToken(
  { pilotId, callsign = 'Vanguard' },
  secret,
  { ttlSec = DEFAULT_TOKEN_TTL_SEC, nowMs = Date.now() } = {}
) {
  const cleanPilot = sanitizePilotId(pilotId)
  if (!cleanPilot) throw new Error('Invalid pilotId for token issuance.')
  const key = await importHmacKey(secret)
  const iat = Math.floor(nowMs / 1000)
  const exp = iat + Math.max(60, Math.min(86400 * 7, Math.floor(ttlSec)))
  const payload = {
    sub: cleanPilot,
    cs: sanitizeCallsign(callsign),
    jti: randomTokenId(12),
    iat,
    exp,
    v: 1
  }
  const encodedPayload = bytesToBase64Url(textEncoder.encode(JSON.stringify(payload)))
  const sigBuf = await crypto.subtle.sign('HMAC', key, textEncoder.encode(encodedPayload))
  const encodedSig = bytesToBase64Url(new Uint8Array(sigBuf))
  return {
    token: encodedPayload + '.' + encodedSig,
    pilotId: cleanPilot,
    callsign: payload.cs,
    exp,
    jti: payload.jti
  }
}

export async function verifyPilotToken(token, secret, { nowMs = Date.now() } = {}) {
  if (typeof token !== 'string' || token.length < 24 || token.length > 2048) {
    return { valid: false, code: 'INVALID_TOKEN' }
  }
  const dot = token.indexOf('.')
  if (dot <= 0 || dot !== token.lastIndexOf('.')) {
    return { valid: false, code: 'MALFORMED_TOKEN' }
  }
  const encodedPayload = token.slice(0, dot)
  const encodedSig = token.slice(dot + 1)
  const sigBytes = base64UrlToBytes(encodedSig)
  const payloadBytes = base64UrlToBytes(encodedPayload)
  if (!sigBytes || !payloadBytes) {
    return { valid: false, code: 'MALFORMED_TOKEN' }
  }

  let key
  try {
    key = await importHmacKey(secret)
  } catch {
    return { valid: false, code: 'SERVER_UNCONFIGURED' }
  }

  const expectedSigBuf = await crypto.subtle.sign('HMAC', key, textEncoder.encode(encodedPayload))
  const expectedSig = new Uint8Array(expectedSigBuf)
  if (!timingSafeEqualBytes(sigBytes, expectedSig)) {
    return { valid: false, code: 'BAD_SIGNATURE' }
  }

  try {
    const parsed = JSON.parse(textDecoder.decode(payloadBytes))
    const cleanPilot = sanitizePilotId(parsed?.sub)
    if (!cleanPilot || typeof parsed.exp !== 'number' || typeof parsed.jti !== 'string') {
      return { valid: false, code: 'INVALID_CLAIMS' }
    }
    const nowSec = Math.floor(nowMs / 1000)
    if (parsed.exp <= nowSec) {
      return { valid: false, code: 'TOKEN_EXPIRED' }
    }
    return {
      valid: true,
      pilotId: cleanPilot,
      callsign: sanitizeCallsign(parsed.cs),
      exp: parsed.exp,
      jti: parsed.jti
    }
  } catch {
    return { valid: false, code: 'INVALID_CLAIMS' }
  }
}

export function parseBearerToken(authHeader) {
  if (typeof authHeader !== 'string') return null
  if (!authHeader.startsWith('Bearer ')) return null
  const token = authHeader.slice(7).trim()
  return token.length > 0 ? token : null
}
