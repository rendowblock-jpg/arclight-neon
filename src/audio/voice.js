// "ARIA-07" Aerospace Avionics Voice Computer & Radio-Comms DSP Engine.
// Combines natural/neural OS voice selection (multi-persona: Ship AI, NAVCOM,
// Station ATC, Echo Receiver) with authentic Web Audio cockpit radio framing
// (PTT ceramic relay click, VHF squelch burst, NASA Quindar ATC pips, 3-band
// vocal formant carrier bed/fallback, and roger-beep de-key squelch).

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo))

// Vowel formant frequency table (F1, F2, F3 in Hz) for the 3-band vocal resonator
const VOWEL_FORMANTS = [
  [730, 1090, 2440], // /a/
  [530, 1840, 2480], // /e/
  [270, 2290, 3010], // /i/
  [570, 840, 2410],  // /o/
  [300, 870, 2240]   // /u/
]

export const VOICE_PERSONAS = Object.freeze({
  aria: Object.freeze({
    label: 'ARIA-07',
    role: 'ship',
    rate: 1.0,
    pitch: 0.94,
    volume: 0.92,
    chime: [880, 1174.66],
    quindar: false,
    carrierHz: 175
  }),
  nav: Object.freeze({
    label: 'NAVCOM',
    role: 'navigation',
    rate: 1.05,
    pitch: 0.98,
    volume: 0.9,
    chime: [1046.5, 1318.51],
    quindar: false,
    carrierHz: 192
  }),
  atc: Object.freeze({
    label: 'FLIGHT CONTROL',
    role: 'station',
    rate: 0.96,
    pitch: 0.86,
    volume: 0.94,
    chime: [2525],
    quindar: true,
    carrierHz: 132
  }),
  echo: Object.freeze({
    label: 'ECHO ARRAY',
    role: 'science',
    rate: 0.96,
    pitch: 1.02,
    volume: 0.88,
    chime: [659.26, 987.77, 1318.51],
    quindar: false,
    carrierHz: 210
  })
})

const PRIORITY_RANK = Object.freeze({
  low: 1,
  normal: 2,
  high: 3,
  warning: 4,
  critical: 5
})

export const VOICE_CATALOG = Object.freeze({
  online: Object.freeze({
    persona: 'aria',
    priority: 'normal',
    cooldown: 60,
    lines: ['Arclight Zero-Seven online. Flight deck nominal.']
  }),
  engage: Object.freeze({
    persona: 'nav',
    priority: 'normal',
    cooldown: 3.5,
    lines: ['Autopilot engaged. Intercept course locked.', 'Flight director active. Plotting intercept.']
  }),
  disengage: Object.freeze({
    persona: 'nav',
    priority: 'normal',
    cooldown: 3.5,
    lines: ['Manual flight control restored.', 'Autopilot disengaged. You have the helm.']
  }),
  select: Object.freeze({
    persona: 'nav',
    priority: 'low',
    cooldown: 2.2,
    lines: ['Target acquired.', 'Navigation waypoint locked.']
  }),
  approach: Object.freeze({
    persona: 'nav',
    priority: 'high',
    cooldown: 8,
    lines: ['Approaching jump gate aperture. Align vector.', 'Gate resonance rising. Ready for transit.']
  }),
  jump: Object.freeze({
    persona: 'aria',
    priority: 'high',
    cooldown: 5,
    lines: ['Jump drive engaged. Entering transit.', 'Frame shift active. Stand by for sector entry.']
  }),
  'arrive-kepler': Object.freeze({
    persona: 'atc',
    priority: 'high',
    cooldown: 6,
    lines: ['Welcome to Kepler Reach orbital space. Meridian traffic is nominal.']
  }),
  'arrive-vesper': Object.freeze({
    persona: 'nav',
    priority: 'high',
    cooldown: 6,
    lines: ['Transit complete. Entering Vesper Ring. Ice debris density elevated.']
  }),
  'arrive-umbra': Object.freeze({
    persona: 'nav',
    priority: 'high',
    cooldown: 6,
    lines: ['Transit complete. Entering Umbra Expanse. Thermal corridor ahead.']
  }),
  arrive: Object.freeze({
    persona: 'nav',
    priority: 'high',
    cooldown: 5,
    lines: ['Sector transit complete. Orbital telemetry nominal.']
  }),
  brake: Object.freeze({
    persona: 'aria',
    priority: 'low',
    cooldown: 7.5,
    lines: ['Thrust reversers deployed.', 'Retro-braking active.']
  }),
  'boost-on': Object.freeze({
    persona: 'aria',
    priority: 'low',
    cooldown: 7,
    lines: ['Afterburner engaged.', 'Overdrive thrust active.']
  }),
  'boost-empty': Object.freeze({
    persona: 'aria',
    priority: 'normal',
    cooldown: 9,
    lines: ['Boost capacitor depleted. Recharging.']
  }),
  'assist-off': Object.freeze({
    persona: 'aria',
    priority: 'normal',
    cooldown: 2.5,
    lines: ['Flight assist decoupled. Inertial drift active.']
  }),
  'assist-on': Object.freeze({
    persona: 'aria',
    priority: 'normal',
    cooldown: 2.5,
    lines: ['Flight assist coupled. Stability restored.']
  }),
  'gear-down': Object.freeze({
    persona: 'aria',
    priority: 'normal',
    cooldown: 4,
    lines: ['Landing gear deployed.']
  }),
  'gear-up': Object.freeze({
    persona: 'aria',
    priority: 'normal',
    cooldown: 4,
    lines: ['Landing gear retracted.']
  }),
  'light-on': Object.freeze({
    persona: 'aria',
    priority: 'low',
    cooldown: 4,
    lines: ['Forward floodlight engaged.']
  }),
  'cockpit-on': Object.freeze({
    persona: 'aria',
    priority: 'low',
    cooldown: 8,
    lines: ['Cockpit visor active.']
  }),
  clearance: Object.freeze({
    persona: 'atc',
    priority: 'high',
    cooldown: 5,
    lines: ['Arclight Zero-Seven, approach clearance granted. Align with docking axis.']
  }),
  dock: Object.freeze({
    persona: 'atc',
    priority: 'high',
    cooldown: 4,
    lines: ['Magnetic clamps locked. Bay pressurized. Welcome aboard, pilot.']
  }),
  undock: Object.freeze({
    persona: 'atc',
    priority: 'high',
    cooldown: 4,
    lines: ['Docking clamps released. Clear of station corridor. Safe flight.']
  }),
  touchdown: Object.freeze({
    persona: 'aria',
    priority: 'high',
    cooldown: 4,
    lines: ['Touchdown confirmed. Surface gear locked.']
  }),
  alert: Object.freeze({
    persona: 'aria',
    priority: 'critical',
    cooldown: 4.5,
    lines: ['Caution. Asteroid proximity.', 'Proximity warning. Clear obstacle vector.']
  }),
  warning: Object.freeze({
    persona: 'aria',
    priority: 'warning',
    cooldown: 5,
    lines: ['Flight envelope warning.']
  }),
  atmo: Object.freeze({
    persona: 'aria',
    priority: 'warning',
    cooldown: 11,
    lines: ['Upper atmosphere interface. Hull thermal rising.']
  }),
  'echo-scan': Object.freeze({
    persona: 'echo',
    priority: 'normal',
    cooldown: 5,
    lines: ['Echo receiver active. Scanning subspace carrier.']
  }),
  'echo-lock': Object.freeze({
    persona: 'echo',
    priority: 'high',
    cooldown: 5,
    lines: ['Echo bearing locked. Follow telemetry tone.']
  }),
  'echo-fix': Object.freeze({
    persona: 'echo',
    priority: 'high',
    cooldown: 4,
    lines: ['Triangulation fix resolved. Echo archive updated.']
  })
})

/**
 * Scores available OS/browser SpeechSynthesis voices so ARIA-07 always chooses
 * the cleanest, most natural neural/studio voice and pairs a distinct ATC voice.
 */
export function scoreSpeechVoice(voice, preferRole = 'ship') {
  if (!voice || typeof voice.name !== 'string') return -1000
  const name = voice.name.toLowerCase()
  const lang = String(voice.lang || '').toLowerCase()
  if (!lang.startsWith('en')) return -500

  let score = 0
  // Penalize novelty / robotic voices
  if (/(espeak|albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|pipe organ|trinoids|whisper|zarvox|jester|superstar|wobble)/.test(name)) {
    return -400
  }
  // Reward modern neural / natural / studio voices
  if (/(natural|neural|online|premium|enhanced|siri)/.test(name)) score += 60
  if (/(google us english|google uk english)/.test(name)) score += 52
  if (lang === 'en-us' || lang === 'en-gb') score += 16

  if (preferRole === 'station') {
    // Prefer warm authoritative controller voice for Station ATC
    if (/(daniel|guy|ryan|andrew|christopher|alex|oliver|google uk english male|arthur|davis)/.test(name)) score += 34
    if (/(karen|serena|sonia|libby)/.test(name)) score += 20
  } else {
    // Prefer crisp futuristic flight-deck AI voice for ARIA-07 / NAVCOM / ECHO
    if (/(aria|jenny|samantha|ava|zoe|allison|serena|google uk english female|google us english|sonia|emma|nova|victoria)/.test(name)) score += 36
    if (/(female)/.test(name)) score += 10
  }
  if (voice.localService === false) score += 8
  return score
}

export function selectBestVoices(voices = []) {
  if (!Array.isArray(voices) || !voices.length) return { primary: null, atc: null }
  const english = voices.filter(v => String(v?.lang || '').toLowerCase().startsWith('en'))
  if (!english.length) return { primary: null, atc: null }

  const rankedPrimary = [...english].sort((a, b) => scoreSpeechVoice(b, 'ship') - scoreSpeechVoice(a, 'ship'))
  const primary = scoreSpeechVoice(rankedPrimary[0], 'ship') > -100 ? rankedPrimary[0] : null

  const rankedAtc = [...english].sort((a, b) => scoreSpeechVoice(b, 'station') - scoreSpeechVoice(a, 'station'))
  let atc = rankedAtc.find(v => v !== primary && scoreSpeechVoice(v, 'station') > -100) || primary
  return { primary, atc }
}

export class AvionicsVoiceEngine {
  constructor(options = {}) {
    this.enabled = options.enabled !== false
    this.volume = clamp(options.volume ?? 0.92)
    this.onDuck = typeof options.onDuck === 'function' ? options.onDuck : null
    this.onCaption = typeof options.onCaption === 'function' ? options.onCaption : null

    this.ctx = null
    this.output = null
    this.noise = null
    this.effectivePan = x => x

    this.speaking = false
    this.queue = []
    this.history = []
    this.lastSpoken = new Map()
    this.phraseCounter = new Map()
    this.voices = { primary: null, atc: null }
    this.activeTimer = null
    this.virtualClock = 0

    this._onVoicesChanged = () => this._refreshVoices()
    this._bindSpeechVoices()
  }

  attachAudio(ctx, outputBus, noiseBuffer, effectivePanFn) {
    this.ctx = ctx
    this.output = outputBus
    this.noise = noiseBuffer
    this.effectivePan = effectivePanFn || (x => x)
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled)
    if (!this.enabled) this.cancelAll()
    return this.enabled
  }

  setVolume(vol) {
    this.volume = clamp(vol)
    return this.volume
  }

  _bindSpeechVoices() {
    if (typeof window === 'undefined' || !window.speechSynthesis) return
    this._refreshVoices()
    try {
      window.speechSynthesis.addEventListener?.('voiceschanged', this._onVoicesChanged)
    } catch {
      // Older browsers only support onvoiceschanged
      window.speechSynthesis.onvoiceschanged = this._onVoicesChanged
    }
  }

  _refreshVoices() {
    if (typeof window === 'undefined' || !window.speechSynthesis) return
    try {
      const list = window.speechSynthesis.getVoices?.() || []
      this.voices = selectBestVoices(list)
    } catch {
      // Ignore restricted speech APIs
    }
  }

  _now() {
    return this.ctx ? this.ctx.currentTime : this.virtualClock
  }

  tick(dt) {
    if (Number.isFinite(dt) && dt > 0) this.virtualClock += dt
  }

  /**
   * Triggers a contextual spacecraft / navigation / ATC / Echo voice callout.
   * Handles priority preemption, cooldown anti-spam, phrase rotation, radio DSP, and ducking.
   */
  announce(eventId, opts = {}) {
    if (!this.enabled || !eventId) return false
    const spec = VOICE_CATALOG[eventId]
    const customText = typeof opts.text === 'string' && opts.text.trim() ? opts.text.trim() : null
    if (!spec && !customText) return false

    const personaKey = opts.persona || spec?.persona || 'aria'
    const persona = VOICE_PERSONAS[personaKey] || VOICE_PERSONAS.aria
    const priority = opts.priority || spec?.priority || 'normal'
    const rank = PRIORITY_RANK[priority] || 2
    const cooldown = opts.cooldown ?? spec?.cooldown ?? 4
    const now = this._now()

    if (!opts.force && now - (this.lastSpoken.get(eventId) ?? -100) < cooldown) {
      return false
    }

    let text = customText
    if (!text && spec?.lines?.length) {
      const idx = this.phraseCounter.get(eventId) || 0
      text = spec.lines[idx % spec.lines.length]
      this.phraseCounter.set(eventId, idx + 1)
    }
    if (!text) return false

    this.lastSpoken.set(eventId, now)

    const item = {
      eventId,
      text,
      personaKey,
      persona,
      priority,
      rank,
      pan: clamp(opts.pan ?? (personaKey === 'atc' ? 0.14 : personaKey === 'echo' ? -0.16 : 0), -1, 1),
      time: now
    }

    // Critical / warning alerts preempt active low/normal speech immediately
    if (rank >= PRIORITY_RANK.warning && this.speaking) {
      this._abortActiveSpeech()
      this.queue = this.queue.filter(q => q.rank >= PRIORITY_RANK.high)
      this.queue.unshift(item)
    } else {
      // Keep queue crisp (max 2 pending items so announcements never lag behind flight)
      if (this.queue.length >= 2) {
        if (rank > this.queue[this.queue.length - 1].rank) {
          this.queue.pop()
        } else {
          return false
        }
      }
      this.queue.push(item)
    }

    this.history.push({ eventId, text, persona: personaKey, priority, time: now })
    if (this.history.length > 64) this.history.shift()

    if (!this.speaking) {
      this._drainNext()
    }
    return true
  }

  _drainNext() {
    if (!this.enabled || !this.queue.length) {
      this.speaking = false
      return
    }
    const item = this.queue.shift()
    this.speaking = true

    // Estimate utterance duration (~68ms per char, bounded 1.1s..4.2s)
    const estDur = Math.max(1.1, Math.min(4.2, item.text.length * 0.064 + 0.35))
    if (this.onDuck) this.onDuck(estDur + 0.35)

    // 1. Always play crisp engineered radio PTT key-up + telemetry chirp on Web Audio
    if (this.ctx && this.output && this.ctx.state === 'running') {
      this._playPrePTT(this.ctx.currentTime + 0.004, item)
    }

    // 2. Speak via natural/neural browser SpeechSynthesis + subtle cockpit formant carrier bed
    const hasSpeech = typeof window !== 'undefined' && typeof window.SpeechSynthesisUtterance === 'function' && window.speechSynthesis
    let spokeNative = false

    if (hasSpeech && this.volume > 0.02) {
      try {
        if (!this.voices.primary) this._refreshVoices()
        const synth = window.speechSynthesis
        const utter = new window.SpeechSynthesisUtterance(item.text)
        const chosen = item.personaKey === 'atc' ? (this.voices.atc || this.voices.primary) : this.voices.primary
        if (chosen) utter.voice = chosen
        utter.lang = chosen?.lang || 'en-US'
        utter.rate = item.persona.rate
        utter.pitch = item.persona.pitch
        utter.volume = clamp(this.volume * item.persona.volume)

        let settled = false
        const finish = () => {
          if (settled) return
          settled = true
          clearTimeout(this.activeTimer)
          this.activeTimer = null
          if (this.ctx && this.output && this.ctx.state === 'running') {
            this._playPostSquelch(this.ctx.currentTime + 0.01, item)
          }
          this.speaking = false
          setTimeout(() => this._drainNext(), 140)
        }

        utter.onend = finish
        utter.onerror = finish

        // Subtle futuristic cockpit radio carrier bed underneath voice (-24 dB)
        if (this.ctx && this.output && this.ctx.state === 'running') {
          this._playFormantTelemetryBed(this.ctx.currentTime + 0.06, item, estDur * 0.72, 0.012)
        }

        // Delay speech 75ms so the PTT relay click + pre-chime lands cleanly before the first word
        clearTimeout(this.activeTimer)
        this.activeTimer = setTimeout(() => {
          try { synth.speak(utter) } catch { finish() }
        }, 75)

        // Safety watchdog in case browser speech engine stalls on a locked tab
        this._watchdogTimer = setTimeout(finish, (estDur + 1.8) * 1000)
        spokeNative = true
      } catch {
        spokeNative = false
      }
    }

    // 3. Offline/headless fallback: musical 3-band formant telemetry cadence + roger squelch
    if (!spokeNative) {
      if (this.ctx && this.output && this.ctx.state === 'running') {
        const t = this.ctx.currentTime + 0.06
        const dur = Math.min(1.4, Math.max(0.45, item.text.length * 0.028))
        this._playFormantTelemetryBed(t, item, dur, 0.046)
        this._playPostSquelch(t + dur + 0.04, item)
      }
      this.speaking = false
    }
  }

  _playPrePTT(t, item) {
    const c = this.ctx
    const p = this.effectivePan(item.pan)
    const dest = (p && c.createStereoPanner) ? (() => {
      const node = c.createStereoPanner()
      node.pan.value = p
      node.connect(this.output)
      return node
    })() : this.output

    // Micro ceramic PTT switch click + brief VHF squelch hiss (28ms)
    if (this.noise) {
      const src = c.createBufferSource()
      src.buffer = this.noise
      const bp = c.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.value = item.persona.quindar ? 2100 : 2850
      bp.Q.value = 1.6
      const g = c.createGain()
      g.gain.setValueAtTime(0.0001, t)
      g.gain.linearRampToValueAtTime(0.055 * this.volume, t + 0.003)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.032)
      src.connect(bp)
      bp.connect(g)
      g.connect(dest)
      src.start(t, Math.random() * 1.5)
      src.stop(t + 0.04)
    }

    // Persona harmonic telemetry pre-chime (NASA 2525 Hz Quindar pip for Station ATC, twin-tone for ARIA/NAV/ECHO)
    const notes = item.persona.chime
    notes.forEach((hz, i) => {
      const start = t + 0.012 + i * 0.048
      const dur = item.persona.quindar ? 0.065 : 0.095
      const osc = c.createOscillator()
      osc.type = item.persona.quindar ? 'sine' : 'triangle'
      osc.frequency.value = hz
      const g = c.createGain()
      const peak = (item.persona.quindar ? 0.028 : 0.036) * this.volume
      g.gain.setValueAtTime(0.0001, start)
      g.gain.linearRampToValueAtTime(peak, start + 0.005)
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
      osc.connect(g)
      g.connect(dest)
      osc.start(start)
      osc.stop(start + dur + 0.01)
    })
  }

  _playPostSquelch(t, item) {
    const c = this.ctx
    const dest = this.output
    // NASA 2475 Hz out-Quindar for Station ATC or subtle 18ms radio release click for ARIA-07
    if (item.persona.quindar) {
      const osc = c.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = 2475
      const g = c.createGain()
      g.gain.setValueAtTime(0.0001, t)
      g.gain.linearRampToValueAtTime(0.022 * this.volume, t + 0.004)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055)
      osc.connect(g)
      g.connect(dest)
      osc.start(t)
      osc.stop(t + 0.065)
    }
    if (this.noise) {
      const src = c.createBufferSource()
      src.buffer = this.noise
      const bp = c.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.setValueAtTime(1950, t)
      bp.frequency.exponentialRampToValueAtTime(880, t + 0.026)
      bp.Q.value = 1.9
      const g = c.createGain()
      g.gain.setValueAtTime(0.0001, t)
      g.gain.linearRampToValueAtTime(0.038 * this.volume, t + 0.003)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.028)
      src.connect(bp)
      bp.connect(g)
      g.connect(dest)
      src.start(t, Math.random() * 1.5)
      src.stop(t + 0.034)
    }
  }

  /**
   * 3-band vocal formant resonator bank (F1/F2/F3 + VHF radio bandpass).
   * Runs ultra-softly beneath native TTS for pressurized helmet-radio cohesion,
   * and at audible level when browser speech synthesis is unavailable.
   */
  _playFormantTelemetryBed(t, item, dur, peakAmp) {
    const c = this.ctx
    const carrier = c.createOscillator()
    carrier.type = 'sawtooth'
    carrier.frequency.setValueAtTime(item.persona.carrierHz, t)

    // Radio band-limit (380 Hz .. 3200 Hz)
    const radioHp = c.createBiquadFilter()
    radioHp.type = 'highpass'
    radioHp.frequency.value = 380
    const radioLp = c.createBiquadFilter()
    radioLp.type = 'lowpass'
    radioLp.frequency.value = 3200

    const masterG = c.createGain()
    masterG.gain.setValueAtTime(0.0001, t)
    masterG.gain.linearRampToValueAtTime(peakAmp * this.volume, t + 0.04)
    masterG.gain.setValueAtTime(peakAmp * this.volume * 0.85, t + Math.max(0.08, dur - 0.08))
    masterG.gain.exponentialRampToValueAtTime(0.0001, t + dur)

    radioHp.connect(radioLp)
    radioLp.connect(masterG)
    masterG.connect(this.output)

    // 3 parallel formant resonators modulated across syllabic vowel targets
    const f1 = c.createBiquadFilter()
    const f2 = c.createBiquadFilter()
    const f3 = c.createBiquadFilter()
    ;[f1, f2, f3].forEach((f, idx) => {
      f.type = 'bandpass'
      f.Q.value = idx === 0 ? 5.5 : idx === 1 ? 7.0 : 8.5
      carrier.connect(f)
      f.connect(radioHp)
    })

    const syllables = Math.max(3, Math.min(10, Math.round(item.text.split(/\s+/).length * 1.4)))
    const step = dur / syllables
    for (let i = 0; i < syllables; i++) {
      const when = t + i * step
      const hash = (item.text.charCodeAt(i % item.text.length) + i * 7) % VOWEL_FORMANTS.length
      const [a, b, d] = VOWEL_FORMANTS[hash]
      f1.frequency.setTargetAtTime(a, when, 0.025)
      f2.frequency.setTargetAtTime(b, when, 0.025)
      f3.frequency.setTargetAtTime(d, when, 0.025)
      carrier.frequency.setTargetAtTime(item.persona.carrierHz * (0.94 + (hash * 0.032)), when, 0.03)
    }

    carrier.start(t)
    carrier.stop(t + dur + 0.03)
  }

  _abortActiveSpeech() {
    clearTimeout(this.activeTimer)
    clearTimeout(this._watchdogTimer)
    this.activeTimer = null
    this._watchdogTimer = null
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try { window.speechSynthesis.cancel() } catch { /* ignore */ }
    }
    this.speaking = false
  }

  cancelAll() {
    this.queue.length = 0
    this._abortActiveSpeech()
  }

  dispose() {
    this.cancelAll()
    if (typeof window !== 'undefined' && window.speechSynthesis?.removeEventListener) {
      window.speechSynthesis.removeEventListener('voiceschanged', this._onVoicesChanged)
    }
    this.ctx = null
    this.output = null
    this.noise = null
  }
}
