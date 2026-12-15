// "ARIA-07" Studio Avionics Voice Computer & Cinema Radio-Comms Engine.
// Plays studio-recorded, mastered deep-baritone / warm-ATC / velvet-Echo audio
// clips directly through a warm Web Audio cockpit cinema vocal chain (chest shelf,
// silk air rolloff, whisper-subtle stereo cockpit early reflections) so voices
// blend effortlessly with the retro electro-wave synthwave soundtrack.
// Gracefully falls back to natural browser SpeechSynthesis only for custom
// unrecorded dynamic text strings.

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo))

export const VOICE_PERSONAS = Object.freeze({
  aria: Object.freeze({
    label: 'ARIA-07',
    role: 'ship',
    rate: 0.94,
    pitch: 0.86,
    volume: 0.96,
    chime: [587.33, 880],
    quindar: false,
    carrierHz: 118
  }),
  nav: Object.freeze({
    label: 'NAVCOM',
    role: 'navigation',
    rate: 0.96,
    pitch: 0.88,
    volume: 0.94,
    chime: [659.26, 987.77],
    quindar: false,
    carrierHz: 124
  }),
  atc: Object.freeze({
    label: 'FLIGHT CONTROL',
    role: 'station',
    rate: 0.95,
    pitch: 0.92,
    volume: 0.96,
    chime: [2525],
    quindar: true,
    carrierHz: 168
  }),
  echo: Object.freeze({
    label: 'ECHO ARRAY',
    role: 'science',
    rate: 0.92,
    pitch: 0.96,
    volume: 0.92,
    chime: [523.25, 783.99],
    quindar: false,
    carrierHz: 152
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
    cooldown: 4.5,
    lines: ['Autopilot engaged. Intercept course locked.', 'Flight director active. Plotting intercept.']
  }),
  disengage: Object.freeze({
    persona: 'nav',
    priority: 'normal',
    cooldown: 4.5,
    lines: ['Manual flight restored. You have the helm.', 'Autopilot disengaged. Manual control active.']
  }),
  select: Object.freeze({
    persona: 'nav',
    priority: 'low',
    cooldown: 6,
    lines: ['Target acquired.', 'Navigation waypoint locked.']
  }),
  approach: Object.freeze({
    persona: 'nav',
    priority: 'high',
    cooldown: 12,
    lines: ['Approaching jump gate aperture. Align vector.', 'Gate resonance rising. Ready for transit.']
  }),
  jump: Object.freeze({
    persona: 'aria',
    priority: 'high',
    cooldown: 8,
    lines: ['Jump drive engaged. Entering transit.', 'Frame shift active. Stand by for sector entry.']
  }),
  'arrive-kepler': Object.freeze({
    persona: 'atc',
    priority: 'high',
    cooldown: 10,
    lines: ['Welcome to Kepler Reach. Meridian traffic is clear.']
  }),
  'arrive-vesper': Object.freeze({
    persona: 'nav',
    priority: 'high',
    cooldown: 10,
    lines: ['Entering Vesper Ring. Ice field telemetry active.']
  }),
  'arrive-umbra': Object.freeze({
    persona: 'nav',
    priority: 'high',
    cooldown: 10,
    lines: ['Entering Umbra Expanse. Thermal corridor ahead.']
  }),
  arrive: Object.freeze({
    persona: 'nav',
    priority: 'high',
    cooldown: 8,
    lines: ['Sector transit complete. Orbital telemetry nominal.']
  }),
  brake: Object.freeze({
    persona: 'aria',
    priority: 'low',
    cooldown: 16,
    lines: ['Thrust reversers deployed.', 'Retro-braking active.']
  }),
  'boost-on': Object.freeze({
    persona: 'aria',
    priority: 'low',
    cooldown: 18,
    lines: ['Afterburner engaged.', 'Overdrive thrust active.']
  }),
  'boost-empty': Object.freeze({
    persona: 'aria',
    priority: 'normal',
    cooldown: 16,
    lines: ['Boost capacitor recharging.']
  }),
  'assist-off': Object.freeze({
    persona: 'aria',
    priority: 'normal',
    cooldown: 5,
    lines: ['Flight assist decoupled. Inertial drift.']
  }),
  'assist-on': Object.freeze({
    persona: 'aria',
    priority: 'normal',
    cooldown: 5,
    lines: ['Flight assist coupled.']
  }),
  'gear-down': Object.freeze({
    persona: 'aria',
    priority: 'normal',
    cooldown: 6,
    lines: ['Landing gear deployed.']
  }),
  'gear-up': Object.freeze({
    persona: 'aria',
    priority: 'normal',
    cooldown: 6,
    lines: ['Landing gear retracted.']
  }),
  'light-on': Object.freeze({
    persona: 'aria',
    priority: 'low',
    cooldown: 12,
    lines: ['Forward floodlight engaged.']
  }),
  'cockpit-on': Object.freeze({
    persona: 'aria',
    priority: 'low',
    cooldown: 12,
    lines: ['Cockpit visor active.']
  }),
  clearance: Object.freeze({
    persona: 'atc',
    priority: 'high',
    cooldown: 8,
    lines: ['Arclight Zero-Seven, cleared for docking approach.']
  }),
  dock: Object.freeze({
    persona: 'atc',
    priority: 'high',
    cooldown: 6,
    lines: ['Clamps locked. Bay pressurized. Welcome aboard.']
  }),
  undock: Object.freeze({
    persona: 'atc',
    priority: 'high',
    cooldown: 6,
    lines: ['Clamps released. Clear of corridor. Safe flight.']
  }),
  touchdown: Object.freeze({
    persona: 'aria',
    priority: 'high',
    cooldown: 6,
    lines: ['Touchdown confirmed. Surface gear locked.']
  }),
  alert: Object.freeze({
    persona: 'aria',
    priority: 'critical',
    cooldown: 7,
    lines: ['Caution. Proximity alert.', 'Proximity warning. Clear obstacle vector.']
  }),
  warning: Object.freeze({
    persona: 'aria',
    priority: 'warning',
    cooldown: 8,
    lines: ['Flight envelope warning.']
  }),
  atmo: Object.freeze({
    persona: 'aria',
    priority: 'warning',
    cooldown: 16,
    lines: ['Upper atmosphere interface. Hull thermal rising.']
  }),
  'echo-scan': Object.freeze({
    persona: 'echo',
    priority: 'normal',
    cooldown: 10,
    lines: ['Echo receiver active. Scanning subspace carrier.']
  }),
  'echo-lock': Object.freeze({
    persona: 'echo',
    priority: 'high',
    cooldown: 8,
    lines: ['Echo bearing locked. Follow the carrier.']
  }),
  'echo-fix': Object.freeze({
    persona: 'echo',
    priority: 'high',
    cooldown: 6,
    lines: ['Triangulation complete. Echo archived.']
  })
})

/**
 * Scores available OS/browser SpeechSynthesis voices as a graceful fallback
 * if an unrecorded custom text string is requested without a studio clip.
 */
export function scoreSpeechVoice(voice, preferRole = 'ship') {
  if (!voice || typeof voice.name !== 'string') return -1000
  const name = voice.name.toLowerCase()
  const lang = String(voice.lang || '').toLowerCase()
  if (!lang.startsWith('en')) return -500

  let score = 0
  if (/(espeak|albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|pipe organ|trinoids|whisper|zarvox|jester|superstar|wobble)/.test(name)) {
    return -400
  }
  if (/(natural|neural|online|premium|enhanced|siri)/.test(name)) score += 60
  if (/(google us english|google uk english)/.test(name)) score += 52
  if (lang === 'en-us' || lang === 'en-gb') score += 16

  if (preferRole === 'station') {
    if (/(daniel|guy|ryan|andrew|christopher|alex|oliver|google uk english male|arthur|davis)/.test(name)) score += 34
    if (/(karen|serena|sonia|libby)/.test(name)) score += 20
  } else {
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
  const atc = rankedAtc.find(v => v !== primary && scoreSpeechVoice(v, 'station') > -100) || primary
  return { primary, atc }
}

/**
 * Decodes either a data:audio/...;base64,... URI (instant, works offline & on file://)
 * or a relative/HTTP URL into an ArrayBuffer for Web Audio decoding.
 */
async function loadClipArrayBuffer(url) {
  if (typeof url !== 'string' || !url) return null
  if (url.startsWith('data:')) {
    const comma = url.indexOf(',')
    if (comma < 0) return null
    const b64 = url.slice(comma + 1)
    if (typeof atob === 'function') {
      const bin = atob(b64)
      const bytes = new Uint8Array(bin.length)
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
      return bytes.buffer
    }
    return null
  }
  if (typeof fetch !== 'function') return null
  const res = await fetch(url)
  if (!res.ok) return null
  return res.arrayBuffer()
}

const TIER1_CORE_CLIPS = Object.freeze([
  'engage', 'disengage', 'alert', 'brake',
  'boost-on', 'approach', 'jump', 'clearance'
])

export class AvionicsVoiceEngine {
  constructor(options = {}) {
    this.enabled = options.enabled !== false
    this.volume = clamp(options.volume ?? 0.94)
    this.busDriven = Boolean(options.busDriven)
    this.onDuck = typeof options.onDuck === 'function' ? options.onDuck : null
    this.onVoiceEnd = typeof options.onVoiceEnd === 'function' ? options.onVoiceEnd : null
    this.onVoiceCancel = typeof options.onVoiceCancel === 'function' ? options.onVoiceCancel : null
    this.onCaption = typeof options.onCaption === 'function' ? options.onCaption : null

    this.ctx = null
    this.output = null
    this.noise = null
    this.effectivePan = x => x

    // Studio voice pack URL map & decoded AudioBuffer cache
    this.voicePackUrls = {}
    this.clipBuffers = new Map()
    this.clipPending = new Map()
    this.activeSource = null
    this.vocalInput = null
    this.vocalBus = null

    this.speaking = false
    this.queue = []
    this.history = []
    this.lastSpoken = new Map()
    this.phraseCounter = new Map()
    this.voices = { primary: null, atc: null }
    this.releaseTimer = null
    this.activeTimer = null
    this._watchdogTimer = null
    this._preloadTimer = null
    this._preloadToken = 0
    this._playToken = 0
    this.virtualClock = 0

    this._onVoicesChanged = () => this._refreshVoices()
    this._refreshVoices()
    if (typeof window !== 'undefined' && window.speechSynthesis?.addEventListener) {
      window.speechSynthesis.addEventListener('voiceschanged', this._onVoicesChanged)
    }
  }

  /**
   * Marks whether `this.output` is already gain-staged by an external Web Audio bus
   * (e.g. `buses.alerts`), preventing quadratic double-attenuation of studio clips.
   */
  setBusDriven(driven) {
    this.busDriven = Boolean(driven)
    return this.busDriven
  }

  _webAudioScale() {
    return this.busDriven ? 1 : this.volume
  }

  /**
   * Registers studio-recorded voice clip URLs (keyed by VOICE_CATALOG eventId).
   */
  setVoicePack(urls) {
    if (!urls || typeof urls !== 'object') return 0
    this.voicePackUrls = { ...urls }
    if (this.ctx && (this.ctx.state === 'running' || this.ctx.state === 'suspended')) {
      this._startTieredPreload()
    }
    return Object.keys(this.voicePackUrls).length
  }

  hasStudioClip(eventId) {
    return Boolean(this.voicePackUrls && typeof this.voicePackUrls[eventId] === 'string' && this.voicePackUrls[eventId])
  }

  preloadClip(eventId) {
    if (!this.ctx || !this.hasStudioClip(eventId)) return Promise.resolve(null)
    return this._getClipBuffer(eventId).catch(() => null)
  }

  attachAudio(ctx, outputBus, noiseBuffer, effectivePanFn) {
    this._clearPreloadTimer()
    this._preloadToken++
    this.ctx = ctx
    this.output = outputBus
    this.noise = noiseBuffer
    this.effectivePan = effectivePanFn || (x => x)
    this.clipBuffers.clear()
    this.clipPending.clear()
    // Reset cooldown timestamps on clock switch (virtualClock -> AudioContext.currentTime = 0)
    this.lastSpoken.clear()
    this._buildVocalChain()
    if (Object.keys(this.voicePackUrls).length > 0) {
      this._startTieredPreload()
    }
  }

  /**
   * Builds a warm cinema studio vocal processing bus inside Web Audio:
   * gentle baritone chest shelf, silky presence polish, analog high-cut,
   * and whisper-subtle stereo cockpit early reflections so voices melt
   * smoothly into the retro synthwave soundstage.
   */
  _buildVocalChain() {
    const c = this.ctx
    if (!c || !this.output) return

    this.vocalInput = c.createGain()
    this.vocalInput.gain.value = 1.0

    // Warm chest body lift (+1.6 dB @ 145 Hz)
    const chest = c.createBiquadFilter()
    chest.type = 'lowshelf'
    chest.frequency.value = 145
    chest.gain.value = 1.6

    // Intimate presence silk (+1.2 dB @ 3050 Hz, wide gentle Q)
    const presence = c.createBiquadFilter()
    presence.type = 'peaking'
    presence.frequency.value = 3050
    presence.Q.value = 0.8
    presence.gain.value = 1.2

    // Velvet top-end rolloff (removes any digital mp3 glare above 9.5 kHz)
    const silkLp = c.createBiquadFilter()
    silkLp.type = 'lowpass'
    silkLp.frequency.value = 9500
    silkLp.Q.value = 0.55

    this.vocalBus = c.createGain()
    this.vocalBus.gain.value = 1.08

    this.vocalInput.connect(chest)
    chest.connect(presence)
    presence.connect(silkLp)
    silkLp.connect(this.vocalBus)
    this.vocalBus.connect(this.output)

    // Subtle luxury stereo cockpit room reflection (-20 dB) so voice lives inside the dark ship
    const refSend = c.createGain()
    refSend.gain.value = 0.095
    silkLp.connect(refSend)

    const refLp = c.createBiquadFilter()
    refLp.type = 'lowpass'
    refLp.frequency.value = 2100
    refSend.connect(refLp)

    const dL = c.createDelay(0.2)
    const dR = c.createDelay(0.2)
    dL.delayTime.value = 0.029
    dR.delayTime.value = 0.044
    refLp.connect(dL)
    refLp.connect(dR)

    if (c.createStereoPanner) {
      const pL = c.createStereoPanner()
      const pR = c.createStereoPanner()
      pL.pan.value = -0.58
      pR.pan.value = 0.58
      dL.connect(pL)
      dR.connect(pR)
      pL.connect(this.output)
      pR.connect(this.output)
    } else {
      dL.connect(this.output)
      dR.connect(this.output)
    }
  }

  _clearPreloadTimer() {
    if (this._preloadTimer !== null) {
      clearTimeout(this._preloadTimer)
      this._preloadTimer = null
    }
  }

  /**
   * Tiered pre-decoding of all studio MP3 clips with zero frame spikes:
   * - Tier 0: 'online' solo immediately
   * - Tier 1: core flight cues, 2 at a time
   * - Tier 2: all remaining pack keys, staggered 2 every 80 ms
   */
  _startTieredPreload() {
    this._clearPreloadTimer()
    const ctxRef = this.ctx
    if (!ctxRef || typeof ctxRef.decodeAudioData !== 'function') return
    const allKeys = Object.keys(this.voicePackUrls).filter(id => this.hasStudioClip(id))
    if (!allKeys.length) return

    const preloadToken = ++this._preloadToken
    const hasOnline = this.hasStudioClip('online')
    const tier1 = TIER1_CORE_CLIPS.filter(id => id !== 'online' && this.hasStudioClip(id))
    const tier1Set = new Set(tier1)
    const tier2 = allKeys.filter(id => id !== 'online' && !tier1Set.has(id))

    const run = async () => {
      if (hasOnline) {
        if (preloadToken !== this._preloadToken || this.ctx !== ctxRef) return
        await this._getClipBuffer('online').catch(() => null)
      }

      for (let i = 0; i < tier1.length; i += 2) {
        if (preloadToken !== this._preloadToken || this.ctx !== ctxRef) return
        const batch = tier1.slice(i, i + 2)
        await Promise.all(batch.map(id => this._getClipBuffer(id).catch(() => null)))
      }

      let idx = 0
      const scheduleTier2 = () => {
        if (preloadToken !== this._preloadToken || this.ctx !== ctxRef || idx >= tier2.length) {
          this._preloadTimer = null
          return
        }
        this._preloadTimer = setTimeout(async () => {
          this._preloadTimer = null
          if (preloadToken !== this._preloadToken || this.ctx !== ctxRef) return
          const batch = tier2.slice(idx, idx + 2)
          idx += 2
          await Promise.all(batch.map(id => this._getClipBuffer(id).catch(() => null)))
          scheduleTier2()
        }, 80)
      }
      scheduleTier2()
    }

    run().catch(() => {})
  }

  _preloadClips(ids) {
    for (const id of ids) {
      if (this.hasStudioClip(id)) {
        this._getClipBuffer(id).catch(() => {})
      }
    }
  }

  async _getClipBuffer(eventId) {
    if (!this.ctx || typeof this.ctx.decodeAudioData !== 'function' || !this.hasStudioClip(eventId)) return null
    if (this.clipBuffers.has(eventId)) return this.clipBuffers.get(eventId)
    if (this.clipPending.has(eventId)) return this.clipPending.get(eventId)

    const url = this.voicePackUrls[eventId]
    const ctxRef = this.ctx
    const task = (async () => {
      try {
        const raw = await loadClipArrayBuffer(url)
        if (!raw || this.ctx !== ctxRef) return null
        const decoded = await ctxRef.decodeAudioData(raw.slice(0))
        if (this.ctx === ctxRef) {
          this.clipBuffers.set(eventId, decoded)
        }
        return decoded
      } catch {
        return null
      } finally {
        this.clipPending.delete(eventId)
      }
    })()

    this.clipPending.set(eventId, task)
    return task
  }

  _refreshVoices() {
    if (typeof window === 'undefined' || !window.speechSynthesis?.getVoices) return
    try {
      const list = window.speechSynthesis.getVoices()
      if (list && list.length) {
        this.voices = selectBestVoices(list)
      }
    } catch {
      // ignore restricted environments
    }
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

  tick(dt = 0) {
    this.virtualClock += Math.max(0, Number.isFinite(dt) ? dt : 0)
  }

  _now() {
    return this.ctx ? this.ctx.currentTime : this.virtualClock
  }

  /**
   * Queues or speaks a curated avionics voice event.
   * Returns true if accepted (passes cooldown & enabled checks), false if suppressed.
   */
  announce(eventId, opts = {}) {
    if (!this.enabled) return false
    const entry = VOICE_CATALOG[eventId]
    const customText = typeof opts.text === 'string' && opts.text.trim() ? opts.text.trim() : null
    if (!entry && !customText) return false

    const now = this._now()
    const cooldown = opts.force ? 0 : (entry ? entry.cooldown : 2.5)
    const prev = this.lastSpoken.get(eventId)
    if (prev !== undefined && (now - prev) < cooldown) return false
    this.lastSpoken.set(eventId, now)

    const personaKey = opts.persona || (entry ? entry.persona : 'aria')
    const persona = VOICE_PERSONAS[personaKey] || VOICE_PERSONAS.aria
    const priority = opts.priority || (entry ? entry.priority : 'normal')

    let text = customText
    if (!text && entry?.lines?.length) {
      const idx = this.phraseCounter.get(eventId) || 0
      text = entry.lines[idx % entry.lines.length]
      this.phraseCounter.set(eventId, idx + 1)
    }
    if (!text) return false

    // Prefer studio clip whenever the eventId exists in our studio pack and no
    // bespoke dynamic sentence overrides it (unless caller allows studio clip).
    const useStudioClip = this.hasStudioClip(eventId) && (!customText || opts.preferClip === true)

    const item = {
      eventId,
      personaKey,
      persona,
      priority,
      rank: PRIORITY_RANK[priority] || 2,
      text,
      useStudioClip,
      pan: clamp(opts.pan ?? 0, -1, 1),
      time: now
    }

    this.history.push(item)
    if (this.history.length > 32) this.history.shift()

    // Critical / warning callouts immediately preempt low-priority chatter
    if (item.rank >= PRIORITY_RANK.warning) {
      this._abortActiveSpeech()
      this.queue = this.queue.filter(q => q.rank >= PRIORITY_RANK.high)
      this.queue.unshift(item)
    } else {
      // Prevent queue piling — keep max 1 queued item so speech stays timely & never drags
      if (this.queue.length >= 1) {
        if (item.rank > this.queue[0].rank) {
          this.queue[0] = item
        } else {
          return true
        }
      } else {
        this.queue.push(item)
      }
    }

    if (!this.speaking) {
      this._drainNext()
    }
    return true
  }

  _drainNext() {
    // A new cue may already have started during the prior cue's release.
    // A stale timeout must never clear or replace that active source.
    if (this.speaking || this.releaseTimer != null) return
    if (!this.enabled || !this.queue.length) {
      this.speaking = false
      return
    }
    const item = this.queue.shift()
    this._playItem(item)
  }

  _release(token, delay) {
    if (token !== this._playToken) return
    this.speaking = false
    this.releaseTimer = setTimeout(() => {
      this.releaseTimer = null
      if (token === this._playToken) this._drainNext()
    }, delay)
  }

  _playItem(item) {
    const token = ++this._playToken
    this.speaking = true
    const wordCount = item.text.split(/\s+/).length
    const estDur = Math.max(1.5, Math.min(4.8, 0.75 + wordCount * 0.34))

    // Open the silky vocal mid-pocket EQ on the music bus (NEVER kills the synthwave groove!)
    if (this.onDuck) {
      try { this.onDuck(estDur + 0.35, { exact: false, item }) } catch { /* ignore */ }
    }

    const canStudioAudio = Boolean(
      this.ctx &&
      this.output &&
      (this.ctx.state === 'running' || this.ctx.state === 'suspended') &&
      this.volume > 0.02
    )
    const canRunningAudio = Boolean(this.ctx && this.output && this.ctx.state === 'running' && this.volume > 0.02)

    // 1. Primary path: Studio-recorded, ffmpeg-mastered deep cinematic MP3 clip via Web Audio!
    if (canStudioAudio && item.useStudioClip) {
      this._playStudioClip(item, token)
      return
    }

    // 2. Fallback path for custom unrecorded dynamic strings (e.g., custom ATC text)
    if (canRunningAudio) {
      this._playPreChime(this.ctx.currentTime + 0.004, item)
    }

    // Browser speech bypasses the master gain. Never substitute it for
    // a recorded clip while the audio device is suspended or muted.
    const hasSpeech = canRunningAudio && !item.useStudioClip && typeof window !== 'undefined' && typeof window.SpeechSynthesisUtterance === 'function' && window.speechSynthesis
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
        utter.volume = clamp(this.volume * item.persona.volume * 0.82)

        let settled = false
        const finish = () => {
          if (settled || token !== this._playToken) return
          settled = true
          clearTimeout(this.activeTimer)
          clearTimeout(this._watchdogTimer)
          this.activeTimer = null
          this._watchdogTimer = null
          if (this.onVoiceEnd) {
            try { this.onVoiceEnd({ hasQueued: this.queue.length > 0 }) } catch { /* ignore */ }
          }
          this._release(token, 220)
        }
        utter.onend = finish
        utter.onerror = finish

        clearTimeout(this.activeTimer)
        this.activeTimer = setTimeout(() => {
          if (token !== this._playToken) return
          try { synth.speak(utter) } catch { finish() }
        }, 70)
        this._watchdogTimer = setTimeout(finish, (estDur + 2.0) * 1000)
        return
      } catch {
        // fall through to clean completion
      }
    }

    // Headless Node / muted completion
    this.speaking = false
  }

  async _playStudioClip(item, token) {
    const c = this.ctx
    if (!c) {
      if (token === this._playToken) this.speaking = false
      return
    }
    const resumeTask = c.state === 'suspended' && typeof c.resume === 'function'
      ? c.resume().catch(() => {})
      : Promise.resolve()
    const [buffer] = await Promise.all([this._getClipBuffer(item.eventId), resumeTask])
    if (token !== this._playToken || !this.enabled || !this.ctx || this.ctx !== c || c.state !== 'running') {
      if (token === this._playToken) {
        this.speaking = false
        if (this.onVoiceCancel) {
          try { this.onVoiceCancel() } catch { /* ignore */ }
        }
      }
      return
    }
    if (!buffer) {
      if (this.onVoiceEnd) {
        try { this.onVoiceEnd({ hasQueued: this.queue.length > 0 }) } catch { /* ignore */ }
      }
      this._release(token, 160)
      return
    }

    const now = c.currentTime
    const leadDelay = item.persona.quindar ? 0.075 : 0.045
    const startAt = now + leadDelay
    const dur = Number.isFinite(buffer.duration) && buffer.duration > 0 ? buffer.duration : 1.0

    // Tighten vocal mid-pocket EQ cleanly to the exact decoded clip duration!
    if (this.onDuck) {
      try { this.onDuck(dur + leadDelay + 0.16, { exact: true, item }) } catch { /* ignore */ }
    }

    // Delicate, silky telemetry pre-chime (zero harsh white-noise static bursts!)
    this._playPreChime(now + 0.005, item)

    const src = c.createBufferSource()
    src.buffer = buffer
    const gain = c.createGain()
    const targetGain = clamp(this._webAudioScale() * item.persona.volume, 0, 1.2)
    gain.gain.setValueAtTime(0.0001, startAt)
    gain.gain.linearRampToValueAtTime(targetGain, startAt + Math.min(0.018, dur * 0.25))
    // 12 ms tail fade-out at buffer.duration - 0.015 prevents MP3 end-clicks
    if (dur > 0.04) {
      const tailStart = startAt + Math.max(0.02, dur - 0.015)
      gain.gain.setValueAtTime(targetGain, tailStart)
      gain.gain.linearRampToValueAtTime(0.0001, tailStart + 0.012)
    }

    const dest = this.vocalInput || this.output
    const p = this.effectivePan(item.pan * 0.25)
    if (p && c.createStereoPanner) {
      const panner = c.createStereoPanner()
      panner.pan.value = p
      src.connect(gain)
      gain.connect(panner)
      panner.connect(dest)
    } else {
      src.connect(gain)
      gain.connect(dest)
    }

    this.activeSource = src
    let settled = false
    const finish = () => {
      if (settled || token !== this._playToken) return
      settled = true
      clearTimeout(this._watchdogTimer)
      this._watchdogTimer = null
      if (this.activeSource === src) this.activeSource = null
      if (item.persona.quindar && this.ctx && this.output && this.ctx.state === 'running') {
        this._playOutQuindar(this.ctx.currentTime + 0.02)
      }
      if (this.onVoiceEnd) {
        try { this.onVoiceEnd({ hasQueued: this.queue.length > 0 }) } catch { /* ignore */ }
      }
      this._release(token, 240)
    }
    src.onended = finish
    try {
      src.start(startAt)
    } catch {
      if (this.activeSource === src) this.activeSource = null
      try { src.disconnect() } catch { /* ignore */ }
      if (this.onVoiceEnd) {
        try { this.onVoiceEnd({ hasQueued: this.queue.length > 0 }) } catch { /* ignore */ }
      }
      this._release(token, 160)
      return
    }
    this._watchdogTimer = setTimeout(finish, (dur + leadDelay + 1.2) * 1000)
  }

  /**
   * Whisper-soft pure harmonic pre-chime (-24 dB) that cues ARIA-07 / ATC / ECHO
   * gracefully without harsh noise bursts or disrupting the synthwave groove.
   */
  _playPreChime(t, item) {
    const c = this.ctx
    if (!c || !this.output) return
    const scale = this._webAudioScale()
    const notes = item.persona.chime
    notes.forEach((hz, i) => {
      const start = t + i * 0.044
      const dur = item.persona.quindar ? 0.055 : 0.085
      const osc = c.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = hz
      const g = c.createGain()
      const peak = (item.persona.quindar ? 0.015 : 0.018) * scale
      g.gain.setValueAtTime(0.0001, start)
      g.gain.linearRampToValueAtTime(Math.max(0.0001, peak), start + 0.008)
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur)
      osc.connect(g)
      g.connect(this.output)
      osc.start(start)
      osc.stop(start + dur + 0.015)
    })
  }

  _playOutQuindar(t) {
    const c = this.ctx
    if (!c || !this.output) return
    const osc = c.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = 2475
    const g = c.createGain()
    const peak = Math.max(0.0001, 0.012 * this._webAudioScale())
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(peak, t + 0.006)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05)
    osc.connect(g)
    g.connect(this.output)
    osc.start(t)
    osc.stop(t + 0.06)
  }

  _abortActiveSpeech() {
    this._playToken++
    clearTimeout(this.releaseTimer)
    this.releaseTimer = null
    clearTimeout(this.activeTimer)
    clearTimeout(this._watchdogTimer)
    this.activeTimer = null
    this._watchdogTimer = null
    if (this.activeSource) {
      try {
        this.activeSource.onended = null
        this.activeSource.stop()
        this.activeSource.disconnect()
      } catch { /* ignore */ }
      this.activeSource = null
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try { window.speechSynthesis.cancel() } catch { /* ignore */ }
    }
    this.speaking = false
  }

  cancelAll() {
    this.queue.length = 0
    this._abortActiveSpeech()
    if (this.onVoiceCancel) {
      try { this.onVoiceCancel() } catch { /* ignore */ }
    }
  }

  dispose() {
    this._clearPreloadTimer()
    this._preloadToken++
    this.cancelAll()
    this.clipBuffers.clear()
    this.clipPending.clear()
    if (typeof window !== 'undefined' && window.speechSynthesis?.removeEventListener) {
      window.speechSynthesis.removeEventListener('voiceschanged', this._onVoicesChanged)
    }
    this.ctx = null
    this.output = null
    this.noise = null
    this.vocalInput = null
    this.vocalBus = null
  }
}
