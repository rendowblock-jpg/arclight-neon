// Real-time procedural Electro-Wave / Synth-Wave dynamic spacecraft score engine.
// 100% offline Web Audio synthesis: Juno-106 detuned supersaw pads, Prophet-5 rolling
// 1/8th analog bass, ping-pong dotted-8th crystalline arpeggios, expressive synthwave
// lead motifs, and dynamic TR-707/LinnDrum electronic pulse mapped to flight telemetry.

const midiToHz = note => 440 * Math.pow(2, (note - 69) / 12)
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo))

export const SYNTHWAVE_TRACKS = Object.freeze({
  // Kepler Reach — "Orbital Horizon" (108 BPM, A-minor / C-major lush space-outrun)
  kepler: Object.freeze({
    name: 'Orbital Horizon',
    bpm: 108,
    padCutoffBase: 680,
    padCutoffSpan: 1750,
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
    padCutoffBase: 820,
    padCutoffSpan: 2100,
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
    padCutoffBase: 520,
    padCutoffSpan: 1550,
    arpWave: 'sawtooth',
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
    this.intensity = 0.25
    this.brakeDive = 0
    this.active = true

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
    this.masterFilter.Q.value = 0.85

    // Subtle analog warmth saturation/sub-mix gain
    this.musicTrim = c.createGain()
    this.musicTrim.gain.value = 0.92
    this.masterFilter.connect(this.musicTrim)
    this.musicTrim.connect(this.output)

    // Stereo ping-pong dotted-8th tape delay for iconic spacewave arps & leads
    this.delayIn = c.createGain()
    this.delayIn.gain.value = 0.42
    this.delayL = c.createDelay(1.0)
    this.delayR = c.createDelay(1.0)
    this.delayL.delayTime.value = 0.416 // ~3/16 at 108 BPM
    this.delayR.delayTime.value = 0.278 // rhythmic offset for wide space stereo

    const fbL = c.createGain()
    const fbR = c.createGain()
    fbL.gain.value = 0.36
    fbR.gain.value = 0.34

    const lpL = c.createBiquadFilter()
    lpL.type = 'lowpass'
    lpL.frequency.value = 2600
    const lpR = c.createBiquadFilter()
    lpR.type = 'lowpass'
    lpR.frequency.value = 2200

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
      panL.pan.value = -0.68
      panR.pan.value = 0.68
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

    // Lush dark space shimmer send for pads & gated snares
    this.shimmerIn = c.createGain()
    this.shimmerIn.gain.value = 0.32
    const d1 = c.createDelay(0.8)
    const d2 = c.createDelay(0.8)
    d1.delayTime.value = 0.213
    d2.delayTime.value = 0.347
    const sLp = c.createBiquadFilter()
    sLp.type = 'lowpass'
    sLp.frequency.value = 1950
    const sFb = c.createGain()
    sFb.gain.value = 0.46
    this.shimmerIn.connect(d1)
    d1.connect(d2)
    d2.connect(sLp)
    sLp.connect(sFb)
    sFb.connect(d1)
    sLp.connect(this.masterFilter)

    // Sidechain ducking bus for bass & pads (subtle 80s electro-wave pump!)
    this.pumpBus = c.createGain()
    this.pumpBus.gain.value = 1.0
    this.pumpBus.connect(this.masterFilter)
  }

  setSector(sector) {
    if (SYNTHWAVE_TRACKS[sector] && sector !== this.sector) {
      this.sector = sector
      this.barIndex = 0
      this.stepIndex = 0
      // Update ping-pong delay tempo cleanly to match sector BPM
      if (this.ctx && this.delayL && this.delayR) {
        const beatSec = 60 / SYNTHWAVE_TRACKS[sector].bpm
        this.delayL.delayTime.setTargetAtTime(beatSec * 0.75, this.ctx.currentTime, 0.15)
        this.delayR.delayTime.setTargetAtTime(beatSec * 0.5, this.ctx.currentTime, 0.15)
      }
    }
  }

  resetSchedule() {
    this.nextStepTime = 0
  }

  /**
   * Advances the lookahead 16th-note step sequencer & updates dynamic filter/intensity.
   */
  update(t, { speed = 0, boost = 0, airbrake = 0, warp = 0, echoSignal = 0, sector = null } = {}) {
    if (!this.ctx || !this.active) return
    if (sector) this.setSector(sector)

    // Sync mono pan collapse on delay returns
    if (this.delayPanL && this.delayPanR) {
      this.delayPanL.pan.setTargetAtTime(this.effectivePan(-0.68), t, 0.08)
      this.delayPanR.pan.setTargetAtTime(this.effectivePan(0.68), t, 0.08)
    }

    const track = SYNTHWAVE_TRACKS[this.sector] || SYNTHWAVE_TRACKS.kepler
    const targetIntensity = clamp(0.16 + speed * 0.56 + boost * 0.44 + echoSignal * 0.16)
    this.intensity += (targetIntensity - this.intensity) * 0.12
    const targetDive = clamp(airbrake * (0.45 + 0.55 * speed))
    this.brakeDive += (targetDive - this.brakeDive) * 0.18

    // Dynamic master synthwave filter: bright & euphoric on boost, dramatic resonant dive on brake!
    const baseCutoff = 1750 + this.intensity * 4600 + boost * 1800
    const cutoff = Math.max(420, baseCutoff * (1 - 0.72 * this.brakeDive) * (1 - 0.45 * warp))
    const q = 0.8 + this.brakeDive * 2.8 + boost * 0.5
    this.masterFilter.frequency.setTargetAtTime(cutoff, t, 0.07)
    this.masterFilter.Q.setTargetAtTime(q, t, 0.07)

    // Lookahead scheduling window (0.24s) keeps 16th-note groove sample-accurate even on uneven frames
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

    // 1. Lush Juno-106 Detuned Supersaw Pad (triggers every bar on step 0)
    if (step === 0) {
      this._playPad(when, stepSec * 16.5, chord.pad, track, energy)
    }

    // 2. Prophet-5 Rolling 1/8th Analog Bassline (steps 0, 2, 4, 6, 8, 10, 12, 14)
    if (step % 2 === 0) {
      const octaveLift = (step === 6 || step === 14) ? 12 : 0
      const accent = (step === 0 || step === 8) ? 1.15 : (step === 6 || step === 14) ? 0.92 : 0.78
      const bassLevel = (0.048 + 0.056 * energy) * accent
      this._playBass(when, stepSec * 1.82, chord.root + octaveLift, bassLevel, energy)
    }

    // 3. Iconic 1/16th Crystalline Synthwave Arpeggio (stereo ping-pong delay!)
    // Plays sparsely at rest (8ths) and locks into hypnotic 16ths as speed/energy rises
    const arpPlay = energy > 0.26 || step % 2 === 0
    if (arpPlay && (step % 4 !== 3 || energy > 0.34)) {
      const note = chord.arp[step % chord.arp.length]
      const panX = ((step % 4) - 1.5) * 0.36
      const arpAmp = (0.015 + 0.022 * energy) * (step % 4 === 0 ? 1.2 : 0.85)
      this._playArp(when, stepSec * 1.35, note, arpAmp, panX, track.arpWave, energy)
    }

    // 4. Expressive Spacewave Lead Motif (soars on bars 4..7 when cruising or boosting)
    if (energy > 0.32 && bar >= 4 && (step === 0 || step === 6 || step === 10 || step === 14)) {
      const idx = step === 0 ? 0 : step === 6 ? 1 : step === 10 ? 2 : 3
      const leadNote = chord.lead[idx % chord.lead.length]
      const dur = step === 0 ? stepSec * 5.2 : stepSec * 3.4
      this._playLead(when, dur, leadNote, 0.022 * clamp((energy - 0.25) * 1.4), track.leadWave)
    }

    // 5. Dynamic LinnDrum / TR-707 Electronic Groove (scales smoothly with flight intensity)
    if (energy > 0.20) {
      const drumMix = clamp((energy - 0.18) / 0.55)
      // Four-on-the-floor punchy synthwave kick (steps 0, 4, 8, 12) + subtle sidechain pump
      if (step % 4 === 0) {
        this._playKick(when, 0.135 * drumMix)
        this._triggerPump(when, stepSec * 1.6, 0.32 * drumMix)
      }
      // Classic 80s Gated-Reverb Snare on beats 2 & 4 (steps 4 & 12)
      if ((step === 4 || step === 12) && energy > 0.34) {
        this._playGatedSnare(when, 0.088 * clamp((energy - 0.30) / 0.45))
      }
      // Crisp 16th/8th metallic electro hi-hats
      if (step % 2 === 0 || energy > 0.52) {
        const open = step === 2 || step === 10
        const hatAmp = (open ? 0.024 : 0.014) * drumMix * (step % 2 === 0 ? 1.1 : 0.65)
        this._playHat(when, open, hatAmp, step % 4 === 2 ? 0.22 : -0.18)
      }
    }
  }

  _triggerPump(when, dur, depth) {
    if (!this.pumpBus || depth <= 0.01) return
    const g = this.pumpBus.gain
    const dip = Math.max(0.55, 1 - depth)
    g.cancelScheduledValues(when)
    g.setValueAtTime(1.0, when)
    g.linearRampToValueAtTime(dip, when + 0.014)
    g.exponentialRampToValueAtTime(1.0, when + Math.max(0.08, dur))
  }

  _playPad(when, dur, notes, track, energy) {
    const c = this.ctx
    const filt = c.createBiquadFilter()
    filt.type = 'lowpass'
    const startCut = track.padCutoffBase + energy * track.padCutoffSpan * 0.55
    const peakCut = track.padCutoffBase + energy * track.padCutoffSpan
    filt.frequency.setValueAtTime(startCut, when)
    filt.frequency.linearRampToValueAtTime(peakCut, when + dur * 0.45)
    filt.frequency.linearRampToValueAtTime(startCut * 0.85, when + dur)
    filt.Q.value = 1.15

    const env = c.createGain()
    const peak = 0.028 + 0.014 * energy
    env.gain.setValueAtTime(0.0001, when)
    env.gain.linearRampToValueAtTime(peak, when + Math.min(1.4, dur * 0.25))
    env.gain.setValueAtTime(peak * 0.92, when + dur * 0.72)
    env.gain.exponentialRampToValueAtTime(0.0001, when + dur)

    filt.connect(env)
    env.connect(this.pumpBus)
    env.connect(this.shimmerIn)

    const pans = [-0.55, 0.52, -0.24, 0.28, 0]
    notes.forEach((midi, i) => {
      const hz = midiToHz(midi)
      const dest = this._panNode(filt, pans[i % pans.length])
      // Detuned dual analog oscillator pair for iconic Juno-106 chorus width
      for (const det of [-7.5, 7.5]) {
        const osc = c.createOscillator()
        osc.type = i === 0 ? 'triangle' : 'sawtooth'
        osc.frequency.value = hz
        osc.detune.value = det + (i % 2 ? 1.5 : -1.5)
        const vGain = c.createGain()
        vGain.gain.value = i === 0 ? 0.28 : 0.16
        osc.connect(vGain)
        vGain.connect(dest)
        osc.start(when)
        osc.stop(when + dur + 0.04)
      }
    })
  }

  _playBass(when, dur, midi, amp, energy) {
    const c = this.ctx
    const hz = midiToHz(midi)
    const filt = c.createBiquadFilter()
    filt.type = 'lowpass'
    filt.Q.value = 2.4 + energy * 1.4
    filt.frequency.setValueAtTime(880 + energy * 1400, when)
    filt.frequency.exponentialRampToValueAtTime(130 + energy * 110, when + Math.min(0.16, dur * 0.85))

    const env = c.createGain()
    env.gain.setValueAtTime(0.0001, when)
    env.gain.linearRampToValueAtTime(amp, when + 0.006)
    env.gain.exponentialRampToValueAtTime(Math.max(0.0001, amp * 0.42), when + dur * 0.55)
    env.gain.exponentialRampToValueAtTime(0.0001, when + dur)

    filt.connect(env)
    env.connect(this.pumpBus)

    const saw = c.createOscillator()
    saw.type = 'sawtooth'
    saw.frequency.value = hz
    saw.connect(filt)
    saw.start(when)
    saw.stop(when + dur + 0.02)

    // Tight warm sub-octave punch
    const sub = c.createOscillator()
    sub.type = 'triangle'
    sub.frequency.value = hz * 0.5
    const subG = c.createGain()
    subG.gain.value = 0.55
    sub.connect(subG)
    subG.connect(env)
    sub.start(when)
    sub.stop(when + dur + 0.02)
  }

  _playArp(when, dur, midi, amp, panX, wave, energy) {
    const c = this.ctx
    const hz = midiToHz(midi)
    const filt = c.createBiquadFilter()
    filt.type = 'lowpass'
    filt.Q.value = 1.8
    filt.frequency.setValueAtTime(2400 + energy * 2400, when)
    filt.frequency.exponentialRampToValueAtTime(480, when + dur)

    const env = c.createGain()
    env.gain.setValueAtTime(0.0001, when)
    env.gain.linearRampToValueAtTime(amp, when + 0.005)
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
    osc.stop(when + dur + 0.02)
  }

  _playLead(when, dur, midi, amp, wave) {
    if (amp <= 0.0005) return
    const c = this.ctx
    const hz = midiToHz(midi)
    const filt = c.createBiquadFilter()
    filt.type = 'lowpass'
    filt.Q.value = 1.6
    filt.frequency.setValueAtTime(1600, when)
    filt.frequency.linearRampToValueAtTime(3200, when + dur * 0.35)
    filt.frequency.exponentialRampToValueAtTime(900, when + dur)

    const env = c.createGain()
    env.gain.setValueAtTime(0.0001, when)
    env.gain.linearRampToValueAtTime(amp, when + 0.045)
    env.gain.setValueAtTime(amp * 0.78, when + dur * 0.6)
    env.gain.exponentialRampToValueAtTime(0.0001, when + dur)

    const dest = this._panNode(this.masterFilter, 0.16)
    filt.connect(env)
    env.connect(dest)
    env.connect(this.delayIn)
    env.connect(this.shimmerIn)

    for (const det of [-5, 5]) {
      const osc = c.createOscillator()
      osc.type = wave
      osc.frequency.value = hz
      osc.detune.value = det
      osc.connect(filt)
      osc.start(when)
      osc.stop(when + dur + 0.03)
    }
  }

  _playKick(when, amp) {
    const c = this.ctx
    const osc = c.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(142, when)
    osc.frequency.exponentialRampToValueAtTime(42, when + 0.095)

    const env = c.createGain()
    env.gain.setValueAtTime(0.0001, when)
    env.gain.linearRampToValueAtTime(amp, when + 0.003)
    env.gain.exponentialRampToValueAtTime(0.0001, when + 0.24)

    osc.connect(env)
    env.connect(this.masterFilter)
    osc.start(when)
    osc.stop(when + 0.26)
  }

  _playGatedSnare(when, amp) {
    const c = this.ctx
    // Body punch
    const body = c.createOscillator()
    body.type = 'triangle'
    body.frequency.setValueAtTime(215, when)
    body.frequency.exponentialRampToValueAtTime(118, when + 0.08)
    const bEnv = c.createGain()
    bEnv.gain.setValueAtTime(amp * 0.65, when)
    bEnv.gain.exponentialRampToValueAtTime(0.0001, when + 0.12)
    body.connect(bEnv)
    bEnv.connect(this.masterFilter)
    body.start(when)
    body.stop(when + 0.14)

    // Classic 80s gated-reverb bright noise tail
    if (this.noise) {
      const src = c.createBufferSource()
      src.buffer = this.noise
      const bp = c.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.value = 1750
      bp.Q.value = 0.75
      const nEnv = c.createGain()
      nEnv.gain.setValueAtTime(0.0001, when)
      nEnv.gain.linearRampToValueAtTime(amp * 0.85, when + 0.004)
      nEnv.gain.setValueAtTime(amp * 0.62, when + 0.11)
      nEnv.gain.exponentialRampToValueAtTime(0.0001, when + 0.21)
      src.connect(bp)
      bp.connect(nEnv)
      nEnv.connect(this.masterFilter)
      nEnv.connect(this.shimmerIn)
      src.start(when, Math.random() * 1.5)
      src.stop(when + 0.23)
    }
  }

  _playHat(when, open, amp, panX) {
    if (!this.noise) return
    const c = this.ctx
    const src = c.createBufferSource()
    src.buffer = this.noise
    const hp = c.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = open ? 6800 : 8400
    const env = c.createGain()
    const dur = open ? 0.14 : 0.045
    env.gain.setValueAtTime(0.0001, when)
    env.gain.linearRampToValueAtTime(amp, when + 0.002)
    env.gain.exponentialRampToValueAtTime(0.0001, when + dur)
    src.connect(hp)
    hp.connect(env)
    env.connect(this._panNode(this.masterFilter, panX))
    src.start(when, Math.random() * 2.0)
    src.stop(when + dur + 0.02)
  }
}
