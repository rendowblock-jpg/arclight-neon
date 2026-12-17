import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import path from 'node:path'
import { FlightAudio, VOICE_ENABLED_CUES, AUDIO_BUSES } from '../src/audio.js'
import { AvionicsVoiceEngine } from '../src/audio/voice.js'
import { ElectroWaveEngine } from '../src/audio/synthwave.js'

const ROOT = path.resolve(import.meta.dirname, '..')
const VOICE_ASSETS_SRC = fs.readFileSync(path.join(ROOT, 'src/audio/voice-assets.js'), 'utf8')
const VOICE_OBJ_BODY = VOICE_ASSETS_SRC.slice(VOICE_ASSETS_SRC.indexOf('VOICE_PACK_URLS'))
const VOICE_PACK_KEYS = new Set(
  [...VOICE_OBJ_BODY.matchAll(/^\s*(?:["']([a-z0-9-]+)["']|([a-z0-9]+))\s*:/gmi)].map(m => m[1] || m[2])
)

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

test('gate audio schedules one pass per cue and respects pause and mute', () => {
  const audio = new FlightAudio()
  const ctx = makeFakeAudioContext()
  audio.ctx = ctx
  audio.enabled = true
  audio.build()
  let starts = 0
  for (const method of ['createOscillator','createBufferSource']) {
    const create = ctx[method]
    ctx[method] = () => ({...create(),start(){starts++}})
  }
  for (const [name,count] of [['approach',5],['jump',7],['arrive',5]]) {
    starts = 0
    audio.cue(name,{noVoice:true})
    audio.cue(name,{noVoice:true})
    assert.equal(starts,count,name)
  }
  starts = 0
  ctx.currentTime += 4
  audio.paused = true
  audio.cue('jump',{noVoice:true})
  audio.paused = false
  audio.enabled = false
  audio.cue('arrive',{noVoice:true})
  assert.equal(starts,0)
  audio.dispose()
})

test('voice release queues the next line and cannot interrupt a later active clip', () => {
  const voice = new AvionicsVoiceEngine()
  const started = []
  voice._playItem = item => {
    started.push(item.eventId)
    voice.speaking = true
    voice._playToken++
  }
  try {
    voice.announce('online')
    voice._release(voice._playToken, 240)
    voice.announce('engage')
    assert.deepEqual(started, ['online'])
    assert.equal(voice.queue[0].eventId, 'engage')
    voice.cancelAll()
    voice.announce('jump')
    voice._drainNext()
    assert.equal(voice.speaking, true)
    assert.deepEqual(started, ['online', 'jump'])
  } finally {
    voice.dispose()
  }
})

test('muted flight rejects speech even when forced, and discovery cues never announce transit', () => {
  const captions = []
  const audio = new FlightAudio({ onCaption: entry => captions.push(entry.text) })
  assert.equal(audio.announce('online', { force: true }), false)
  audio.enabled = true
  for (const name of ['echo-recorded', 'echo-filed', 'echo-finale', 'liftoff']) audio.cue(name)
  assert.deepEqual(captions, ['Echo record captured', 'Discovery filed', 'Meridian constellation aligned', 'Surface departure'])
  assert.equal(audio.voice.history.length, 0)
  audio.dispose()
})

test('ambient, synthwave and off select separate submixes even with outstanding notes', () => {
  const audio = new FlightAudio()
  const gainNode = () => ({ gain: { setTargetAtTime(v) { this.target = v } } })
  audio.ctx = { currentTime: 10, close: async () => {} }
  audio.score = gainNode()
  audio.synthMix = gainNode()
  audio.ambientMix = gainNode()
  const levels = () => [audio.score, audio.synthMix, audio.ambientMix].map(n => n.gain.target)
  audio.setMusicMode('ambient')
  assert.deepEqual(levels(), [1, 0, 1])
  audio.setMusicMode('synthwave')
  assert.deepEqual(levels(), [1, 1, 0])
  audio.setMusicMode('off')
  assert.deepEqual(levels(), [0, 0, 0])
  audio.dispose()
})

test('VOICE_ENABLED_CUES is 100% studio-pack backed (no OS-TTS warning landmine)', () => {
  assert.equal(VOICE_ENABLED_CUES.has('warning'), false, 'warning must stay SFX-only so OS SpeechSynthesis never interrupts')
  for (const cue of VOICE_ENABLED_CUES) {
    if (cue === 'arrive') {
      assert.ok(VOICE_PACK_KEYS.has('arrive-kepler') && VOICE_PACK_KEYS.has('arrive-vesper') && VOICE_PACK_KEYS.has('arrive-umbra'))
    } else if (cue === 'boost') {
      assert.ok(VOICE_PACK_KEYS.has('boost-on'))
    } else {
      assert.ok(VOICE_PACK_KEYS.has(cue), `VOICE_ENABLED_CUES entry "${cue}" must have a studio MP3 clip in VOICE_PACK_URLS`)
    }
  }
})

test('Post-fader room sends isolate muted buses and alerts bus avoids quadratic voice attenuation', () => {
  const ctx = makeFakeAudioContext()
  const audio = new FlightAudio()
  audio.ctx = ctx
  audio.enabled = true
  audio.build()

  for (const bus of AUDIO_BUSES) {
    audio.setBusVolume(bus, 0)
    assert.equal(audio.buses[bus].gain.target, 0, `${bus} dry bus must mute`)
    assert.equal(audio.roomSends[bus].gain.target, 0, `${bus} post-fader room send must mute (zero reverb leakage)`)
  }

  audio.setBusVolume('alerts', 0.5)
  assert.equal(audio.buses.alerts.gain.target, 0.5)
  assert.equal(audio.voice._webAudioScale(), 1, 'bus-driven voice Web Audio gain scale must stay unity (no quadratic alerts^2 attenuation)')
  audio.dispose()
})

test('Exact vocal pocket, queued non-pumping release, clock-jump reset and pre/post-dispose safety', () => {
  const ctx = makeFakeAudioContext()
  const captions = []
  const audio = new FlightAudio({ onCaption: entry => captions.push(entry) })

  // Pre-build safety: calling lifecycle methods before build() must never throw
  audio.update(0.016, 0.5, 0.2, 0, false, { sector: 'umbra', airbrake: 0.7, nacreInWell: true, nacreAglM: 120, nacreDust: 0.4 })
  audio.setSector('vesper')
  audio.setMusicMode('ambient')
  audio.sync()

  // Simulate stale virtualClock before attaching a real AudioContext starting at t=2.0
  audio.virtualClock = 500
  audio.voicePocketUntil = 510
  audio.voice.lastSpoken.set('engage', 500)

  audio.ctx = ctx
  audio.enabled = true
  audio.setMusicMode('synthwave')
  audio.build()
  assert.equal(audio.voicePocketUntil, 0, 'attaching real AudioContext must clear stale virtualClock pocket')
  assert.equal(audio.voice.lastSpoken.size, 0, 'attaching real AudioContext must clear stale cooldown timestamps')

  // Exact vocal pocket tightening & queued non-pumping hold
  audio._triggerVoicePocket(4.0)
  assert.equal(audio.voicePocketUntil, 6.0)
  audio._triggerVoicePocket(1.5, { exact: true })
  assert.equal(audio.voicePocketUntil, 3.5, 'exact decoded duration must tighten voicePocketUntil')
  audio._releaseVoicePocket({ hasQueued: true })
  assert.ok(audio.voicePocketUntil >= ctx.currentTime + 0.5, 'queued next clip must hold pocket to prevent music pumping')
  audio._cancelVoicePocket()
  assert.equal(audio.voicePocketUntil, 0)

  // New non-voice cues, echo-scan standby suppression, directional gear, sink-scaled touchdown & Nacre telemetry
  captions.length = 0
  audio.voice.history.length = 0
  for (const name of ['arrive-waypoint', 'autopilot-resumed', 'echo-ready', 'unclamp']) {
    assert.equal(audio.cue(name), true)
  }
  audio.cue('echo-scan', { active: false })
  assert.equal(captions.some(c => c.cue === 'echo-scan'), false, 'echo-scan standby must not emit scanning caption')
  audio.cue('gear', { deployed: false })
  audio.cue('touchdown', { sinkRateMps: 6.4, noVoice: true })
  audio.cue('echo-finale', { tier: 'alternate' })
  assert.equal(audio.voice.history.length, 0, 'non-voice Wave 2 cues must never trigger voice speech')

  // Edge-detected reverser deploy -> stow and Nacre low-AGL ground-effect + auto-gear lock telemetry
  ctx.currentTime += 0.05
  audio.update(0.05, 0.35, 0, 0, false, { sector: 'umbra', airbrake: 0.85, speedMps: 310, nacreInWell: true, nacreAglM: 45, nacreDust: 0.75, nacreGearDeploy: 0.4 })
  ctx.currentTime += 0.05
  audio.update(0.05, 0.25, 0, 0, false, { sector: 'umbra', airbrake: 0.0, speedMps: 180, nacreInWell: true, nacreAglM: 18, nacreDust: 0.9, nacreGearDeploy: 1.0 })

  // Synthwave click-free sector crossfade & clean dispose
  const synth = new ElectroWaveEngine(ctx, ctx.createGain(), ctx.createBuffer(2, 4800, 48000))
  synth.active = true
  synth.update(ctx.currentTime, { speed: 0.4, boost: 0, airbrake: 0, warp: 0, sector: 'kepler', dt: 0.05 })
  synth.setSector('vesper')
  synth.update(ctx.currentTime + 0.05, { speed: 0.4, boost: 0, airbrake: 0, warp: 0, sector: 'vesper', dt: 0.05 })
  synth.dispose()

  // Post-dispose safety
  audio.dispose()
  assert.equal(audio._graphReady, false)
  audio.update(0.016, 0.5, 0, 0, false)
  audio.sync()
  audio.cue('click')
})
