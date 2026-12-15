/**
 * ARCLIGHT-NEON Transactional Voyage Persistence Engine
 *
 * Implements the `arclight.voyage` v1 format (docs/05-CONTENT.md):
 * - Durable IndexedDB storage with automatic graceful `session-only` fallback
 *   for `file://` URLs, blocked storage, or headless Node environments.
 * - Atomic revision-checked commits (`expectedRevision`) retaining the newest
 *   3 valid generations (current + previous 2) for automatic fallback recovery.
 * - SHA-256 integrity hashing computed before opening write transactions and
 *   verified on readback (`crypto.subtle` with pure-JS FIPS 180-4 fallback).
 * - Crash-safe transactional travel/dock/file intents (`beginIntent` ->
 *   `commitIntent` -> `recover`) with permanent idempotency receipts.
 * - Multi-tab stale-writer guard and safe slot forking.
 * - Strict export/import envelopes validating byte limits (<= 4 MiB), nesting
 *   depth (<= 32), schema version, finite numbers, valid IDs, hostile property
 *   rejection (`__proto__`, `constructor`, `prototype`), and SHA-256 integrity.
 */

export const SAVE_FORMAT = 'arclight.voyage'
export const EXPORT_ENVELOPE = 'arclight.export'
export const EXPORT_ENVELOPE_VERSION = 1
export const SAVE_SCHEMA_VERSION = 1
export const MAX_SAVE_BYTES = 4 * 1024 * 1024 // 4 MiB
export const MAX_NESTING_DEPTH = 32
export const RETAINED_GENERATIONS = 3 // current + previous 2 valid generations

const MAX_ARRAY_LENGTH = 4096
const MAX_COLLECTION_ITEMS = 256
const MAX_OBJECT_KEYS = 512

const DEFAULT_DB_NAME = 'arclight-neon-voyage'
const DEFAULT_DB_VERSION = 1
const STORE_NAMES = Object.freeze(['heads', 'generations', 'intents', 'receipts', 'settings'])

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype'])
const VALID_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/
const VALID_SLOT_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/
const SHA256_HEX_RE = /^[0-9a-f]{64}$/

const ALLOWED_ANCHOR_KINDS = new Set([
  'docked', 'orbit', 'surface', 'gate', 'free', 'standoff', 'approach'
])
const ALLOWED_SIGNAL_STATES = new Set([
  'available', 'one-bearing', 'located', 'recorded', 'filed'
])
const ALLOWED_INTENT_KINDS = new Set([
  'travel', 'dock', 'undock', 'file', 'land', 'launch'
])

// ---------------------------------------------------------------------------
// Typed Persistence Errors
// ---------------------------------------------------------------------------

export class StorageError extends Error {
  constructor(code, message, details = {}) {
    super(message)
    this.name = 'StorageError'
    this.code = code
    Object.assign(this, details)
  }
}

export class RevisionConflictError extends StorageError {
  constructor(slot, expectedRevision, actualRevision) {
    super(
      'REVISION_CONFLICT',
      `Revision conflict on slot "${slot}": expected ${expectedRevision}, actual ${actualRevision}`,
      { slot, expectedRevision, actualRevision, canReload: true, canFork: true }
    )
    this.name = 'RevisionConflictError'
  }
}

export class FutureSchemaError extends StorageError {
  constructor(schema, supportedSchema = SAVE_SCHEMA_VERSION) {
    super(
      'FUTURE_SCHEMA',
      `Save schema v${schema} is newer than supported schema v${supportedSchema}`,
      { schema, supportedSchema }
    )
    this.name = 'FutureSchemaError'
  }
}

export class ValidationError extends StorageError {
  constructor(code, message, details = {}) {
    super(code, message, details)
    this.name = 'ValidationError'
  }
}

export class IntegrityError extends StorageError {
  constructor(code, message, details = {}) {
    super(code, message, details)
    this.name = 'IntegrityError'
  }
}

// ---------------------------------------------------------------------------
// UTF-8 & Pure-JS FIPS 180-4 SHA-256 (with crypto.subtle fast path)
// ---------------------------------------------------------------------------

const _encoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null

export function utf8ToBytes(str) {
  if (typeof str !== 'string') {
    throw new ValidationError('INVALID_INPUT', 'Expected UTF-8 string input')
  }
  if (_encoder) return _encoder.encode(str)
  const out = []
  for (let i = 0; i < str.length; i++) {
    let cp = str.charCodeAt(i)
    if (cp >= 0xd800 && cp <= 0xdbff && i + 1 < str.length) {
      const lo = str.charCodeAt(++i)
      cp = 0x10000 + ((cp - 0xd800) << 10) + (lo - 0xdc00)
    }
    if (cp < 0x80) out.push(cp)
    else if (cp < 0x800) out.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f))
    else if (cp < 0x10000) out.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f))
    else out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f))
  }
  return new Uint8Array(out)
}

export function utf8ByteLength(str) {
  return utf8ToBytes(str).byteLength
}

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
])

/**
 * Pure JavaScript SHA-256 (FIPS 180-4). Used as deterministic fallback when
 * Web Crypto (`crypto.subtle`) is unavailable (e.g., `file://` or plain HTTP).
 */
export function sha256HexSync(input) {
  const bytes = input instanceof Uint8Array ? input : utf8ToBytes(String(input))
  const len = bytes.length
  const bitLenHi = Math.floor((len * 8) / 0x100000000)
  const bitLenLo = (len * 8) >>> 0

  const paddedLen = Math.ceil((len + 9) / 64) * 64
  const buf = new Uint8Array(paddedLen)
  buf.set(bytes)
  buf[len] = 0x80

  const view = new DataView(buf.buffer)
  view.setUint32(paddedLen - 8, bitLenHi, false)
  view.setUint32(paddedLen - 4, bitLenLo, false)

  let h0 = 0x6a09e667
  let h1 = 0xbb67ae85
  let h2 = 0x3c6ef372
  let h3 = 0xa54ff53a
  let h4 = 0x510e527f
  let h5 = 0x9b05688c
  let h6 = 0x1f83d9ab
  let h7 = 0x5be0cd19

  const w = new Uint32Array(64)

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false)
    }
    for (let i = 16; i < 64; i++) {
      const x = w[i - 15]
      const s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3)
      const y = w[i - 2]
      const s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10)
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0
    }

    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7
    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))
      const ch = (e & f) ^ (~e & g)
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const temp2 = (S0 + maj) >>> 0

      h = g
      g = f
      f = e
      e = (d + temp1) >>> 0
      d = c
      c = b
      b = a
      a = (temp1 + temp2) >>> 0
    }

    h0 = (h0 + a) >>> 0
    h1 = (h1 + b) >>> 0
    h2 = (h2 + c) >>> 0
    h3 = (h3 + d) >>> 0
    h4 = (h4 + e) >>> 0
    h5 = (h5 + f) >>> 0
    h6 = (h6 + g) >>> 0
    h7 = (h7 + h) >>> 0
  }

  const words = [h0, h1, h2, h3, h4, h5, h6, h7]
  let hex = ''
  for (let i = 0; i < 8; i++) {
    hex += words[i].toString(16).padStart(8, '0')
  }
  return hex
}

export async function computeSha256Hex(input) {
  const bytes = input instanceof Uint8Array ? input : utf8ToBytes(String(input))
  const subtle = typeof globalThis !== 'undefined' ? globalThis.crypto?.subtle : null
  if (subtle && typeof subtle.digest === 'function') {
    try {
      const digest = await subtle.digest('SHA-256', bytes)
      const arr = new Uint8Array(digest)
      let hex = ''
      for (let i = 0; i < arr.length; i++) {
        hex += arr[i].toString(16).padStart(2, '0')
      }
      return hex
    } catch {
      // Fall back to pure-JS implementation if Web Crypto fails in restricted context.
    }
  }
  return sha256HexSync(bytes)
}

// ---------------------------------------------------------------------------
// JSON Security: Pre-Parse Depth Scan, Hostile Key Sanitization, Canonicalization
// ---------------------------------------------------------------------------

/**
 * Iterative O(n), O(1)-stack JSON nesting depth scanner.
 * Rejects deeply nested adversarial JSON BEFORE `JSON.parse` can blow the stack.
 */
export function assertJsonDepthWithinLimit(jsonText, maxDepth = MAX_NESTING_DEPTH) {
  if (typeof jsonText !== 'string') {
    throw new ValidationError('MALFORMED_JSON', 'Expected JSON string')
  }
  let depth = 0
  let inString = false
  let escaped = false
  for (let i = 0; i < jsonText.length; i++) {
    const ch = jsonText.charCodeAt(i)
    if (inString) {
      if (escaped) {
        escaped = false
      } else if (ch === 92) { // '\\'
        escaped = true
      } else if (ch === 34) { // '"'
        inString = false
      }
      continue
    }
    if (ch === 34) { // '"'
      inString = true
    } else if (ch === 123 || ch === 91) { // '{' or '['
      depth++
      if (depth > maxDepth) {
        throw new ValidationError(
          'NESTING_TOO_DEEP',
          `JSON nesting depth exceeds maximum allowed depth of ${maxDepth}`,
          { maxDepth }
        )
      }
    } else if (ch === 125 || ch === 93) { // '}' or ']'
      depth--
    }
  }
}

/**
 * Recursively inspects and clones a parsed JSON value:
 * - Rejects hostile property names (`__proto__`, `constructor`, `prototype`)
 * - Rejects nesting beyond `maxDepth`
 * - Rejects non-finite numbers (e.g., `1e309` -> `Infinity`, `NaN`)
 * - Rejects oversized arrays or object key counts
 * - Returns a clean prototype-safe clone.
 */
export function sanitizeParsedTree(value, {
  maxDepth = MAX_NESTING_DEPTH,
  maxArrayLength = MAX_ARRAY_LENGTH,
  maxObjectKeys = MAX_OBJECT_KEYS,
  rejectHostileKeys = true
} = {}, depth = 0) {
  if (depth > maxDepth) {
    throw new ValidationError(
      'NESTING_TOO_DEEP',
      `Data nesting depth exceeds maximum allowed depth of ${maxDepth}`,
      { maxDepth }
    )
  }
  if (value === null || typeof value === 'boolean' || typeof value === 'string') {
    return value
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      throw new ValidationError('NON_FINITE_NUMBER', 'Save data contains non-finite numeric value')
    }
    return Object.is(value, -0) ? 0 : value
  }
  if (Array.isArray(value)) {
    if (value.length > maxArrayLength) {
      throw new ValidationError(
        'ARRAY_TOO_LARGE',
        `Array length ${value.length} exceeds limit of ${maxArrayLength}`,
        { length: value.length, limit: maxArrayLength }
      )
    }
    const next = new Array(value.length)
    for (let i = 0; i < value.length; i++) {
      next[i] = sanitizeParsedTree(value[i], { maxDepth, maxArrayLength, maxObjectKeys, rejectHostileKeys }, depth + 1)
    }
    return next
  }
  if (typeof value === 'object') {
    const keys = Object.getOwnPropertyNames(value)
    if (keys.length > maxObjectKeys) {
      throw new ValidationError(
        'OBJECT_TOO_LARGE',
        `Object key count ${keys.length} exceeds limit of ${maxObjectKeys}`,
        { count: keys.length, limit: maxObjectKeys }
      )
    }
    const out = {}
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i]
      if (FORBIDDEN_KEYS.has(k)) {
        if (rejectHostileKeys) {
          throw new ValidationError(
            'HOSTILE_PROPERTY',
            `Forbidden property name "${k}" detected in save payload`,
            { property: k }
          )
        }
        continue
      }
      const cleaned = sanitizeParsedTree(value[k], { maxDepth, maxArrayLength, maxObjectKeys, rejectHostileKeys }, depth + 1)
      if (cleaned !== undefined) {
        Object.defineProperty(out, k, {
          value: cleaned,
          writable: true,
          enumerable: true,
          configurable: true
        })
      }
    }
    return out
  }
  throw new ValidationError('UNSUPPORTED_TYPE', `Unsupported value type "${typeof value}" in save data`)
}

/**
 * Parses a JSON string safely with strict byte size, nesting depth, and hostile-property guards.
 */
export function parseSafeJson(jsonText, options = {}) {
  const maxBytes = options.maxBytes ?? MAX_SAVE_BYTES
  const maxDepth = options.maxDepth ?? MAX_NESTING_DEPTH
  if (typeof jsonText !== 'string') {
    throw new ValidationError('MALFORMED_JSON', 'Save payload must be a JSON string')
  }
  const byteLength = utf8ByteLength(jsonText)
  if (byteLength > maxBytes) {
    throw new ValidationError(
      'SAVE_TOO_LARGE',
      `Save payload (${byteLength} bytes) exceeds limit of ${maxBytes} bytes`,
      { byteLength, maxBytes }
    )
  }
  assertJsonDepthWithinLimit(jsonText, maxDepth)

  let parsed
  try {
    parsed = JSON.parse(jsonText)
  } catch (err) {
    throw new ValidationError('MALFORMED_JSON', `Malformed JSON: ${err.message}`)
  }
  return sanitizeParsedTree(parsed, { maxDepth, rejectHostileKeys: options.rejectHostileKeys !== false })
}

/**
 * Deterministic canonical JSON serialization (recursively sorted object keys).
 */
export function canonicalJson(value) {
  if (value === null) return 'null'
  const t = typeof value
  if (t === 'boolean') return value ? 'true' : 'false'
  if (t === 'number') {
    if (!Number.isFinite(value)) {
      throw new ValidationError('NON_FINITE_NUMBER', 'Cannot serialize non-finite number')
    }
    return JSON.stringify(Object.is(value, -0) ? 0 : value)
  }
  if (t === 'string') return JSON.stringify(value)
  if (Array.isArray(value)) {
    let out = '['
    for (let i = 0; i < value.length; i++) {
      if (i > 0) out += ','
      out += canonicalJson(value[i])
    }
    return out + ']'
  }
  if (t === 'object') {
    const keys = Object.keys(value).filter(k => !FORBIDDEN_KEYS.has(k) && value[k] !== undefined).sort()
    let out = '{'
    for (let i = 0; i < keys.length; i++) {
      if (i > 0) out += ','
      out += JSON.stringify(keys[i]) + ':' + canonicalJson(value[keys[i]])
    }
    return out + '}'
  }
  throw new ValidationError('UNSUPPORTED_TYPE', `Cannot canonicalize value of type "${t}"`)
}

// ---------------------------------------------------------------------------
// Schema Validation & Pure Migrations (`arclight.voyage` v1)
// ---------------------------------------------------------------------------

function assertValidId(value, label, regex = VALID_ID_RE) {
  if (typeof value !== 'string' || !regex.test(value)) {
    throw new ValidationError('INVALID_ID', `Invalid identifier for ${label}: ${String(value).slice(0, 64)}`, { label })
  }
}

function assertOptionalFiniteVec(arr, expectedLen, label) {
  if (arr === undefined || arr === null) return undefined
  if (!Array.isArray(arr) || arr.length !== expectedLen || !arr.every(n => typeof n === 'number' && Number.isFinite(n))) {
    throw new ValidationError('INVALID_VECTOR', `${label} must be a finite ${expectedLen}-element vector`, { label })
  }
  return arr.slice()
}

function validateIdList(arr, label, { deduplicate = false } = {}) {
  if (!Array.isArray(arr)) {
    throw new ValidationError('INVALID_FIELD', `${label} must be an array`, { label })
  }
  if (arr.length > MAX_COLLECTION_ITEMS) {
    throw new ValidationError('ARRAY_TOO_LARGE', `${label} exceeds maximum of ${MAX_COLLECTION_ITEMS} entries`, { label })
  }
  const seen = new Set()
  const out = []
  for (let i = 0; i < arr.length; i++) {
    const item = arr[i]
    assertValidId(item, `${label}[${i}]`)
    if (seen.has(item)) {
      if (deduplicate) continue
      throw new ValidationError('DUPLICATE_ENTRY', `Duplicate ID "${item}" in ${label}`, { label, item })
    }
    seen.add(item)
    out.push(item)
  }
  return out
}

function copyMeasurement(out, source, field, integer = false) {
  const value = source[field]
  if (value === undefined) return
  if (!Number.isFinite(value) || value < 0 || (integer && !Number.isSafeInteger(value))) {
    throw new ValidationError('INVALID_FIELD', 'Invalid measurement: ' + field)
  }
  out[field] = value
}

function validateSignals(signals) {
  if (!signals || typeof signals !== 'object' || Array.isArray(signals)) {
    throw new ValidationError('INVALID_FIELD', 'signals must be an object map')
  }
  const keys = Object.keys(signals)
  if (keys.length > MAX_COLLECTION_ITEMS) {
    throw new ValidationError('OBJECT_TOO_LARGE', 'signals map exceeds maximum allowed entries')
  }
  const out = {}
  for (const sigId of keys) {
    assertValidId(sigId, `signals.${sigId}`)
    const entry = signals[sigId]
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      throw new ValidationError('INVALID_FIELD', `signals.${sigId} must be an object`)
    }
    if (typeof entry.state !== 'string' || !ALLOWED_SIGNAL_STATES.has(entry.state)) {
      throw new ValidationError('INVALID_SIGNAL_STATE', `Invalid signal state "${entry.state}" for ${sigId}`, { sigId })
    }
    const clean = { state: entry.state }
    if (entry.bearings !== undefined) {
      if (!Array.isArray(entry.bearings) || entry.bearings.length > 32) {
        throw new ValidationError('INVALID_FIELD', `signals.${sigId}.bearings must be an array of <= 32 items`)
      }
      clean.bearings = entry.bearings.map((b, idx) => {
        if (!b || typeof b !== 'object' || Array.isArray(b)) {
          throw new ValidationError('INVALID_FIELD', `signals.${sigId}.bearings[${idx}] must be an object`)
        }
        const bearing = {
          origin: assertOptionalFiniteVec(b.origin, 3, `signals.${sigId}.bearings[${idx}].origin`),
          dir: assertOptionalFiniteVec(b.dir, 3, `signals.${sigId}.bearings[${idx}].dir`)
        }
        if (!bearing.origin || !bearing.dir) {
          throw new ValidationError('INVALID_FIELD', `signals.${sigId}.bearings[${idx}] requires origin and dir`)
        }
        if (b.tick !== undefined) {
          if (!Number.isInteger(b.tick) || b.tick < 0) {
            throw new ValidationError('INVALID_FIELD', `signals.${sigId}.bearings[${idx}].tick must be a non-negative integer`)
          }
          bearing.tick = b.tick
        }
        if (b.uncertaintyM !== undefined) {
          if (typeof b.uncertaintyM !== 'number' || !Number.isFinite(b.uncertaintyM) || b.uncertaintyM < 0) {
            throw new ValidationError('INVALID_FIELD', `signals.${sigId}.bearings[${idx}].uncertaintyM must be non-negative`)
          }
          bearing.uncertaintyM = b.uncertaintyM
        }
        if (b.frame !== undefined) {
          assertValidId(b.frame, 'bearing.frame')
          bearing.frame = b.frame
        }
        copyMeasurement(bearing, b, 'timeSec')
        return bearing
      })
    }
    if (entry.fix !== undefined) {
      // Older voyages store just the point. New surveys include local-frame geometry.
      if (Array.isArray(entry.fix)) {
        clean.fix = assertOptionalFiniteVec(entry.fix, 3, `signals.${sigId}.fix`)
      } else {
        const fix = entry.fix
        const point = assertOptionalFiniteVec(fix?.point, 3, 'fix.point')
        if (!point) throw new ValidationError('INVALID_VECTOR', 'A survey fix requires a point')
        assertValidId(fix.frame, 'fix.frame')
        clean.fix = { point, frame: fix.frame }
        for (const key of ['residualM', 'angleDeg', 'baselineM', 's', 't', 'uncertaintyM']) {
          copyMeasurement(clean.fix, fix, key)
        }
        copyMeasurement(clean.fix, fix, 'tick', true)
      }
    }
    copyMeasurement(clean, entry, 'inspectionArcRad')
    copyMeasurement(clean, entry, 'filedTick', true)
    for (const key of ['receiptId', 'filedAtStation']) {
      if (entry[key] === undefined) continue
      assertValidId(entry[key], key)
      clean[key] = entry[key]
    }
    if (entry.standoffPos !== undefined) clean.standoffPos = assertOptionalFiniteVec(entry.standoffPos, 3, 'standoffPos')
    if (entry.inspection !== undefined) {
      if (typeof entry.inspection !== 'number' || !Number.isFinite(entry.inspection) || entry.inspection < 0 || entry.inspection > 1) {
        throw new ValidationError('INVALID_FIELD', `signals.${sigId}.inspection must be in [0, 1]`)
      }
      clean.inspection = entry.inspection
    }
    if (entry.receipt !== undefined) {
      assertValidId(entry.receipt, `signals.${sigId}.receipt`)
      clean.receipt = entry.receipt
    }
    out[sigId] = clean
  }
  return out
}

function validateFlightRibbon(ribbon) {
  if (ribbon === undefined) return undefined
  if (!Array.isArray(ribbon)) {
    throw new ValidationError('INVALID_FIELD', 'flightRibbon must be an array')
  }
  if (ribbon.length > MAX_ARRAY_LENGTH) {
    throw new ValidationError('ARRAY_TOO_LARGE', `flightRibbon exceeds ${MAX_ARRAY_LENGTH} samples`)
  }
  return ribbon.map((pt, i) => {
    if (!pt || typeof pt !== 'object' || Array.isArray(pt)) {
      throw new ValidationError('INVALID_FIELD', `flightRibbon[${i}] must be an object`)
    }
    assertValidId(pt.sector, `flightRibbon[${i}].sector`)
    const pos = assertOptionalFiniteVec(pt.pos, 3, `flightRibbon[${i}].pos`)
    if (!pos) throw new ValidationError('INVALID_FIELD', `flightRibbon[${i}].pos is required`)
    if (typeof pt.t !== 'number' || !Number.isFinite(pt.t) || pt.t < 0) {
      throw new ValidationError('INVALID_FIELD', `flightRibbon[${i}].t must be a non-negative finite number`)
    }
    const sample = { sector: pt.sector, t: pt.t, pos }
    copyMeasurement(sample, pt, 'tick', true)
    if (pt.q !== undefined) sample.q = assertOptionalFiniteVec(pt.q, 4, `flightRibbon[${i}].q`)
    return sample
  })
}

/**
 * Validates and normalizes an `arclight.voyage` v1 state object.
 */
export function validateVoyageState(rawState, options = {}) {
  const clean = sanitizeParsedTree(rawState, { rejectHostileKeys: true })
  if (!clean || typeof clean !== 'object' || Array.isArray(clean)) {
    throw new ValidationError('INVALID_STATE', 'Voyage state must be an object')
  }

  if (clean.format !== SAVE_FORMAT) {
    throw new ValidationError('INVALID_FORMAT', `Unsupported voyage format "${clean.format}"`, { format: clean.format })
  }

  if (typeof clean.schema !== 'number' || !Number.isInteger(clean.schema) || clean.schema < 1) {
    throw new ValidationError('INVALID_SCHEMA', `Invalid schema version "${clean.schema}"`, { schema: clean.schema })
  }
  if (clean.schema > SAVE_SCHEMA_VERSION) {
    throw new FutureSchemaError(clean.schema, SAVE_SCHEMA_VERSION)
  }

  assertValidId(clean.content, 'content')
  if (!Number.isInteger(clean.generator) || clean.generator < 1) {
    throw new ValidationError('INVALID_FIELD', 'generator must be a positive integer')
  }
  assertValidId(clean.slot, 'slot', VALID_SLOT_RE)
  if (!Number.isInteger(clean.revision) || clean.revision < 0) {
    throw new ValidationError('INVALID_FIELD', 'revision must be a non-negative integer')
  }
  if (!Number.isInteger(clean.worldTick) || clean.worldTick < 0) {
    throw new ValidationError('INVALID_FIELD', 'worldTick must be a non-negative integer')
  }

  // Validate anchor
  if (!clean.anchor || typeof clean.anchor !== 'object' || Array.isArray(clean.anchor)) {
    throw new ValidationError('INVALID_ANCHOR', 'anchor must be an object')
  }
  assertValidId(clean.anchor.id, 'anchor.id')
  if (typeof clean.anchor.kind !== 'string' || !ALLOWED_ANCHOR_KINDS.has(clean.anchor.kind)) {
    throw new ValidationError('INVALID_ANCHOR', `Invalid anchor kind "${clean.anchor.kind}"`)
  }
  assertValidId(clean.anchor.sector, 'anchor.sector')
  if (options.validSectors && !options.validSectors.has(clean.anchor.sector)) {
    throw new ValidationError('UNKNOWN_SECTOR', `Unknown sector "${clean.anchor.sector}"`)
  }
  const anchor = {
    id: clean.anchor.id,
    kind: clean.anchor.kind,
    sector: clean.anchor.sector
  }
  if (clean.anchor.pos !== undefined) anchor.pos = assertOptionalFiniteVec(clean.anchor.pos, 3, 'anchor.pos')
  if (clean.anchor.vel !== undefined) anchor.vel = assertOptionalFiniteVec(clean.anchor.vel, 3, 'anchor.vel')
  if (clean.anchor.q !== undefined) anchor.q = assertOptionalFiniteVec(clean.anchor.q, 4, 'anchor.q')

  // Validate vessel
  if (!clean.vessel || typeof clean.vessel !== 'object' || Array.isArray(clean.vessel)) {
    throw new ValidationError('INVALID_VESSEL', 'vessel must be an object')
  }
  assertValidId(clean.vessel.hull, 'vessel.hull')
  if (typeof clean.vessel.charge !== 'number' || !Number.isFinite(clean.vessel.charge) || clean.vessel.charge < 0 || clean.vessel.charge > 1) {
    throw new ValidationError('INVALID_VESSEL', 'vessel.charge must be a finite number in [0, 1]')
  }
  if (typeof clean.vessel.assist !== 'boolean') {
    throw new ValidationError('INVALID_VESSEL', 'vessel.assist must be a boolean')
  }
  const vessel = {
    hull: clean.vessel.hull,
    charge: clean.vessel.charge,
    assist: clean.vessel.assist
  }
  if (clean.vessel.jumps !== undefined) {
    if (!Number.isInteger(clean.vessel.jumps) || clean.vessel.jumps < 0) {
      throw new ValidationError('INVALID_VESSEL', 'vessel.jumps must be a non-negative integer')
    }
    vessel.jumps = clean.vessel.jumps
  }
  if (clean.vessel.targetId !== undefined && clean.vessel.targetId !== null) {
    assertValidId(clean.vessel.targetId, 'vessel.targetId')
    vessel.targetId = clean.vessel.targetId
  }
  if (clean.vessel.pos !== undefined) vessel.pos = assertOptionalFiniteVec(clean.vessel.pos, 3, 'vessel.pos')
  if (clean.vessel.vel !== undefined) vessel.vel = assertOptionalFiniteVec(clean.vessel.vel, 3, 'vessel.vel')
  if (clean.vessel.q !== undefined) vessel.q = assertOptionalFiniteVec(clean.vessel.q, 4, 'vessel.q')

  const deduplicate = Boolean(options.deduplicateLists)
  const normalized = {
    format: SAVE_FORMAT,
    schema: SAVE_SCHEMA_VERSION,
    content: clean.content,
    generator: clean.generator,
    slot: clean.slot,
    revision: clean.revision,
    worldTick: clean.worldTick,
    anchor,
    vessel,
    signals: validateSignals(clean.signals ?? {}),
    receipts: validateIdList(clean.receipts ?? [], 'receipts', { deduplicate }),
    deltas: validateIdList(clean.deltas ?? [], 'deltas', { deduplicate }),
    hints: validateIdList(clean.hints ?? [], 'hints', { deduplicate })
  }

  if (clean.flightRibbon !== undefined) {
    normalized.flightRibbon = validateFlightRibbon(clean.flightRibbon)
  }
  if (clean.finale !== undefined) {
    const { mainCompleted, alternateCompleted } = clean.finale || {}
    if (typeof mainCompleted !== 'boolean' || typeof alternateCompleted !== 'boolean') {
      throw new ValidationError('INVALID_FIELD', 'Invalid finale flags')
    }
    normalized.finale = { mainCompleted, alternateCompleted }
  }

  return normalized
}

/**
 * Creates a clean default `arclight.voyage` v1 state object.
 */
export function createInitialVoyageState(overrides = {}) {
  return validateVoyageState({
    format: SAVE_FORMAT,
    schema: SAVE_SCHEMA_VERSION,
    content: 'kr-slice.1',
    generator: 1,
    slot: 'pilot-01',
    revision: 0,
    worldTick: 0,
    anchor: { id: 'kepler.spawn', kind: 'free', sector: 'kepler', pos: [0, 0, 0] },
    vessel: { hull: 'arclight-07', charge: 1, assist: true, jumps: 0 },
    signals: {},
    receipts: [],
    deltas: [],
    hints: [],
    ...overrides
  })
}

/**
 * Pure one-version migration runner.
 * Refuses future schemas gracefully; never mutates the input object.
 */
export function migrateVoyage(rawVoyage, { migrations = new Map(), targetVersion = SAVE_SCHEMA_VERSION } = {}) {
  const clean = sanitizeParsedTree(rawVoyage, { rejectHostileKeys: true })
  if (!clean || typeof clean !== 'object' || Array.isArray(clean)) {
    throw new ValidationError('INVALID_STATE', 'Migration input must be an object')
  }
  if (typeof clean.schema !== 'number' || !Number.isInteger(clean.schema) || clean.schema < 0) {
    throw new ValidationError('INVALID_SCHEMA', `Invalid schema version "${clean.schema}"`)
  }
  if (clean.schema > targetVersion) {
    throw new FutureSchemaError(clean.schema, targetVersion)
  }
  let current = clean
  let version = clean.schema
  while (version < targetVersion) {
    const step = migrations instanceof Map ? migrations.get(version) : migrations?.[version]
    if (typeof step !== 'function') {
      throw new ValidationError(
        'MIGRATION_MISSING',
        `No migration step registered from schema v${version} to v${version + 1}`,
        { fromVersion: version, toVersion: version + 1 }
      )
    }
    const next = sanitizeParsedTree(step(structuredClone(current)), { rejectHostileKeys: true })
    if (!next || typeof next !== 'object' || next.schema !== version + 1) {
      throw new ValidationError(
        'MIGRATION_INVALID',
        `Migration step v${version} -> v${version + 1} returned invalid schema`,
        { fromVersion: version, toVersion: version + 1 }
      )
    }
    current = next
    version++
  }
  return validateVoyageState(current)
}

// ---------------------------------------------------------------------------
// Storage Adapters: MemoryStorageAdapter & IndexedDBStorageAdapter
// ---------------------------------------------------------------------------

/**
 * In-memory atomic transactional adapter.
 * Used for Node unit tests, multi-tab simulation, and graceful `file://`
 * / blocked-storage session-only fallback.
 */
export class MemoryStorageAdapter {
  constructor(options = {}) {
    this.mode = options.mode || 'durable'
    this.reason = options.reason || 'memory-adapter'
    this.stores = new Map()
    for (const name of STORE_NAMES) this.stores.set(name, new Map())
    this.closed = false
    this._failNextTx = null
  }

  async open() {
    this.closed = false
  }

  async close() {
    this.closed = true
  }

  /**
   * Test helper: force the next readwrite transaction to throw after staged writes
   * (proving atomic rollback on crash / quota failure).
   */
  injectNextWriteFailure(error) {
    this._failNextTx = error || new StorageError('INJECTED_CRASH', 'Simulated write interruption')
  }

  /**
   * Test helper: inspect or mutate a raw stored record (e.g., simulate bit-rot).
   */
  getRaw(storeName, key) {
    const map = this.stores.get(storeName)
    return map ? map.get(key) : undefined
  }

  setRaw(storeName, key, value) {
    const map = this.stores.get(storeName)
    if (!map) throw new Error(`Unknown store: ${storeName}`)
    map.set(key, value)
  }

  deleteRaw(storeName, key) {
    const map = this.stores.get(storeName)
    if (map) map.delete(key)
  }

  async runTransaction(storeNames, mode, fn) {
    if (this.closed) {
      throw new StorageError('ADAPTER_CLOSED', 'Storage adapter is closed')
    }
    const allowed = new Set(storeNames)
    // Snapshot stores for atomic rollback on failure during readwrite
    const backups = new Map()
    if (mode === 'readwrite') {
      for (const name of allowed) {
        const src = this.stores.get(name)
        const copy = new Map()
        for (const [k, v] of src.entries()) copy.set(k, structuredClone(v))
        backups.set(name, copy)
      }
    }

    const tx = {
      get: async (storeName, key) => {
        if (!allowed.has(storeName)) throw new Error(`Store "${storeName}" not in transaction`)
        const val = this.stores.get(storeName).get(key)
        return val === undefined ? undefined : structuredClone(val)
      },
      put: async (storeName, record, keyOverride) => {
        if (mode !== 'readwrite') throw new Error('Cannot write in readonly transaction')
        if (!allowed.has(storeName)) throw new Error(`Store "${storeName}" not in transaction`)
        const key = keyOverride ?? recordKey(storeName, record)
        this.stores.get(storeName).set(key, structuredClone(record))
      },
      delete: async (storeName, key) => {
        if (mode !== 'readwrite') throw new Error('Cannot delete in readonly transaction')
        if (!allowed.has(storeName)) throw new Error(`Store "${storeName}" not in transaction`)
        this.stores.get(storeName).delete(key)
      },
      getAll: async (storeName) => {
        if (!allowed.has(storeName)) throw new Error(`Store "${storeName}" not in transaction`)
        return Array.from(this.stores.get(storeName).values(), v => structuredClone(v))
      }
    }

    try {
      const result = await fn(tx)
      if (mode === 'readwrite' && this._failNextTx) {
        const err = this._failNextTx
        this._failNextTx = null
        throw err
      }
      return result
    } catch (err) {
      if (mode === 'readwrite') {
        for (const [name, snap] of backups.entries()) {
          this.stores.set(name, snap)
        }
      }
      throw err
    }
  }
}

function recordKey(storeName, record) {
  if (storeName === 'heads' || storeName === 'intents') return record.slot
  return record.key
}

/**
 * Browser IndexedDB transactional storage adapter.
 * Every operation inside `runTransaction` uses native IDBRequest promises
 * without non-IDB microtask delays so IndexedDB transactions stay open
 * and commit atomically.
 */
export class IndexedDBStorageAdapter {
  constructor(options = {}) {
    this.dbName = options.dbName || DEFAULT_DB_NAME
    this.dbVersion = options.dbVersion || DEFAULT_DB_VERSION
    this.idb = options.indexedDB || (typeof globalThis !== 'undefined' ? globalThis.indexedDB : null)
    this.mode = 'durable'
    this.reason = 'indexeddb'
    this.db = null
  }

  async open() {
    if (this.db) return
    if (!this.idb || typeof this.idb.open !== 'function') {
      throw new StorageError('IDB_UNAVAILABLE', 'IndexedDB is not available in this environment')
    }
    this.db = await new Promise((resolve, reject) => {
      let req
      try {
        req = this.idb.open(this.dbName, this.dbVersion)
      } catch (err) {
        reject(new StorageError('STORAGE_BLOCKED', `IndexedDB open failed: ${err.message}`))
        return
      }
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains('heads')) db.createObjectStore('heads', { keyPath: 'slot' })
        if (!db.objectStoreNames.contains('generations')) db.createObjectStore('generations', { keyPath: 'key' })
        if (!db.objectStoreNames.contains('intents')) db.createObjectStore('intents', { keyPath: 'slot' })
        if (!db.objectStoreNames.contains('receipts')) db.createObjectStore('receipts', { keyPath: 'key' })
        if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', { keyPath: 'key' })
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(new StorageError('STORAGE_BLOCKED', req.error?.message || 'IndexedDB open error'))
      req.onblocked = () => reject(new StorageError('STORAGE_BLOCKED', 'IndexedDB upgrade blocked by another tab'))
    })
  }

  async close() {
    if (this.db) {
      this.db.close()
      this.db = null
    }
  }

  async runTransaction(storeNames, mode, fn) {
    if (!this.db) await this.open()
    return await new Promise((resolve, reject) => {
      let tx
      try {
        tx = this.db.transaction(storeNames, mode)
      } catch (err) {
        reject(new StorageError('TX_OPEN_FAILED', err.message))
        return
      }

      let fnResult
      let fnError = null
      let settled = false

      const wrapReq = req => new Promise((res, rej) => {
        req.onsuccess = () => res(req.result)
        req.onerror = () => rej(req.error || new Error('IndexedDB request failed'))
      })

      const api = {
        get: (storeName, key) => wrapReq(tx.objectStore(storeName).get(key)),
        put: (storeName, record) => wrapReq(tx.objectStore(storeName).put(record)),
        delete: (storeName, key) => wrapReq(tx.objectStore(storeName).delete(key)),
        getAll: (storeName) => wrapReq(tx.objectStore(storeName).getAll())
      }

      tx.oncomplete = () => {
        if (settled) return
        settled = true
        if (fnError) reject(fnError)
        else resolve(fnResult)
      }
      tx.onabort = () => {
        if (settled) return
        settled = true
        reject(fnError || new StorageError('TX_ABORTED', tx.error?.message || 'IndexedDB transaction aborted'))
      }
      tx.onerror = () => {
        if (settled) return
        settled = true
        reject(fnError || new StorageError('TX_ERROR', tx.error?.message || 'IndexedDB transaction error'))
      }

      Promise.resolve()
        .then(() => fn(api))
        .then(res => {
          fnResult = res
        })
        .catch(err => {
          fnError = err
          try { tx.abort() } catch { /* ignore if already finished */ }
        })
    })
  }
}

// ---------------------------------------------------------------------------
// VoyageStore
// ---------------------------------------------------------------------------

function makeWriterId() {
  return `w-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function generationKey(slot, revision) {
  return `${slot}:${revision}`
}

function receiptKey(slot, intentId) {
  return `${slot}:${intentId}`
}

export class VoyageStore {
  /**
   * @param {object} [options]
   * @param {MemoryStorageAdapter|IndexedDBStorageAdapter} [options.adapter]
   * @param {string} [options.defaultSlot='pilot-01']
   * @param {string} [options.dbName]
   * @param {string} [options.protocol] Override `location.protocol` (useful for tests)
   * @param {object} [options.indexedDB] Override `globalThis.indexedDB`
   * @param {Map<number, Function>} [options.migrations] Registered schema migration steps
   * @param {Set<string>} [options.validSectors] Optional whitelist of valid sector IDs
   * @param {Function} [options.onStatusChange] Callback `({ status, mode, reason, slot, revision })`
   */
  constructor(options = {}) {
    this.defaultSlot = options.defaultSlot || 'pilot-01'
    this.dbName = options.dbName || DEFAULT_DB_NAME
    this.writerId = options.writerId || makeWriterId()
    this.migrations = options.migrations || new Map()
    this.validSectors = options.validSectors || null
    this.onStatusChange = typeof options.onStatusChange === 'function' ? options.onStatusChange : null

    this._customAdapter = options.adapter || null
    this._protocolOverride = options.protocol ?? null
    this._idbOverride = options.indexedDB ?? null
    this._allowFileIndexedDB = Boolean(options.allowFileIndexedDB)

    this.adapter = null
    this.mode = 'session-only'
    this.persistenceReason = 'uninitialized'
    this.status = 'idle'
    this._initialized = false
    this._knownRevisions = new Map()
  }

  get persistenceMode() {
    return this.mode
  }

  _emitStatus(status, extra = {}) {
    this.status = status
    if (this.onStatusChange) {
      this.onStatusChange({
        status,
        mode: this.mode,
        reason: this.persistenceReason,
        ...extra
      })
    }
  }

  async init() {
    if (this._initialized && this.adapter) return { mode: this.mode, reason: this.persistenceReason }

    if (this._customAdapter) {
      this.adapter = this._customAdapter
      await this.adapter.open()
      this.mode = this.adapter.mode || 'durable'
      this.persistenceReason = this.adapter.reason || 'custom-adapter'
      this._initialized = true
      this._emitStatus(this.mode === 'session-only' ? 'temporary' : 'idle')
      return { mode: this.mode, reason: this.persistenceReason }
    }

    const protocol = this._protocolOverride !== null
      ? this._protocolOverride
      : (typeof globalThis !== 'undefined' && globalThis.location ? globalThis.location.protocol : '')

    if (protocol === 'file:' && !this._allowFileIndexedDB) {
      this.adapter = new MemoryStorageAdapter({ mode: 'session-only', reason: 'file-protocol' })
      await this.adapter.open()
      this.mode = 'session-only'
      this.persistenceReason = 'file-protocol'
      this._initialized = true
      this._emitStatus('temporary')
      return { mode: this.mode, reason: this.persistenceReason }
    }

    const idb = this._idbOverride !== null
      ? this._idbOverride
      : (typeof globalThis !== 'undefined' ? globalThis.indexedDB : null)

    if (!idb) {
      this.adapter = new MemoryStorageAdapter({ mode: 'session-only', reason: 'indexeddb-unavailable' })
      await this.adapter.open()
      this.mode = 'session-only'
      this.persistenceReason = 'indexeddb-unavailable'
      this._initialized = true
      this._emitStatus('temporary')
      return { mode: this.mode, reason: this.persistenceReason }
    }

    const idbAdapter = new IndexedDBStorageAdapter({ dbName: this.dbName, indexedDB: idb })
    try {
      await idbAdapter.open()
      this.adapter = idbAdapter
      this.mode = 'durable'
      this.persistenceReason = 'indexeddb'
      this._initialized = true
      this._emitStatus('idle')
    } catch {
      // Blocked storage / private mode / quota error -> graceful session-only fallback
      this.adapter = new MemoryStorageAdapter({ mode: 'session-only', reason: 'storage-blocked' })
      await this.adapter.open()
      this.mode = 'session-only'
      this.persistenceReason = 'storage-blocked'
      this._initialized = true
      this._emitStatus('temporary')
    }

    return { mode: this.mode, reason: this.persistenceReason }
  }

  async close() {
    if (this.adapter) await this.adapter.close()
    this._initialized = false
  }

  /**
   * Returns the latest revision known by this tab/instance for `slot` (or 0 if unseen).
   */
  getKnownRevision(slot = this.defaultSlot) {
    return this._knownRevisions.get(slot) ?? 0
  }

  /**
   * Lists all saved slots with their current head revision and metadata.
   */
  async listSlots() {
    await this.init()
    const heads = await this.adapter.runTransaction(['heads'], 'readonly', tx => tx.getAll('heads'))
    return heads
      .map(h => ({
        slot: h.slot,
        headRevision: h.headRevision,
        generations: Array.isArray(h.generations) ? h.generations.slice() : [],
        updatedAt: h.updatedAt
      }))
      .sort((a, b) => a.slot.localeCompare(b.slot))
  }

  /**
   * Prepares, validates, serializes, and hashes a candidate generation BEFORE opening any transaction.
   */
  async _prepareGeneration(slot, stateInput, revision, options = {}) {
    assertValidId(slot, 'slot', VALID_SLOT_RE)
    const candidate = validateVoyageState(
      {
        ...stateInput,
        format: SAVE_FORMAT,
        schema: SAVE_SCHEMA_VERSION,
        slot,
        revision
      },
      {
        validSectors: this.validSectors,
        deduplicateLists: Boolean(options.deduplicateLists)
      }
    )
    const payloadJson = canonicalJson(candidate)
    const byteLength = utf8ByteLength(payloadJson)
    if (byteLength > MAX_SAVE_BYTES) {
      throw new ValidationError(
        'SAVE_TOO_LARGE',
        `Serialized voyage (${byteLength} bytes) exceeds limit of ${MAX_SAVE_BYTES} bytes`,
        { byteLength, maxBytes: MAX_SAVE_BYTES }
      )
    }
    const sha256 = await computeSha256Hex(payloadJson)
    return { state: candidate, payloadJson, byteLength, sha256 }
  }

  /**
   * Verifies a stored generation record against its SHA-256 checksum and v1 schema.
   */
  async _verifyGenerationRecord(slot, expectedRev, record) {
    if (!record || typeof record.payloadJson !== 'string' || typeof record.sha256 !== 'string') {
      return { ok: false, reason: 'missing-record' }
    }
    if (!SHA256_HEX_RE.test(record.sha256)) {
      return { ok: false, reason: 'invalid-checksum-format' }
    }
    const computed = await computeSha256Hex(record.payloadJson)
    if (computed !== record.sha256) {
      return { ok: false, reason: 'checksum-mismatch', expected: record.sha256, actual: computed }
    }
    try {
      const parsed = parseSafeJson(record.payloadJson, { maxBytes: MAX_SAVE_BYTES, maxDepth: MAX_NESTING_DEPTH })
      const state = validateVoyageState(parsed, { validSectors: this.validSectors })
      if (state.slot !== slot || state.revision !== expectedRev) {
        return { ok: false, reason: 'metadata-mismatch' }
      }
      return { ok: true, state, sha256: computed, byteLength: record.byteLength ?? utf8ByteLength(record.payloadJson) }
    } catch (err) {
      return { ok: false, reason: err.code || 'validation-failed', message: err.message }
    }
  }

  /**
   * Atomically saves a new immutable generation and advances the head pointer.
   * - Checks `expectedRevision` inside the readwrite transaction (multi-tab guard).
   * - Retains current + previous 2 valid generations (`RETAINED_GENERATIONS = 3`).
   * - Reads back and verifies SHA-256 before reporting success.
   */
  async save(slot, stateInput, options = {}) {
    await this.init()
    const targetSlot = slot || stateInput?.slot || this.defaultSlot
    assertValidId(targetSlot, 'slot', VALID_SLOT_RE)

    const expectedRevision = options.expectedRevision !== undefined
      ? options.expectedRevision
      : this.getKnownRevision(targetSlot)

    if (!Number.isInteger(expectedRevision) || expectedRevision < 0) {
      throw new ValidationError('INVALID_REVISION', 'expectedRevision must be a non-negative integer')
    }

    const nextRevision = expectedRevision + 1
    this._emitStatus('pending', { slot: targetSlot, revision: nextRevision })

    let prepared
    try {
      prepared = await this._prepareGeneration(targetSlot, stateInput, nextRevision, options)
    } catch (err) {
      this._emitStatus('failed', { slot: targetSlot, error: err.code })
      throw err
    }

    const savedAt = new Date().toISOString()
    const genRecord = {
      key: generationKey(targetSlot, nextRevision),
      slot: targetSlot,
      revision: nextRevision,
      sha256: prepared.sha256,
      payloadJson: prepared.payloadJson,
      byteLength: prepared.byteLength,
      savedAt
    }

    try {
      await this.adapter.runTransaction(['heads', 'generations'], 'readwrite', async tx => {
        const head = await tx.get('heads', targetSlot)
        const actualRev = head ? head.headRevision : 0
        if (actualRev !== expectedRevision) {
          throw new RevisionConflictError(targetSlot, expectedRevision, actualRev)
        }

        await tx.put('generations', genRecord)

        const prevGens = Array.isArray(head?.generations) ? head.generations : []
        const merged = [nextRevision, ...prevGens.filter(r => r !== nextRevision)].sort((a, b) => b - a)
        const retained = merged.slice(0, RETAINED_GENERATIONS)
        const pruned = merged.slice(RETAINED_GENERATIONS)

        for (const oldRev of pruned) {
          await tx.delete('generations', generationKey(targetSlot, oldRev))
        }

        await tx.put('heads', {
          slot: targetSlot,
          headRevision: nextRevision,
          generations: retained,
          updatedAt: savedAt,
          writerId: this.writerId
        })
      })
    } catch (err) {
      this._emitStatus('failed', { slot: targetSlot, error: err.code })
      throw err
    }

    // Readback verification before reporting success (docs/05-CONTENT.md).
    const readback = await this.adapter.runTransaction(['generations'], 'readonly', tx =>
      tx.get('generations', generationKey(targetSlot, nextRevision))
    )
    const verified = await this._verifyGenerationRecord(targetSlot, nextRevision, readback)
    if (!verified.ok || verified.sha256 !== prepared.sha256) {
      this._emitStatus('failed', { slot: targetSlot, error: 'READBACK_FAILED' })
      throw new IntegrityError(
        'READBACK_FAILED',
        `Post-commit readback verification failed for ${targetSlot} rev ${nextRevision}`,
        { slot: targetSlot, revision: nextRevision, reason: verified.reason }
      )
    }

    this._knownRevisions.set(targetSlot, nextRevision)
    this._emitStatus(this.mode === 'session-only' ? 'temporary' : 'saved', {
      slot: targetSlot,
      revision: nextRevision
    })

    return {
      ok: true,
      slot: targetSlot,
      revision: nextRevision,
      sha256: verified.sha256,
      byteLength: verified.byteLength,
      state: verified.state,
      mode: this.mode
    }
  }

  /**
   * Loads the latest valid generation for `slot`, automatically falling back
   * across up to 2 prior retained generations if newer ones are corrupted.
   * Never auto-wipes if all retained generations are corrupted.
   */
  async load(slot = this.defaultSlot) {
    await this.init()
    assertValidId(slot, 'slot', VALID_SLOT_RE)

    const { head, records } = await this.adapter.runTransaction(['heads', 'generations'], 'readonly', async tx => {
      const h = await tx.get('heads', slot)
      if (!h) return { head: null, records: [] }
      const revs = Array.isArray(h.generations) && h.generations.length
        ? [...h.generations].sort((a, b) => b - a)
        : [h.headRevision]
      const recs = []
      for (const r of revs) {
        const rec = await tx.get('generations', generationKey(slot, r))
        recs.push({ revision: r, record: rec })
      }
      return { head: h, records: recs }
    })

    if (!head) {
      this._knownRevisions.set(slot, 0)
      return null
    }

    const droppedRevisions = []
    const corruptedReasons = []

    for (const { revision, record } of records) {
      const check = await this._verifyGenerationRecord(slot, revision, record)
      if (check.ok) {
        // Track head.headRevision so subsequent saves advance strictly monotonically
        // even if we fell back from a corrupted head revision.
        this._knownRevisions.set(slot, head.headRevision)
        return {
          slot,
          revision,
          headRevision: head.headRevision,
          sha256: check.sha256,
          byteLength: check.byteLength,
          state: check.state,
          recovered: droppedRevisions.length > 0,
          droppedRevisions,
          corruptedReasons,
          mode: this.mode
        }
      }
      droppedRevisions.push(revision)
      corruptedReasons.push({ revision, reason: check.reason, message: check.message })
    }

    // Never auto-wipe; leave evidence intact for backup import or user-confirmed reset.
    throw new IntegrityError(
      'ALL_GENERATIONS_CORRUPTED',
      `All ${records.length} retained generations for slot "${slot}" failed integrity checks`,
      { slot, headRevision: head.headRevision, droppedRevisions, corruptedReasons }
    )
  }

  /**
   * Forks an existing valid slot (or explicit state) into a new independent slot.
   * Supports multi-tab conflict resolution ("Reload latest or Fork").
   */
  async forkSlot(sourceSlotOrState, newSlot) {
    await this.init()
    assertValidId(newSlot, 'newSlot', VALID_SLOT_RE)

    let sourceState
    if (typeof sourceSlotOrState === 'string') {
      const loaded = await this.load(sourceSlotOrState)
      if (!loaded) {
        throw new StorageError('SLOT_NOT_FOUND', `Source slot "${sourceSlotOrState}" does not exist`)
      }
      sourceState = loaded.state
    } else {
      sourceState = sourceSlotOrState
    }

    return await this.save(newSlot, { ...sourceState, slot: newSlot }, { expectedRevision: 0 })
  }

  // -------------------------------------------------------------------------
  // Crash-Safe Transactional Travel / Dock / File Intents
  // -------------------------------------------------------------------------

  /**
   * Persists a pending transition intent anchored to the current safe revision.
   * If `intentId` was already committed previously, returns `already-committed`
   * immediately (idempotent guard against duplicate rewards).
   */
  async beginIntent(intentId, kind, payload = {}, options = {}) {
    await this.init()
    assertValidId(intentId, 'intentId')
    if (typeof kind !== 'string' || !ALLOWED_INTENT_KINDS.has(kind)) {
      throw new ValidationError('INVALID_INTENT_KIND', `Unsupported intent kind "${kind}"`)
    }
    const cleanPayload = sanitizeParsedTree(payload || {}, { rejectHostileKeys: true })
    const slot = options.slot || cleanPayload.slot || this.defaultSlot
    assertValidId(slot, 'slot', VALID_SLOT_RE)

    // Ensure there is a valid departure anchor persisted first.
    let loaded = await this.load(slot)
    if (!loaded && cleanPayload.departureState) {
      const initSave = await this.save(slot, cleanPayload.departureState, { expectedRevision: 0 })
      loaded = { revision: initSave.revision, headRevision: initSave.revision, state: initSave.state }
    }
    if (!loaded) {
      throw new StorageError(
        'NO_DEPARTURE_STATE',
        `Cannot begin intent "${intentId}": slot "${slot}" has no persisted safe departure state`
      )
    }

    const rKey = receiptKey(slot, intentId)
    const nowIso = new Date().toISOString()

    const outcome = await this.adapter.runTransaction(['intents', 'receipts'], 'readwrite', async tx => {
      const existingReceipt = await tx.get('receipts', rKey)
      if (existingReceipt) {
        return {
          status: 'already-committed',
          duplicate: true,
          slot,
          intentId,
          kind: existingReceipt.kind,
          arrivalRevision: existingReceipt.arrivalRevision,
          receipt: existingReceipt
        }
      }

      const activeIntent = await tx.get('intents', slot)
      if (activeIntent && activeIntent.status === 'pending' && activeIntent.intentId !== intentId) {
        throw new StorageError(
          'INTENT_IN_PROGRESS',
          `Pending intent "${activeIntent.intentId}" is already active on slot "${slot}"`,
          { slot, activeIntentId: activeIntent.intentId }
        )
      }

      const record = {
        slot,
        intentId,
        kind,
        status: 'pending',
        departureRevision: loaded.revision,
        departureHeadRevision: loaded.headRevision,
        departureAnchor: structuredClone(loaded.state.anchor),
        payload: cleanPayload,
        createdAt: nowIso,
        committedAt: null,
        arrivalRevision: null
      }
      await tx.put('intents', record)
      return {
        status: 'pending',
        duplicate: false,
        slot,
        intentId,
        kind,
        departureRevision: loaded.revision,
        departureAnchor: record.departureAnchor
      }
    })

    return outcome
  }

  /**
   * Atomically commits the arrival/dock/file state, writes a permanent idempotency
   * receipt, and marks the active intent as `committed` in a single transaction.
   *
   * If a crash occurs BEFORE commit, `recover()` rolls back to the safe departure anchor.
   * If a crash occurs AFTER commit, `recover()` resumes the arrival ONCE without
   * duplicating receipts, deltas, or hints.
   */
  async commitIntent(intentId, nextState, options = {}) {
    await this.init()
    assertValidId(intentId, 'intentId')
    if (!nextState || typeof nextState !== 'object') {
      throw new ValidationError('INVALID_STATE', 'commitIntent requires a valid nextState object')
    }

    const slot = options.slot || nextState.slot || this.defaultSlot
    assertValidId(slot, 'slot', VALID_SLOT_RE)
    const rKey = receiptKey(slot, intentId)

    // Fast idempotency check BEFORE writing or bumping revisions.
    const existingReceipt = await this.adapter.runTransaction(['receipts'], 'readonly', tx =>
      tx.get('receipts', rKey)
    )
    if (existingReceipt) {
      const current = await this.load(slot)
      return {
        status: 'already-committed',
        duplicate: true,
        slot,
        intentId,
        kind: existingReceipt.kind,
        revision: existingReceipt.arrivalRevision,
        state: current ? current.state : null,
        rewardsApplied: false
      }
    }

    const activeIntent = await this.adapter.runTransaction(['intents'], 'readonly', tx =>
      tx.get('intents', slot)
    )
    if (!activeIntent || activeIntent.intentId !== intentId || activeIntent.status !== 'pending') {
      throw new StorageError(
        'INTENT_NOT_FOUND',
        `No matching pending intent "${intentId}" on slot "${slot}"`,
        { slot, intentId }
      )
    }

    const expectedRevision = options.expectedRevision !== undefined
      ? options.expectedRevision
      : this.getKnownRevision(slot)
    const nextRevision = expectedRevision + 1

    // Deduplicate receipts/deltas/hints cleanly and compute SHA-256 BEFORE opening transaction.
    const prepared = await this._prepareGeneration(slot, nextState, nextRevision, { deduplicateLists: true })
    const nowIso = new Date().toISOString()

    const genRecord = {
      key: generationKey(slot, nextRevision),
      slot,
      revision: nextRevision,
      sha256: prepared.sha256,
      payloadJson: prepared.payloadJson,
      byteLength: prepared.byteLength,
      savedAt: nowIso
    }

    const receiptRecord = {
      key: rKey,
      slot,
      intentId,
      kind: activeIntent.kind,
      departureRevision: activeIntent.departureRevision,
      arrivalRevision: nextRevision,
      appliedAt: nowIso
    }

    await this.adapter.runTransaction(['heads', 'generations', 'intents', 'receipts'], 'readwrite', async tx => {
      const dup = await tx.get('receipts', rKey)
      if (dup) {
        throw new StorageError('DUPLICATE_INTENT', `Intent "${intentId}" was already committed`, { receipt: dup })
      }
      const intent = await tx.get('intents', slot)
      if (!intent || intent.intentId !== intentId || intent.status !== 'pending') {
        throw new StorageError('INTENT_NOT_FOUND', `Pending intent "${intentId}" missing during commit`)
      }
      const head = await tx.get('heads', slot)
      const actualRev = head ? head.headRevision : 0
      if (actualRev !== expectedRevision) {
        throw new RevisionConflictError(slot, expectedRevision, actualRev)
      }

      await tx.put('generations', genRecord)

      const prevGens = Array.isArray(head?.generations) ? head.generations : []
      const merged = [nextRevision, ...prevGens.filter(r => r !== nextRevision)].sort((a, b) => b - a)
      const retained = merged.slice(0, RETAINED_GENERATIONS)
      const pruned = merged.slice(RETAINED_GENERATIONS)
      for (const oldRev of pruned) {
        await tx.delete('generations', generationKey(slot, oldRev))
      }

      await tx.put('heads', {
        slot,
        headRevision: nextRevision,
        generations: retained,
        updatedAt: nowIso,
        writerId: this.writerId
      })

      await tx.put('receipts', receiptRecord)
      await tx.put('intents', {
        ...intent,
        status: 'committed',
        committedAt: nowIso,
        arrivalRevision: nextRevision,
        arrivalAnchor: structuredClone(prepared.state.anchor)
      })
    })

    // Readback verification
    const readback = await this.adapter.runTransaction(['generations'], 'readonly', tx =>
      tx.get('generations', generationKey(slot, nextRevision))
    )
    const verified = await this._verifyGenerationRecord(slot, nextRevision, readback)
    if (!verified.ok || verified.sha256 !== prepared.sha256) {
      throw new IntegrityError(
        'READBACK_FAILED',
        `Post-commit intent readback failed for ${slot} rev ${nextRevision}`,
        { slot, intentId, revision: nextRevision }
      )
    }

    this._knownRevisions.set(slot, nextRevision)
    this._emitStatus(this.mode === 'session-only' ? 'temporary' : 'saved', {
      slot,
      revision: nextRevision,
      intentId
    })

    return {
      status: 'committed',
      duplicate: false,
      slot,
      intentId,
      kind: activeIntent.kind,
      revision: nextRevision,
      sha256: verified.sha256,
      state: verified.state,
      rewardsApplied: true
    }
  }

  /**
   * Explicitly clears a committed intent once the live session finishes
   * presenting arrival (keeps permanent receipt for idempotency).
   */
  async acknowledgeIntent(intentId, slot = this.defaultSlot) {
    await this.init()
    await this.adapter.runTransaction(['intents'], 'readwrite', async tx => {
      const intent = await tx.get('intents', slot)
      if (intent && intent.intentId === intentId && intent.status === 'committed') {
        await tx.delete('intents', slot)
      }
    })
  }

  /**
   * Crash recovery entry point for `slot`:
   * - Uncommitted (`pending`) intent -> rolls back cleanly to safe departure anchor
   *   and clears the incomplete intent (`action: 'rolled-back'`).
   * - Committed (`committed`) intent -> resumes arrival ONCE, clears the transient
   *   intent while preserving the permanent receipt (`action: 'resumed-arrival'`).
   * - No open intent -> loads latest valid generation with 2-gen fallback (`action: 'clean'`).
   */
  async recover(slot = this.defaultSlot) {
    await this.init()
    assertValidId(slot, 'slot', VALID_SLOT_RE)

    const activeIntent = await this.adapter.runTransaction(['intents'], 'readonly', tx =>
      tx.get('intents', slot)
    )

    if (activeIntent && activeIntent.status === 'pending') {
      // Crash occurred BEFORE commit -> restore safe departure generation & clear pending intent.
      let departure = null
      const depRec = await this.adapter.runTransaction(['generations'], 'readonly', tx =>
        tx.get('generations', generationKey(slot, activeIntent.departureRevision))
      )
      const verified = await this._verifyGenerationRecord(slot, activeIntent.departureRevision, depRec)
      if (verified.ok) {
        const head = await this.adapter.runTransaction(['heads'], 'readonly', tx => tx.get('heads', slot))
        this._knownRevisions.set(slot, head ? head.headRevision : activeIntent.departureRevision)
        departure = {
          revision: activeIntent.departureRevision,
          sha256: verified.sha256,
          state: verified.state,
          recovered: false,
          droppedRevisions: []
        }
      } else {
        departure = await this.load(slot)
      }

      await this.adapter.runTransaction(['intents'], 'readwrite', tx => tx.delete('intents', slot))

      return {
        action: 'rolled-back',
        slot,
        intentId: activeIntent.intentId,
        kind: activeIntent.kind,
        revision: departure ? departure.revision : 0,
        anchor: departure ? departure.state.anchor : activeIntent.departureAnchor,
        state: departure ? departure.state : null,
        rewardsApplied: false,
        recovered: Boolean(departure?.recovered),
        mode: this.mode
      }
    }

    if (activeIntent && activeIntent.status === 'committed') {
      // Crash occurred AFTER commit -> resume arrival ONCE and clear transient intent.
      const loaded = await this.load(slot)
      await this.adapter.runTransaction(['intents'], 'readwrite', tx => tx.delete('intents', slot))

      return {
        action: 'resumed-arrival',
        slot,
        intentId: activeIntent.intentId,
        kind: activeIntent.kind,
        revision: loaded ? loaded.revision : activeIntent.arrivalRevision,
        anchor: loaded ? loaded.state.anchor : activeIntent.arrivalAnchor,
        state: loaded ? loaded.state : null,
        rewardsApplied: true,
        duplicate: false,
        recovered: Boolean(loaded?.recovered),
        mode: this.mode
      }
    }

    const loaded = await this.load(slot)
    if (!loaded) {
      return {
        action: 'empty',
        slot,
        intentId: null,
        kind: null,
        revision: 0,
        anchor: null,
        state: null,
        rewardsApplied: false,
        recovered: false,
        mode: this.mode
      }
    }

    return {
      action: loaded.recovered ? 'recovered-generation' : 'clean',
      slot,
      intentId: null,
      kind: null,
      revision: loaded.revision,
      anchor: loaded.state.anchor,
      state: loaded.state,
      rewardsApplied: false,
      recovered: loaded.recovered,
      droppedRevisions: loaded.droppedRevisions,
      mode: this.mode
    }
  }

  // -------------------------------------------------------------------------
  // Export, Import, Preview & Migration
  // -------------------------------------------------------------------------

  /**
   * Exports a slot into a versioned JSON envelope with separate export date,
   * human-readable summary, and SHA-256 integrity hash.
   */
  async exportSave(slot = this.defaultSlot) {
    await this.init()
    const loaded = await this.load(slot)
    if (!loaded) {
      throw new StorageError('SLOT_NOT_FOUND', `Cannot export missing slot "${slot}"`)
    }
    return this.exportSnapshot(loaded.state)
  }

  // A live voyage remains exportable if a browser quota or a stale tab prevents saving.
  async exportSnapshot(state) {
    const voyage = validateVoyageState(state, { validSectors: this.validSectors })
    const voyageCanonical = canonicalJson(voyage)
    const sha256 = await computeSha256Hex(voyageCanonical)

    const summary = {
      slot: voyage.slot,
      revision: voyage.revision,
      sector: voyage.anchor.sector,
      anchorId: voyage.anchor.id,
      anchorKind: voyage.anchor.kind,
      worldTick: voyage.worldTick,
      receiptCount: voyage.receipts.length,
      deltaCount: voyage.deltas.length,
      hintCount: voyage.hints.length
    }

    const envelope = {
      envelope: EXPORT_ENVELOPE,
      envelopeVersion: EXPORT_ENVELOPE_VERSION,
      exportedAt: new Date().toISOString(),
      summary,
      sha256,
      voyage
    }

    const json = JSON.stringify(envelope, null, 2)
    const byteLength = utf8ByteLength(json)
    if (byteLength > MAX_SAVE_BYTES) {
      throw new ValidationError('SAVE_TOO_LARGE', `Exported JSON exceeds ${MAX_SAVE_BYTES} bytes`)
    }

    return { json, sha256, byteLength, summary, envelope }
  }

  /**
   * Validates and imports a portable save JSON string.
   * Rejects oversized (> 4 MiB), deep-nested (> 32), hostile properties
   * (`__proto__`, `constructor`, `prototype`), future schemas, non-finite numbers,
   * invalid IDs, and tampered checksums WITHOUT altering the active slot.
   */
  async importSave(jsonText, options = {}) {
    await this.init()

    // Step 1: Byte limit, iterative depth scan, JSON parse, hostile key & finite number validation.
    const parsed = parseSafeJson(jsonText, {
      maxBytes: MAX_SAVE_BYTES,
      maxDepth: MAX_NESTING_DEPTH,
      rejectHostileKeys: true
    })

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new ValidationError('INVALID_ENVELOPE', 'Import payload must be a JSON object')
    }

    // Step 2: Envelope & checksum verification.
    let rawVoyage
    let declaredSha256
    let exportedAt = null

    if (parsed.envelope === EXPORT_ENVELOPE) {
      if (typeof parsed.envelopeVersion !== 'number' || !Number.isInteger(parsed.envelopeVersion) || parsed.envelopeVersion < 1) {
        throw new ValidationError('INVALID_ENVELOPE', 'Invalid export envelope version')
      }
      if (parsed.envelopeVersion > EXPORT_ENVELOPE_VERSION) {
        throw new FutureSchemaError(parsed.envelopeVersion, EXPORT_ENVELOPE_VERSION)
      }
      if (typeof parsed.sha256 !== 'string' || !SHA256_HEX_RE.test(parsed.sha256)) {
        throw new IntegrityError('CHECKSUM_MISSING', 'Export envelope is missing a valid SHA-256 checksum')
      }
      if (!parsed.voyage || typeof parsed.voyage !== 'object' || Array.isArray(parsed.voyage)) {
        throw new ValidationError('INVALID_ENVELOPE', 'Export envelope is missing voyage payload')
      }
      rawVoyage = parsed.voyage
      declaredSha256 = parsed.sha256
      exportedAt = typeof parsed.exportedAt === 'string' ? parsed.exportedAt : null
    } else if (parsed.format === SAVE_FORMAT) {
      // Raw voyage payload without envelope must still carry a valid checksum unless explicitly disabled.
      if (typeof parsed.sha256 !== 'string' || !SHA256_HEX_RE.test(parsed.sha256)) {
        throw new IntegrityError('CHECKSUM_MISSING', 'Import payload requires a valid SHA-256 checksum')
      }
      declaredSha256 = parsed.sha256
      const { sha256: _ignored, ...rest } = parsed
      rawVoyage = rest
    } else {
      throw new ValidationError('INVALID_FORMAT', 'Unrecognized save file format')
    }

    // Check future schema BEFORE checksum/strict field rejection so users get a clear future-schema message.
    if (typeof rawVoyage.schema === 'number' && rawVoyage.schema > SAVE_SCHEMA_VERSION) {
      throw new FutureSchemaError(rawVoyage.schema, SAVE_SCHEMA_VERSION)
    }

    // Verify SHA-256 integrity over the canonical voyage payload.
    const computedSha256 = await computeSha256Hex(canonicalJson(rawVoyage))
    if (computedSha256 !== declaredSha256) {
      throw new IntegrityError(
        'CHECKSUM_MISMATCH',
        'Save file checksum verification failed — file was modified or corrupted',
        { expected: declaredSha256, actual: computedSha256 }
      )
    }

    // Step 3: Migrate older supported schemas (if any) and strictly validate v1 contract.
    const migrated = rawVoyage.schema < SAVE_SCHEMA_VERSION
      ? migrateVoyage(rawVoyage, { migrations: options.migrations || this.migrations })
      : validateVoyageState(rawVoyage, { validSectors: this.validSectors })

    const targetSlot = options.targetSlot || migrated.slot || this.defaultSlot
    assertValidId(targetSlot, 'targetSlot', VALID_SLOT_RE)

    const summary = {
      slot: targetSlot,
      sourceSlot: migrated.slot,
      sourceRevision: migrated.revision,
      sector: migrated.anchor.sector,
      anchorId: migrated.anchor.id,
      anchorKind: migrated.anchor.kind,
      worldTick: migrated.worldTick,
      receiptCount: migrated.receipts.length,
      deltaCount: migrated.deltas.length,
      exportedAt,
      sha256: computedSha256
    }

    if (options.previewOnly) {
      return { ok: true, preview: true, summary, state: migrated }
    }

    // Determine current head on targetSlot so import advances revision monotonically
    // and preserves up to 2 prior valid generations for undo/rollback!
    const existingHead = await this.adapter.runTransaction(['heads'], 'readonly', tx =>
      tx.get('heads', targetSlot)
    )
    const expectedRevision = options.expectedRevision !== undefined
      ? options.expectedRevision
      : (existingHead ? existingHead.headRevision : 0)

    const saved = await this.save(
      targetSlot,
      { ...migrated, slot: targetSlot },
      { expectedRevision }
    )

    return {
      ok: true,
      preview: false,
      slot: targetSlot,
      revision: saved.revision,
      sha256: saved.sha256,
      summary,
      state: saved.state,
      mode: this.mode
    }
  }

  /**
   * Migrates an older voyage record into a brand-new slot while preserving the original intact.
   */
  async migrateIntoNewSlot(rawOlderVoyage, newSlot, options = {}) {
    await this.init()
    assertValidId(newSlot, 'newSlot', VALID_SLOT_RE)
    const migrated = migrateVoyage(rawOlderVoyage, {
      migrations: options.migrations || this.migrations,
      targetVersion: SAVE_SCHEMA_VERSION
    })
    return await this.save(newSlot, { ...migrated, slot: newSlot }, { expectedRevision: 0 })
  }

  // -------------------------------------------------------------------------
  // Separate Settings & Control Bindings Storage (docs/05-CONTENT.md)
  // -------------------------------------------------------------------------

  async saveSettings(settings, key = 'default') {
    await this.init()
    assertValidId(key, 'settings.key')
    const clean = sanitizeParsedTree(settings, { rejectHostileKeys: true })
    const nowIso = new Date().toISOString()
    await this.adapter.runTransaction(['settings'], 'readwrite', tx =>
      tx.put('settings', { key, value: clean, updatedAt: nowIso })
    )
    return { ok: true, key, updatedAt: nowIso, mode: this.mode }
  }

  async loadSettings(key = 'default') {
    await this.init()
    assertValidId(key, 'settings.key')
    const rec = await this.adapter.runTransaction(['settings'], 'readonly', tx =>
      tx.get('settings', key)
    )
    return rec ? rec.value : null
  }
}
