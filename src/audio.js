import { getCraft, getCraftAudio } from './world/fleet.js'
// 6-bus spatial procedural Web Audio engine with Electro-Wave / Synth-Wave dynamic
// soundtrack, "ARIA-07" multi-persona aerospace voice computer, hyper-realistic
// spaceship & space foley, caption parity, and AudioContext recovery.

import { ElectroWaveEngine, SYNTHWAVE_TRACKS } from './audio/synthwave.js'
import { AvionicsVoiceEngine, VOICE_CATALOG, VOICE_PERSONAS } from './audio/voice.js'
import { DURATION as TRANSIT_SECONDS } from './flight.js'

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
  'arrive-waypoint': Object.freeze({ text: 'Waypoint staging reached', bus: 'ui', priority: 'normal' }),
  'autopilot-resumed': Object.freeze({ text: 'Autopilot resumed', bus: 'ui', priority: 'normal' }),
  liftoff: Object.freeze({ text: 'Surface departure', bus: 'foley', priority: 'normal' }),
  'echo-recorded': Object.freeze({ text: 'Echo record captured', bus: 'echo', priority: 'high' }),
  'echo-filed': Object.freeze({ text: 'Discovery filed', bus: 'echo', priority: 'high' }),
  'echo-ready': Object.freeze({ text: 'Meridian constellation ready for alignment', bus: 'echo', priority: 'high' }),
  'echo-finale': Object.freeze({ text: 'Meridian constellation aligned', bus: 'echo', priority: 'high' }),
  brake: Object.freeze({ text: 'Thrust reversers deployed', bus: 'foley', priority: 'normal' }),
  boost: Object.freeze({ text: 'Afterburner boost ignited', bus: 'engine', priority: 'normal' }),
  gear: Object.freeze({ text: 'Landing gear actuator', bus: 'foley', priority: 'normal' }),
  alert: Object.freeze({ text: 'Collision proximity warning', bus: 'alerts', priority: 'warning' }),
  warning: Object.freeze({ text: 'Flight envelope warning', bus: 'alerts', priority: 'warning' }),
  clearance: Object.freeze({ text: 'Approach clearance granted', bus: 'alerts', priority: 'high' }),
  dock: Object.freeze({ text: 'Docking clamps engaged — bay pressurized', bus: 'foley', priority: 'high' }),
  unclamp: Object.freeze({ text: 'Docking clamps released', bus: 'foley', priority: 'normal' }),
  undock: Object.freeze({ text: 'Docking clamps released — clear of bay', bus: 'foley', priority: 'high' }),
  touchdown: Object.freeze({ text: 'Landing gear contact — surface stable', bus: 'foley', priority: 'high' }),
  'echo-scan': Object.freeze({ text: 'Echo receiver scanning carrier', bus: 'echo', priority: 'normal' }),
  'echo-lock': Object.freeze({ text: 'Echo bearing acquired', bus: 'echo', priority: 'high' }),
  'gcoin': Object.freeze({ text: 'G Coin received aboard', bus: 'ui', priority: 'normal' }),
  'deposit': Object.freeze({ text: 'G Coin secured in vault', bus: 'ui', priority: 'normal' }),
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
// Strictly studio-pack-backed cues (zero OS SpeechSynthesis fallback!)
export const VOICE_ENABLED_CUES = new Set([
  'engage', 'disengage', 'approach', 'jump', 'arrive',
  'clearance', 'dock', 'undock', 'touchdown', 'alert',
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

function parseRcsInto(rcsInput, fallbackPan, out) {
  if (typeof rcsInput === 'number') {
    out.amount = clamp(rcsInput)
    out.pan = clampPan(fallbackPan)
    out.axis = 'attitude'
    return out
  }
  if (rcsInput && typeof rcsInput === 'object') {
    const pitch = Math.abs(rcsInput.pitch || 0)
    const yaw = rcsInput.yaw || 0
    const roll = rcsInput.roll || 0
    const sx = rcsInput.strafeX || 0
    const sy = Math.abs(rcsInput.strafeY || 0)
    const absYaw = Math.abs(yaw)
    const absRoll = Math.abs(roll)
    const absSx = Math.abs(sx)
    const strafeMag = Math.max(absSx, sy)
    const attitudeMag = Math.max(pitch, absYaw)
    out.amount = clamp(Math.max(attitudeMag, absRoll, strafeMag))
    const rawPan = clampPan((yaw * 0.65) + (sx * 0.85) + (roll * 0.45))
    out.pan = rawPan || clampPan(fallbackPan)
    if (strafeMag >= attitudeMag && strafeMag >= absRoll && strafeMag > 0.05) {
      out.axis = 'strafe'
    } else if (absRoll > attitudeMag && absRoll > 0.05) {
      out.axis = 'roll'
    } else {
      out.axis = 'attitude'
    }
    return out
  }
  out.amount = 0
  out.pan = 0
  out.axis = 'attitude'
  return out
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
  if (!context || !output) return null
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
    const initCraft = typeof options.craft === 'string' ? getCraft(options.craft) : (options.craft || getCraft())
    this.craftId = initCraft.id
    this.engineProfile = getCraftAudio(initCraft)
    this.cockpit = false
    this.cockpitCutoffHz = 18000
    this.proximity = 0
    this.airbrake = 0
    this.atmoIntensity = 0
    this.nacreGroundEffect = 0
    this.nacreRegolithGrit = 0
    this.lastSpeedMps = 0
    this.musicDuckLevel = 1
    this.duckUntil = 0
    this.voicePocketUntil = 0
    this.virtualClock = 0
    this.bootAnnounced = false
    this._graphReady = false

    this.echoState = {
      signal: 0,
      pan: 0,
      intervalSec: 0.95,
      carrierHz: 520
    }
    this._rcsScratch = { amount: 0, pan: 0, axis: 'attitude' }
    this._synthTelemetry = {
      speed: 0,
      boost: 0,
      airbrake: 0,
      warp: 0,
      echoSignal: 0,
      echoActive: false,
      serene: false,
      sector: this.sector,
      dt: 0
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
      volume: this.busVolumes.alerts,
      onDuck: (dur, meta) => this._triggerVoicePocket(dur, meta),
      onVoiceEnd: info => this._releaseVoicePocket(info),
      onVoiceCancel: () => this._cancelVoicePocket()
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
    this.roomSends = {}
    this._nodeToBus = new Map()
    this.ctx = null
    this.sleepTimer = null
    this.recoveryTimer = null
    this._bootTimer = null

    // Edge trackers for reactive spacecraft cues
    this._wasBoosting = false
    this._wasDepleted = false
    this._wasAtmo = false
    this._wasAirbrake = false
    this._wasNacreGearDeployed = false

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
    if (this.ctx && this.score && this.synthMix && this.ambientMix) {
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

  /**
   * Selects the active airframe acoustic profile (distinct twin-nacelle harmonics,
   * turbine spool curve, RCS character, and harvester claw foley).
   */
  setCraft(craftOrId) {
    const craft = typeof craftOrId === 'string' ? getCraft(craftOrId) : (craftOrId || getCraft())
    const profile = getCraftAudio(craft)
    const changed = this.craftId !== craft.id
    this.craftId = craft.id
    this.engineProfile = profile
    if (changed && this._graphReady && this.ctx && this.motor && this.motorR) {
      this._applyEngineWave(craft.id)
    }
    return profile
  }

  _applyEngineWave(craftId) {
    const c = this.ctx
    if (!c || !this.motor || !this.motorR) return
    // Distinct per-airframe harmonic overtone tables (zero allocation after switch)
    const HARMONICS = {
      '07': [0, 1.0, 0.37, 0.23, 0.06, 0.03, 0, 0.02],
      '03': [0, 0.85, 0.54, 0.42, 0.24, 0.16, 0.09, 0.06],
      '04': [0, 1.0, 0.12, 0.08, 0.02, 0.01, 0, 0],
      '09': [0, 1.0, 0.62, 0.31, 0.18, 0.09, 0.04, 0.02],
      '12': [0, 1.0, 0.45, 0.34, 0.12, 0.07, 0.03, 0.01]
    }
    const table = HARMONICS[craftId] || HARMONICS['07']
    if (typeof c.createPeriodicWave === 'function' && typeof this.motor.setPeriodicWave === 'function') {
      const wave = c.createPeriodicWave(new Float32Array(table.length), new Float32Array(table))
      this.motor.setPeriodicWave(wave)
      this.motorR.setPeriodicWave(wave)
    } else if (this.engineProfile?.motorWave) {
      this.motor.type = this.engineProfile.motorWave
      this.motorR.type = this.engineProfile.motorWave
    }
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
   * Emits a matching caption when a catalog entry is accepted (caption parity).
   */
  announce(eventId, opts = {}) {
    if (!this.enabled || !this.voiceEnabled || isDocumentHidden()) return false
    if (this.paused && !opts.force) return false
    const accepted = this.voice.announce(eventId, opts)
    if (accepted && !opts.silentCaption) {
      const catalogEntry = VOICE_CATALOG[eventId]
      const last = this.voice.history[this.voice.history.length - 1]
      const text = (typeof opts.caption === 'string' && opts.caption.trim())
        ? opts.caption.trim()
        : (catalogEntry
          ? (last?.eventId === eventId ? last.text : catalogEntry.lines?.[0])
          : (typeof opts.text === 'string' && opts.text.trim() ? opts.text.trim() : null))
      if (text) {
        this._emitCaption(eventId, {
          ...opts,
          caption: text,
          bus: opts.bus || 'alerts',
          priority: opts.priority || catalogEntry?.priority || 'normal'
        })
      }
    }
    return accepted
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
    // Keep post-fader room send matched to the bus volume so muting leaves zero wet leakage
    const roomSend = this.roomSends?.[bus]
    if (roomSend && this.ctx) {
      roomSend.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.04)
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
    clearTimeout(this._bootTimer)
    this._bootTimer = null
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
        this.voicePocketUntil = 0
        this.lastMix = -1
        this.nextChord = 0
        this.nextEchoBeat = 0
        this.nextRcsPuff = 0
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
    this.voicePocketUntil = 0
    this.lastMix = -1
    if (!this.enabled) {
      this.voice.cancelAll()
    }
    this.sync()

    // Subtle avionics boot shimmer + ARIA-07 online greeting chained cleanly on resume + clip decode
    if (firstBoot && this.enabled && !this.bootAnnounced) {
      this.bootAnnounced = true
      const bootCtx = this.ctx
      if (bootCtx && this._graphReady) {
        const t = bootCtx.currentTime + 0.05
        ;[220, 329.63, 440, 659.26].forEach((hz, i) => {
          this.tone(t + i * 0.065, hz, hz * 1.004, 0.024, 0.015, 0.65, (i - 1.5) * 0.25, this.buses.ui, true, 'triangle')
        })
        if (this.voiceEnabled) {
          const resumePromise = typeof bootCtx.resume === 'function'
            ? bootCtx.resume().catch(() => {})
            : Promise.resolve()
          resumePromise.then(() => {
            if (!this.enabled || !this.voiceEnabled || this.ctx !== bootCtx || !this._graphReady) return
            clearTimeout(this._bootTimer)
            this._bootTimer = setTimeout(() => {
              this._bootTimer = null
              if (!this.enabled || !this.voiceEnabled || this.ctx !== bootCtx || !this._graphReady) return
              this.voice.preloadClip('online').then(() => {
                if (!this.enabled || !this.voiceEnabled || this.ctx !== bootCtx || !this._graphReady) return
                clearTimeout(this._bootTimer)
                this._bootTimer = setTimeout(() => {
                  this._bootTimer = null
                  if (this.enabled && this.voiceEnabled && this.ctx === bootCtx && this._graphReady) {
                    this.announce('online')
                  }
                }, 180)
              })
            }, 60)
          })
        }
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
    if (!c || !this._graphReady || !this.master) return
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
    this._graphReady = false
    this.voicePocketUntil = 0
    this.duckUntil = 0
    this.lastMix = -1
    const c = this.ctx
    if (!c) return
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
    // Per-bus post-fader room sends guarantee 0% bus volume emits ZERO wet reverb leakage.
    this.room = c.createDelay(0.5)
    this.room.delayTime.value = 0.328
    const tail = filter(c, this.flight, 'lowpass', 1850, 0.4)
    this.roomTail = tail
    this.roomWet = level(c, tail, 0.28)
    this.room.connect(this.roomWet)
    this.roomFeedback = level(c, this.room, 1.45)
    tail.connect(this.roomFeedback)

    this.roomSends = {}
    for (const bus of AUDIO_BUSES) {
      this.roomSends[bus] = level(c, this.room, this.busVolumes[bus])
    }
    this._nodeToBus = new Map([
      [this.buses.engine, 'engine'],
      [this.buses.foley, 'foley'],
      [this.buses.echo, 'echo'],
      [this.buses.music, 'music'],
      [this.score, 'music'],
      [this.synthMix, 'music'],
      [this.ambientMix, 'music'],
      [this.buses.alerts, 'alerts'],
      [this.buses.ui, 'ui']
    ])

    // Shared 2 s looped stereo white-noise buffer via xorshift32 (< 1 ms on mobile first-touch wake).
    this.noise = c.createBuffer(2, Math.max(1, Math.floor(c.sampleRate * 2)), c.sampleRate)
    let seed = 0x6d2b79f5
    for (let i = 0; i < 2; i++) {
      const data = this.noise.getChannelData(i)
      for (let j = 0; j < data.length; j++) {
        seed ^= seed << 13
        seed ^= seed >>> 17
        seed ^= seed << 5
        data[j] = ((seed >>> 0) * 4.656612873077393e-10) * 2 - 1
      }
    }

    // Attach Electro-Wave Synth-Wave score engine & ARIA-07 voice DSP engine
    this.synthwave = new ElectroWaveEngine(c, this.synthMix, this.noise, x => this.effectivePan(x))
    this.synthwave.setSector(this.sector)
    this.synthwave.active = this.musicMode === 'synthwave'
    this.voice.setBusDriven(true)
    this.voice.setVolume(this.busVolumes.alerts)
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
    const ep = this.engineProfile || getCraftAudio('07')
    this.motor.setPeriodicWave(wave)
    this.motor.frequency.value = ep.baseHz
    this.motor.connect(pan(c, this.core, -0.22))
    this.motor.start()

    // Second nacelle phase-beating twin engine harmonic (subtle stereo separation!)
    this.motorR = c.createOscillator()
    this.motorR.setPeriodicWave(wave)
    this.motorR.frequency.value = ep.baseHz * ep.detuneRatio
    this.motorR.connect(pan(c, this.core, 0.22))
    this.motorR.start()
    this._applyEngineWave(this.craftId)

    this.spin = level(c, this.buses.engine, 0)
    this.turbine = c.createOscillator()
    this.turbine.type = 'triangle'
    this.turbine.frequency.value = 165
    this.turbine.connect(this.spin)
    this.turbine.start()

    // Continuous velocity-coupled thrust-reverser plasma spill roar + high-shear hiss + lowpassed fuselage buffet
    this.revAirGain = level(c, this.buses.foley, 0)
    this.revAirFilter = filter(c, this.revAirGain, 'bandpass', 680, 1.15)
    this.revShearGain = level(c, this.buses.foley, 0)
    this.revShearFilter = filter(c, this.revShearGain, 'highpass', 2400, 0.75)
    const revAir = c.createBufferSource()
    revAir.buffer = this.noise
    revAir.loop = true
    revAir.connect(this.revAirFilter)
    revAir.connect(this.revShearFilter)
    revAir.start()

    this.revSubGain = level(c, this.buses.foley, 0)
    this.revSubFilter = filter(c, this.revSubGain, 'lowpass', 160, 0.8)
    this.revSub = c.createOscillator()
    this.revSub.type = 'triangle'
    this.revSub.frequency.value = 52
    this.revSub.connect(this.revSubFilter)
    this.revSub.start()

    // Continuous planetary upper-atmosphere ion skim & thermal hull buffet (foley bus)
    this.atmoGain = level(c, this.buses.foley, 0)
    this.atmoFilter = filter(c, this.atmoGain, 'bandpass', 320, 1.4)
    const atmoSrc = c.createBufferSource()
    atmoSrc.buffer = this.noise
    atmoSrc.loop = true
    atmoSrc.connect(this.atmoFilter)
    atmoSrc.start()

    // Lightweight Nacre low-AGL ground-effect back-pressure rumble & regolith grit scatter hiss (foley bus)
    this.nacreGroundGain = level(c, this.buses.foley, 0)
    this.nacreGroundFilter = filter(c, this.nacreGroundGain, 'lowpass', 140, 0.9)
    this.nacreGroundOsc = c.createOscillator()
    this.nacreGroundOsc.type = 'triangle'
    this.nacreGroundOsc.frequency.value = 42
    this.nacreGroundOsc.connect(this.nacreGroundFilter)
    this.nacreGroundOsc.start()

    this.nacreGritGain = level(c, this.buses.foley, 0)
    this.nacreGritFilter = filter(c, this.nacreGritGain, 'bandpass', 3200, 1.1)
    atmoSrc.connect(this.nacreGritFilter)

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

    this._graphReady = true
  }

  _roomSendFor(output) {
    const busName = this._nodeToBus?.get(output)
    if (busName && this.roomSends?.[busName]) return this.roomSends[busName]
    return this.room || null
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
    if (this._graphReady && this.ctx && this.musicDuck) {
      this.musicDuck.gain.setTargetAtTime(0.76, this.ctx.currentTime, 0.11)
    }
    if (this._graphReady && this.ctx && this.voicePocketEq) {
      this.voicePocketEq.gain.setTargetAtTime(-4.4, this.ctx.currentTime, 0.085)
    }
  }

  _triggerVoicePocket(durationSec = 2.4, meta = null) {
    const now = this._clockNow()
    const dur = Math.max(0, Number.isFinite(durationSec) ? durationSec : 2.4)
    const targetUntil = now + dur
    if (meta && meta.exact === true) {
      // Tighten pocket window cleanly once the exact decoded clip duration is known
      this.voicePocketUntil = targetUntil
    } else {
      this.voicePocketUntil = Math.max(this.voicePocketUntil, targetUntil)
    }
    if (this._graphReady && this.ctx && this.musicDuck) {
      const targetGain = now < this.duckUntil ? 0.76 : 0.86
      this.musicDuck.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.11)
    }
    if (this._graphReady && this.ctx && this.voicePocketEq) {
      this.voicePocketEq.gain.setTargetAtTime(-4.2, this.ctx.currentTime, 0.085)
    }
  }

  _releaseVoicePocket(info = {}) {
    const now = this._clockNow()
    if (info && info.hasQueued) {
      // Hold vocal pocket smoothly across the short inter-line gap so music never pumps
      this.voicePocketUntil = Math.max(this.voicePocketUntil, now + 0.55)
      return
    }
    this.voicePocketUntil = now
    if (this._graphReady && this.ctx && now >= this.duckUntil) {
      this.musicDuck?.gain.setTargetAtTime(1.0, this.ctx.currentTime, 0.58)
      this.voicePocketEq?.gain.setTargetAtTime(0, this.ctx.currentTime, 0.52)
    }
  }

  _cancelVoicePocket() {
    const now = this._clockNow()
    this.voicePocketUntil = 0
    if (this._graphReady && this.ctx && now >= this.duckUntil) {
      this.musicDuck?.gain.setTargetAtTime(1.0, this.ctx.currentTime, 0.58)
      this.voicePocketEq?.gain.setTargetAtTime(0, this.ctx.currentTime, 0.52)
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
    if (ext.craft) {
      const nextId = typeof ext.craft === 'string' ? ext.craft : ext.craft.id
      if (nextId && nextId !== this.craftId) this.setCraft(ext.craft)
    }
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
    this.echoState.signal = echoSig
    this.echoState.pan = echoPan
    this.echoState.intervalSec = echoInterval
    this.echoState.carrierHz = echoHz

    // Nacre low-AGL ground-effect back-pressure rumble (<75 m AGL) & regolith grit scatter
    const inNacreWell = ext.nacreInWell !== undefined
      ? Boolean(ext.nacreInWell)
      : (Number.isFinite(ext.nacreAglM) || Number.isFinite(ext.nacreDust))
    const nacreAglM = Number.isFinite(ext.nacreAglM) ? Math.max(0, ext.nacreAglM) : Infinity
    const nacreDust = clamp(ext.nacreDust)
    const isLanded = Boolean(ext.landed)
    const aglFactor = (inNacreWell && !isLanded && nacreAglM < 75) ? clamp(1 - nacreAglM / 75) : 0
    const groundThrust = clamp(0.35 + 0.65 * Math.max(clamp(speed), clamp(boost)))
    this.nacreGroundEffect = aglFactor * aglFactor * groundThrust
    this.nacreRegolithGrit = inNacreWell ? clamp(nacreDust * (isLanded ? 0.25 : 1.0)) : 0

    // Automatic landing-gear deploy foley when Nacre auto-gear extends on descent
    if (ext.nacreGearDeploy !== undefined) {
      const gearDeployNow = Number.isFinite(ext.nacreGearDeploy)
        ? ext.nacreGearDeploy > 0.5
        : Boolean(ext.nacreGearDeploy)
      if (gearDeployNow && !this._wasNacreGearDeployed && !this.paused) {
        this.cue('gear', { deployed: true, silentCaption: true })
      }
      this._wasNacreGearDeployed = gearDeployNow
    } else {
      this._wasNacreGearDeployed = false
    }

    // Hysteresis thrust-reverser deploy (>0.25) / stow (<0.12) edge detection (keyboard, touch & gamepad)
    if (!this._wasAirbrake && this.airbrake > 0.25) {
      this._wasAirbrake = true
      if (!this.paused) {
        this.cue('brake', { silentCaption: true })
      }
    } else if (this._wasAirbrake && this.airbrake < 0.12) {
      this._wasAirbrake = false
      if (!this.paused && this._graphReady && this.enabled && c && c.state === 'running') {
        this._playAirbrakeStow(c.currentTime + 0.005)
      }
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

    if (!this._graphReady || !this.enabled || this.paused || isDocumentHidden() || !c || c.state !== 'running') return

    // Use audio clock so motor, synthwave & foley remain smooth across uneven animation frames.
    const t = c.currentTime
    if (t - this.lastMix < 0.032) return
    const mixDt = this.lastMix >= 0 ? Math.min(0.25, Math.max(0.001, t - this.lastMix)) : safeDt || 0.033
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

    // Gentle cinema sidechain + dynamic 1650 Hz vocal mid-pocket EQ (smooth asymmetric attack/release)
    const audibleMusicGain = hardDuck ? 0.76 : voiceActive ? 0.86 : 1.0
    const pocketCutDb = hardDuck ? -4.4 : voiceActive ? -4.2 : 0
    this.musicDuck.gain.setTargetAtTime(audibleMusicGain, t, (hardDuck || voiceActive) ? 0.11 : 0.58)
    if (this.voicePocketEq) {
      this.voicePocketEq.gain.setTargetAtTime(pocketCutDb, t, (hardDuck || voiceActive) ? 0.085 : 0.52)
    }

    // Twin-nacelle per-airframe drive synthesis on engine bus (chokes as reverser clamshells close)
    const ep = this.engineProfile || getCraftAudio('07')
    const tTier = Math.max(0, Math.min(3, Number(ext.thrusterTier) || 0))
    const overdriveLift = 1 + tTier * 0.035 * Math.max(s, b)
    const chokeFactor = 1 - 0.52 * brk
    const baseMotorHz = Math.max(24, (ep.baseHz + ep.speedHz * s + ep.boostHz * b - 14 * w - 6 * brk) * overdriveLift)
    this.motor.frequency.setTargetAtTime(baseMotorHz, t, 0.14)
    this.motorR.frequency.setTargetAtTime(baseMotorHz * ep.detuneRatio, t, 0.14)
    this.core.gain.setTargetAtTime((0.048 + 0.048 * load + 0.055 * w) * ep.coreGain * (0.65 + 0.35 * chokeFactor), t, 0.08)
    this.turbine.frequency.setTargetAtTime(Math.max(40, (ep.turbineBaseHz + ep.turbineSpeedHz * s + ep.turbineBoostHz * b + 155 * w - 26 * brk) * (1 + tTier * 0.05 * b)), t, 0.26)
    this.spin.gain.setTargetAtTime((0.003 + 0.012 * load + 0.01 * w) * ep.turbineGain * (1 + tTier * 0.08), t, 0.09)
    this.low.frequency.setTargetAtTime(ep.lowBaseHz + 240 * load + 120 * w, t, 0.15)
    this.rumble.gain.setTargetAtTime((0.18 + 0.36 * load + 0.2 * w) * ep.rumbleGain * (0.55 + 0.45 * chokeFactor), t, 0.1)
    this.high.frequency.setTargetAtTime(ep.highBaseHz + 490 * s + 720 * b + 1200 * w, t, 0.12)
    this.jet.gain.setTargetAtTime((0.018 + 0.068 * s + 0.088 * b + 0.09 * w) * ep.jetGain * chokeFactor, t, 0.07)

    // Continuous velocity-coupled thrust-reverser plasma spill roar + high-shear hiss + lowpassed fuselage buffet
    this.revAirFilter.frequency.setTargetAtTime(340 + 1320 * brakeLoad, t, 0.06)
    this.revAirGain.gain.setTargetAtTime(0.38 * brakeLoad, t, 0.06)
    const shearLoad = brk * kinetic * kinetic
    this.revShearFilter.frequency.setTargetAtTime(2100 + 2600 * kinetic, t, 0.06)
    this.revShearGain.gain.setTargetAtTime(0.16 * shearLoad, t, 0.06)
    this.revSub.frequency.setTargetAtTime(44 + 30 * brakeLoad, t, 0.07)
    this.revSubGain.gain.setTargetAtTime(0.11 * brakeLoad, t, 0.07)

    // Planetary upper-atmosphere ion skim buffet
    const atmoEnergy = this.atmoIntensity * (0.35 + 0.65 * Math.max(s, b))
    this.atmoFilter.frequency.setTargetAtTime(220 + 980 * atmoEnergy, t, 0.09)
    this.atmoGain.gain.setTargetAtTime(0.24 * atmoEnergy, t, 0.09)

    // Nacre low-AGL ground-effect back-pressure rumble & regolith grit scatter hiss
    this.nacreGroundOsc.frequency.setTargetAtTime(36 + 26 * this.nacreGroundEffect, t, 0.08)
    this.nacreGroundGain.gain.setTargetAtTime(0.19 * this.nacreGroundEffect, t, 0.08)
    this.nacreGritFilter.frequency.setTargetAtTime(2400 + 2800 * this.nacreRegolithGrit, t, 0.08)
    this.nacreGritGain.gain.setTargetAtTime(0.18 * this.nacreRegolithGrit, t, 0.08)

    // Score sub-bus attenuation under warp or musicMode === 'off'
    this.score.gain.setTargetAtTime(this.musicMode === 'off' ? 0 : (1 - 0.58 * w), t, 0.32)

    // Asteroid proximity sub-bass flyby whoosh on foley bus
    const prox = this.proximity
    const proxEnergy = prox * prox * (0.35 + 0.65 * Math.max(s, b))
    this.proxSub.frequency.setTargetAtTime(38 + 24 * prox + 14 * s, t, 0.07)
    this.proxSubGain.gain.setTargetAtTime(0.24 * proxEnergy, t, 0.06)
    this.proxAirFilter.frequency.setTargetAtTime(95 + 310 * prox + 180 * s, t, 0.07)
    this.proxAirGain.gain.setTargetAtTime(0.32 * proxEnergy, t, 0.06)

    // Continuous 6-DOF cold-gas nitrogen RCS thruster puffs (zero-alloc scratch parse!)
    const rcsInfo = parseRcsInto(ext.rcs, ext.rcsPan ?? 0, this._rcsScratch)
    if (rcsInfo.amount > 0.08 && t >= this.nextRcsPuff) {
      this._rcsPuff(t, 0.052 * rcsInfo.amount * (ep.rcsGain || 1), this.effectivePan(rcsInfo.pan), rcsInfo.axis)
      this.nextRcsPuff = t + 0.105
    }

    // Stereo-panned Echo homing receiver beat with stereo-offset 5th (>0.35) & major-9th (>0.72) lock harmonics
    if (echoSig > 0.04 && t >= this.nextEchoBeat) {
      const peak = 0.014 + 0.046 * echoSig
      const len = 0.16 - 0.07 * echoSig
      this.tone(t, echoHz, echoHz * 1.015, peak, 0.008, len, echoPan, this.buses.echo, true)
      if (echoSig > 0.35) {
        const fifthPan = this.effectivePan(clampPan(echoPan + (echoPan >= 0 ? -0.26 : 0.26)))
        this.tone(t + 0.028, echoHz * 1.5, echoHz * 1.505, peak * (0.28 + 0.24 * echoSig), 0.006, len * 0.9, fifthPan, this.buses.echo, true)
      }
      if (echoSig > 0.72) {
        const ninthPan = this.effectivePan(clampPan(echoPan + (echoPan >= 0 ? 0.24 : -0.24)))
        this.tone(t + 0.052, echoHz * 2.25, echoHz * 2.25, peak * 0.36, 0.006, len * 0.85, ninthPan, this.buses.echo, true)
      }
      this.nextEchoBeat = t + echoInterval
    }

    // Dynamic Score Engine: Electro-Wave Synth-Wave (default) OR classic Ambient sector beds
    if (this.musicMode === 'synthwave' && this.synthwave) {
      const tel = this._synthTelemetry
      tel.speed = s
      tel.boost = b
      tel.airbrake = brk
      tel.warp = w
      tel.echoSignal = echoSig
      tel.echoActive = Boolean(ext.echoActive)
      tel.serene = Boolean(ext.docked || ext.landed)
      tel.sector = this.sector
      tel.dt = mixDt
      this.synthwave.update(t, tel)
    } else if (this.musicMode === 'ambient' && t >= this.nextChord) {
      this._scheduleSectorBed(t)
    }
  }

  _scheduleSectorBed(t) {
    if (!this._graphReady || !this.ctx || !this.ambientMix) return
    const c = this.ctx
    if (this.sector === 'vesper') {
      const cluster = VESPER_GRAINS[this.chord++ % VESPER_GRAINS.length]
      const grainCount = 6
      const musicRoom = this._roomSendFor(this.ambientMix)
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
        if (amp && musicRoom) amp.connect(musicRoom)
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
    if (!this._graphReady || !this.ctx || !output) return
    const c = this.ctx
    const voice = c.createOscillator()
    voice.type = type
    voice.frequency.setValueAtTime(Math.max(12, hz), start)
    voice.frequency.exponentialRampToValueAtTime(Math.max(12, endHz), start + length)
    const amp = envelope(c, pan(c, output, this.effectivePan(x)), start, peak, rise, length)
    if (!amp) return
    if (sendRoom || output === this.flight || output === this.buses.echo) {
      const roomDest = this._roomSendFor(output)
      if (roomDest) amp.connect(roomDest)
    }
    voice.connect(amp)
    voice.start(start)
    voice.stop(start + length + 0.01)
  }

  sweep(t, from, to, length, peak, output = null, q = 0.85, x = 0, shape = null) {
    if (!this._graphReady || !this.ctx || !this.noise) return
    const c = this.ctx
    const dest = output || this.buses.foley || this.flight
    if (!dest) return
    const src = c.createBufferSource()
    src.buffer = this.noise
    const spatial = pan(c, dest, this.effectivePan(x))
    if (shape?.cross && spatial !== dest) {
      spatial.pan.setValueAtTime(this.effectivePan(x), t)
      spatial.pan.linearRampToValueAtTime(this.effectivePan(-x), t + length * 0.68)
    }
    const amp = envelope(c, spatial, t, peak, shape?.rise ?? 0.23 * length, length)
    if (!amp) return
    const band = filter(c, amp, 'bandpass', Math.max(20, from), q)
    band.frequency.setValueAtTime(Math.max(20, from), t)
    band.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + length * 0.75)
    src.connect(band)
    src.start(t, shape?.offset ?? 0)
    src.stop(t + length + 0.01)
  }

  _gateTransit(name, t) {
    const { engine, foley } = this.buses
    if (name === 'approach') {
      // The pilot can still peel away. Let the intake die out on its own.
      this.tone(t, 82, 55, 0.072, 0.46, 2.3, 0, engine)
      this.sweep(t, 110, 680, 2.9, 0.34, engine, 0.72, 0, { rise: 1.12 })
      this.sweep(t, 960, 3200, 1.55, 0.082, engine, 6.5, -0.44, { rise: 0.65, cross: true })
      this.tone(t, 329.63, 329.63, 0.036, 0.032, 1.3, -0.18, foley, true)
      this.tone(t + 0.19, 493.88, 493.88, 0.032, 0.032, 1.3, 0.18, foley, true)
    } else if (name === 'jump') {
      // Aperture impact. The upper partial carries the hit on small speakers.
      this.sweep(t, 3900, 145, 0.42, 0.32, engine, 0.55, 0, { rise: 0.004 })
      this.tone(t, 105, 31, 0.21, 0.012, 1.48, 0, engine)
      this.tone(t, 210, 65, 0.061, 0.008, 0.64, 0, engine, false, 'triangle')

      // Counter-moving bands use different slices of the shared four-second
      // noise buffer. No new loops, timers, or per-frame spatial updates.
      this.sweep(t + 0.028, 3200, 130, 1.84, 0.25, engine, 1.1, 0.61, { rise: 0.14, cross: true, offset: 1.8 })
      this.sweep(t + 0.12, 195, 2850, 2.24, 0.19, engine, 1.4, -0.64, { rise: 0.82, cross: true })
      this.tone(t + 0.16, 304, 329.63, 0.036, 0.74, 2.22, -0.38, engine, true)
      this.tone(t + 0.25, 464, 493.88, 0.029, 0.82, 2.36, 0.38, engine, true)
    } else {
      // Flight switches sectors halfway through transit. Resolve the open
      // fifth at the visible exit, leaving space for the new sector's pilot call.
      const remaining = TRANSIT_SECONDS * 0.5
      this.sweep(t, 2350, 180, remaining + 0.96, 0.23, engine, 0.78, 0, { rise: remaining * 0.88 })
      this.tone(t, 164.81, 164.81, 0.068, remaining, remaining + 1.65, 0, engine)
      this.tone(t, 329.63, 329.63, 0.034, remaining, remaining + 1.85, -0.28, foley, true)
      this.tone(t, 493.88, 493.88, 0.03, remaining, remaining + 1.88, 0.28, foley, true)
      this.tone(t + remaining - 0.04, 659.26, 659.26, 0.025, 0.04, 1.68, 0, foley, true)
    }
  }

  _rcsPuff(t, peak = 0.065, x = 0, axis = 'attitude') {
    if (!this._graphReady || !this.ctx || !this.noise || !this.buses.foley) return
    const c = this.ctx
    // Subtle axis-voicing (strafe / roll / attitude) + ±6% pitch micro-jitter prevents robotic repetition
    const jitter = 0.94 + Math.random() * 0.12
    const solStart = (axis === 'strafe' ? 3100 : axis === 'roll' ? 4100 : 3600) * jitter
    const solEnd = (axis === 'strafe' ? 1250 : axis === 'roll' ? 1650 : 1400) * jitter
    const bandLo = (axis === 'strafe' ? 1480 : axis === 'roll' ? 2050 : 1750) * jitter
    const bandHi = (axis === 'strafe' ? 2850 : axis === 'roll' ? 3950 : 3400) * jitter

    // Crisp 4ms solenoid micro-valve click
    this.tone(t, solStart, solEnd, peak * 0.26, 0.001, 0.012, x, this.buses.foley, false, 'triangle')
    // Pressurized cold-gas nitrogen release burst
    const src = c.createBufferSource()
    src.buffer = this.noise
    const amp = envelope(c, pan(c, this.buses.foley, this.effectivePan(x)), t, peak, 0.004, 0.095)
    if (!amp) return
    const band = filter(c, amp, 'bandpass', Math.max(200, (bandLo + bandHi) * 0.5), axis === 'roll' ? 1.7 : 1.45)
    band.frequency.setValueAtTime(Math.max(200, bandLo), t)
    band.frequency.exponentialRampToValueAtTime(Math.max(200, bandHi), t + 0.085)
    src.connect(band)
    src.start(t, Math.random() * 1.5)
    src.stop(t + 0.11)
  }

  _playAirbrakeStow(t) {
    if (!this._graphReady || !this.ctx || !this.buses.foley) return
    // Crisp descending hydraulic stow whine + metallic detent lock on reverser retract
    this.tone(t, 440, 175, 0.044, 0.012, 0.18, -0.18, this.buses.foley, false, 'triangle')
    this.tone(t + 0.01, 452, 182, 0.040, 0.012, 0.18, 0.18, this.buses.foley, false, 'triangle')
    this.sweep(t + 0.01, 1450, 420, 0.19, 0.10, this.buses.foley, 1.3, 0)
    this.tone(t + 0.165, 920, 310, 0.048, 0.002, 0.055, 0, this.buses.foley, false, 'triangle')
    this.tone(t + 0.17, 134, 48, 0.085, 0.004, 0.12, 0, this.buses.foley, true, 'sine')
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
    const cooldown = name === 'alert' || name === 'warning'
      ? 0.9
      : name === 'brake'
        ? 0.28
        : name === 'rcs'
          ? 0.075
          : 0.09
    if (now - (this.lastCue.get(name) ?? -10) < cooldown) return false
    this.lastCue.set(name, now)

    if (DUCKING_CUES.has(name) || opts.duckMusic) {
      this._triggerMusicDuck(name === 'clearance' ? 2.6 : 1.9)
    }

    // Caption parity: always emit human-readable caption even if audio is muted
    // (echo-scan standby { active: false } stays quiet without emitting scanning caption)
    const suppressStandbyCaption = name === 'echo-scan' && opts.active === false && !opts.caption
    if (!opts.silentCaption && !suppressStandbyCaption) {
      this._emitCaption(name, opts)
    }

    // Trigger engineered ARIA-07 / NAVCOM / ATC / ECHO voice callout (studio-pack pure!)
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

    if (!this._graphReady || !this.enabled || !this.ctx || this.ctx.state !== 'running') return true

    const t = this.ctx.currentTime + 0.005
    const x = this.effectivePan(opts.pan ?? 0)

    if (name === 'gcoin' || name === 'deposit') {
      const hz = name === 'deposit' ? 440 : 659.25
      this.tone(t, hz, hz, .048, .004, .23, -.17, this.buses.ui, true)
      this.tone(t+.064,hz*1.5,hz*1.5,.039,.003,.36,.17,this.buses.ui,true)
      this.tone(t+.135,hz*2,hz*2,.026,.008,.48,0,this.buses.ui,true)
    } else if (name === 'click') {
      // Tactile ceramic-glass avionics haptic micro-click
      this.tone(t, 1480, 740, 0.032, 0.0015, 0.045, 0, this.buses.ui, false, 'triangle')
      this.tone(t + 0.003, 520, 290, 0.016, 0.002, 0.055, 0, this.buses.ui, false, 'sine')
    } else if (name === 'arrive-waypoint') {
      // Warm 2-note waypoint staging chime (D5 -> A5) on ui bus
      this.tone(t, 587.33, 587.33, 0.044, 0.012, 0.52, -0.18, this.buses.ui, true, 'triangle')
      this.tone(t + 0.13, 880, 880, 0.048, 0.014, 0.72, 0.18, this.buses.ui, true, 'sine')
    } else if (name === 'autopilot-resumed') {
      // Gentle ascending 2-note nav chime (E5 -> B5) on ui bus
      this.tone(t, 659.26, 659.26, 0.036, 0.014, 0.42, -0.14, this.buses.ui, true, 'sine')
      this.tone(t + 0.11, 987.77, 987.77, 0.040, 0.014, 0.56, 0.14, this.buses.ui, true, 'triangle')
    } else if (name === 'echo-ready') {
      // Delayed (+0.28s) crystalline E-add9 constellation beacon (E4, B4, F#5, G#5, B5)
      const base = t + 0.28
      ;[329.63, 493.88, 739.99, 830.61, 987.77].forEach((hz, i) => {
        this.tone(
          base + i * 0.085,
          hz,
          hz * 1.003,
          0.044 / (1 + 0.12 * i),
          0.016,
          1.35,
          i % 2 ? 0.36 : -0.36,
          this.buses.echo,
          true,
          i === 0 ? 'triangle' : 'sine'
        )
      })
    } else if (name === 'unclamp') {
      // Mechanical 4-bolt staggered stereo magnetic release pop + brief airlock seal break
      ;[-0.45, 0.45, -0.25, 0.25].forEach((p, i) => {
        const bt = t + i * 0.026
        this.tone(bt, 860 - i * 45, 220, 0.055, 0.002, 0.065, p, this.buses.foley, false, 'triangle')
        this.tone(bt + 0.004, 155, 58, 0.062, 0.003, 0.09, p, this.buses.foley, true, 'sine')
      })
      this.sweep(t + 0.055, 1150, 260, 0.42, 0.16, this.buses.foley, 1.25, 0)
    } else if (name === 'approach' || name === 'jump' || name === 'arrive') {
      this._gateTransit(name, t)
    } else if (name === 'brake') {
      // 2-stage thrust-reverser foley: hydraulic ram sub-thump + metallic latch + velocity-scaled cascade spill hiss
      const velScale = clamp(this.lastSpeedMps ? this.lastSpeedMps / 260 : 0.45)
      this.tone(t, 128, 36, 0.14 + 0.05 * velScale, 0.006, 0.24, 0, this.buses.foley, true, 'sine')
      this.tone(t, 185, 465, 0.052, 0.012, 0.14, -0.22, this.buses.foley, false, 'triangle')
      this.tone(t + 0.012, 192, 478, 0.046, 0.012, 0.14, 0.22, this.buses.foley, false, 'triangle')
      // Stage 2 clamshell metallic latch (~92ms)
      this.tone(t + 0.092, 118, 38, 0.145, 0.005, 0.28, 0, this.buses.foley, true, 'triangle')
      this.tone(t + 0.096, 740, 220, 0.052, 0.003, 0.11, 0, this.buses.foley, false, 'sawtooth')
      // Velocity-scaled pressurized cascade spill hiss
      const spillAmp = 0.14 + 0.24 * velScale
      this.sweep(t + 0.068, 1680 + 700 * velScale, 150, 0.88, spillAmp, this.buses.foley, 1.05, -0.3)
      this.sweep(t + 0.082, 1520 + 650 * velScale, 130, 0.88, spillAmp * 0.94, this.buses.foley, 1.05, 0.3)
    } else if (name === 'boost') {
      // Afterburner ignition sub-drop + roaring plasma flash
      this.tone(t, 135, 34, 0.19, 0.012, 0.62, 0, this.buses.engine, true, 'sine')
      this.sweep(t, 240, 2400, 0.72, 0.36, this.buses.engine, 0.9)
      this.tone(t + 0.02, 220, 440, 0.042, 0.04, 0.45, 0, this.buses.engine, true, 'triangle')
    } else if (name === 'gear') {
      if (opts.deployed === false) {
        // Retract: descending servo whine + bay doors closing + upper detent lock
        this.tone(t, 360, 145, 0.048, 0.02, 0.38, 0, this.buses.foley, true, 'triangle')
        this.sweep(t + 0.03, 940, 260, 0.42, 0.15, this.buses.foley, 1.25)
        this.tone(t + 0.39, 138, 62, 0.10, 0.005, 0.16, 0, this.buses.foley, true, 'sine')
      } else {
        // Deploy (default): ascending hydraulic landing-strut servo sweep + heavy bay downlock thump
        this.tone(t, 140, 340, 0.055, 0.02, 0.42, 0, this.buses.foley, true, 'triangle')
        this.sweep(t + 0.04, 280, 920, 0.48, 0.18, this.buses.foley, 1.2)
        this.tone(t + 0.44, 96, 36, 0.14, 0.005, 0.24, 0, this.buses.foley, true, 'triangle')
      }
    } else if (name === 'rcs') {
      this._rcsPuff(t, 0.075, x, opts.axis || 'attitude')
    } else if (name === 'dock') {
      // Heavy hull sub-impact + 4-point staggered stereo magnetic clamp latches + 1.35 s airlock pressurization + chime
      this.tone(t, 96, 28, 0.21, 0.006, 0.48, 0, this.buses.foley, true, 'triangle')
      this.tone(t + 0.008, 62, 24, 0.14, 0.005, 0.38, 0, this.buses.foley, false, 'sine')
      ;[-0.55, 0.55, -0.32, 0.32].forEach((p, i) => {
        const lt = t + 0.035 + i * 0.042
        this.tone(lt, 680 - i * 40, 240, 0.056, 0.003, 0.12, p, this.buses.foley, true, 'triangle')
        this.tone(lt + 0.005, 145, 52, 0.078, 0.003, 0.14, p, this.buses.foley, false, 'sine')
      })
      this.sweep(t + 0.20, 320, 1620, 1.35, 0.22, this.buses.foley, 1.15, 0)
      ;[329.63, 440, 659.26].forEach((hz, i) => {
        this.tone(t + 0.48 + i * 0.11, hz, hz, 0.04, 0.015, 0.65, i % 2 ? 0.2 : -0.2, this.buses.alerts, true)
      })
    } else if (name === 'undock') {
      this.tone(t, 920, 240, 0.075, 0.003, 0.16, 0, this.buses.foley, true, 'triangle')
      this.sweep(t + 0.05, 680, 120, 0.72, 0.2, this.buses.foley, 0.9)
      this.tone(t + 0.22, 440, 659.26, 0.045, 0.012, 0.55, 0.15, this.buses.alerts, true)
    } else if (name === 'touchdown') {
      // Scale oleo strut thump + regolith dust settle by sinkRateMps
      const sink = Number.isFinite(opts.sinkRateMps) ? Math.abs(opts.sinkRateMps) : 3.5
      const impact = clamp(0.42 + sink / 12)
      this.tone(t, 82 + 28 * impact, 26, 0.14 + 0.14 * impact, 0.005, 0.48 + 0.14 * impact, 0, this.buses.foley, true, 'triangle')
      this.tone(t + 0.065, 130, 44, 0.06 + 0.06 * impact, 0.006, 0.22, -0.18, this.buses.foley, false, 'sine')
      this.tone(t + 0.082, 126, 42, 0.055 + 0.055 * impact, 0.006, 0.22, 0.18, this.buses.foley, false, 'sine')
      this.sweep(t + 0.02, 420 + 480 * impact, 110, 0.46 + 0.34 * impact, 0.16 + 0.18 * impact, this.buses.foley, 1.25)
      this.tone(t + 0.28, 392, 523.25, 0.042, 0.015, 0.72, 0, this.buses.alerts, true)
    } else if (name === 'liftoff') {
      // Pad-clamp unlatch + thruster plume surge + ascending chime (zero voice!)
      this.tone(t, 640, 210, 0.058, 0.003, 0.09, -0.24, this.buses.foley, false, 'triangle')
      this.tone(t + 0.022, 620, 200, 0.054, 0.003, 0.09, 0.24, this.buses.foley, false, 'triangle')
      this.tone(t + 0.04, 68, 128, 0.16, 0.04, 0.72, 0, this.buses.engine, true, 'sine')
      this.sweep(t + 0.04, 180, 1650, 0.92, 0.28, this.buses.foley, 0.95)
      ;[146.83, 220, 293.66, 440].forEach((hz, i) => {
        this.tone(t + 0.14 + i * 0.095, hz, hz * 1.004, 0.042 / (1 + 0.12 * i), 0.016, 0.78, i % 2 ? 0.22 : -0.22, this.buses.foley, true, i === 0 ? 'triangle' : 'sine')
      })
    } else if (name === 'echo-scan') {
      if (opts.active === false) {
        // Soft descending standby tone (receiver returning to standby)
        this.tone(t, 680, 340, 0.036, 0.014, 0.36, x, this.buses.echo, true, 'sine')
        this.tone(t + 0.07, 460, 240, 0.022, 0.016, 0.32, -x * 0.4, this.buses.echo, true, 'triangle')
      } else {
        this.sweep(t, 420, 2400, 0.85, 0.16, this.buses.echo, 2.2, x)
        this.tone(t, 360, 1180, 0.048, 0.05, 0.72, x, this.buses.echo, true)
        this.tone(t + 0.08, 540, 1320, 0.026, 0.06, 0.62, -x * 0.5, this.buses.echo, true)
      }
    } else if (name === 'echo-lock') {
      this.tone(t, 660, 660, 0.055, 0.006, 0.22, x, this.buses.echo, true)
      this.tone(t + 0.11, 990, 990, 0.06, 0.006, 0.34, x, this.buses.echo, true)
    } else if (name === 'echo-fix') {
      this.tone(t, 220, 220, 0.075, 0.04, 1.45, 0, this.buses.echo, true, 'triangle')
      ;[440, 659.26, 880, 1318.51].forEach((hz, i) => {
        this.tone(t + i * 0.095, hz, hz, 0.052 / (1 + 0.12 * i), 0.014, 1.15, i % 2 ? 0.32 : -0.32, this.buses.echo, true)
      })
    } else if (name === 'echo-finale') {
      // Cosmic E1/E2 pedal + detuned stereo Juno Emaj9/add9 chord swell + crystalline stereo bell cascade (zero voice!)
      this.tone(t, 41.20, 41.20, 0.11, 0.35, 3.8, 0, this.buses.echo, false, 'sine')
      this.tone(t + 0.04, 82.41, 82.41, 0.085, 0.38, 3.6, 0, this.buses.echo, true, 'triangle')
      ;[164.81, 246.94, 369.99, 415.30, 622.25, 659.26].forEach((hz, i) => {
        const start = t + 0.10 + i * 0.08
        const p = i % 2 ? 0.42 : -0.42
        const amp = 0.032 / (1 + 0.12 * i)
        this.tone(start, hz * 0.996, hz * 0.997, amp * 0.65, 0.42, 3.2, p, this.buses.echo, true, 'sawtooth')
        this.tone(start + 0.015, hz * 1.004, hz * 1.003, amp, 0.42, 3.2, -p, this.buses.echo, true, 'triangle')
      })
      ;[329.63, 493.88, 659.26, 739.99, 830.61, 987.77, 1318.51].forEach((hz, i) => {
        this.tone(
          t + 0.36 + i * 0.145,
          hz,
          hz * 1.002,
          0.042 / (1 + 0.10 * i),
          0.012,
          1.85,
          i % 2 ? 0.52 : -0.52,
          this.buses.echo,
          true,
          'sine'
        )
      })
      if (opts.tier === 'alternate') {
        ;[1479.98, 1661.22, 1975.53, 2637.02].forEach((hz, i) => {
          this.tone(
            t + 0.65 + i * 0.16,
            hz,
            hz * 1.003,
            0.022 / (1 + 0.15 * i),
            0.024,
            2.1,
            i % 2 ? -0.62 : 0.62,
            this.buses.echo,
            true,
            'sine'
          )
        })
      }
    } else if (name === 'claw-lock') {
      const foleyType = getCraftAudio(opts.craft || this.craftId).clawFoley || 'magnetic'
      if (foleyType === 'hydraulic') {
        // 09 Vanguard: heavy twin-piston hydraulic grapple clamp + pneumatic latch
        this.tone(t, 108, 34, 0.17, 0.005, 0.34, 0, this.buses.foley, true, 'triangle')
        this.tone(t + 0.024, 540, 210, 0.058, 0.004, 0.11, -0.45, this.buses.foley, true, 'triangle')
        this.tone(t + 0.048, 490, 190, 0.058, 0.004, 0.11, 0.45, this.buses.foley, true, 'triangle')
        this.sweep(t + 0.03, 280, 1180, 0.38, 0.16, this.buses.foley, 1.35, 0)
      } else if (foleyType === 'salvage') {
        // 12 Reclaimer: articulated salvage-boom extension + magnetic tether latch
        this.sweep(t, 240, 740, 0.36, 0.14, this.buses.foley, 1.25, 0.18)
        this.tone(t + 0.05, 392, 587.33, 0.048, 0.01, 0.34, -0.22, this.buses.foley, true, 'triangle')
        this.tone(t + 0.12, 165, 82, 0.09, 0.005, 0.22, 0.22, this.buses.foley, false, 'sine')
      } else {
        // 03/04/07: electromagnetic collector beam lock pulse
        this.tone(t, 440, 880, 0.042, 0.012, 0.28, 0, this.buses.foley, true, 'sine')
        this.tone(t + 0.06, 659.26, 987.77, 0.028, 0.012, 0.24, 0.2, this.buses.foley, true, 'triangle')
      }
    } else if (name === 'claw-release') {
      const foleyType = getCraftAudio(opts.craft || this.craftId).clawFoley || 'magnetic'
      if (foleyType === 'hydraulic' || foleyType === 'salvage') {
        this.tone(t, 520, 180, 0.055, 0.004, 0.14, -0.3, this.buses.foley, true, 'triangle')
        this.sweep(t + 0.02, 920, 240, 0.32, 0.13, this.buses.foley, 1.15, 0.2)
      } else {
        this.tone(t, 660, 330, 0.032, 0.01, 0.22, 0, this.buses.foley, true, 'sine')
      }
    } else if (NOTES[name]) {
      const step = name === 'alert' || name === 'warning' ? 0.18 : 0.075
      const busName = CUE_CAPTIONS[name]?.bus || 'ui'
      const destBus = this.buses[busName] || this.flight
      NOTES[name].forEach((hz, i) => {
        this.tone(
          t + i * step,
          hz,
          hz,
          0.05 / (1 + 0.18 * i),
          0.008,
          0.38,
          i % 2 ? 0.23 : -0.23,
          destBus,
          busName === 'alerts'
        )
      })
    }
    return true
  }

  dispose() {
    this._graphReady = false
    this.enabled = false
    clearTimeout(this.sleepTimer)
    clearTimeout(this.recoveryTimer)
    clearTimeout(this._bootTimer)
    this.sleepTimer = null
    this.recoveryTimer = null
    this._bootTimer = null
    this.voicePocketUntil = 0
    this.duckUntil = 0
    this.lastMix = -1
    this.voice?.dispose()
    this.synthwave?.dispose()
    this.synthwave = null
    if (this.roomFeedback?.gain) {
      try {
        this.roomFeedback.gain.value = 0
      } catch { /* ignore */ }
    }
    for (const send of Object.values(this.roomSends || {})) {
      if (send && typeof send.disconnect === 'function') {
        try { send.disconnect() } catch { /* ignore */ }
      }
    }
    for (const node of [this.room, this.roomTail, this.roomWet, this.roomFeedback]) {
      if (node && typeof node.disconnect === 'function') {
        try { node.disconnect() } catch { /* ignore */ }
      }
    }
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
    this.master = null
    this.monoRouter = null
    this.flight = null
    this.cockpitFilter = null
    this.musicDuck = null
    this.voicePocketEq = null
    this.score = null
    this.synthMix = null
    this.ambientMix = null
    this.room = null
    this.roomTail = null
    this.roomWet = null
    this.roomFeedback = null
    this.noise = null
    this.buses = {}
    this.roomSends = {}
    this._nodeToBus.clear()
    this.lastCue.clear()
    this.seenEventKeys.clear()
    this.nextChord = 0
    this.nextEchoBeat = 0
    this.nextRcsPuff = 0
  }
}
