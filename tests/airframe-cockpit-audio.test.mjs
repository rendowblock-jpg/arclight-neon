import test from 'node:test'
import assert from 'node:assert/strict'
import { FLEET, LEGACY, getCraft, getCraftCockpit, getCraftAudio } from '../src/world/fleet.js'
import { COCKPIT_STYLES, createCockpit, getCockpitProfile } from '../src/cockpit.js'
import { FlightAudio, VOICE_ENABLED_CUES } from '../src/audio.js'
import { Flight, SIM_DT } from '../src/flight.js'
import {
  createGCoinSystem,
  GCOIN_BEACONS,
  getEffectiveSiphonDuration,
  getEffectiveLossFraction
} from '../src/sim/gcoin.js'

function makeFakeCanvasEnv() {
  const prevDoc = globalThis.document
  const ctx2d = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '',
    textAlign: 'left',
    save() {},
    restore() {},
    translate() {},
    rotate() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    closePath() {},
    arc() {},
    rect() {},
    clip() {},
    stroke() {},
    fill() {},
    fillRect() {},
    strokeRect() {},
    fillText() {}
  }
  globalThis.document = {
    createElement(tag) {
      if (tag === 'canvas') {
        return { width: 1152, height: 192, getContext: () => ctx2d }
      }
      return {}
    }
  }
  return () => {
    globalThis.document = prevDoc
  }
}

function makeFakeAudioContext() {
  const makeParam = (v = 0) => ({
    value: v,
    target: v,
    setValueAtTime(val) { this.value = val; this.target = val },
    linearRampToValueAtTime(val) { this.target = val },
    exponentialRampToValueAtTime(val) { this.target = val },
    setTargetAtTime(val) { this.value = val; this.target = val },
    cancelScheduledValues() {},
    cancelAndHoldAtTime() {}
  })
  const makeNode = (extra = {}) => ({ connect() {}, disconnect() {}, ...extra })
  return {
    state: 'running',
    currentTime: 2.0,
    sampleRate: 48000,
    destination: makeNode(),
    resume: () => Promise.resolve(),
    suspend: () => Promise.resolve(),
    close: () => Promise.resolve(),
    createGain: () => makeNode({ gain: makeParam(1) }),
    createBiquadFilter: () => makeNode({ type: 'lowpass', frequency: makeParam(1000), Q: makeParam(1), gain: makeParam(0) }),
    createDynamicsCompressor: () => makeNode({ threshold: makeParam(), knee: makeParam(), ratio: makeParam(), attack: makeParam(), release: makeParam() }),
    createDelay: () => makeNode({ delayTime: makeParam(0.1) }),
    createStereoPanner: () => makeNode({ pan: makeParam(0) }),
    createWaveShaper: () => makeNode({ curve: null, oversample: 'none' }),
    createPeriodicWave: () => ({}),
    createOscillator: () => makeNode({ type: 'sine', frequency: makeParam(440), detune: makeParam(0), setPeriodicWave() {}, start() {}, stop() {} }),
    createBuffer: (ch, len) => ({ getChannelData: () => new Float32Array(len) }),
    createBufferSource: () => makeNode({ buffer: null, loop: false, start() {}, stop() {}, onended: null })
  }
}

test('P2: Every fleet airframe defines a distinct cockpit architecture and engine audio profile', () => {
  const styles = new Set()
  const callsigns = new Set()
  const baseHz = new Set()
  const turbineHz = new Set()
  for (const craft of FLEET) {
    const ck = getCraftCockpit(craft)
    const au = getCraftAudio(craft)
    assert.ok(COCKPIT_STYLES.includes(ck.style), `unknown cockpit style ${ck.style}`)
    styles.add(ck.style)
    callsigns.add(ck.callsign)
    baseHz.add(au.baseHz)
    turbineHz.add(au.turbineBaseHz)
    assert.equal(ck.clawDeck, Boolean(craft.jaw), `clawDeck mismatch on ${craft.id}`)
  }
  assert.equal(styles.size, 5, 'all 5 fleet airframes must have distinct cockpit styles')
  assert.equal(callsigns.size, 5, 'all 5 fleet airframes must have distinct cockpit callsigns')
  assert.equal(baseHz.size, 5, 'all 5 fleet airframes must have distinct engine fundamental Hz')
  assert.equal(turbineHz.size, 5, 'all 5 fleet airframes must have distinct turbine Hz')
  assert.equal(getCockpitProfile(LEGACY).callsign, '07 MK IV')
})

test('P2: createCockpit mounts distinct airframe geometry variants within the exact draw-call budget', () => {
  const restore = makeFakeCanvasEnv()
  try {
    const ck = createCockpit(getCraft('07'))
    const countMeshes = root => {
      let n = 0
      root.traverse(o => { if (o.isMesh) n++ })
      return n
    }
    const vertCounts = new Set()
    for (const craft of [...FLEET, LEGACY]) {
      const profile = ck.setCraft(craft)
      assert.equal(ck.activeStyle, profile.style)
      const meshes = countMeshes(ck.group)
      assert.ok(meshes >= 6 && meshes <= 9, `cockpit ${craft.id} draw-call budget exceeded: ${meshes}`)
      let verts = 0
      ck.group.traverse(o => { if (o.isMesh && o.geometry?.attributes?.position) verts += o.geometry.attributes.position.count })
      if (craft !== LEGACY) vertCounts.add(verts)
    }
    assert.equal(vertCounts.size, 5, 'each of the 5 fleet cockpits must produce unique canopy geometry')
    ck.dispose()
  } finally {
    restore()
  }
})

test('P2: FlightAudio differentiates engine pitch, rumble, turbine and harvester claw foley per airframe', () => {
  const ctx = makeFakeAudioContext()
  const audio = new FlightAudio()
  audio.ctx = ctx
  audio.enabled = true
  audio.build()

  const measure = craftId => {
    audio.setCraft(craftId)
    ctx.currentTime += 0.2
    audio.update(0.05, 0.5, 0.2, 0, false, { craft: craftId })
    return {
      motorHz: audio.motor.frequency.target,
      motorRHz: audio.motorR.frequency.target,
      turbineHz: audio.turbine.frequency.target,
      rumble: audio.rumble.gain.target,
      jet: audio.jet.gain.target
    }
  }

  const m07 = measure('07')
  const m03 = measure('03')
  const m04 = measure('04')
  const m09 = measure('09')
  const m12 = measure('12')

  assert.ok(m03.motorHz > m07.motorHz && m03.turbineHz > m07.turbineHz, '03 Spearhead must rev higher than 07 Valkyrie')
  assert.ok(m09.motorHz < m12.motorHz && m12.motorHz < m07.motorHz, '09 Vanguard deepest, 12 Reclaimer mid-deep, 07 balanced')
  assert.ok(m04.rumble < m07.rumble * 0.7, '04 Phantom stealth drive must run markedly quieter rumble floor')
  assert.ok(m09.rumble > m07.rumble * 1.25, '09 Vanguard heavy reactor must deliver heavier sub-rumble')
  assert.ok(m09.motorRHz / m09.motorHz > m03.motorRHz / m03.motorHz, '09 wide dual-reactor beat vs 03 tight afterburner')

  // Claw foley cues schedule cleanly and never require OS TTS
  assert.equal(VOICE_ENABLED_CUES.has('claw-lock'), false)
  assert.equal(VOICE_ENABLED_CUES.has('claw-release'), false)
  let starts = 0
  for (const method of ['createOscillator', 'createBufferSource']) {
    const orig = ctx[method]
    ctx[method] = () => ({ ...orig(), start() { starts++ } })
  }
  ctx.currentTime += 2
  audio.cue('claw-lock', { craft: '09', silentCaption: true })
  assert.ok(starts >= 3, '09 hydraulic claw-lock should schedule multi-layered mechanical foley')
  starts = 0
  ctx.currentTime += 2
  audio.cue('claw-release', { craft: '12', silentCaption: true })
  assert.ok(starts >= 2, '12 salvage claw-release should schedule pneumatic release foley')
  audio.dispose()
})

test('P2: Harvester siphon speed, hold stability, siphon-cancel and interceptor boost recharge differentiate airframes cleanly', () => {
  const c07 = getCraft('07'), c03 = getCraft('03'), c09 = getCraft('09'), c12 = getCraft('12')
  assert.ok(getEffectiveSiphonDuration({}, c09) < getEffectiveSiphonDuration({}, c12))
  assert.ok(getEffectiveSiphonDuration({}, c12) < getEffectiveSiphonDuration({}, c07))
  assert.ok(getEffectiveLossFraction({}, c12) < getEffectiveLossFraction({}, c09))
  assert.ok(getEffectiveLossFraction({}, c09) < getEffectiveLossFraction({}, c07))

  // Verify 09 completes extraction faster while keeping exact baseReward parity & emitting siphon-cancel on break
  const b = GCOIN_BEACONS[0]
  const sys09 = createGCoinSystem()
  const events = []
  let t = 0
  // Start siphon then break lock -> must emit siphon-cancel
  sys09.tick(0.2, t += 0.2, 0, { x: b.x + 100, y: b.y, z: b.z }, 0, null, false, e => events.push(e), c09)
  sys09.tick(0.2, t += 0.2, 0, { x: b.x + 900, y: b.y, z: b.z }, 0, null, false, e => events.push(e), c09)
  assert.ok(events.some(e => e.type === 'siphon-cancel'), 'breaking siphon mid-pull must emit siphon-cancel')

  // Now finish siphon in ~2.3s on 09 (vs 3.0s on 07)
  for (let i = 0; i < 24; i++) {
    sys09.tick(0.1, t += 0.1, 0, { x: b.x + 100, y: b.y, z: b.z }, 0, null, false, e => events.push(e), c09)
  }
  assert.equal(sys09.snapshot.unbankedG, b.baseReward, '09 should complete siphon within 2.4s at exact baseReward')

  // Verify 12 loses less unbanked cargo than 07 on equal hull impact
  const sys07 = createGCoinSystem()
  const sys12 = createGCoinSystem()
  for (let i = 0; i < 35; i++) {
    sys07.tick(0.1, i * 0.1, 0, { x: b.x + 50, y: b.y, z: b.z }, 0, null, false, null, c07)
    sys12.tick(0.1, i * 0.1, 0, { x: b.x + 50, y: b.y, z: b.z }, 0, null, false, null, c12)
  }
  const lost07 = sys07.onHullCollision(400, null, c07)
  const lost12 = sys12.onHullCollision(400, null, c12)
  assert.ok(lost12 < lost07, `12 Reclaimer should lose less unbanked G Coin on impact (${lost12} vs ${lost07})`)

  // Verify 03 Spearhead recharges boost faster in manual flight
  const f07 = new Flight(undefined, { craftId: '07' })
  const f03 = new Flight(undefined, { craftId: '03' })
  f07.charge = 0.2
  f03.charge = 0.2
  for (let i = 0; i < 120; i++) {
    f07.tick(SIM_DT, {})
    f03.tick(SIM_DT, {})
  }
  assert.ok(f03.charge > f07.charge + 0.01, `03 Spearhead should recharge boost faster (${f03.charge} vs ${f07.charge})`)
})
