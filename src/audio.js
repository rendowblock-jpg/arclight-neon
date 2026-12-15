// Frequencies are in Hz. The ship's idle resonance shares the score's low A.
// 6-bus spatial procedural Web Audio engine with caption parity & AudioContext recovery.

export const AUDIO_BUSES = Object.freeze(['engine', 'foley', 'echo', 'music', 'alerts', 'ui'])

export const CUE_CAPTIONS = Object.freeze({
  click: Object.freeze({ text: 'UI selection', bus: 'ui', priority: 'low' }),
  select: Object.freeze({ text: 'Target locked', bus: 'ui', priority: 'normal' }),
  engage: Object.freeze({ text: 'Autopilot engaged', bus: 'ui', priority: 'normal' }),
  disengage: Object.freeze({ text: 'Autopilot disengaged', bus: 'ui', priority: 'normal' }),
  approach: Object.freeze({ text: 'Gate aperture approach', bus: 'alerts', priority: 'normal' }),
  jump: Object.freeze({ text: 'Gate transit initiated', bus: 'engine', priority: 'high' }),
  arrive: Object.freeze({ text: 'Sector transit complete', bus: 'alerts', priority: 'high' }),
  brake: Object.freeze({ text: 'Retro-braking thrusters', bus: 'foley', priority: 'normal' }),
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
  alert: [587.33, 587.33],
  warning: [523.25, 392.0],
  clearance: [440, 554.37, 659.26]
}

const SECTOR_NAMES = ['kepler', 'vesper', 'umbra']
const DUCKING_CUES = new Set(['alert', 'warning', 'clearance'])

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
    this.sector = normalizeSector(options.sector) || 'kepler'
    this.cockpit = false
    this.cockpitCutoffHz = 18000
    this.proximity = 0
    this.musicDuckLevel = 1
    this.duckUntil = 0
    this.virtualClock = 0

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
    if (enabled && !this.ctx) {
      // Create and resume in the original pointer/keyboard gesture.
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
    this.sync()
    return this.enabled
  }

  recoverContext() {
    const c = this.ctx
    if (!c || !this.enabled || isDocumentHidden()) return
    clearTimeout(this.recoveryTimer)
    if (c.state === 'suspended' || c.state === 'interrupted') {
      c.resume().then(() => {
        this.lastMix = -1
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
      this.sleepTimer = setTimeout(() => {
        if (this.ctx === c && (!this.enabled || isDocumentHidden())) {
          c.suspend().catch(() => {})
        }
      }, 220)
    }
    this.master.gain.setTargetAtTime(active ? 0.8 : 0, c.currentTime, active ? 0.12 : 0.03)
  }

  build() {
    const c = this.ctx

    // Peak limiter protects ears across stacked cues and boost surges.
    const limiter = c.createDynamicsCompressor()
    limiter.threshold.value = -11
    limiter.knee.value = 8
    limiter.ratio.value = 6
    limiter.attack.value = 0.005
    limiter.release.value = 0.22
    limiter.connect(c.destination)

    this.master = level(c, limiter, 0)

    // Mono / stereo downmix bus
    this.monoRouter = level(c, this.master, 1)
    this.setMono(this.mono)

    // Pause-gated flight submix
    this.flight = level(c, this.monoRouter, this.paused ? 0 : 1)

    // Pressurized cockpit lowpass acoustic perspective filter (engine + foley + exterior)
    this.cockpitFilter = filter(c, this.flight, 'lowpass', this.cockpit ? 1150 : 18000, 0.75)

    // Music ducking node (smoothly ducks under warnings, alerts, and voice/clearances)
    this.musicDuck = level(c, this.flight, this.musicDuckLevel)

    // 6 distinct buses
    this.buses = {
      engine: level(c, this.cockpitFilter, this.busVolumes.engine),
      foley: level(c, this.cockpitFilter, this.busVolumes.foley),
      echo: level(c, this.flight, this.busVolumes.echo),
      music: level(c, this.musicDuck, this.busVolumes.music),
      alerts: level(c, this.monoRouter, this.busVolumes.alerts),
      ui: level(c, this.monoRouter, this.busVolumes.ui)
    }

    // Backward-compatible alias for score sub-bus (warp attenuation)
    this.score = level(c, this.buses.music, 1)

    // Short dark reflections give instruments and Echo returns a shared acoustic space.
    this.room = c.createDelay(0.5)
    this.room.delayTime.value = 0.328
    const tail = filter(c, this.flight, 'lowpass', 1850, 0.4)
    this.room.connect(level(c, tail, 0.28))
    tail.connect(level(c, this.room, 1.45))

    // Shared stereo white-noise buffer for engine airflow, proximity whoosh, brake, and RCS puffs.
    this.noise = c.createBuffer(2, Math.max(1, Math.floor(c.sampleRate * 4)), c.sampleRate)
    for (let i = 0; i < 2; i++) {
      const data = this.noise.getChannelData(i)
      for (let j = 0; j < data.length; j++) data[j] = Math.random() * 2 - 1
    }

    // Engine bus: airflow rumble + jet hiss + periodic core + triangle turbine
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
    this.motor.connect(this.core)
    this.motor.start()

    this.spin = level(c, this.buses.engine, 0)
    this.turbine = c.createOscillator()
    this.turbine.type = 'triangle'
    this.turbine.frequency.value = 165
    this.turbine.connect(this.spin)
    this.turbine.start()

    // Subtle cabin pressurized hull resonance (active in cockpit view)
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
    this.musicDuckLevel = 0.26
    if (this.ctx && this.musicDuck) {
      this.musicDuck.gain.setTargetAtTime(0.26, this.ctx.currentTime, 0.06)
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
   * Emits a radio clearance / comms alert with guaranteed music ducking and caption.
   */
  clearance(text, opts = {}) {
    return this.cue('clearance', { ...opts, caption: text })
  }

  update(dt, speed, boost, warp, paused, extras = {}) {
    const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(0.25, dt) : 0
    this.virtualClock += safeDt

    const c = this.ctx
    if (this.paused !== !!paused) {
      this.paused = !!paused
      if (c && this.flight) {
        this.flight.gain.setTargetAtTime(paused ? 0 : 1, c.currentTime, 0.08)
      }
    }

    // Update logical audio state even when muted or headless so transitions stay coherent.
    const ext = extras && typeof extras === 'object' ? extras : {}
    const nextSector = normalizeSector(ext.sector)
    if (nextSector && nextSector !== this.sector) {
      this.sector = nextSector
      // Schedule next sector bed smoothly soon after sector change
      if (c && this.nextChord > c.currentTime + 2.5) {
        this.nextChord = c.currentTime + 1.4
      }
    }

    this.cockpit = Boolean(ext.cockpit)
    this.cockpitCutoffHz = this.cockpit ? 1150 : 18000
    this.proximity = clamp(ext.proximity)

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

    const now = this._clockNow()
    const shouldDuck = Boolean(ext.duckMusic || ext.voiceActive) || now < this.duckUntil
    if (ext.duckMusic || ext.voiceActive) {
      this.duckUntil = Math.max(this.duckUntil, now + 0.35)
    }
    this.musicDuckLevel = shouldDuck ? 0.26 : 1

    if (!this.enabled || this.paused || isDocumentHidden() || !c || c.state !== 'running') return

    // Use audio clock so motor & beds remain smooth across uneven animation frames.
    const t = c.currentTime
    if (t - this.lastMix < 0.032) return
    this.lastMix = t

    const s = clamp(speed)
    const b = clamp(boost)
    const w = clamp(warp)
    const load = 0.6 * s + 0.4 * b

    // Pressurized cockpit acoustic filter & subtle cabin pressure hum
    this.cockpitFilter.frequency.setTargetAtTime(this.cockpitCutoffHz, t, 0.14)
    this.cabinGain.gain.setTargetAtTime(this.cockpit ? 0.024 + 0.015 * load : 0, t, 0.16)

    // Music ducking under warnings / voice
    this.musicDuck.gain.setTargetAtTime(this.musicDuckLevel, t, shouldDuck ? 0.06 : 0.42)

    // Main drive synthesis on engine bus
    this.motor.frequency.setTargetAtTime(55 + 26 * s + 11 * b - 16 * w, t, 0.16)
    this.core.gain.setTargetAtTime(0.068 + 0.043 * load + 0.055 * w, t, 0.08)
    this.turbine.frequency.setTargetAtTime(165 + 111 * s + 56 * b + 160 * w, t, 0.29)
    this.spin.gain.setTargetAtTime(0.004 + 0.011 * load + 0.01 * w, t, 0.09)
    this.low.frequency.setTargetAtTime(175 + 235 * load + 120 * w, t, 0.16)
    this.rumble.gain.setTargetAtTime(0.28 + 0.36 * load + 0.2 * w, t, 0.1)
    this.high.frequency.setTargetAtTime(430 + 470 * s + 680 * b + 1200 * w, t, 0.12)
    this.jet.gain.setTargetAtTime(0.018 + 0.068 * s + 0.082 * b + 0.09 * w, t, 0.07)
    this.score.gain.setTargetAtTime(1 - 0.6 * w, t, 0.36)

    // Asteroid proximity sub-bass flyby whoosh on foley bus
    const prox = this.proximity
    const proxEnergy = prox * prox * (0.35 + 0.65 * Math.max(s, b))
    this.proxSub.frequency.setTargetAtTime(38 + 24 * prox + 14 * s, t, 0.07)
    this.proxSubGain.gain.setTargetAtTime(0.24 * proxEnergy, t, 0.06)
    this.proxAirFilter.frequency.setTargetAtTime(95 + 310 * prox + 180 * s, t, 0.07)
    this.proxAirGain.gain.setTargetAtTime(0.32 * proxEnergy, t, 0.06)

    // Continuous RCS thruster puff foley when strafe/attitude thrusters fire
    const rcsAmt = clamp(ext.rcs)
    if (rcsAmt > 0.08 && t >= this.nextRcsPuff) {
      this._rcsPuff(t, 0.045 * rcsAmt, this.effectivePan(ext.rcsPan ?? 0))
      this.nextRcsPuff = t + 0.11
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

    // Sector-unique procedural ambient music beds
    if (t >= this.nextChord) {
      this._scheduleSectorBed(t)
    }
  }

  _scheduleSectorBed(t) {
    const c = this.ctx
    if (this.sector === 'vesper') {
      // Vesper Drift: granular crystalline ice rhythm & shimmering bell harmonics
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
        const dest = pan(c, this.score, p)
        const amp = envelope(c, dest, start, 0.017, 0.08, 3.6)
        amp.connect(this.room)
        voice.connect(amp)
        voice.start(start)
        voice.stop(start + 3.7)
      }
      // Underlying warm glacial pad root
      const pad = c.createOscillator()
      pad.type = 'sine'
      pad.frequency.value = midiToHz(cluster[0] - 24)
      const padAmp = level(c, this.score, 0)
      padAmp.gain.setValueAtTime(0, t)
      padAmp.gain.linearRampToValueAtTime(0.022, t + 2.2)
      padAmp.gain.linearRampToValueAtTime(0, t + 8.6)
      pad.connect(padAmp)
      pad.start(t)
      pad.stop(t + 8.7)
      this.nextChord = t + 6.8
      return
    }

    if (this.sector === 'umbra') {
      // Umbra Expanse: deep slowly detuning drone with dark sub-harmonics
      const chord = UMBRA_DRONES[this.chord++ % UMBRA_DRONES.length]
      const bedFilter = filter(c, this.score, 'lowpass', 420, 0.9)
      bedFilter.frequency.setValueAtTime(340, t)
      bedFilter.frequency.linearRampToValueAtTime(620, t + 7)
      bedFilter.frequency.linearRampToValueAtTime(290, t + 16)
      chord.forEach((note, i) => {
        const hz = midiToHz(note)
        const start = t + 0.04 + i * 0.45
        const voice = c.createOscillator()
        voice.type = i === 0 ? 'sawtooth' : 'triangle'
        voice.frequency.value = hz
        voice.detune.setValueAtTime(i % 2 ? -4 : 4, start)
        voice.detune.linearRampToValueAtTime(i % 2 ? 14 : -13, start + 16.5)
        const p = this.effectivePan([0, -0.32, 0.36, -0.18][i])
        const amp = level(c, pan(c, bedFilter, p), 0)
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

    // Kepler Reach (default): sparse warm harmonic Arclight chords
    const notes = KEPLER_CHORDS[this.chord++ % KEPLER_CHORDS.length]
    notes.forEach((note, i) => {
      const hz = midiToHz(note)
      const start = t + 0.03 + i * 0.32
      const voice = c.createOscillator()
      voice.type = i === 1 ? 'triangle' : 'sine'
      voice.frequency.value = hz
      voice.detune.linearRampToValueAtTime(i % 2 ? 5 : -5, start + 16)
      const p = this.effectivePan([0, -0.43, 0.57, -0.2][i])
      const amp = level(c, pan(c, this.score, p), 0)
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
    const src = c.createBufferSource()
    src.buffer = this.noise
    const amp = envelope(c, pan(c, this.buses.foley, this.effectivePan(x)), t, peak, 0.004, 0.095)
    const band = filter(c, amp, 'bandpass', 2200, 1.4)
    band.frequency.setValueAtTime(1750, t)
    band.frequency.exponentialRampToValueAtTime(3100, t + 0.08)
    src.connect(band)
    src.start(t)
    src.stop(t + 0.11)
  }

  /**
   * Plays a procedural cue on its designated bus, handles sequence/cooldown
   * deduplication, ducks music on warnings/clearances, and emits captions
   * even when audio is muted or running headless.
   */
  cue(name, opts = {}) {
    if (!name || typeof name !== 'string') return false
    if (isDocumentHidden()) return false
    if (this.paused && name !== 'click' && !opts.forceCaption) return false

    // Sequence/event-key deduplication (docs/02-ENGINEERING.md)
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
    this._emitCaption(name, opts)

    if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return true

    const t = this.ctx.currentTime + 0.005
    const x = this.effectivePan(opts.pan ?? 0)

    if (name === 'click') {
      this.tone(t, 1120, 760, 0.032, 0.002, 0.07, 0, this.buses.ui)
    } else if (name === 'jump') {
      this.sweep(t, 180, 4600, 1.7, 0.56, this.buses.engine)
      this.sweep(t + 0.33, 2400, 90, 2.2, 0.32, this.buses.engine)
      this.tone(t, 145, 34, 0.18, 0.22, 2.0, 0, this.buses.engine, true)
      this.tone(t, 220, 1040, 0.035, 0.3, 1.6, 0, this.buses.engine, true)
    } else if (name === 'brake') {
      this.sweep(t, 1450, 90, 1.12, 0.3, this.buses.foley)
      this.tone(t, 124, 52, 0.07, 0.06, 0.8, 0, this.buses.foley, true)
    } else if (name === 'rcs') {
      this._rcsPuff(t, 0.075, x)
    } else if (name === 'dock') {
      // Heavy mechanical docking clamps + bay pressurization sweep + confirmation triad
      this.tone(t, 112, 42, 0.16, 0.008, 0.42, 0, this.buses.foley, true, 'triangle')
      this.tone(t + 0.04, 620, 280, 0.06, 0.004, 0.18, -0.2, this.buses.foley, true)
      this.sweep(t + 0.18, 360, 1480, 1.15, 0.22, this.buses.foley, 1.1)
      ;[329.63, 440, 659.26].forEach((hz, i) => {
        this.tone(t + 0.42 + i * 0.11, hz, hz, 0.04, 0.015, 0.65, i % 2 ? 0.2 : -0.2, this.buses.alerts, true)
      })
    } else if (name === 'undock') {
      // Sharp clamp release + magnetic decouple pulse + clearance chime
      this.tone(t, 920, 240, 0.075, 0.003, 0.16, 0, this.buses.foley, true, 'triangle')
      this.sweep(t + 0.05, 680, 120, 0.72, 0.2, this.buses.foley, 0.9)
      this.tone(t + 0.22, 440, 659.26, 0.045, 0.012, 0.55, 0.15, this.buses.alerts, true)
    } else if (name === 'touchdown') {
      // Damped landing-gear strut compression thump + regolith crunch + stability lock
      this.tone(t, 88, 28, 0.2, 0.006, 0.52, 0, this.buses.foley, true, 'triangle')
      this.sweep(t + 0.02, 420, 110, 0.48, 0.24, this.buses.foley, 1.3)
      this.tone(t + 0.28, 392, 523.25, 0.042, 0.015, 0.72, 0, this.buses.alerts, true)
    } else if (name === 'echo-scan') {
      // Sweeping cyberspace carrier shimmer
      this.sweep(t, 420, 2400, 0.85, 0.16, this.buses.echo, 2.2, x)
      this.tone(t, 360, 1180, 0.048, 0.05, 0.72, x, this.buses.echo, true)
      this.tone(t + 0.08, 540, 1320, 0.026, 0.06, 0.62, -x * 0.5, this.buses.echo, true)
    } else if (name === 'echo-lock') {
      // Crisp bearing acquisition double lock
      this.tone(t, 660, 660, 0.055, 0.006, 0.22, x, this.buses.echo, true)
      this.tone(t + 0.11, 990, 990, 0.06, 0.006, 0.34, x, this.buses.echo, true)
    } else if (name === 'echo-fix') {
      // Resonant triangulation fix resolution arpeggio
      this.tone(t, 220, 220, 0.075, 0.04, 1.45, 0, this.buses.echo, true, 'triangle')
      ;[440, 659.26, 880, 1318.51].forEach((hz, i) => {
        this.tone(t + i * 0.095, hz, hz, 0.052 / (1 + 0.12 * i), 0.014, 1.15, i % 2 ? 0.32 : -0.32, this.buses.echo, true)
      })
    } else if (NOTES[name]) {
      const long = name === 'arrive' || name === 'approach'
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
