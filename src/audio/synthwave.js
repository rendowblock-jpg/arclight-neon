// Procedural Electro-Wave / Retro-Synthwave Adaptive Soundtrack Engine.
// Synthesizes 3 distinct, harmonic, sector-reactive 80s-futurist electronic scores
// entirely in Web Audio: lush overlapping Juno-106 detuned supersaw pads, rolling
// Prophet-5 1/8th analog basslines, warm stereo ping-pong spacewave arpeggios,
// expressive analog leads, velvety non-fatiguing LinnDrum/TR-707 groove, and
// soft analog tape saturation glue mapped seamlessly to flight telemetry.

const midiToHz = note => 440 * Math.pow(2, (note - 69) / 12)
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo))

function makeTapeCurve(drive = 1.32) {
  const n = 512
  const curve = new Float32Array(n)
  const norm = Math.tanh(drive)
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / (n - 1) - 1
    curve[i] = Math.tanh(x * drive) / norm
  }
  return curve
}

export const SYNTHWAVE_TRACKS = Object.freeze({
  // Kepler Reach — "Orbital Horizon" (108 BPM, A-minor / C-major lush space-outrun)
  kepler: Object.freeze({
    name: 'Orbital Horizon',
    bpm: 108,
    padCutoffBase: 640,
    padCutoffSpan: 1580,
    arpWave: 'triangle',
    leadWave: 'sawtooth',
    chords: [
      { root: 33, pad: [57, 60, 64, 67, 71], arp: [69, 72, 76, 79, 83, 79, 76, 72], lead: [76, 79, 83, 81] }, // Am9
      { root: 29, pad: [53, 57, 60, 64, 69], arp: [65, 69, 72, 76, 81, 76, 72, 69], lead: [76, 72, 74, 72] }, // Fmaj7
      { root: 36, pad: [60, 64, 67, 71, 74], arp: [72, 76, 79, 83, 86, 83, 79, 76], lead: [79, 83, 84, 79] }, // Cmaj9
      { root: 31, pad: [55, 59, 62, 64, 67], arp: [67, 71, 74, 76, 79, 76, 74, 71], lead: [74, 76, 79, 74] }, // G6
      { root: 33, pad: [57, 60, 64, 67, 71], arp: [69, 72, 76, 79, 81, 79, 76, 72], lead: [81, 79, 76, 72] }, // Am9
      { root: 29, pad: [53, 57, 60, 64, 67], arp: [65, 69, 72, 76, 79, 76, 72, 69], lead: [74, 76, 79, 76] }, // Fmaj9
      { root: 38, pad: [50, 57, 60, 64, 69], arp: [62, 69, 72, 76, 81, 76, 72, 69], lead: [77, 76, 74, 72] }, // Dm9
      { root: 28, pad: [52, 57, 59, 64, 68], arp: [64, 68, 71, 76, 80, 76, 71, 68], lead: [76, 79, 80, 76] }  // E7
    ]
  }),
  // Vesper Ring — "Cryo Neon" (112 BPM, D-minor crystalline glacial electro-wave)
  vesper: Object.freeze({
    name: 'Cryo Neon',
    bpm: 112,
    padCutoffBase: 760,
    padCutoffSpan: 1850,
    arpWave: 'sine',
    leadWave: 'triangle',
    chords: [
      { root: 38, pad: [50, 57, 60, 64, 69], arp: [74, 77, 81, 84, 88, 84, 81, 77], lead: [81, 84, 86, 81] }, // Dm9
      { root: 34, pad: [46, 53, 57, 60, 65], arp: [70, 74, 77, 81, 86, 81, 77, 74], lead: [81, 77, 79, 77] }, // Bbmaj7
      { root: 29, pad: [53, 57, 60, 64, 67], arp: [69, 72, 76, 79, 84, 79, 76, 72], lead: [84, 81, 79, 77] }, // Fmaj9
      { root: 36, pad: [48, 55, 60, 64, 67], arp: [72, 76, 79, 84, 88, 84, 79, 76], lead: [79, 81, 84, 79] }, // C
      { root: 38, pad: [50, 57, 60, 64, 69], arp: [74, 77, 81, 84, 86, 84, 81, 77], lead: [86, 84, 81, 77] }, // Dm9
      { root: 31, pad: [55, 58, 62, 65, 69], arp: [67, 70, 74, 77, 81, 77, 74, 70], lead: [79, 81, 82, 79] }, // Gm9
      { root: 34, pad: [46, 53, 57, 62, 65], arp: [70, 74, 77, 81, 84, 81, 77, 74], lead: [81, 79, 77, 74] }, // Bbmaj7
      { root: 33, pad: [45, 52, 57, 61, 64], arp: [69, 73, 76, 81, 85, 81, 76, 73], lead: [81, 85, 84, 81] }  // A7
    ]
  }),
  // Umbra Expanse — "Red Giant Darksynth" (100 BPM, E-minor brooding cinematic darkwave)
  umbra: Object.freeze({
    name: 'Red Giant Darksynth',
    bpm: 100,
    padCutoffBase: 500,
    padCutoffSpan: 1420,
    arpWave: 'triangle',
    leadWave: 'sawtooth',
    chords: [
      { root: 28, pad: [52, 55, 59, 62, 66], arp: [64, 67, 71, 74, 78, 74, 71, 67], lead: [71, 74, 76, 71] }, // Em9
      { root: 36, pad: [48, 55, 59, 64, 67], arp: [60, 64, 67, 71, 76, 71, 67, 64], lead: [76, 74, 71, 67] }, // Cmaj7
      { root: 33, pad: [45, 52, 55, 60, 64], arp: [69, 72, 76, 79, 83, 79, 76, 72], lead: [76, 79, 81, 76] }, // Am9
      { root: 35, pad: [47, 54, 57, 63, 66], arp: [63, 66, 71, 75, 78, 75, 71, 66], lead: [75, 76, 78, 75] }, // B7
      { root: 28, pad: [52, 55, 59, 64, 66], arp: [64, 67, 71, 76, 78, 76, 71, 67], lead: [79, 78, 76, 71] }, // Em9
      { root: 38, pad: [50, 57, 62, 66, 69], arp: [62, 66, 69, 74, 78, 74, 69, 66], lead: [78, 76, 74, 69] }, // D6
      { root: 36, pad: [48, 55, 59, 64, 67], arp: [60, 64, 67, 71, 74, 71, 67, 64], lead: [74, 76, 79, 76] }, // Cmaj9
      { root: 35, pad: [47, 52, 57, 63, 66], arp: [66, 71, 75, 78, 83, 78, 75, 71], lead: [78, 76, 75, 71] }  // B7sus4
    ]
  })
})

export class ElectroWaveEngine {
  constructor(ctx, outputBus, noiseBuffer, effectivePanFn) {
    this.ctx = ctx
    this.output = outputBus
    this.noise = noiseBuffer
    this.effectivePan = effectivePanFn || (x => x)

    this.sector = 'kepler'
    this.stepIndex = 0
    this.barIndex = 0
    this.nextStepTime = 0
    this.intensity = 0.34
    this.brakeDive = 0
    this.sectorDip = 0
    this.active = true
    this._lastUpdateT = null
    this._fadeTimers = new Set()

    if (ctx && outputBus) {
      this._buildMasterFX()
    }
  }

  _buildMasterFX() {
    const c = this.ctx
    // Master dynamic filter (sweeps smoothly with speed, boost & dramatic brake dive)
    this.masterFilter = c.createBiquadFilter()
    this.masterFilter.type = 'lowpass'
    this.masterFilter.frequency.value = 3400
    this.masterFilter.Q.value = 0.72

    // Warm analog sub-bass shelf (+2.0 dB @ 95 Hz) for rich retro synthwave foundation
    this.warmShelf = c.createBiquadFilter()
    this.warmShelf.type = 'lowshelf'
    this.warmShelf.frequency.value = 95
    this.warmShelf.gain.value = 2.0

    // Subtle analog tape saturation shaper for vintage hardware cohesion
    this.tapeShaper = c.createWaveShaper ? c.createWaveShaper() : null
    if (this.tapeShaper) {
      this.tapeShaper.curve = makeTapeCurve(1.32)
      this.tapeShaper.oversample = '2x'
    }

    // Master music output trim (lush presence while leaving clean limiter headroom)
    this.musicTrim = c.createGain()
    this.musicTrim.gain.value = 1.12

    this.masterFilter.connect(this.warmShelf)
    if (this.tapeShaper) {
      this.warmShelf.connect(this.tapeShaper)
      this.tapeShaper.connect(this.musicTrim)
    } else {
      this.warmShelf.connect(this.musicTrim)
    }
    this.musicTrim.connect(this.output)

    // Stereo ping-pong dotted-8th tape delay for iconic spacewave arps & leads
    this.delayIn = c.createGain()
    this.delayIn.gain.value = 0.38
    this.delayL = c.createDelay(1.0)
    this.delayR = c.createDelay(1.0)
    this.delayL.delayTime.value = 0.416
    this.delayR.delayTime.value = 0.278

    const fbL = c.createGain()
    const fbR = c.createGain()
    fbL.gain.value = 0.34
    fbR.gain.value = 0.32
    this.fbL = fbL
    this.fbR = fbR

    const lpL = c.createBiquadFilter()
    lpL.type = 'lowpass'
    lpL.frequency.value = 2350
    const lpR = c.createBiquadFilter()
    lpR.type = 'lowpass'
    lpR.frequency.value = 1950
    this.lpL = lpL
    this.lpR = lpR

    this.delayIn.connect(this.delayL)
    this.delayL.connect(lpL)
    lpL.connect(fbL)
    fbL.connect(this.delayR)
    this.delayR.connect(lpR)
    lpR.connect(fbR)
    fbR.connect(this.delayL)

    if (c.createStereoPanner) {
      const panL = c.createStereoPanner()
      const panR = c.createStereoPanner()
      panL.pan.value = -0.66
      panR.pan.value = 0.66
      lpL.connect(panL)
      lpR.connect(panR)
      panL.connect(this.masterFilter)
      panR.connect(this.masterFilter)
      this.delayPanL = panL
      this.delayPanR = panR
    } else {
      lpL.connect(this.masterFilter)
      lpR.connect(this.masterFilter)
    }

    // Lush dark space shimmer send for pads & warm gated snares
    this.shimmerIn = c.createGain()
    this.shimmerIn.gain.value = 0.34
    const d1 = c.createDelay(0.8)
    const d2 = c.createDelay(0.8)
    d1.delayTime.value = 0.213
    d2.delayTime.value = 0.347
    const sLp = c.createBiquadFilter()
    sLp.type = 'lowpass'
    sLp.frequency.value = 1750
    const sFb = c.createGain()
    sFb.gain.value = 0.48
    this.shimmerD1 = d1
    this.shimmerD2 = d2
    this.shimmerLp = sLp
    this.sFb = sFb
    this.shimmerIn.connect(d1)
    d1.connect(d2)
    d2.connect(sLp)
    sLp.connect(sFb)
    sFb.connect(d1)
    sLp.connect(this.masterFilter)

    // Silky sidechain breathing bus for bass & pads
    this.pumpBus = c.createGain()
    this.pumpBus.gain.value = 1.0
    this.pumpBus.connect(this.masterFilter)

    // Swappable pad deck allows click-free, key-pure sector crossfades
    this.padDeck = c.createGain()
    this.padDeck.gain.value = 1.0
    this.padDeck.connect(this.pumpBus)
    this.padDeck.connect(this.shimmerIn)
  }

  setSector(sector) {
    if (!SYNTHWAVE_TRACKS[sector] || sector === this.sector) return
    this.sector = sector
    this.barIndex = 0
    this.stepIndex = 0
    this.sectorDip = 0.65

    const c = this.ctx
    if (!c) return
    const now = c.currentTime

    // Swap padDeck so lingering old-sector chords fade smoothly over 0.65 s without key clash
    if (this.padDeck && this.pumpBus && this.shimmerIn) {
      const oldDeck = this.padDeck
      const og = oldDeck.gain
      if (typeof og.cancelAndHoldAtTime === 'function') {
        og.cancelAndHoldAtTime(now)
      } else {
        og.cancelScheduledValues(now)
        og.setValueAtTime(Math.max(0.0001, og.value || 1.0), now)
      }
      og.exponentialRampToValueAtTime(0.0001, now + 0.65)
      const fadeTimer = setTimeout(() => {
        this._fadeTimers.delete(fadeTimer)
        try { oldDeck.disconnect() } catch { /* ignore */ }
      }, 720)
      this._fadeTimers.add(fadeTimer)

      const nextDeck = c.createGain()
      nextDeck.gain.setValueAtTime(0.0001, now)
      nextDeck.gain.linearRampToValueAtTime(1.0, now + 0.55)
      nextDeck.connect(this.pumpBus)
      nextDeck.connect(this.shimmerIn)
      this.padDeck = nextDeck
    }

    // Duck delay input & feedback briefly before stepping delayL/delayR to the new BPM (zero dub pitch-warble)
    if (this.delayIn && this.delayL && this.delayR) {
      const dg = this.delayIn.gain
      if (typeof dg.cancelAndHoldAtTime === 'function') {
        dg.cancelAndHoldAtTime(now)
      } else {
        dg.cancelScheduledValues(now)
        dg.setValueAtTime(Math.max(0.0001, dg.value ?? 0.38), now)
      }
      dg.linearRampToValueAtTime(0.03, now + 0.04)
      dg.setValueAtTime(0.03, now + 0.45)
      dg.linearRampToValueAtTime(0.38, now + 0.68)

      for (const [fb, baseVal] of [[this.fbL, 0.34], [this.fbR, 0.32]]) {
        if (!fb?.gain) continue
        const fg = fb.gain
        if (typeof fg.cancelAndHoldAtTime === 'function') {
          fg.cancelAndHoldAtTime(now)
        } else {
          fg.cancelScheduledValues(now)
          fg.setValueAtTime(Math.max(0.0001, fg.value ?? baseVal), now)
        }
        fg.linearRampToValueAtTime(0.06, now + 0.10)
        fg.setValueAtTime(0.06, now + 0.36)
        fg.linearRampToValueAtTime(baseVal, now + 0.58)
      }

      const stepSec = 60 / SYNTHWAVE_TRACKS[sector].bpm / 4
      const retuneAt = now + 0.24
      this.delayL.delayTime.cancelScheduledValues(now)
      this.delayR.delayTime.cancelScheduledValues(now)
      this.delayL.delayTime.setValueAtTime(stepSec * 3, retuneAt)
      this.delayR.delayTime.setValueAtTime(stepSec * 2, retuneAt)
    }

    // Push bar 0 gently forward so the new sector blooms cleanly out of warp exit
    this.nextStepTime = Math.max(this.nextStepTime, now + 0.32)
  }

  resetSchedule() {
    this.nextStepTime = 0
    this._lastUpdateT = null
  }

  update(t, { speed = 0, boost = 0, airbrake = 0, warp = 0, echoSignal = 0, echoActive = false, serene = false, sector = null, dt: explicitDt = null } = {}) {
    if (!this.active || !this.ctx || !this.masterFilter) return
    if (sector) this.setSector(sector)

    const rawDt = Number.isFinite(explicitDt) && explicitDt > 0
      ? explicitDt
      : (this._lastUpdateT !== null && t > this._lastUpdateT ? t - this._lastUpdateT : 1 / 30)
    const dt = clamp(rawDt, 0.001, 0.25)
    this._lastUpdateT = t

    // Respect mono downmix on delay stereo returns dynamically
    if (this.delayPanL && this.delayPanR) {
      this.delayPanL.pan.setTargetAtTime(this.effectivePan(-0.66), t, 0.08)
      this.delayPanR.pan.setTargetAtTime(this.effectivePan(0.66), t, 0.08)
    }
    if (this.shimmerIn) {
      const shimmerTarget = serene ? 0.46 : echoActive ? 0.48 : 0.34
      this.shimmerIn.gain.setTargetAtTime(shimmerTarget, t, 0.22)
    }

    const track = SYNTHWAVE_TRACKS[this.sector] || SYNTHWAVE_TRACKS.kepler
    // Rich retro synthwave groove is alive even at calm cruise (0.32 floor), soaring to 1.0 on boost,
    // and gently relaxing to a warm pad-forward groove while docked or landed on Nacre.
    const floor = serene ? 0.12 : 0.32
    const targetIntensity = clamp(floor + speed * 0.46 + boost * 0.40 + echoSignal * 0.14)
    const intensityAlpha = 1 - Math.exp(-3.2 * dt)
    this.intensity += (targetIntensity - this.intensity) * intensityAlpha
    const targetDive = clamp(airbrake * (0.42 + 0.52 * speed))
    const diveAlpha = 1 - Math.exp(-5.2 * dt)
    this.brakeDive += (targetDive - this.brakeDive) * diveAlpha
    this.sectorDip *= Math.exp(-3.9 * dt)
    if (this.sectorDip < 0.0005) this.sectorDip = 0

    // Dynamic master synthwave filter: lush & warm at cruise, euphoric on boost, velvety resonant dive on brake
    const baseCutoff = (serene ? 1480 : 1950) + this.intensity * 4200 + boost * 1650
    const cutoff = Math.max(
      460,
      baseCutoff * (1 - 0.65 * this.brakeDive) * (1 - 0.42 * warp) * (1 - 0.55 * this.sectorDip)
    )
    const q = 0.72 + this.brakeDive * 2.2 + boost * 0.4
    this.masterFilter.frequency.setTargetAtTime(cutoff, t, 0.08)
    this.masterFilter.Q.setTargetAtTime(q, t, 0.08)

    // Lookahead scheduling window (0.24s) keeps 16th-note groove sample-accurate
    const stepSec = 60 / track.bpm / 4
    if (this.nextStepTime < t - 0.12 || this.nextStepTime > t + 1.5) {
      this.nextStepTime = t + 0.06
    }

    let safety = 0
    while (this.nextStepTime < t + 0.24 && safety++ < 8) {
      this._triggerStep(this.nextStepTime, stepSec, track)
      this.nextStepTime += stepSec
      this.stepIndex = (this.stepIndex + 1) % 16
      if (this.stepIndex === 0) {
        this.barIndex = (this.barIndex + 1) % track.chords.length
      }
    }
  }

  _panNode(dest, x) {
    const px = this.effectivePan(x)
    if (!px || !this.ctx.createStereoPanner) return dest
    const p = this.ctx.createStereoPanner()
    p.pan.value = px
    p.connect(dest)
    return p
  }

  _triggerStep(when, stepSec, track) {
    const step = this.stepIndex
    const bar = this.barIndex
    const chord = track.chords[bar % track.chords.length]
    const energy = this.intensity

    // 1. Lush Juno-106 Detuned Supersaw Pad (triggers every bar with overlapping tail for seamless clouds)
    if (step === 0) {
      this._playPad(when, stepSec * 19.0, chord.pad, track, energy)
    }

    // 2. Prophet-5 Rolling 1/8th Analog Bassline (steps 0, 2, 4, 6, 8, 10, 12, 14)
    if (step % 2 === 0) {
      const octaveLift = (step === 6 || step === 14) ? 12 : 0
      const accent = (step % 4 === 0) ? 1.0 : 0.78
      const bassAmp = (0.044 + 0.036 * energy) * accent
      this._playBass(when, stepSec * 1.72, chord.root + octaveLift, bassAmp, energy)
    }

    // 3. Spacewave Stereo Ping-Pong Arpeggio (velvet attack + hypnotic groove accents)
    const arpActive = energy > 0.42 ? true : (step % 2 === 0)
    if (arpActive && chord.arp.length) {
      const note = chord.arp[(step + bar * 2) % chord.arp.length]
      const grooveAccent = (step === 0 || step === 3 || step === 6 || step === 8 || step === 11 || step === 14) ? 1.0 : 0.72
      const panX = Math.sin((step + bar) * 0.78) * 0.56
      const amp = (0.015 + 0.017 * energy) * grooveAccent
      this._playArp(when, stepSec * 1.48, note, amp, panX, track.arpWave, energy)
    }

    // 4. Expressive Analog Lead Motif (glides in smoothly above cruise)
    if (energy > 0.34 && (step === 0 || step === 6 || step === 10 || step === 14)) {
      const leadIdx = step === 0 ? 0 : step === 6 ? 1 : step === 10 ? 2 : 3
      const leadNote = chord.lead[leadIdx % chord.lead.length]
      const dur = step === 0 ? stepSec * 5.6 : stepSec * 3.8
      this._playLead(when, dur, leadNote, 0.022 * clamp((energy - 0.30) * 1.35), track.leadWave)
    }

    // 5. Velvety LinnDrum / TR-707 Electronic Groove (smooth, deep, zero ear fatigue)
    const drumMix = clamp((energy - 0.14) / 0.56)
    if (drumMix > 0.05) {
      // Deep warm four-on-the-floor kick (steps 0, 4, 8, 12) + subtle silky sidechain breath
      if (step % 4 === 0) {
        this._playKick(when, 0.132 * drumMix)
        this._triggerPump(when, stepSec * 1.65, 0.22 * drumMix)
      }
      // Warm 80s Gated-Reverb Snare on beats 2 & 4 (steps 4 & 12)
      if ((step === 4 || step === 12) && energy > 0.42) {
        this._playGatedSnare(when, 0.068 * clamp((energy - 0.38) / 0.45))
      }
      // Silky tape-rolled electro hi-hats
      if (step % 2 === 0 || energy > 0.56) {
        const open = step === 2 || step === 10
        const hatAmp = (open ? 0.017 : 0.010) * drumMix * (step % 2 === 0 ? 1.05 : 0.62)
        this._playHat(when, open, hatAmp, step % 4 === 2 ? 0.20 : -0.18)
      }
    }
  }

  _triggerPump(when, dur, depth) {
    if (!this.pumpBus || depth <= 0.01) return
    const g = this.pumpBus.gain
    const dip = Math.max(0.68, 1 - depth)
    const recovery = Math.max(0.10, dur)
    if (typeof g.cancelAndHoldAtTime === 'function') {
      g.cancelAndHoldAtTime(when)
      g.linearRampToValueAtTime(dip, when + 0.018)
      g.exponentialRampToValueAtTime(1.0, when + recovery)
    } else {
      g.cancelScheduledValues(when)
      g.setTargetAtTime(dip, when, 0.008)
      g.setTargetAtTime(1.0, when + 0.022, recovery * 0.34)
    }
  }

  _playPad(when, dur, notes, track, energy) {
    const c = this.ctx
    const filt = c.createBiquadFilter()
    filt.type = 'lowpass'
    const startCut = track.padCutoffBase + energy * track.padCutoffSpan * 0.52
    const peakCut = track.padCutoffBase + energy * track.padCutoffSpan * 0.92
    filt.frequency.setValueAtTime(startCut, when)
    filt.frequency.linearRampToValueAtTime(peakCut, when + dur * 0.44)
    filt.frequency.linearRampToValueAtTime(startCut * 0.82, when + dur)
    filt.Q.value = 0.95

    const env = c.createGain()
    const peak = 0.030 + 0.014 * energy
    env.gain.setValueAtTime(0.0001, when)
    env.gain.linearRampToValueAtTime(peak, when + Math.min(2.0, dur * 0.28))
    env.gain.setValueAtTime(peak * 0.90, when + dur * 0.68)
    env.gain.exponentialRampToValueAtTime(0.0001, when + dur)

    filt.connect(env)
    if (this.padDeck) {
      env.connect(this.padDeck)
    } else {
      env.connect(this.pumpBus)
      env.connect(this.shimmerIn)
    }

    const pans = [-0.56, 0.54, -0.26, 0.30, 0]
    notes.forEach((midi, i) => {
      const hz = midiToHz(midi)
      const dest = this._panNode(filt, pans[i % pans.length])
      for (const det of [-7.0, 7.0]) {
        const osc = c.createOscillator()
        osc.type = i === 0 ? 'triangle' : 'sawtooth'
        osc.frequency.value = hz
        osc.detune.value = det + (i % 2 ? 1.4 : -1.4)
        const vGain = c.createGain()
        vGain.gain.value = i === 0 ? 0.30 : 0.155
        osc.connect(vGain)
        vGain.connect(dest)
        osc.start(when)
        osc.stop(when + dur + 0.05)
      }
    })
  }

  _playBass(when, dur, midi, amp, energy) {
    const c = this.ctx
    const hz = midiToHz(midi)
    const filt = c.createBiquadFilter()
    filt.type = 'lowpass'
    filt.Q.value = 2.0 + energy * 1.1
    filt.frequency.setValueAtTime(760 + energy * 1200, when)
    filt.frequency.exponentialRampToValueAtTime(125 + energy * 95, when + Math.min(0.18, dur * 0.85))

    const env = c.createGain()
    env.gain.setValueAtTime(0.0001, when)
    env.gain.linearRampToValueAtTime(amp, when + 0.008)
    env.gain.exponentialRampToValueAtTime(Math.max(0.0001, amp * 0.46), when + dur * 0.55)
    env.gain.exponentialRampToValueAtTime(0.0001, when + dur)

    filt.connect(env)
    env.connect(this.pumpBus)

    const saw = c.createOscillator()
    saw.type = 'sawtooth'
    saw.frequency.value = hz
    saw.connect(filt)
    saw.start(when)
    saw.stop(when + dur + 0.025)

    // Lush deep sub-octave warmth
    const sub = c.createOscillator()
    sub.type = 'sine'
    sub.frequency.value = hz * 0.5
    const subG = c.createGain()
    subG.gain.value = 0.62
    sub.connect(subG)
    subG.connect(env)
    sub.start(when)
    sub.stop(when + dur + 0.025)
  }

  _playArp(when, dur, midi, amp, panX, wave, energy) {
    const c = this.ctx
    const hz = midiToHz(midi)
    const filt = c.createBiquadFilter()
    filt.type = 'lowpass'
    filt.Q.value = 1.4
    filt.frequency.setValueAtTime(1950 + energy * 1950, when)
    filt.frequency.exponentialRampToValueAtTime(460, when + dur)

    const env = c.createGain()
    env.gain.setValueAtTime(0.0001, when)
    env.gain.linearRampToValueAtTime(amp, when + 0.012)
    env.gain.exponentialRampToValueAtTime(0.0001, when + dur)

    const dest = this._panNode(this.masterFilter, panX)
    filt.connect(env)
    env.connect(dest)
    env.connect(this.delayIn)

    const osc = c.createOscillator()
    osc.type = wave
    osc.frequency.value = hz
    osc.connect(filt)
    osc.start(when)
    osc.stop(when + dur + 0.025)
  }

  _playLead(when, dur, midi, amp, wave) {
    if (amp <= 0.0005) return
    const c = this.ctx
    const hz = midiToHz(midi)
    const filt = c.createBiquadFilter()
    filt.type = 'lowpass'
    filt.Q.value = 1.35
    filt.frequency.setValueAtTime(1350, when)
    filt.frequency.linearRampToValueAtTime(2650, when + dur * 0.38)
    filt.frequency.exponentialRampToValueAtTime(840, when + dur)

    const env = c.createGain()
    env.gain.setValueAtTime(0.0001, when)
    env.gain.linearRampToValueAtTime(amp, when + 0.065)
    env.gain.setValueAtTime(amp * 0.78, when + dur * 0.62)
    env.gain.exponentialRampToValueAtTime(0.0001, when + dur)

    const dest = this._panNode(this.masterFilter, 0.16)
    filt.connect(env)
    env.connect(dest)
    env.connect(this.delayIn)
    env.connect(this.shimmerIn)

    for (const det of [-4.5, 4.5]) {
      const osc = c.createOscillator()
      osc.type = wave
      osc.frequency.value = hz
      osc.detune.value = det
      osc.connect(filt)
      osc.start(when)
      osc.stop(when + dur + 0.035)
    }
  }

  _playKick(when, amp) {
    const c = this.ctx
    const osc = c.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(118, when)
    osc.frequency.exponentialRampToValueAtTime(39, when + 0.11)
    const env = c.createGain()
    env.gain.setValueAtTime(0.0001, when)
    env.gain.linearRampToValueAtTime(amp, when + 0.004)
    env.gain.exponentialRampToValueAtTime(0.0001, when + 0.27)
    osc.connect(env)
    env.connect(this.masterFilter)
    osc.start(when)
    osc.stop(when + 0.29)
  }

  _playGatedSnare(when, amp) {
    const c = this.ctx
    const body = c.createOscillator()
    body.type = 'triangle'
    body.frequency.setValueAtTime(195, when)
    body.frequency.exponentialRampToValueAtTime(112, when + 0.085)
    const bEnv = c.createGain()
    bEnv.gain.setValueAtTime(amp * 0.68, when)
    bEnv.gain.exponentialRampToValueAtTime(0.0001, when + 0.13)
    body.connect(bEnv)
    bEnv.connect(this.masterFilter)
    body.start(when)
    body.stop(when + 0.15)

    if (this.noise) {
      const src = c.createBufferSource()
      src.buffer = this.noise
      const bp = c.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.value = 1350
      bp.Q.value = 0.8
      const nEnv = c.createGain()
      nEnv.gain.setValueAtTime(0.0001, when)
      nEnv.gain.linearRampToValueAtTime(amp * 0.72, when + 0.005)
      nEnv.gain.setValueAtTime(amp * 0.50, when + 0.105)
      nEnv.gain.exponentialRampToValueAtTime(0.0001, when + 0.20)
      src.connect(bp)
      bp.connect(nEnv)
      nEnv.connect(this.masterFilter)
      nEnv.connect(this.shimmerIn)
      src.start(when, Math.random() * 1.5)
      src.stop(when + 0.22)
    }
  }

  _playHat(when, open, amp, panX) {
    if (!this.noise) return
    const c = this.ctx
    const src = c.createBufferSource()
    src.buffer = this.noise
    const hp = c.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = open ? 7200 : 8600
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 12200
    const env = c.createGain()
    const dur = open ? 0.12 : 0.04
    env.gain.setValueAtTime(0.0001, when)
    env.gain.linearRampToValueAtTime(amp, when + 0.003)
    env.gain.exponentialRampToValueAtTime(0.0001, when + dur)
    src.connect(hp)
    hp.connect(lp)
    lp.connect(env)
    env.connect(this._panNode(this.masterFilter, panX))
    src.start(when, Math.random() * 2.0)
    src.stop(when + dur + 0.02)
  }

  dispose() {
    this.active = false
    for (const id of this._fadeTimers) clearTimeout(id)
    this._fadeTimers.clear()
    const now = this.ctx ? this.ctx.currentTime : 0
    for (const fb of [this.fbL, this.fbR, this.sFb]) {
      if (fb?.gain) {
        try {
          fb.gain.cancelScheduledValues(now)
          fb.gain.setValueAtTime(0, now)
          fb.gain.value = 0
        } catch { /* ignore */ }
      }
    }
    const nodes = [
      this.padDeck, this.pumpBus, this.shimmerIn, this.shimmerD1, this.shimmerD2,
      this.shimmerLp, this.sFb, this.delayIn, this.delayL, this.delayR,
      this.fbL, this.fbR, this.lpL, this.lpR, this.delayPanL, this.delayPanR,
      this.masterFilter, this.warmShelf, this.tapeShaper, this.musicTrim
    ]
    for (const node of nodes) {
      if (node && typeof node.disconnect === 'function') {
        try { node.disconnect() } catch { /* ignore */ }
      }
    }
    this.padDeck = null
    this.pumpBus = null
    this.shimmerIn = null
    this.shimmerD1 = null
    this.shimmerD2 = null
    this.shimmerLp = null
    this.sFb = null
    this.delayIn = null
    this.delayL = null
    this.delayR = null
    this.fbL = null
    this.fbR = null
    this.lpL = null
    this.lpR = null
    this.delayPanL = null
    this.delayPanR = null
    this.masterFilter = null
    this.warmShelf = null
    this.tapeShaper = null
    this.musicTrim = null
    this.ctx = null
    this.output = null
    this.noise = null
  }
}
