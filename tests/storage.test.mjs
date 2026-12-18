import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'

import {
  SAVE_SCHEMA_VERSION,
  MAX_SAVE_BYTES,
  MAX_NESTING_DEPTH,
  VoyageStore,
  MemoryStorageAdapter,
  createInitialVoyageState,
  sha256HexSync,
  computeSha256Hex,
  canonicalJson,
  migrateVoyage,
  RevisionConflictError,
  FutureSchemaError,
  ValidationError,
  IntegrityError
} from '../src/platform/storage.js'

import { FlightAudio, AUDIO_BUSES, CUE_CAPTIONS } from '../src/audio.js'

import {
  createHolomap,
  buildExpeditionCatalog,
  projectHolomapPoint,
  formatRangeWithHysteresis,
  formatEta,
  computeTargetTelemetry
} from '../src/view/holomap.js'

function makeSampleVoyage(overrides = {}) {
  return createInitialVoyageState({
    slot: 'pilot-01',
    worldTick: 1200,
    anchor: { id: 'kepler.spawn', kind: 'free', sector: 'kepler', pos: [0, 0, 0] },
    vessel: { hull: 'arclight-07', charge: 0.92, assist: true, jumps: 0 },
    signals: { 'kepler.silent-relay': { state: 'available' } },
    receipts: [],
    deltas: [],
    hints: [],
    ...overrides
  })
}

// ---------------------------------------------------------------------------
// 1. Cryptographic Integrity (Pure-JS SHA-256 vs Node crypto)
// ---------------------------------------------------------------------------

test('SHA-256 pure-JS fallback matches FIPS 180-4 / node:crypto across edge vectors', async () => {
  const vectors = [
    '',
    'abc',
    'abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq',
    'ARCLIGHT-07 · Kepler Reach → Vesper Drift → Umbra Expanse 🚀',
    'x'.repeat(5000)
  ]
  for (const input of vectors) {
    const expected = createHash('sha256').update(input, 'utf8').digest('hex')
    assert.equal(sha256HexSync(input), expected, `pure-JS SHA-256 mismatch on length ${input.length}`)
    assert.equal(await computeSha256Hex(input), expected, `async SHA-256 mismatch on length ${input.length}`)
  }
})

// ---------------------------------------------------------------------------
// 2. Durable Save/Load Round-Trip, Monotonicity & 2-Generation Fallback
// ---------------------------------------------------------------------------

test('VoyageStore: durable round-trip, monotonic revisions, and retention of previous 2 generations', async () => {
  const adapter = new MemoryStorageAdapter({ mode: 'durable' })
  const store = new VoyageStore({ adapter })
  await store.init()
  assert.equal(store.persistenceMode, 'durable')

  let prevRev = 0
  for (let i = 1; i <= 4; i++) {
    const state = makeSampleVoyage({
      worldTick: i * 1000,
      vessel: { hull: 'arclight-07', charge: 1 - i * 0.1, assist: true, jumps: i - 1 }
    })
    const res = await store.save('pilot-01', state)
    assert.equal(res.ok, true)
    assert.equal(res.revision, i)
    assert.ok(res.revision > prevRev, 'revision must be strictly monotonic')
    prevRev = res.revision
  }

  // Latest rev 4 + previous 2 valid generations (3, 2) retained; rev 1 pruned
  assert.ok(adapter.getRaw('generations', 'pilot-01:4'))
  assert.ok(adapter.getRaw('generations', 'pilot-01:3'))
  assert.ok(adapter.getRaw('generations', 'pilot-01:2'))
  assert.equal(adapter.getRaw('generations', 'pilot-01:1'), undefined)

  const loaded = await store.load('pilot-01')
  assert.equal(loaded.revision, 4)
  assert.equal(loaded.recovered, false)
  assert.deepEqual(loaded.droppedRevisions, [])
  assert.equal(loaded.state.worldTick, 4000)
  assert.equal(loaded.state.vessel.jumps, 3)
})

test('VoyageStore: automatic 2-generation rollback when latest generations are corrupted (never auto-wipes)', async () => {
  const adapter = new MemoryStorageAdapter({ mode: 'durable' })
  const store = new VoyageStore({ adapter })

  for (let i = 1; i <= 4; i++) {
    await store.save('pilot-01', makeSampleVoyage({
      worldTick: i * 1000,
      receipts: i >= 3 ? ['kepler.silent-relay.v1'] : []
    }))
  }

  // Corrupt latest generation (rev 4) payload JSON without updating SHA-256
  const rev4 = adapter.getRaw('generations', 'pilot-01:4')
  adapter.setRaw('generations', 'pilot-01:4', {
    ...rev4,
    payloadJson: rev4.payloadJson.replace('4000', '9999')
  })

  const fallback1 = await store.load('pilot-01')
  assert.equal(fallback1.recovered, true)
  assert.equal(fallback1.revision, 3)
  assert.equal(fallback1.headRevision, 4)
  assert.deepEqual(fallback1.droppedRevisions, [4])
  assert.equal(fallback1.state.worldTick, 3000)
  assert.deepEqual(fallback1.state.receipts, ['kepler.silent-relay.v1'])

  // Corrupt rev 3 as well -> should fall back 2 generations to rev 2
  const rev3 = adapter.getRaw('generations', 'pilot-01:3')
  adapter.setRaw('generations', 'pilot-01:3', { ...rev3, sha256: '0'.repeat(64) })

  const fallback2 = await store.load('pilot-01')
  assert.equal(fallback2.recovered, true)
  assert.equal(fallback2.revision, 2)
  assert.deepEqual(fallback2.droppedRevisions, [4, 3])
  assert.equal(fallback2.state.worldTick, 2000)

  // Saving after recovery advances monotonically to rev 5 (never reuses corrupted rev 4)
  const next = await store.save('pilot-01', makeSampleVoyage({ worldTick: 5500 }))
  assert.equal(next.revision, 5)

  // Corrupt ALL retained generations (5, 4, 3 -> note 5, 4, 3 are retained; corrupt all 3)
  for (const r of [5, 4, 3]) {
    const rec = adapter.getRaw('generations', `pilot-01:${r}`)
    if (rec) adapter.setRaw('generations', `pilot-01:${r}`, { ...rec, payloadJson: '{bad json' })
  }

  await assert.rejects(
    () => store.load('pilot-01'),
    err => err instanceof IntegrityError && err.code === 'ALL_GENERATIONS_CORRUPTED'
  )
  // Store must NOT auto-wipe the corrupted head or generations
  assert.ok(adapter.getRaw('heads', 'pilot-01'), 'head must remain intact for manual recovery')
})

// ---------------------------------------------------------------------------
// 3. Crash-Safe Transactional Travel / Dock / File Intents
// ---------------------------------------------------------------------------

test('VoyageStore: crash BEFORE intent commit rolls back cleanly to safe departure anchor', async () => {
  const adapter = new MemoryStorageAdapter({ mode: 'durable' })
  const storeBeforeCrash = new VoyageStore({ adapter })

  await storeBeforeCrash.save('pilot-01', makeSampleVoyage({
    anchor: { id: 'kepler.meridian', kind: 'docked', sector: 'kepler', pos: [-3920, 560, -8200] },
    worldTick: 10000
  }))

  const intent = await storeBeforeCrash.beginIntent('travel-k-to-v-001', 'travel', {
    slot: 'pilot-01',
    gateId: 'k-v',
    destination: 'vesper'
  })
  assert.equal(intent.status, 'pending')
  assert.equal(intent.departureRevision, 1)

  // --- SIMULATED CRASH BEFORE commitIntent ---
  const storeAfterReboot = new VoyageStore({ adapter })
  const recovery = await storeAfterReboot.recover('pilot-01')

  assert.equal(recovery.action, 'rolled-back')
  assert.equal(recovery.intentId, 'travel-k-to-v-001')
  assert.equal(recovery.kind, 'travel')
  assert.equal(recovery.revision, 1)
  assert.equal(recovery.anchor.id, 'kepler.meridian')
  assert.equal(recovery.anchor.sector, 'kepler')
  assert.equal(recovery.rewardsApplied, false)

  // Subsequent recovery sees clean state
  const clean = await storeAfterReboot.recover('pilot-01')
  assert.equal(clean.action, 'clean')
  assert.equal(clean.revision, 1)
})

test('VoyageStore: crash MID-commit (atomic write failure) rolls back cleanly to departure', async () => {
  const adapter = new MemoryStorageAdapter({ mode: 'durable' })
  const store = new VoyageStore({ adapter })

  await store.save('pilot-01', makeSampleVoyage({
    anchor: { id: 'kepler.spawn', kind: 'free', sector: 'kepler' }
  }))
  await store.beginIntent('dock-meridian-01', 'dock', { slot: 'pilot-01', station: 'kepler.meridian' })

  // Inject crash during commitIntent's atomic readwrite transaction
  adapter.injectNextWriteFailure(new Error('Simulated power loss mid-commit'))
  await assert.rejects(() => store.commitIntent('dock-meridian-01', makeSampleVoyage({
    anchor: { id: 'kepler.meridian', kind: 'docked', sector: 'kepler' },
    receipts: ['kepler.silent-relay.v1']
  })))

  // Reboot recovery rolls back to departure without applying arrival or receipt
  const reboot = new VoyageStore({ adapter })
  const rec = await reboot.recover('pilot-01')
  assert.equal(rec.action, 'rolled-back')
  assert.equal(rec.anchor.id, 'kepler.spawn')
  assert.deepEqual(rec.state.receipts, [])
})

test('VoyageStore: crash AFTER commit resumes arrival ONCE without duplicating rewards or receipts', async () => {
  const adapter = new MemoryStorageAdapter({ mode: 'durable' })
  const store = new VoyageStore({ adapter })

  await store.save('pilot-01', makeSampleVoyage({
    anchor: { id: 'kepler.meridian', kind: 'docked', sector: 'kepler' },
    signals: { 'kepler.silent-relay': { state: 'recorded' } }
  }))

  await store.beginIntent('file-silent-relay-01', 'file', {
    slot: 'pilot-01',
    signalId: 'kepler.silent-relay'
  })

  const committed = await store.commitIntent('file-silent-relay-01', makeSampleVoyage({
    worldTick: 75600,
    anchor: { id: 'kepler.meridian', kind: 'docked', sector: 'kepler' },
    signals: { 'kepler.silent-relay': { state: 'filed' } },
    receipts: ['kepler.silent-relay.v1'],
    deltas: ['repair-relay'],
    hints: ['vesper.shepherd-gap']
  }))
  assert.equal(committed.status, 'committed')
  assert.equal(committed.revision, 2)
  assert.equal(committed.rewardsApplied, true)

  // --- SIMULATED CRASH RIGHT AFTER COMMIT (before client could acknowledge) ---
  const reboot1 = new VoyageStore({ adapter })
  const firstRecover = await reboot1.recover('pilot-01')
  assert.equal(firstRecover.action, 'resumed-arrival')
  assert.equal(firstRecover.intentId, 'file-silent-relay-01')
  assert.equal(firstRecover.revision, 2)
  assert.equal(firstRecover.rewardsApplied, true)
  assert.deepEqual(firstRecover.state.receipts, ['kepler.silent-relay.v1'])
  assert.deepEqual(firstRecover.state.deltas, ['repair-relay'])
  assert.deepEqual(firstRecover.state.hints, ['vesper.shepherd-gap'])

  // Second reboot / recover must NOT re-trigger arrival or rewards
  const reboot2 = new VoyageStore({ adapter })
  const secondRecover = await reboot2.recover('pilot-01')
  assert.equal(secondRecover.action, 'clean')
  assert.equal(secondRecover.rewardsApplied, false)
  assert.equal(secondRecover.revision, 2)

  // Re-sending the same intentId must be idempotent (no duplicate receipts, no revision bump)
  const dupBegin = await reboot2.beginIntent('file-silent-relay-01', 'file', { slot: 'pilot-01' })
  assert.equal(dupBegin.status, 'already-committed')
  assert.equal(dupBegin.duplicate, true)

  const dupCommit = await reboot2.commitIntent('file-silent-relay-01', firstRecover.state)
  assert.equal(dupCommit.status, 'already-committed')
  assert.equal(dupCommit.duplicate, true)
  assert.equal(dupCommit.revision, 2)
  assert.deepEqual(dupCommit.state.receipts, ['kepler.silent-relay.v1'])
})

// ---------------------------------------------------------------------------
// 4. Multi-Tab Stale Revision Guard & Forking
// ---------------------------------------------------------------------------

test('VoyageStore: multi-tab stale writer is rejected cleanly without overwriting newer slot', async () => {
  const sharedAdapter = new MemoryStorageAdapter({ mode: 'durable' })
  const tabA = new VoyageStore({ adapter: sharedAdapter, writerId: 'tab-A' })
  const tabB = new VoyageStore({ adapter: sharedAdapter, writerId: 'tab-B' })

  await tabA.save('pilot-01', makeSampleVoyage({ worldTick: 100 }))
  const loadedA = await tabA.load('pilot-01')
  const loadedB = await tabB.load('pilot-01')
  assert.equal(loadedA.revision, 1)
  assert.equal(loadedB.revision, 1)

  // Tab B advances the slot to revision 2
  const savedB = await tabB.save('pilot-01', makeSampleVoyage({
    worldTick: 2500,
    deltas: ['repair-relay']
  }))
  assert.equal(savedB.revision, 2)

  // Tab A attempts to write using its stale tracked revision (1) -> rejected
  await assert.rejects(
    () => tabA.save('pilot-01', makeSampleVoyage({ worldTick: 1500 })),
    err => err instanceof RevisionConflictError &&
      err.code === 'REVISION_CONFLICT' &&
      err.expectedRevision === 1 &&
      err.actualRevision === 2 &&
      err.canReload === true &&
      err.canFork === true
  )

  // Tab A attempts with explicit stale expectedRevision -> also rejected
  await assert.rejects(
    () => tabA.save('pilot-01', makeSampleVoyage({ worldTick: 1500 }), { expectedRevision: 1 }),
    err => err instanceof RevisionConflictError && err.actualRevision === 2
  )

  // Verify Tab B's revision 2 is completely untouched
  const verify = await tabB.load('pilot-01')
  assert.equal(verify.revision, 2)
  assert.equal(verify.state.worldTick, 2500)
  assert.deepEqual(verify.state.deltas, ['repair-relay'])

  // Tab A can cleanly fork its state to a separate slot without clobbering pilot-01
  const forked = await tabA.forkSlot(makeSampleVoyage({ worldTick: 1500 }), 'pilot-01-fork')
  assert.equal(forked.slot, 'pilot-01-fork')
  assert.equal(forked.revision, 1)
})

// ---------------------------------------------------------------------------
// 5. Graceful `file://` & Blocked-Storage Session-Only Fallback + Settings
// ---------------------------------------------------------------------------

test('VoyageStore: file:// protocol and blocked storage degrade gracefully to session-only mode', async () => {
  const fileStore = new VoyageStore({ protocol: 'file:' })
  const info = await fileStore.init()
  assert.equal(info.mode, 'session-only')
  assert.equal(fileStore.persistenceMode, 'session-only')
  assert.equal(fileStore.persistenceReason, 'file-protocol')
  assert.equal(fileStore.status, 'temporary')

  const saved = await fileStore.save('pilot-01', makeSampleVoyage({ worldTick: 420 }))
  assert.equal(saved.mode, 'session-only')
  const loaded = await fileStore.load('pilot-01')
  assert.equal(loaded.state.worldTick, 420)

  // Blocked IndexedDB simulation
  const blockedIdb = { open() { throw new Error('SecurityError: storage blocked') } }
  const blockedStore = new VoyageStore({ protocol: 'https:', indexedDB: blockedIdb })
  await blockedStore.init()
  assert.equal(blockedStore.persistenceMode, 'session-only')
  assert.equal(blockedStore.persistenceReason, 'storage-blocked')

  // Separate settings storage
  await blockedStore.saveSettings({ mono: true, volumes: { music: 0.5 }, bindings: { echo: 'KeyX' } })
  const settings = await blockedStore.loadSettings()
  assert.deepEqual(settings, { mono: true, volumes: { music: 0.5 }, bindings: { echo: 'KeyX' } })
})

// ---------------------------------------------------------------------------
// 6. Export / Import Round-Trip, Adversarial Rejections & Migrations
// ---------------------------------------------------------------------------

test('VoyageStore: export/import round-trip and preview mode', async () => {
  const store1 = new VoyageStore({ adapter: new MemoryStorageAdapter() })
  await store1.save('pilot-01', makeSampleVoyage({
    worldTick: 75600,
    anchor: { id: 'kepler.meridian', kind: 'docked', sector: 'kepler', pos: [-3920, 560, -8200] },
    vessel: { hull: 'arclight-07', charge: 0.84, assist: true, jumps: 2 },
    signals: {
      'kepler.silent-relay': {
        state: 'filed',
        bearings: [
          { origin: [0, 0, 0], dir: [0.52, 0.08, -0.85], tick: 120 },
          { origin: [1700, 300, 680], dir: [0.15, 0.01, -0.98], tick: 600 }
        ],
        fix: [2400, 360, -3900],
        receipt: 'kepler.silent-relay.v1'
      }
    },
    receipts: ['kepler.silent-relay.v1'],
    deltas: ['repair-relay'],
    hints: ['vesper.shepherd-gap']
  }))

  const exported = await store1.exportSave('pilot-01')
  assert.equal(exported.envelope.envelope, 'arclight.export')
  assert.equal(exported.summary.sector, 'kepler')
  assert.equal(exported.summary.receiptCount, 1)
  assert.ok(exported.byteLength < MAX_SAVE_BYTES)

  const store2 = new VoyageStore({ adapter: new MemoryStorageAdapter() })
  const preview = await store2.importSave(exported.json, { previewOnly: true })
  assert.equal(preview.preview, true)
  assert.equal(await store2.load('pilot-01'), null, 'previewOnly must not write to store')

  const imported = await store2.importSave(exported.json)
  assert.equal(imported.ok, true)
  assert.equal(imported.revision, 1)
  assert.equal(imported.state.worldTick, 75600)
  assert.deepEqual(imported.state.receipts, ['kepler.silent-relay.v1'])
  assert.deepEqual(imported.state.signals['kepler.silent-relay'].fix, [2400, 360, -3900])
})

test('VoyageStore: importSave rejects oversized, deep-nested, hostile __proto__, future schema, and tampered checksum without altering active slot', async () => {
  const store = new VoyageStore({ adapter: new MemoryStorageAdapter() })
  const baseline = await store.save('pilot-01', makeSampleVoyage({ worldTick: 777, deltas: ['keep-intact'] }))
  const exported = await store.exportSave('pilot-01')

  // 1. Oversized (> 4 MiB)
  const oversized = '{"pad":"' + 'A'.repeat(MAX_SAVE_BYTES + 1024) + '"}'
  await assert.rejects(
    () => store.importSave(oversized),
    err => err instanceof ValidationError && err.code === 'SAVE_TOO_LARGE'
  )

  // 2. Deep-nested (> 32 levels) — test both 36 levels AND 4000 levels (stack safety!)
  const deep36 = '{"a":'.repeat(MAX_NESTING_DEPTH + 4) + '1' + '}'.repeat(MAX_NESTING_DEPTH + 4)
  await assert.rejects(
    () => store.importSave(deep36),
    err => err instanceof ValidationError && err.code === 'NESTING_TOO_DEEP'
  )
  const deep4000 = '['.repeat(4000) + '0' + ']'.repeat(4000)
  await assert.rejects(
    () => store.importSave(deep4000),
    err => err instanceof ValidationError && err.code === 'NESTING_TOO_DEEP'
  )

  // 3. Hostile __proto__, constructor, prototype keys
  const hostileProto = `{"envelope":"arclight.export","envelopeVersion":1,"sha256":"${exported.sha256}","voyage":${exported.json.slice(exported.json.indexOf('"voyage":') + 9, -1).replace('{', '{"__proto__":{"polluted":true},')}}`
  await assert.rejects(
    () => store.importSave(hostileProto),
    err => err instanceof ValidationError && err.code === 'HOSTILE_PROPERTY'
  )
  assert.equal(({}).polluted, undefined, 'Object.prototype must never be polluted')

  const hostileCtor = '{"constructor":{"prototype":{"evil":1}}}'
  await assert.rejects(
    () => store.importSave(hostileCtor),
    err => err instanceof ValidationError && err.code === 'HOSTILE_PROPERTY'
  )

  // 4. Future schema (schema: 99) gracefully refused
  const futureVoyage = { ...baseline.state, schema: 99 }
  const futureSha = await computeSha256Hex(canonicalJson(futureVoyage))
  const futureEnvelope = JSON.stringify({
    envelope: 'arclight.export',
    envelopeVersion: 1,
    sha256: futureSha,
    voyage: futureVoyage
  })
  await assert.rejects(
    () => store.importSave(futureEnvelope),
    err => err instanceof FutureSchemaError && err.code === 'FUTURE_SCHEMA' && err.schema === 99 && err.supportedSchema === SAVE_SCHEMA_VERSION
  )

  // 5. Tampered checksum payload (mutate voyage.worldTick inside envelope)
  const tamperedObj = JSON.parse(exported.json)
  tamperedObj.voyage.worldTick = 999999
  await assert.rejects(
    () => store.importSave(JSON.stringify(tamperedObj)),
    err => err instanceof IntegrityError && err.code === 'CHECKSUM_MISMATCH'
  )

  // 6. Non-finite number overflow (`1e309` -> Infinity in JSON.parse) inside voyage
  const infJson = exported.json.replaceAll('"worldTick": 777', '"worldTick": 1e309')
  await assert.rejects(
    () => store.importSave(infJson),
    err => err instanceof ValidationError && err.code === 'NON_FINITE_NUMBER'
  )

  // 7. Invalid HTML / script ID injection rejected
  const badIdVoyage = { ...baseline.state, deltas: ['<script>alert(1)</script>'] }
  const badIdSha = await computeSha256Hex(canonicalJson(badIdVoyage))
  const badIdEnv = JSON.stringify({ envelope: 'arclight.export', envelopeVersion: 1, sha256: badIdSha, voyage: badIdVoyage })
  await assert.rejects(
    () => store.importSave(badIdEnv),
    err => err instanceof ValidationError && err.code === 'INVALID_ID'
  )

  // Active slot must remain 100% untouched after all rejected adversarial imports!
  const after = await store.load('pilot-01')
  assert.equal(after.revision, 1)
  assert.equal(after.state.worldTick, 777)
  assert.deepEqual(after.state.deltas, ['keep-intact'])
})

test('VoyageStore: pure one-version migration writes new slot while keeping original intact', async () => {
  const migrations = new Map([
    [0, legacy => ({
      format: 'arclight.voyage',
      schema: 1,
      content: 'kr-slice.1',
      generator: 1,
      slot: legacy.slot || 'pilot-01',
      revision: 0,
      worldTick: legacy.ticks || 0,
      anchor: { id: 'kepler.spawn', kind: 'free', sector: legacy.sector || 'kepler' },
      vessel: { hull: 'arclight-07', charge: 1, assist: true },
      signals: {},
      receipts: [],
      deltas: legacy.flags || [],
      hints: []
    })]
  ])

  const legacyInput = { schema: 0, slot: 'legacy-01', ticks: 3600, sector: 'vesper', flags: ['repair-relay'] }
  const migrated = migrateVoyage(legacyInput, { migrations })
  assert.equal(migrated.schema, 1)
  assert.equal(migrated.anchor.sector, 'vesper')
  assert.equal(legacyInput.schema, 0, 'migration must not mutate original input')

  const store = new VoyageStore({ adapter: new MemoryStorageAdapter(), migrations })
  const res = await store.migrateIntoNewSlot(legacyInput, 'pilot-migrated')
  assert.equal(res.slot, 'pilot-migrated')
  assert.equal(res.revision, 1)
  assert.equal(res.state.worldTick, 3600)
})

// ---------------------------------------------------------------------------
// 7. FlightAudio 6-Bus Spatial Procedural Engine (Headless Node Checks)
// ---------------------------------------------------------------------------

test('FlightAudio: 6-bus volumes, mono downmix, caption parity, deduplication, cockpit/sector/echo/ducking states', () => {
  const captions = []
  const audio = new FlightAudio({ onCaption: c => captions.push(c) })

  // All 6 buses present and clamped cleanly
  assert.deepEqual(AUDIO_BUSES, ['engine', 'foley', 'echo', 'music', 'alerts', 'ui'])
  assert.equal(audio.setBusVolume('music', 0.45), 0.45)
  assert.equal(audio.setBusVolume('engine', 1.8), 1)
  assert.equal(audio.setBusVolume('alerts', -0.5), 0)
  assert.equal(audio.setBusVolume('nonexistent', 0.5), null)
  assert.equal(audio.getBusVolume('music'), 0.45)
  assert.equal(audio.getBusVolume('engine'), 1)
  assert.equal(audio.getBusVolume('alerts'), 0)

  // Mono mode collapses pan cleanly
  assert.equal(audio.effectivePan(0.75), 0.75)
  audio.setMono(true)
  assert.equal(audio.mono, true)
  assert.equal(audio.effectivePan(0.75), 0)
  assert.equal(audio.effectivePan(-0.9), 0)
  audio.setMono(false)

  // Backward-compatible 5-arg update works without error in headless Node
  audio.update(0.016, 0.5, 0.2, 0, false)
  assert.equal(audio.paused, false)
  assert.equal(audio.cockpit, false)
  assert.equal(audio.cockpitCutoffHz, 18000)

  // 6-arg update drives pressurized cockpit filter, sector beds, Echo homing beat & proximity
  audio.update(0.1, 0.6, 0.1, 0, false, {
    cockpit: true,
    sector: 'umbra',
    echoSignal: 0.85,
    echoPan: -0.6,
    proximity: 0.72
  })
  assert.equal(audio.cockpit, true)
  assert.equal(audio.cockpitCutoffHz, 1150)
  assert.equal(audio.sector, 'umbra')
  assert.equal(audio.proximity, 0.72)
  assert.equal(audio.echoState.signal, 0.85)
  assert.equal(audio.echoState.pan, -0.6)
  assert.ok(audio.echoState.intervalSec < 0.3, 'strong Echo signal tightens beat cadence')
  assert.ok(audio.echoState.carrierHz > 850, 'strong Echo signal lifts carrier pitch')

  // Numeric sector index also supported
  audio.update(0.1, 0.2, 0, 0, false, { sector: 1 })
  assert.equal(audio.sector, 'vesper')

  // Every required procedural cue emits a concise human-readable caption even when muted!
  const requiredCues = ['dock', 'undock', 'touchdown', 'echo-scan', 'echo-lock', 'echo-fix', 'rcs', 'alert', 'jump', 'arrive', 'brake']
  for (const name of requiredCues) {
    assert.ok(CUE_CAPTIONS[name]?.text, `missing caption metadata for cue "${name}"`)
    const fired = audio.cue(name)
    assert.equal(fired, true, `cue "${name}" should fire`)
  }
  assert.equal(captions.length, requiredCues.length)
  assert.equal(captions.find(c => c.cue === 'dock').bus, 'foley')
  assert.equal(captions.find(c => c.cue === 'echo-fix').bus, 'echo')
  assert.equal(captions.find(c => c.cue === 'alert').priority, 'warning')

  // Alert cue automatically triggers music ducking
  assert.ok(audio.musicDuckLevel < 0.4, 'alert cue must duck music bus')

  // Clearance helper emits custom caption & ducks music after prior duck recovers
  for (let i = 0; i < 16; i++) audio.update(0.15, 0, 0, 0, false)
  assert.equal(audio.musicDuckLevel, 1, 'music ducking recovers after timeout')
  audio.clearance('Meridian Tower: Cleared for Bay 02')
  assert.equal(captions[captions.length - 1].text, 'Meridian Tower: Cleared for Bay 02')
  assert.ok(audio.musicDuckLevel < 0.4, 'radio clearance must duck music bus')

  // Sequence/event-key deduplication blocks replayed events
  const beforeCount = captions.length
  assert.equal(audio.cue('select', { eventKey: 'v1:42:1' }), true)
  audio.update(0.5, 0, 0, 0, false)
  assert.equal(audio.cue('select', { eventKey: 'v1:42:1' }), false)
  assert.equal(captions.length, beforeCount + 1)

  // Pause gates non-UI cues while preserving UI clicks
  audio.update(0.2, 0, 0, 0, true)
  assert.equal(audio.cue('echo-scan'), false)
  assert.equal(audio.cue('click'), true)

  audio.dispose()
  assert.equal(audio.enabled, false)
})

// ---------------------------------------------------------------------------
// 8. Holomap Catalog, Projection, Hysteresis & Telemetry Pure Logic Checks
// ---------------------------------------------------------------------------

test('Holomap: expedition catalog covers 3 sectors, 6 gates, 3 stations, 9 sites, scenic vs landable bodies & 3D/Flat projection', () => {
  const cat = buildExpeditionCatalog()
  assert.equal(cat.sectors.size, 3)

  const all = Array.from(cat.allTargets.values())
  assert.equal(all.filter(t => t.kind === 'gate').length, 6)
  assert.equal(all.filter(t => t.kind === 'station').length, 3)
  assert.equal(all.filter(t => t.kind === 'site' || t.kind === 'pad').length, 9)
  assert.equal(all.filter(t => t.kind === 'pad' && t.landable).length, 2, 'Nacre has Rim Observatory & Shadow Basin landable pads')

  // Kepler & Vesper have SCENIC BODY only; Umbra has both SCENIC BODY and Nacre LANDABLE BODY
  assert.equal(cat.sectors.get('kepler').bodies[0].classification, 'SCENIC BODY')
  assert.equal(cat.sectors.get('vesper').bodies[0].classification, 'SCENIC BODY')
  const umbraBodies = cat.sectors.get('umbra').bodies
  assert.ok(umbraBodies.some(b => b.classification === 'SCENIC BODY'))
  assert.ok(umbraBodies.some(b => b.classification === 'LANDABLE BODY' && b.name === 'Nacre'))

  // 3D perspective vs Flat orthographic projection
  const p3d = projectHolomapPoint([2400, 360, -3900], {
    yaw: -0.45, pitch: 0.58, distance: 24000, focus: [0, 0, -4000], orthoBlend: 0, fovDeg: 44
  }, 800, 500)
  const pFlat = projectHolomapPoint([2400, 360, -3900], {
    yaw: 0, pitch: Math.PI * 0.5, distance: 24000, focus: [0, 0, -4000], orthoBlend: 1, fovDeg: 44
  }, 800, 500)
  assert.equal(p3d.visible, true)
  assert.equal(pFlat.visible, true)
  assert.notEqual(Math.round(p3d.y), Math.round(pFlat.y))

  // Unit hysteresis prevents flicker between 850m and 1250m
  assert.equal(formatRangeWithHysteresis(1000, 'km').unit, 'km')
  assert.equal(formatRangeWithHysteresis(800, 'km').unit, 'm')
  assert.equal(formatRangeWithHysteresis(1000, 'm').unit, 'm')
  assert.equal(formatRangeWithHysteresis(1400, 'm').unit, 'km')

  // True range, signed closure rate & ETA
  const relay = cat.allTargets.get('kepler.silent-relay')
  const tel = computeTargetTelemetry(
    { sectorId: 'kepler', pos: [0, 0, 0], vel: [240, 36, -390] },
    relay
  )
  assert.ok(tel.rangeM > 4500 && tel.rangeM < 4700)
  assert.ok(tel.closureMps > 450)
  assert.equal(formatEta(tel.etaSec), '00:10')
  assert.equal(formatEta(null), 'NO CLOSURE')
})

test('Holomap: createHolomap mounts strictly inside containerEl, supports 3D/Flat toggle, tab switching, click selection, and clean dispose', () => {
  const noop = () => {}
  const makeMockCtx = () => ({
    save: noop, restore: noop, setTransform: noop, clearRect: noop,
    createRadialGradient: () => ({ addColorStop: noop }),
    createLinearGradient: () => ({ addColorStop: noop }),
    fillRect: noop, strokeRect: noop, beginPath: noop, closePath: noop,
    moveTo: noop, lineTo: noop, quadraticCurveTo: noop, arc: noop, ellipse: noop,
    rect: noop, roundRect: noop, fill: noop, stroke: noop, fillText: noop,
    setLineDash: noop, translate: noop, rotate: noop,
    measureText: text => ({ width: String(text).length * 6 })
  })

  function makeEl(tag, ownerDoc) {
    const listeners = new Map()
    const attrs = new Map()
    const classes = new Set()
    const el = {
      tagName: tag.toUpperCase(),
      ownerDocument: ownerDoc,
      children: [],
      dataset: {},
      style: {},
      hidden: false,
      clientWidth: 800,
      clientHeight: 500,
      width: 800,
      height: 500,
      textContent: '',
      get innerHTML() { return '' },
      set innerHTML(v) { if (v === '') this.children = [] },
      classList: {
        add: c => classes.add(c),
        remove: c => classes.delete(c),
        toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)),
        contains: c => classes.has(c)
      },
      setAttribute: (k, v) => attrs.set(k, String(v)),
      getAttribute: k => attrs.get(k) ?? null,
      appendChild(child) { this.children.push(child); return child },
      append(...nodes) { for (const n of nodes) this.children.push(n) },
      addEventListener(type, fn) {
        if (!listeners.has(type)) listeners.set(type, [])
        listeners.get(type).push(fn)
      },
      removeEventListener(type, fn) {
        const list = listeners.get(type)
        if (!list) return
        const idx = list.indexOf(fn)
        if (idx >= 0) list.splice(idx, 1)
      },
      dispatch(type, evt = {}) {
        for (const fn of (listeners.get(type) || [])) fn(evt)
      },
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 420 }),
      getContext: () => makeMockCtx()
    }
    return el
  }

  const mockDoc = {
    createElement: tag => makeEl(tag, mockDoc),
    createTextNode: text => ({ nodeType: 3, textContent: String(text) })
  }
  const container = makeEl('div', mockDoc)

  const selected = []
  const autopiloted = []
  const holo = createHolomap(container, {
    initialSector: 'kepler',
    reducedMotion: true,
    onSelect: t => selected.push(t.id),
    onAutopilot: t => autopiloted.push(t.id)
  })

  // Mounted strictly inside container (style + root)
  assert.equal(container.children.length, 2)
  assert.equal(holo.getMode(), '3d')
  assert.equal(holo.getTab(), 'kepler')

  // Update with live ship, Echo bearings, traffic & blocked route
  holo.update({
    simTime: 42,
    ship: { sectorId: 'kepler', pos: [100, 20, -200], vel: [120, 0, -240], headingDeg: 25 },
    echo: {
      bearings: [{ sectorId: 'kepler', origin: [0, 0, 0], dir: [0.52, 0.08, -0.85] }],
      sites: { 'kepler.silent-relay': { state: 'one-bearing', uncertaintyM: 680 } },
      constellations: [{ sectorId: 'kepler', from: [2400, 360, -3900], to: [-3920, 560, -8200], verified: false }]
    },
    traffic: [{ id: 'c-01', name: 'COURIER-04', sectorId: 'kepler', pos: [-1200, 200, -5400], vel: [80, 0, -140] }],
    blockedRoute: { targetId: 'k-v', reason: 'Asteroid transit', stagingPoint: 'Meridian' }
  })

  // Select station & verify switching tabs preserves the chosen target
  holo.selectTarget('kepler.meridian')
  assert.deepEqual(selected, ['kepler.meridian'])
  holo.setTab('system')
  assert.equal(holo.getTab(), 'system')
  assert.equal(holo.getSelectedTarget().id, 'kepler.meridian', 'switching tabs must preserve chosen target')
  holo.setTab('umbra')
  assert.equal(holo.getTab(), 'umbra')
  assert.equal(holo.getSelectedTarget().id, 'kepler.meridian')

  // Toggle 3D / Flat accessibility mode
  holo.setMode('flat')
  assert.equal(holo.getMode(), 'flat')
  holo.setMode('3d')
  assert.equal(holo.getMode(), '3d')

  // Click directly on a projected target on canvas -> invokes onSelect & dblclick -> onAutopilot
  holo.setTab('kepler')
  const relay = holo.getTargets('kepler').find(t => t.id === 'kepler.silent-relay')
  const pt = holo.projectPoint(relay.pos)
  assert.equal(pt.visible, true)
  const canvas = container.children[1].children[1].children[0]
  const aim = { pointerId: 1, clientX: pt.x, clientY: pt.y, button: 0 }
  const before = holo.getSelectedTarget().id
  for (const type of ['pointercancel','lostpointercapture']) {
    canvas.dispatch('pointerdown', { ...aim, type:'pointerdown' })
    canvas.dispatch(type, { ...aim, type })
    assert.equal(holo.getSelectedTarget().id,before)
  }
  canvas.dispatch('pointerdown', { ...aim, type:'pointerdown' })
  canvas.dispatch('pointerup', { ...aim, type:'pointerup' })
  assert.equal(holo.getSelectedTarget().id, 'kepler.silent-relay')
  assert.equal(selected[selected.length - 1], 'kepler.silent-relay')

  canvas.dispatch('dblclick', { clientX: pt.x, clientY: pt.y })
  assert.deepEqual(autopiloted, ['kepler.silent-relay'])

  // A rightward pan at a nonzero camera yaw must track the finger.
  holo.resetCamera()
  const focus = [0,0,-4500]
  const anchor = holo.projectPoint(focus)
  const finger = (type,pointerId,dx) => canvas.dispatch(type, {
    type,pointerId,pointerType:'touch',button:0,clientX:anchor.x+dx,clientY:anchor.y
  })
  finger('pointerdown',2,-40)
  finger('pointerdown',3,40)
  finger('pointermove',2,-20)
  finger('pointermove',3,60)
  const moved = holo.projectPoint(focus)
  assert.ok(Math.abs(moved.x-anchor.x-20)<.01 && Math.abs(moved.y-anchor.y)<.01)
  finger('pointerup',3,60)
  finger('pointerup',2,-20)
  assert.equal(holo.getSelectedTarget().id,'kepler.silent-relay')

  holo.dispose()
  assert.equal(container.children.length, 0)
})
