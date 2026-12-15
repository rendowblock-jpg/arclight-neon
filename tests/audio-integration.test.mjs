import assert from 'node:assert/strict'
import test from 'node:test'
import { FlightAudio } from '../src/audio.js'
import { AvionicsVoiceEngine } from '../src/audio/voice.js'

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
