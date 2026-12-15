// 6-bus spatial procedural Web Audio engine with Electro-Wave / Synth-Wave dynamic
// soundtrack, "ARIA-07" multi-persona aerospace voice computer, hyper-realistic
// spaceship & space foley, caption parity, and AudioContext recovery.

import { ElectroWaveEngine, SYNTHWAVE_TRACKS } from './audio/synthwave.js'
import { AvionicsVoiceEngine, VOICE_CATALOG, VOICE_PERSONAS } from './audio/voice.js'

export { SYNTHWAVE_TRACKS, VOICE_CATALOG, VOICE_PERSONAS }

export const AUDIO_BUSES = Object.freeze(['engine', 'foley', 'echo', 'music', 'alerts', 'ui'])

export const CUE_CAPTIONS = Object.freeze({
  click: Object.freeze({ text: 'UI selection', bus: 'ui', priority: 'low' }),
  select: Object.freeze({ text: 'Target locked', bus: 'ui', priority: 'normal' }),
  engage: Object.freeze({ text: 'Autopilot engaged', bus: 'ui', priority: 'normal' }),
  disengage: Object.freeze({ text: 'Autopilot disengaged', bus: 'ui', priority: 'normal' }),
  approach: Object.freeze({ text: 'Gate aperture approach', bus: 'alerts', priority: 'normal' }),
  jump: Object.freeze({ text: 'Gate transit initiated', bus: 'engine', priority: 'high' }),
  arrive: Object.freeze({ text: 'Sector transit complete', bus: 'alerts', priority: 'high' }),
  liftoff: Object.freeze({ text: 'Surface departure', bus: 'foley', priority: 'normal' }),
  'echo-recorded': Object.freeze({ text: 'Echo record captured', bus: 'echo', priority: 'high' }),
  'echo-filed': Object.freeze({ text: 'Discovery filed', bus: 'echo', priority: 'high' }),
  'echo-finale': Object.freeze({ text: 'Meridian constellation aligned', bus: 'echo', priority: 'high' }),
  brake: Object.freeze({ text: 'Thrust reversers deployed', bus: 'foley', priority: 'normal' }),
  boost: Object.freeze({ text: 'Afterburner boost ignited', bus: 'engine', priority: 'normal' }),
  gear: Object.freeze({ text: 'Landing gear actuator', bus: 'foley', priority: 'normal' }),
  alert: Object.freeze({ text: 'Collision proximity warning', bus: 'alerts', priority: 'warning' }),
  warning: Object.freeze({ text: 'Flight envelope warning', bus: 'alerts', priority: 'warning' }),
  clearance: Object.freeze({ text: 'Approach clearance granted', bus: 'alerts', priority: 'high' }),
  dock: Object.freeze({ text: 'Docking clamps engaged — bay pressurized', bus: 'foley', priority: 'high' }),
  undock: Object.freeze({ text: 'Docking clamps released — clear of bay', bus: 'foley', priority: 'high' }),
  touchdown: Object.freeze({ text: 'Landing gear contact — surface stable', bus: 'foley', priority: 'high' }),
  'echo-scan': Object.freeze({ text: 'Echo receiver scanning carrier', bus: 'echo', priority: 'normal' }),
  'echo-lock': Object.freeze({ text: 'Echo bearing acquired', bus: 'echo', priority: 'high' }),
  'echo-fix': Object.freeze({ text: 'Echo triangulation fix resolved', bus: 'echo', priority: 'high' }),
  rcs: Object.freeze({ text: 'RCS attitude thrusters', bus: 'foley', priority: 'low' })
})

const KEPLER_CHORDS = [
  [45, 52, 59, 60], [41, 48, 57, 64],
  [48, 55, 62, 64], [43, 50, 57, 59],
  [45, 52, 59, 67], [41, 48, 57, 64],
  [50, 57, 64, 65], [40, 52, 59, 62]
]

const VESPER_GRAINS = [
  [69, 76, 81, 83],
  [67, 74, 79, 86],
  [64, 71, 76, 83],
  [69, 74, 81, 88]
]

const UMBRA_DRONES = [
  [33, 40, 45, 52],
  [31, 38, 45, 50],
  [29, 36, 43, 48],
  [33, 40, 47, 52]
]

const NOTES = {
  engage: [440, 659.26, 880],
  disengage: [659.26, 440],
  select: [880, 1318.51],
  approach: [329.63, 493.88, 659.26],
  arrive: [220, 329.63, 440, 659.26, 987.77],
  liftoff: [146.83, 220, 293.66],
  'echo-recorded': [329.63, 493.88, 659.26],
  'echo-filed': [493.88, 659.26, 987.77],
  'echo-finale': [164.81, 246.94, 329.63, 493.88, 659.26, 987.77],
  alert: [587.33, 587.33],
  warning: [523.25, 392.0],
  clearance: [440, 554.37, 659.26]
}

const SECTOR_NAMES = ['kepler', 'vesper', 'umbra']
const DUCKING_CUES = new Set(['alert', 'warning', 'clearance'])
const VOICE_ENABLED_CUES = new Set([
  'engage', 'disengage', 'approach', 'jump', 'arrive',
  'clearance', 'dock', 'undock', 'touchdown', 'alert', 'warning',
  'echo-lock', 'echo-fix'
])

const clamp = value => Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0))
const clampPan = value => Math.min(1, Math.max(-1, Number.isFinite(value) ? value : 0))
const midiToHz = note => 440 * Math.pow(2, (note - 69) / 12)
const isDocumentHidden = () => typeof document !== 'undefined' && Boolean(document.hidden)

function normalizeSector(sector) {
  if (typeof sector === 'number' && Number.isInteger(sector)) {
    return SECTOR_NAMES[sector] || 'kepler'
  }
  if (typeof sector === 'string') {
    const low = sector.toLowerCase()
    if (low === 'kepler' || low === 'vesper' || low === 'umbra') return low
  }
  return null
}

/**
 * Extracts scalar RCS thrust magnitude and stereo pan from either a numeric scalar
 * or a 6-DOF RCS object `{ pitch, yaw, roll, strafeX, strafeY, brake }`.
 */
export function parseRcsTelemetry(rcsInput, fallbackPan = 0) {
  if (typeof rcsInput === 'number') {
    return { amount: clamp(rcsInput), pan: clampPan(fallbackPan) }
  }
  if (rcsInput && typeof rcsInput === 'object') {
    const pitch = Math.abs(rcsInput.pitch || 0)
    const yaw = rcsInput.yaw || 0
    const roll = rcsInput.roll || 0
    const sx = rcsInput.strafeX || 0
    const sy = Math.abs(rcsInput.strafeY || 0)
    const amount = clamp(Math.max(pitch, Math.abs(yaw), Math.abs(roll), Math.abs(sx), sy))
    const rawPan = clampPan((yaw * 0.65) + (sx * 0.85) + (roll * 0.45))
    return { amount, pan: rawPan || clampPan(fallbackPan) }
  }
  return { amount: 0, pan: 0 }
}

function level(context, output, amount) {
  const node = context.createGain()
  node.gain.value = amount
  node.connect(output)
  return node
}

function filter(context, output, type, frequency, q) {
  const node = context.createBiquadFilter()
  node.type = type
  node.frequency.value = frequency
  node.Q.value = q
  node.connect(output)
  return node
}

function pan(context, output, x) {
  if (!x || !context.createStereoPanner) return output
  const node = context.createStereoPanner()
  node.pan.value = clampPan(x)
  node.connect(output)
  return node
}

function envelope(context, output, start, peak, rise, length) {
  const node = level(context, output, 0)
  node.gain.setValueAtTime(0, start)
  node.gain.linearRampToValueAtTime(Math.max(0.0001, peak), start + Math.max(0.001, rise))
  node.gain.exponentialRampToValueAtTime(0.00001, start + Math.max(rise + 0.005, length))
  return node
}

export class FlightAudio {
  constructor(options = {}) {
    this.enabled = false
    this.paused = false
    this.mono = Boolean(options.mono)
    this.musicMode = ['synthwave', 'ambient', 'off'].includes(options.musicMode)
      ? options.musicMode
      : 'synthwave'
    this.voiceEnabled = options.voiceComms !== false
    this.sector = normalizeSector(options.sector) || 'kepler'
    this.cockpit = false
    this.cockpitCutoffHz = 18000
    this.proximity = 0
    this.airbrake = 0
    this.atmoIntensity = 0
    this.lastSpeedMps = 0
    this.musicDuckLevel = 1
    this.duckUntil = 0
    this.voicePocketUntil = 0
    this.virtualClock = 0
    this.bootAnnounced = false

    this.echoState = {
      signal: 0,
      pan: 0,
      intervalSec: 0.95,
      carrierHz: 520
    }
    this.busVolumes = {
      engine: 1,
      foley: 1,
      echo: 1,
      music: 1,
      alerts: 1,
      ui: 1
    }
    if (options.volumes && typeof options.volumes === 'object') {
      for (const bus of AUDIO_BUSES) {
        if (options.volumes[bus] !== undefined) {
          this.busVolumes[bus] = clamp(options.volumes[bus])
        }
      }
    }
    this.onCaption = typeof options.onCaption === 'function' ? options.onCaption : null

    // Engineered ARIA-07 multi-persona studio avionics voice engine
    this.voice = new AvionicsVoiceEngine({
      enabled: this.voiceEnabled,
      volume: 0.96,
      onDuck: dur => this._triggerVoicePocket(dur)
    })
    this.synthwave = null

    this.chord = 0
    this.nextChord = 0
    this.nextEchoBeat = 0
    this.nextRcsPuff = 0
    this.lastMix = -1
    this.lastCue = new Map()
    this.seenEventKeys = new Set()
    this.buses = {}
    this.ctx = null
    this.sleepTimer = null
    this.recoveryTimer = null

    // Edge trackers for reactive spacecraft cues
    this._wasBoosting = false
    this._wasDepleted = false
    this._wasAtmo = false

    this.visibility = () => this.sync()
    this.onDeviceChange = () => this.recoverContext()
  }

  /**
   * Sets a caption listener receiving `{ cue, text, bus, priority, time, pan, eventKey }`.
   */
  setCaptionHandler(fn) {
    this.onCaption = typeof fn === 'function' ? fn : null
  }

  /**
   * Switches score mode between `'synthwave'` (Electro-Wave), `'ambient'`, and `'off'`.
   */
  setMusicMode(mode) {
    if (!['synthwave', 'ambient', 'off'].includes(mode)) return this.musicMode
    if (this.musicMode === mode) return mode
    this.musicMode = mode
    if (this.synthwave) {
      this.synthwave.active = mode === 'synthwave'
      if (mode === 'synthwave') this.synthwave.resetSchedule()
    }
    if (this.ctx && this.score) {
      const now = this.ctx.currentTime
      this.score.gain.setTargetAtTime(mode === 'off' ? 0 : 1, now, 0.14)
      // Old voices may have 16 s of scheduled notes. Fade their own submix
      // without retriggering their remaining envelopes on the new soundtrack.
      this.synthMix.gain.setTargetAtTime(mode === 'synthwave' ? 1 : 0, now, 0.16)
      this.ambientMix.gain.setTargetAtTime(mode === 'ambient' ? 1 : 0, now, 0.16)
    }
    return this.musicMode
  }

  /**
   * Enables or disables ARIA-07 / NAVCOM / Station ATC flight-deck voice callouts.
   */
  /**
   * Synchronizes the active sector immediately (e.g. mid-transit before arrival voice cues).
   */
  setSector(sector) {
    const norm = normalizeSector(sector)
    if (!norm) return this.sector
    this.sector = norm
    this.synthwave?.setSector(norm)
    return this.sector
  }

  setVoiceEnabled(enabled) {
    this.voiceEnabled = Boolean(enabled)
    this.voice.setEnabled(this.voiceEnabled)
    return this.voiceEnabled
  }

  /**
   * Registers studio-recorded voice clip URLs for offline Web Audio playback.
   */
  setVoicePack(urls) {
    return this.voice.setVoicePack(urls)
  }

  /**
   * Triggers a contextual spacecraft/navigation/ATC/Echo voice callout directly.
   */
  announce(eventId, opts = {}) {
    if (!this.enabled || !this.voiceEnabled || isDocumentHidden()) return false
    if (this.paused && !opts.force) return false
    return this.voice.announce(eventId, opts)
  }

  /**
   * Sets individual volume (`0..1`) for any of the 6 buses:
   * `engine`, `foley`, `echo`, `music`, `alerts`, `ui`.
   */
  setBusVolume(bus, volume) {
    if (!AUDIO_BUSES.includes(bus)) return null
    const clamped = clamp(volume)
    this.busVolumes[bus] = clamped
    const node = this.buses[bus]
    if (node && this.ctx) {
      node.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.04)
    }
    if (bus === 'alerts') {
      this.voice.setVolume(clamped)
    }
    return clamped
  }

  getBusVolume(bus) {
    return AUDIO_BUSES.includes(bus) ? this.busVolumes[bus] : null
  }

  getBusVolumes() {
    return { ...this.busVolumes }
  }

  /**
   * Enables or disables true mono downmix & stereo pan collapse for accessibility.
   */
  setMono(enabled) {
    this.mono = Boolean(enabled)
    if (this.monoRouter) {
      try {
        this.monoRouter.channelCountMode = 'explicit'
        this.monoRouter.channelInterpretation = 'speakers'
        this.monoRouter.channelCount = this.mono ? 1 : 2
      } catch {
        // Ignore on minimal Web Audio implementations
      }
    }
    return this.mono
  }

  effectivePan(rawPan) {
    return this.mono ? 0 : clampPan(rawPan)
  }

  setEnabled(enabled) {
    const firstBoot = Boolean(enabled && !this.ctx)
    if (enabled && !this.ctx) {
      try {
        const Context = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)
        if (!Context) {
          this.enabled = false
          return false
        }
        this.ctx = new Context({ latencyHint: 'interactive' })
        this.lastCue.clear()
        this.duckUntil = 0
        this.build()
        this.ctx.onstatechange = () => {
          if (this.ctx && this.enabled && !isDocumentHidden() && this.ctx.state === 'interrupted') {
            this.recoverContext()
          }
        }
        if (typeof document !== 'undefined') {
          document.addEventListener('visibilitychange', this.visibility)
        }
        if (typeof navigator !== 'undefined' && navigator.mediaDevices?.addEventListener) {
          navigator.mediaDevices.addEventListener('devicechange', this.onDeviceChange)
        }
      } catch {
        this.dispose()
        return false
      }
    }
    this.enabled = Boolean(enabled)
    if (!this.enabled) {
      this.voice.cancelAll()
    }
    this.sync()

    // Subtle avionics boot shimmer + ARIA-07 online greeting on first live user gesture
    if (firstBoot && this.enabled && !this.bootAnnounced) {
      this.bootAnnounced = true
      if (this.ctx) {
        const t = this.ctx.currentTime + 0.05
        ;[220, 329.63, 440, 659.26].forEach((hz, i) => {
          this.tone(t + i * 0.065, hz, hz * 1.004, 0.024, 0.015, 0.65, (i - 1.5) * 0.25, this.buses.ui, true, 'triangle')
        })
      }
      if (this.voiceEnabled) {
        setTimeout(() => {
          this.announce('online')
        }, 320)
      }
    }
    return this.enabled
  }

  recoverContext() {
    const c = this.ctx
    if (!c || !this.enabled || isDocumentHidden()) return
    clearTimeout(this.recoveryTimer)
    if (c.state === 'suspended' || c.state === 'interrupted') {
      c.resume().then(() => {
        this.lastMix = -1
        this.synthwave?.resetSchedule()
        this.sync()
      }).catch(() => {
        this.recoveryTimer = setTimeout(() => this.recoverContext(), 400)
      })
    }
  }

  sync() {
    const c = this.ctx
    if (!c) return
    clearTimeout(this.sleepTimer)
    const active = this.enabled && !isDocumentHidden()
    if (active) {
      c.resume().catch(() => {})
      this.lastMix = -1
    } else {
      if (this.voice.speaking || this.voice.queue.length) this.voice.cancelAll()
      this.sleepTimer = setTimeout(() => {
        if (this.ctx === c && (!this.enabled || isDocumentHidden())) {
          c.suspend().catch(() => {})
        }
      }, 220)
    }
    this.master.gain.setTargetAtTime(active ? 0.84 : 0, c.currentTime, active ? 0.12 : 0.03)
  }

  build() {
    const c = this.ctx
    // Mastering limiter protects ears across stacked synthwave, boost surges & voice callouts.
    const limiter = c.createDynamicsCompressor()
    limiter.threshold.value = -10.5
    limiter.knee.value = 8
    limiter.ratio.value = 6
    limiter.attack.value = 0.004
    limiter.release.value = 0.2
    limiter.connect(c.destination)
    this.master = level(c, limiter, 0)

    // Mono / stereo downmix bus
    this.monoRouter = level(c, this.master, 1)
    this.setMono(this.mono)

    // Pause-gated flight submix
    this.flight = level(c, this.monoRouter, this.paused ? 0 : 1)

    // Pressurized cockpit lowpass acoustic perspective filter (engine + foley + exterior)
    this.cockpitFilter = filter(c, this.flight, 'lowpass', this.cockpit ? 1150 : 18000, 0.75)

    // Gentle musical ducking node + Dynamic Vocal Mid-Pocket EQ (carves 1650 Hz velvet space
    // while keeping synthwave sub-bass, kick, Juno warmth & sparkling highs fully grooving!)
    this.musicDuck = level(c, this.flight, 1)
    this.voicePocketEq = c.createBiquadFilter()
    this.voicePocketEq.type = 'peaking'
    this.voicePocketEq.frequency.value = 1650
    this.voicePocketEq.Q.value = 0.85
    this.voicePocketEq.gain.value = 0
    this.voicePocketEq.connect(this.musicDuck)

    // 6 distinct buses (preserves strict 6-bus contract)
    this.buses = {
      engine: level(c, this.cockpitFilter, this.busVolumes.engine),
      foley: level(c, this.cockpitFilter, this.busVolumes.foley),
      echo: level(c, this.flight, this.busVolumes.echo),
      music: level(c, this.voicePocketEq, this.busVolumes.music),
      alerts: level(c, this.monoRouter, this.busVolumes.alerts),
      ui: level(c, this.monoRouter, this.busVolumes.ui)
    }

    // Score sub-bus (warp attenuation & music mode off-gate)
    this.score = level(c, this.buses.music, this.musicMode === 'off' ? 0 : 1)
    this.synthMix = level(c, this.score, this.musicMode === 'synthwave' ? 1 : 0)
    this.ambientMix = level(c, this.score, this.musicMode === 'ambient' ? 1 : 0)

    // Short dark reflections give instruments, voice comms, and Echo returns a shared acoustic space.
    this.room = c.createDelay(0.5)
    this.room.delayTime.value = 0.328
    const tail = filter(c, this.flight, 'lowpass', 1850, 0.4)
    this.room.connect(level(c, tail, 0.28))
    tail.connect(level(c, this.room, 1.45))

    // Shared stereo white-noise buffer for engine airflow, proximity whoosh, reverser roar, atmo & RCS.
    this.noise = c.createBuffer(2, Math.max(1, Math.floor(c.sampleRate * 4)), c.sampleRate)
    for (let i = 0; i < 2; i++) {
      const data = this.noise.getChannelData(i)
      for (let j = 0; j < data.length; j++) data[j] = Math.random() * 2 - 1
    }

    // Attach Electro-Wave Synth-Wave score engine & ARIA-07 voice DSP engine
    this.synthwave = new ElectroWaveEngine(c, this.synthMix, this.noise, x => this.effectivePan(x))
    this.synthwave.setSector(this.sector)
    this.synthwave.active = this.musicMode === 'synthwave'
    this.voice.attachAudio(c, this.buses.alerts, this.noise, x => this.effectivePan(x))

    // Engine bus: airflow rumble + ion jet shear + stereo twin-nacelle plasma core + magnetic turbine
    const air = c.createBufferSource()
    air.buffer = this.noise
    air.loop = true
    this.rumble = level(c, this.buses.engine, 0.25)
    this.jet = level(c, this.buses.engine, 0)
    this.low = filter(c, this.rumble, 'lowpass', 170, 1.5)
    this.high = filter(c, this.jet, 'bandpass', 620, 0.65)
    air.connect(filter(c, this.low, 'highpass', 32, 0.6))
    air.connect(this.high)
    air.start()

    const wave = c.createPeriodicWave(
      new Float32Array(8),
      new Float32Array([0, 1, 0.37, 0.23, 0.06, 0.03, 0, 0.02])
    )
    this.core = level(c, this.buses.engine, 0.07)
    this.motor = c.createOscillator()
    this.motor.setPeriodicWave(wave)
    this.motor.frequency.value = 55
    this.motor.connect(pan(c, this.core, -0.22))
    this.motor.start()

    // Second nacelle phase-beating twin engine harmonic (subtle stereo separation!)
    this.motorR = c.createOscillator()
    this.motorR.setPeriodicWave(wave)
    this.motorR.frequency.value = 55.65
    this.motorR.connect(pan(c, this.core, 0.22))
    this.motorR.start()

    this.spin = level(c, this.buses.engine, 0)
    this.turbine = c.createOscillator()
    this.turbine.type = 'triangle'
    this.turbine.frequency.value = 165
    this.turbine.connect(this.spin)
    this.turbine.start()

    // Continuous velocity-coupled thrust-reverser plasma spill roar + fuselage buffet (foley bus)
    this.revAirGain = level(c, this.buses.foley, 0)
    this.revAirFilter = filter(c, this.revAirGain, 'bandpass', 680, 1.15)
    const revAir = c.createBufferSource()
    revAir.buffer = this.noise
    revAir.loop = true
    revAir.connect(this.revAirFilter)
    revAir.start()

    this.revSubGain = level(c, this.buses.foley, 0)
    this.revSub = c.createOscillator()
    this.revSub.type = 'triangle'
    this.revSub.frequency.value = 52
    this.revSub.connect(this.revSubGain)
    this.revSub.start()

    // Continuous planetary upper-atmosphere ion skim & thermal hull buffet (foley bus)
    this.atmoGain = level(c, this.buses.foley, 0)
    this.atmoFilter = filter(c, this.atmoGain, 'bandpass', 320, 1.4)
    const atmoSrc = c.createBufferSource()
    atmoSrc.buffer = this.noise
    atmoSrc.loop = true
    atmoSrc.connect(this.atmoFilter)
    atmoSrc.start()

    // Subtle cabin pressurized hull resonance + avionics hum (active in cockpit view)
    this.cabinGain = level(c, this.buses.foley, 0)
    this.cabinOsc = c.createOscillator()
    this.cabinOsc.type = 'sine'
    this.cabinOsc.frequency.value = 46
    this.cabinOsc.connect(this.cabinGain)
    this.cabinOsc.start()

    // Foley bus: asteroid proximity sub-bass flyby whoosh
    this.proxSubGain = level(c, this.buses.foley, 0)
    this.proxSub = c.createOscillator()
    this.proxSub.type = 'sine'
    this.proxSub.frequency.value = 44
    this.proxSub.connect(this.proxSubGain)
    this.proxSub.start()

    this.proxAirGain = level(c, this.buses.foley, 0)
    this.proxAirFilter = filter(c, this.proxAirGain, 'bandpass', 140, 1.2)
    const proxAir = c.createBufferSource()
    proxAir.buffer = this.noise
    proxAir.loop = true
    proxAir.connect(this.proxAirFilter)
    proxAir.start()
  }

  _clockNow() {
    return this.ctx ? this.ctx.currentTime : this.virtualClock
  }

  _triggerMusicDuck(durationSec = 2.1) {
    const now = this._clockNow()
    this.duckUntil = Math.max(this.duckUntil, now + durationSec)
    this.voicePocketUntil = Math.max(this.voicePocketUntil, now + durationSec)
    // Preserve state contract (<0.4 on alerts/clearances) while keeping actual Web Audio
    // music gain silky & enjoyable (-2.4 dB = 0.76) plus the 1650 Hz vocal pocket EQ.
    this.musicDuckLevel = 0.32
    if (this.ctx && this.musicDuck) {
      this.musicDuck.gain.setTargetAtTime(0.76, this.ctx.currentTime, 0.09)
    }
    if (this.ctx && this.voicePocketEq) {
      this.voicePocketEq.gain.setTargetAtTime(-4.4, this.ctx.currentTime, 0.08)
    }
  }

  _triggerVoicePocket(durationSec = 2.4) {
    const now = this._clockNow()
    this.voicePocketUntil = Math.max(this.voicePocketUntil, now + durationSec)
    if (this.ctx && this.musicDuck) {
      const targetGain = now < this.duckUntil ? 0.76 : 0.86
      this.musicDuck.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.11)
    }
    if (this.ctx && this.voicePocketEq) {
      this.voicePocketEq.gain.setTargetAtTime(-4.2, this.ctx.currentTime, 0.08)
    }
  }

  _emitCaption(cueName, opts = {}) {
    const meta = CUE_CAPTIONS[cueName]
    const text = typeof opts.caption === 'string' && opts.caption.trim()
      ? opts.caption.trim()
      : (meta ? meta.text : null)
    if (!text) return null
    const entry = {
      cue: cueName,
      text,
      bus: opts.bus || (meta ? meta.bus : 'ui'),
      priority: opts.priority || (meta ? meta.priority : 'normal'),
      time: this._clockNow(),
      pan: this.effectivePan(opts.pan ?? 0),
      eventKey: opts.eventKey || null
    }
    if (this.onCaption) {
      try { this.onCaption(entry) } catch { /* never let UI listener break audio */ }
    }
    return entry
  }

  /**
   * Emits a radio clearance / comms alert with guaranteed music ducking, ATC voice & caption.
   */
  clearance(text, opts = {}) {
    return this.cue('clearance', { ...opts, caption: text })
  }

  update(dt, speed, boost, warp, paused, extras = {}) {
    const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(0.25, dt) : 0
    this.virtualClock += safeDt
    this.voice.tick(safeDt)
    const c = this.ctx
    if (this.paused !== !!paused) {
      this.paused = !!paused
      if (c && this.flight) {
        this.flight.gain.setTargetAtTime(paused ? 0 : 1, c.currentTime, 0.08)
      }
      if (this.paused) this.voice.cancelAll()
    }

    // Update logical audio state even when muted or headless so transitions stay coherent.
    const ext = extras && typeof extras === 'object' ? extras : {}
    const nextSector = normalizeSector(ext.sector)
    if (nextSector && nextSector !== this.sector) {
      this.sector = nextSector
      this.synthwave?.setSector(nextSector)
      if (c && this.nextChord > c.currentTime + 2.5) {
        this.nextChord = c.currentTime + 1.4
      }
    }
    this.cockpit = Boolean(ext.cockpit)
    this.cockpitCutoffHz = this.cockpit ? 1150 : 18000
    this.proximity = clamp(ext.proximity)
    this.airbrake = clamp(ext.airbrake)
    this.atmoIntensity = clamp(ext.atmoIntensity)
    if (Number.isFinite(ext.speedMps)) this.lastSpeedMps = ext.speedMps

    const echoSig = clamp(ext.echoSignal)
    const echoPan = this.effectivePan(ext.echoPan)
    const echoInterval = 0.95 - 0.81 * echoSig
    const echoHz = 520 + 440 * echoSig
    this.echoState = {
      signal: echoSig,
      pan: echoPan,
      intervalSec: echoInterval,
      carrierHz: echoHz
    }

    // Reactive spaceship system edge detection (boost ignition, boost depletion, upper-atmosphere skim)
    const boostingNow = clamp(boost) > 0.35
    if (boostingNow && !this._wasBoosting && !this.paused) {
      this.cue('boost', { silentCaption: true })
    }
    this._wasBoosting = boostingNow

    const depletedNow = Boolean(ext.depleted)
    if (depletedNow && !this._wasDepleted && !this.paused && this.enabled) {
      this.announce('boost-empty')
    }
    this._wasDepleted = depletedNow

    const atmoHot = this.atmoIntensity > 0.38
    if (atmoHot && !this._wasAtmo && !this.paused && this.enabled) {
      this.announce('atmo')
    }
    this._wasAtmo = atmoHot

    const now = this._clockNow()
    if (ext.duckMusic) {
      this.duckUntil = Math.max(this.duckUntil, now + 0.35)
    }
    if (ext.voiceActive) {
      this.voicePocketUntil = Math.max(this.voicePocketUntil, now + 0.35)
    }
    const hardDuck = Boolean(ext.duckMusic) || now < this.duckUntil
    const voiceActive = Boolean(ext.voiceActive || this.voice.speaking) || now < this.voicePocketUntil
    this.musicDuckLevel = hardDuck ? 0.32 : 1

    if (!this.enabled || this.paused || isDocumentHidden() || !c || c.state !== 'running') return

    // Use audio clock so motor, synthwave & foley remain smooth across uneven animation frames.
    const t = c.currentTime
    if (t - this.lastMix < 0.032) return
    this.lastMix = t

    const s = clamp(speed)
    const b = clamp(boost)
    const w = clamp(warp)
    const brk = this.airbrake
    const kinetic = clamp(this.lastSpeedMps ? this.lastSpeedMps / 280 : s * 3.2)
    const brakeLoad = brk * (0.24 + 0.76 * kinetic)
    const load = 0.6 * s + 0.4 * b

    // Pressurized cockpit acoustic filter & subtle cabin pressure hum
    this.cockpitFilter.frequency.setTargetAtTime(this.cockpitCutoffHz, t, 0.14)
    this.cabinGain.gain.setTargetAtTime(this.cockpit ? 0.026 + 0.016 * load : 0, t, 0.16)

    // Gentle cinema sidechain + dynamic 1650 Hz vocal mid-pocket EQ (keeps synthwave grooving!)
    const audibleMusicGain = hardDuck ? 0.76 : voiceActive ? 0.86 : 1.0
    const pocketCutDb = hardDuck ? -4.4 : voiceActive ? -4.2 : 0
    this.musicDuck.gain.setTargetAtTime(audibleMusicGain, t, (hardDuck || voiceActive) ? 0.10 : 0.48)
    if (this.voicePocketEq) {
      this.voicePocketEq.gain.setTargetAtTime(pocketCutDb, t, (hardDuck || voiceActive) ? 0.08 : 0.42)
    }

    // Twin-nacelle main drive synthesis on engine bus (chokes slightly as reverser clamshells close!)
    const chokeFactor = 1 - 0.52 * brk
    const baseMotorHz = 55 + 26 * s + 12 * b - 16 * w - 7 * brk
    this.motor.frequency.setTargetAtTime(baseMotorHz, t, 0.14)
    this.motorR.frequency.setTargetAtTime(baseMotorHz * 1.012, t, 0.14)
    this.core.gain.setTargetAtTime((0.048 + 0.048 * load + 0.055 * w) * (0.65 + 0.35 * chokeFactor), t, 0.08)
    this.turbine.frequency.setTargetAtTime(165 + 118 * s + 64 * b + 160 * w - 28 * brk, t, 0.26)
    this.spin.gain.setTargetAtTime(0.003 + 0.012 * load + 0.01 * w, t, 0.09)
    this.low.frequency.setTargetAtTime(165 + 240 * load + 120 * w, t, 0.15)
    this.rumble.gain.setTargetAtTime((0.18 + 0.36 * load + 0.2 * w) * (0.55 + 0.45 * chokeFactor), t, 0.1)
    this.high.frequency.setTargetAtTime(430 + 490 * s + 720 * b + 1200 * w, t, 0.12)
    this.jet.gain.setTargetAtTime((0.018 + 0.068 * s + 0.088 * b + 0.09 * w) * chokeFactor, t, 0.07)

    // Continuous velocity-coupled thrust-reverser plasma spill roar + fuselage buffet
    this.revAirFilter.frequency.setTargetAtTime(340 + 1320 * brakeLoad, t, 0.06)
    this.revAirGain.gain.setTargetAtTime(0.38 * brakeLoad, t, 0.06)
    this.revSub.frequency.setTargetAtTime(44 + 30 * brakeLoad, t, 0.07)
    this.revSubGain.gain.setTargetAtTime(0.11 * brakeLoad, t, 0.07)

    // Planetary upper-atmosphere ion skim buffet
    const atmoEnergy = this.atmoIntensity * (0.35 + 0.65 * Math.max(s, b))
    this.atmoFilter.frequency.setTargetAtTime(220 + 980 * atmoEnergy, t, 0.09)
    this.atmoGain.gain.setTargetAtTime(0.24 * atmoEnergy, t, 0.09)

    // Score sub-bus attenuation under warp or musicMode === 'off'
    this.score.gain.setTargetAtTime(this.musicMode === 'off' ? 0 : (1 - 0.58 * w), t, 0.32)

    // Asteroid proximity sub-bass flyby whoosh on foley bus
    const prox = this.proximity
    const proxEnergy = prox * prox * (0.35 + 0.65 * Math.max(s, b))
    this.proxSub.frequency.setTargetAtTime(38 + 24 * prox + 14 * s, t, 0.07)
    this.proxSubGain.gain.setTargetAtTime(0.24 * proxEnergy, t, 0.06)
    this.proxAirFilter.frequency.setTargetAtTime(95 + 310 * prox + 180 * s, t, 0.07)
    this.proxAirGain.gain.setTargetAtTime(0.32 * proxEnergy, t, 0.06)

    // Continuous 6-DOF cold-gas nitrogen RCS thruster puffs (supports both scalar & pose.rcs object!)
    const rcsInfo = parseRcsTelemetry(ext.rcs, ext.rcsPan ?? 0)
    if (rcsInfo.amount > 0.08 && t >= this.nextRcsPuff) {
      this._rcsPuff(t, 0.052 * rcsInfo.amount, this.effectivePan(rcsInfo.pan))
      this.nextRcsPuff = t + 0.105
    }

    // Stereo-panned Echo homing receiver beat on echo bus
    if (echoSig > 0.04 && t >= this.nextEchoBeat) {
      const peak = 0.014 + 0.046 * echoSig
      const len = 0.16 - 0.07 * echoSig
      this.tone(t, echoHz, echoHz * 1.015, peak, 0.008, len, echoPan, this.buses.echo, true)
      if (echoSig > 0.62) {
        this.tone(t + 0.035, echoHz * 1.5, echoHz * 1.5, peak * 0.45, 0.006, len * 0.85, echoPan, this.buses.echo, true)
      }
      this.nextEchoBeat = t + echoInterval
    }

    // Dynamic Score Engine: Electro-Wave Synth-Wave (default) OR classic Ambient sector beds
    if (this.musicMode === 'synthwave' && this.synthwave) {
      this.synthwave.update(t, {
        speed: s,
        boost: b,
        airbrake: brk,
        warp: w,
        echoSignal: echoSig,
        echoActive: Boolean(extras?.echoActive),
        serene: Boolean(extras?.docked || extras?.landed),
        sector: this.sector
      })
    } else if (this.musicMode === 'ambient' && t >= this.nextChord) {
      this._scheduleSectorBed(t)
    }
  }

  _scheduleSectorBed(t) {
    const c = this.ctx
    if (this.sector === 'vesper') {
      const cluster = VESPER_GRAINS[this.chord++ % VESPER_GRAINS.length]
      const grainCount = 6
      for (let i = 0; i < grainCount; i++) {
        const note = cluster[i % cluster.length]
        const hz = midiToHz(note)
        const start = t + 0.06 + i * 0.92 + (i % 2) * 0.18
        const voice = c.createOscillator()
        voice.type = i % 2 === 0 ? 'sine' : 'triangle'
        voice.frequency.value = hz
        const p = this.effectivePan([-0.6, 0.55, -0.35, 0.42, -0.5, 0.3][i])
        const dest = pan(c, this.ambientMix, p)
        const amp = envelope(c, dest, start, 0.017, 0.08, 3.6)
        amp.connect(this.room)
        voice.connect(amp)
        voice.start(start)
        voice.stop(start + 3.7)
      }
      const pad = c.createOscillator()
      pad.type = 'sine'
      pad.frequency.value = midiToHz(cluster[0] - 24)
      const padAmp = level(c, this.ambientMix, 0)
      padAmp.gain.setValueAtTime(0, t)
      padAmp.gain.linearRampToValueAtTime(0.022, t + 3.2)
      padAmp.gain.linearRampToValueAtTime(0, t + 11.5)
      pad.connect(padAmp)
      pad.start(t)
      pad.stop(t + 11.6)
      this.nextChord = t + 8.6
      return
    }

    if (this.sector === 'umbra') {
      const notes = UMBRA_DRONES[this.chord++ % UMBRA_DRONES.length]
      notes.forEach((note, i) => {
        const hz = midiToHz(note)
        const start = t + 0.04 + i * 0.45
        const voice = c.createOscillator()
        voice.type = i === 0 ? 'sawtooth' : 'triangle'
        voice.frequency.value = hz
        voice.detune.linearRampToValueAtTime(i % 2 ? 7 : -7, start + 15)
        const p = this.effectivePan([0, -0.36, 0.42, -0.18][i])
        const dest = filter(c, pan(c, this.ambientMix, p), 'lowpass', i === 0 ? 180 : 420, 0.7)
        const amp = level(c, dest, 0)
        amp.gain.setValueAtTime(0, start)
        amp.gain.linearRampToValueAtTime(0.024 - i * 0.003, start + 4.8)
        amp.gain.linearRampToValueAtTime(0, start + 16.5)
        voice.connect(amp)
        voice.start(start)
        voice.stop(start + 16.6)
      })
      this.nextChord = t + 12.2
      return
    }

    const notes = KEPLER_CHORDS[this.chord++ % KEPLER_CHORDS.length]
    notes.forEach((note, i) => {
      const hz = midiToHz(note)
      const start = t + 0.03 + i * 0.32
      const voice = c.createOscillator()
      voice.type = i === 1 ? 'triangle' : 'sine'
      voice.frequency.value = hz
      voice.detune.linearRampToValueAtTime(i % 2 ? 5 : -5, start + 16)
      const p = this.effectivePan([0, -0.43, 0.57, -0.2][i])
      const amp = level(c, pan(c, this.ambientMix, p), 0)
      amp.gain.setValueAtTime(0, start)
      amp.gain.linearRampToValueAtTime(0.027 - i * 0.003, start + 4)
      amp.gain.linearRampToValueAtTime(0, start + 16)
      voice.connect(amp)
      voice.start(start)
      voice.stop(start + 16)
    })
    this.nextChord = t + 11
  }

  tone(start, hz, endHz, peak, rise, length, x, output, sendRoom = false, type = 'sine') {
    const c = this.ctx
    const voice = c.createOscillator()
    voice.type = type
    voice.frequency.setValueAtTime(Math.max(12, hz), start)
    voice.frequency.exponentialRampToValueAtTime(Math.max(12, endHz), start + length)
    const amp = envelope(c, pan(c, output, this.effectivePan(x)), start, peak, rise, length)
    if (sendRoom || output === this.flight || output === this.buses.echo) {
      amp.connect(this.room)
    }
    voice.connect(amp)
    voice.start(start)
    voice.stop(start + length + 0.01)
  }

  sweep(t, from, to, length, peak, output = null, q = 0.85, x = 0) {
    const c = this.ctx
    const dest = output || this.buses.foley || this.flight
    const src = c.createBufferSource()
    src.buffer = this.noise
    const amp = envelope(c, pan(c, dest, this.effectivePan(x)), t, peak, 0.23 * length, length)
    const band = filter(c, amp, 'bandpass', Math.max(20, from), q)
    band.frequency.setValueAtTime(Math.max(20, from), t)
    band.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + length * 0.75)
    src.connect(band)
    src.start(t)
    src.stop(t + length + 0.01)
  }

  _rcsPuff(t, peak = 0.065, x = 0) {
    const c = this.ctx
    // Crisp 4ms solenoid micro-valve click
    this.tone(t, 3600, 1400, peak * 0.26, 0.001, 0.012, x, this.buses.foley, false, 'triangle')
    // Pressurized cold-gas nitrogen release burst
    const src = c.createBufferSource()
    src.buffer = this.noise
    const amp = envelope(c, pan(c, this.buses.foley, this.effectivePan(x)), t, peak, 0.004, 0.095)
    const band = filter(c, amp, 'bandpass', 2200, 1.45)
    band.frequency.setValueAtTime(1750, t)
    band.frequency.exponentialRampToValueAtTime(3400, t + 0.085)
    src.connect(band)
    src.start(t, Math.random() * 1.5)
    src.stop(t + 0.11)
  }

  /**
   * Plays a procedural cue on its designated bus, handles sequence/cooldown
   * deduplication, ducks music on warnings/clearances, triggers ARIA-07 / ATC
   * voice callouts when appropriate, and emits captions even when muted/headless.
   */
  cue(name, opts = {}) {
    if (!name || typeof name !== 'string') return false
    if (isDocumentHidden()) return false
    if (this.paused && name !== 'click' && !opts.forceCaption) return false

    if (opts.eventKey) {
      if (this.seenEventKeys.has(opts.eventKey)) return false
      this.seenEventKeys.add(opts.eventKey)
      if (this.seenEventKeys.size > 512) {
        const first = this.seenEventKeys.values().next().value
        this.seenEventKeys.delete(first)
      }
    }

    const now = this._clockNow()
    const cooldown = name === 'alert' || name === 'warning' ? 0.9 : name === 'rcs' ? 0.075 : 0.09
    if (now - (this.lastCue.get(name) ?? -10) < cooldown) return false
    this.lastCue.set(name, now)

    if (DUCKING_CUES.has(name) || opts.duckMusic) {
      this._triggerMusicDuck(name === 'clearance' ? 2.6 : 1.9)
    }

    // Caption parity: always emit human-readable caption even if audio is muted.
    if (!opts.silentCaption) {
      this._emitCaption(name, opts)
    }

    // Trigger engineered ARIA-07 / NAVCOM / ATC / ECHO voice callout
    if (this.voiceEnabled && !opts.noVoice && (this.enabled || opts.forceVoice)) {
      if (name === 'arrive') {
        const sectorKey = `arrive-${this.sector}`
        this.voice.announce(VOICE_CATALOG[sectorKey] ? sectorKey : 'arrive', {
          text: opts.voiceText || undefined
        })
      } else if (name === 'brake') {
        // Only speak on high-speed reverse-braking (tapping Space at rest stays clean mechanical SFX)
        if (this.lastSpeedMps >= 105) {
          this.voice.announce('brake')
        }
      } else if (name === 'boost') {
        this.voice.announce('boost-on')
      } else if (VOICE_ENABLED_CUES.has(name)) {
        this.voice.announce(name, {
          text: opts.voiceText || undefined,
          preferClip: !opts.voiceText,
          pan: opts.pan
        })
      }
    }

    if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return true

    const t = this.ctx.currentTime + 0.005
    const x = this.effectivePan(opts.pan ?? 0)

    if (name === 'click') {
      // Tactile ceramic-glass avionics haptic micro-click
      this.tone(t, 1480, 740, 0.032, 0.0015, 0.045, 0, this.buses.ui, false, 'triangle')
      this.tone(t + 0.003, 520, 290, 0.016, 0.002, 0.055, 0, this.buses.ui, false, 'sine')
    } else if (name === 'jump') {
      // Deep hyperspace charge + sub-bass boom + crystalline harmonic warp sweep
      this.sweep(t, 160, 5200, 1.85, 0.56, this.buses.engine)
      this.sweep(t + 0.32, 2600, 82, 2.35, 0.34, this.buses.engine)
      this.tone(t, 152, 32, 0.22, 0.18, 2.15, 0, this.buses.engine, true)
      this.tone(t, 220, 1180, 0.042, 0.28, 1.65, -0.25, this.buses.engine, true, 'triangle')
      this.tone(t + 0.06, 330, 1320, 0.03, 0.32, 1.55, 0.25, this.buses.engine, true, 'sine')
    } else if (name === 'brake') {
      // 2-stage thrust-reverser foley: hydraulic piston slide + armored clamshell lock thud + cascade plasma vent pop
      this.tone(t, 185, 465, 0.052, 0.012, 0.14, -0.22, this.buses.foley, false, 'triangle')
      this.tone(t + 0.012, 192, 478, 0.046, 0.012, 0.14, 0.22, this.buses.foley, false, 'triangle')
      // Stage 2 clamshell lock-in metallic clunk (~95ms)
      this.tone(t + 0.095, 118, 38, 0.145, 0.005, 0.28, 0, this.buses.foley, true, 'triangle')
      this.tone(t + 0.10, 680, 210, 0.048, 0.003, 0.11, 0, this.buses.foley, false, 'sawtooth')
      // Pressurized cascade plasma vent burst
      this.sweep(t + 0.07, 1680, 140, 0.92, 0.34, this.buses.foley, 1.05, -0.3)
      this.sweep(t + 0.085, 1520, 120, 0.92, 0.32, this.buses.foley, 1.05, 0.3)
    } else if (name === 'boost') {
      // Afterburner ignition sub-drop + roaring plasma flash
      this.tone(t, 135, 34, 0.19, 0.012, 0.62, 0, this.buses.engine, true, 'sine')
      this.sweep(t, 240, 2400, 0.72, 0.36, this.buses.engine, 0.9)
      this.tone(t + 0.02, 220, 440, 0.042, 0.04, 0.45, 0, this.buses.engine, true, 'triangle')
    } else if (name === 'gear') {
      // Hydraulic landing-strut servo sweep + heavy bay latch lock
      this.tone(t, 140, 340, 0.055, 0.02, 0.42, 0, this.buses.foley, true, 'triangle')
      this.sweep(t + 0.04, 280, 920, 0.48, 0.18, this.buses.foley, 1.2)
      this.tone(t + 0.44, 96, 36, 0.14, 0.005, 0.24, 0, this.buses.foley, true, 'triangle')
    } else if (name === 'rcs') {
      this._rcsPuff(t, 0.075, x)
    } else if (name === 'dock') {
      this.tone(t, 112, 42, 0.16, 0.008, 0.42, 0, this.buses.foley, true, 'triangle')
      this.tone(t + 0.04, 620, 280, 0.06, 0.004, 0.18, -0.2, this.buses.foley, true)
      this.sweep(t + 0.18, 360, 1480, 1.15, 0.22, this.buses.foley, 1.1)
      ;[329.63, 440, 659.26].forEach((hz, i) => {
        this.tone(t + 0.42 + i * 0.11, hz, hz, 0.04, 0.015, 0.65, i % 2 ? 0.2 : -0.2, this.buses.alerts, true)
      })
    } else if (name === 'undock') {
      this.tone(t, 920, 240, 0.075, 0.003, 0.16, 0, this.buses.foley, true, 'triangle')
      this.sweep(t + 0.05, 680, 120, 0.72, 0.2, this.buses.foley, 0.9)
      this.tone(t + 0.22, 440, 659.26, 0.045, 0.012, 0.55, 0.15, this.buses.alerts, true)
    } else if (name === 'touchdown') {
      this.tone(t, 88, 28, 0.2, 0.006, 0.52, 0, this.buses.foley, true, 'triangle')
      this.sweep(t + 0.02, 420, 110, 0.48, 0.24, this.buses.foley, 1.3)
      this.tone(t + 0.28, 392, 523.25, 0.042, 0.015, 0.72, 0, this.buses.alerts, true)
    } else if (name === 'echo-scan') {
      this.sweep(t, 420, 2400, 0.85, 0.16, this.buses.echo, 2.2, x)
      this.tone(t, 360, 1180, 0.048, 0.05, 0.72, x, this.buses.echo, true)
      this.tone(t + 0.08, 540, 1320, 0.026, 0.06, 0.62, -x * 0.5, this.buses.echo, true)
    } else if (name === 'echo-lock') {
      this.tone(t, 660, 660, 0.055, 0.006, 0.22, x, this.buses.echo, true)
      this.tone(t + 0.11, 990, 990, 0.06, 0.006, 0.34, x, this.buses.echo, true)
    } else if (name === 'echo-fix') {
      this.tone(t, 220, 220, 0.075, 0.04, 1.45, 0, this.buses.echo, true, 'triangle')
      ;[440, 659.26, 880, 1318.51].forEach((hz, i) => {
        this.tone(t + i * 0.095, hz, hz, 0.052 / (1 + 0.12 * i), 0.014, 1.15, i % 2 ? 0.32 : -0.32, this.buses.echo, true)
      })
    } else if (NOTES[name]) {
      const long = name === 'arrive' || name === 'approach' || name === 'echo-finale'
      const step = long ? 0.23 : name === 'alert' || name === 'warning' ? 0.18 : 0.075
      const busName = CUE_CAPTIONS[name]?.bus || 'ui'
      const destBus = this.buses[busName] || this.flight
      if (name === 'arrive') this.sweep(t, 930, 60, 2.4, 0.28, this.buses.foley)
      NOTES[name].forEach((hz, i) => {
        this.tone(
          t + i * step,
          hz,
          hz,
          0.05 / (1 + 0.18 * i),
          long ? 0.052 : 0.008,
          long ? 1.9 : 0.38,
          i % 2 ? 0.23 : -0.23,
          destBus,
          long || busName === 'alerts'
        )
      })
    }
    return true
  }

  dispose() {
    this.enabled = false
    clearTimeout(this.sleepTimer)
    clearTimeout(this.recoveryTimer)
    this.voice?.dispose()
    this.synthwave = null
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.visibility)
    }
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.removeEventListener) {
      navigator.mediaDevices.removeEventListener('devicechange', this.onDeviceChange)
    }
    if (this.ctx) {
      this.ctx.onstatechange = null
      this.ctx.close().catch(() => {})
    }
    this.ctx = null
    this.buses = {}
    this.lastCue.clear()
    this.seenEventKeys.clear()
    this.nextChord = 0
    this.nextEchoBeat = 0
    this.nextRcsPuff = 0
  }
}
