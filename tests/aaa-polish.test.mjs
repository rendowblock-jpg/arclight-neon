import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import * as THREE from 'three'

import { createNacreWorld } from '../src/view/nacre-mesh.js'
import { NACRE_RADIUS, NACRE_ANCHORS, sampleNacreHeight } from '../src/world/nacre-terrain.js'
import { createPostPipeline } from '../src/view/postfx.js'

const ROOT = path.resolve(import.meta.dirname, '..')

test('Nacre CDLOD mesh tracks analytical collision tightly across full moon and pads', () => {
  const scene = new THREE.Scene()
  const nacre = createNacreWorld(scene)

  let terrainMeshes = 0
  let totalTris = 0
  let worstErr = 0
  let over5m = 0
  let over8m = 0
  let rimFlatErr = 0
  let basinFlatErr = 0

  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const c = new THREE.Vector3()
  const e1 = new THREE.Vector3()
  const e2 = new THREE.Vector3()
  const triN = new THREE.Vector3()
  const cen = new THREE.Vector3()
  const unit = new THREE.Vector3()
  const rimDir = NACRE_ANCHORS['rim-pad'].unitDir
  const basinDir = NACRE_ANCHORS['shadow-basin'].unitDir

  scene.traverse(obj => {
    if (!obj.isMesh || !obj.geometry?.attributes?.aMeta || !obj.geometry?.index) return
    terrainMeshes++
    const pos = obj.geometry.attributes.position
    const idx = obj.geometry.index
    totalTris += idx.count / 3
    for (let i = 0; i < idx.count; i += 3) {
      a.fromBufferAttribute(pos, idx.getX(i))
      b.fromBufferAttribute(pos, idx.getX(i + 1))
      c.fromBufferAttribute(pos, idx.getX(i + 2))
      e1.subVectors(b, a)
      e2.subVectors(c, a)
      triN.crossVectors(e1, e2).normalize()
      cen.copy(a).add(b).add(c).multiplyScalar(1 / 3)
      const cenLen = cen.length()
      unit.copy(cen).divideScalar(cenLen)
      if (Math.abs(triN.dot(unit)) < 0.15) continue // perimeter T-junction skirt
      const trueR = NACRE_RADIUS + sampleNacreHeight(unit.x, unit.y, unit.z)
      const err = Math.abs(cenLen - trueR)
      if (err > worstErr) worstErr = err
      if (err > 5) over5m++
      if (err > 8) over8m++
      if (unit.dot(rimDir) > Math.cos(0.030) && err > rimFlatErr) rimFlatErr = err
      if (unit.dot(basinDir) > Math.cos(0.028) && err > basinFlatErr) basinFlatErr = err
    }
  })

  const faces = nacre.bodyGroup.children.filter(obj => obj.name.startsWith('nacre_face_'))
  const originals = faces.map(f => f.geometry)
  const pose = { pos: new THREE.Vector3(), sector: 2 }
  nacre.update(0, 0, pose)
  const coarse = faces.reduce((sum, f) => sum + f.geometry.index.count / 3, 0)
  assert.ok(coarse < totalTris * 0.75, 'Orbital index buffer must reduce submitted geometry')
  pose.pos.copy(nacre.bodyGroup.position).addScalar(1800)
  nacre.update(1, 1/60, pose)
  faces.forEach((f,i) => assert.equal(f.geometry, originals[i]))
  nacre.dispose()
  assert.equal(terrainMeshes, 6, 'Nacre terrain must remain exactly 6 static cube-face draw calls')
  assert.ok(totalTris <= 220000, `Nacre total triangles (${totalTris}) should stay within UHD 620 static budget`)
  assert.equal(over8m, 0, `Expected zero terrain triangles > 8 m from collision (got ${over8m})`)
  assert.ok(over5m <= 20, `Expected <= 20 triangles > 5 m from collision (got ${over5m}, previously 288)`)
  assert.ok(worstErr < 7.5, `Global worst mesh-to-physics error (${worstErr.toFixed(2)} m) must stay under 7.5 m`)
  assert.ok(rimFlatErr < 0.15, `Rim Observatory flat landing pad error (${rimFlatErr.toFixed(3)} m) must be < 0.15 m`)
  assert.ok(basinFlatErr < 0.15, `Shadow Basin flat landing pad error (${basinFlatErr.toFixed(3)} m) must be < 0.15 m`)
})

test('PostFX pipeline resizes Balanced/Ultra render targets properly after 300x150 cold reload', () => {
  let dbW = 300
  let dbH = 150
  const fakeRenderer = {
    capabilities: { isWebGL2: true, maxSamples: 4 },
    extensions: { has: () => true },
    getPixelRatio: () => 1,
    getDrawingBufferSize: out => out.set(dbW, dbH),
    getRenderTarget: () => null,
    setRenderTarget: () => {},
    render: () => {}
  }
  const fakeScene = new THREE.Scene()
  const fakeCam = new THREE.PerspectiveCamera(52, 16 / 9, 1, 1000)

  const postfx = createPostPipeline(fakeRenderer, fakeScene, fakeCam, { tier: 'balanced' })
  assert.equal(postfx.getTier(), 'balanced')
  assert.deepEqual(postfx.getSceneTargetSize(), [300, 150])

  // Simulate post-init viewport resize to 1366x768 @ 1.25 DPR (1707x960 drawing buffer)
  dbW = Math.floor(1366 * 1.25)
  dbH = Math.floor(768 * 1.25)
  postfx.resize(1366, 768, 1.25)
  assert.deepEqual(
    postfx.getSceneTargetSize(),
    [dbW, dbH],
    'Balanced sceneRT must expand from 300x150 to full viewport drawing size'
  )

  // Switching to compat must free offscreen buffers immediately
  postfx.setTier('compat')
  assert.equal(postfx.getSceneTargetSize(), null)

  // Switching to ultra must reallocate at current drawing buffer size
  postfx.setTier('ultra')
  assert.deepEqual(postfx.getSceneTargetSize(), [dbW, dbH])
  postfx.dispose()
})

test('All 11 Nano Banana PBR maps exist on disk and are wired into gameplay shaders', () => {
  const pbrAssetsSrc = fs.readFileSync(path.join(ROOT, 'src/view/pbr-assets.js'), 'utf8')
  const imports = [...pbrAssetsSrc.matchAll(/import\s+(\w+)\s+from\s+'([^']+\.webp)'/g)]
  assert.equal(imports.length, 11, 'Expected all 11 Nano Banana PBR .webp imports in pbr-assets.js')

  const srcFiles = [
    'src/sky.js',
    'src/field.js',
    'src/gate.js',
    'src/cockpit.js',
    'src/ship.js',
    'src/view/stations.js',
    'src/view/nacre-mesh.js'
  ].map(rel => fs.readFileSync(path.join(ROOT, rel), 'utf8')).join('\n')

  for (const [, key, relImport] of imports) {
    const absPath = path.resolve(ROOT, 'src/view', relImport)
    assert.ok(fs.existsSync(absPath), `Missing PBR asset on disk: ${absPath}`)
    assert.ok(srcFiles.includes(key), `PBR map "${key}" must be referenced by a gameplay view module`)
  }

  // Verify gate & cockpit specifically wire stationHull & shipSkin maps
  const gateSrc = fs.readFileSync(path.join(ROOT, 'src/gate.js'), 'utf8')
  const cockpitSrc = fs.readFileSync(path.join(ROOT, 'src/cockpit.js'), 'utf8')
  assert.match(gateSrc, /stationHullAlbedo/, 'Jump gate should wire stationHullAlbedo')
  assert.match(cockpitSrc, /shipSkinAlbedo/, 'Cockpit metal should wire shipSkinAlbedo')
})

test('Planet low-orbit shaders use quintic C2 noise and HUD declutters close waypoints', () => {
  const planetsSrc = fs.readFileSync(path.join(ROOT, 'src/view/planets.js'), 'utf8')
  const hudSrc = fs.readFileSync(path.join(ROOT, 'src/hud.js'), 'utf8')
  assert.match(planetsSrc, /f \* 6\.0 - 15\.0/, 'planets.js should use quintic C2 noise smoothing')
  assert.match(planetsSrc, /uv\.x \+ landWarp\.x/, 'Kepler low-orbit shader should warp 2K UV texels')
  assert.match(planetsSrc, /marsWarp\.x/, 'Umbra low-orbit shader should warp 2K UV texels')
  assert.match(hudSrc, /wpDist < 140/, 'HUD should hide waypoint diamond within 140 m to avoid occluding Arclight 07')
  const skySrc = fs.readFileSync(path.join(ROOT, 'src/sky.js'), 'utf8')
  const shipSrc = fs.readFileSync(path.join(ROOT, 'src/ship.js'), 'utf8')
  assert.ok(skySrc.includes("smoothstep(-0.18, 0.18, gr.z)"), "sky.js must use dual-hemisphere atan blend to eliminate +/-PI black seam line")
  assert.match(shipSrc, /arclight-airbrake-v3/, 'ship.js must use 2-stage translating target-clamshell thrust reversers & cascade vents')
  assert.match(shipSrc, /REVERSER_PLUMES/, 'ship.js must render velocity-coupled volumetric thrust-reverser spill plumes')
})

test('Electro-Wave synthwave score, ARIA-07 multi-persona voice engine & 6-DOF RCS audio telemetry', async () => {
  const { SYNTHWAVE_TRACKS } = await import('../src/audio/synthwave.js')
  const { AvionicsVoiceEngine, VOICE_PERSONAS, VOICE_CATALOG, selectBestVoices } = await import('../src/audio/voice.js')
  const { FlightAudio, parseRcsTelemetry } = await import('../src/audio.js')

  // All 3 sectors have distinct electro-wave tracks with 8-bar progressions
  for (const sec of ['kepler', 'vesper', 'umbra']) {
    const tr = SYNTHWAVE_TRACKS[sec]
    assert.ok(tr && tr.bpm >= 95 && tr.bpm <= 120, `Valid synthwave BPM for ${sec}`)
    assert.equal(tr.chords.length, 8, `8-bar electro-wave progression for ${sec}`)
  }

  // Multi-persona voice selector prioritizes natural/neural voices & rejects novelty voices
  const picked = selectBestVoices([
    { name: 'Zarvox', lang: 'en-US', localService: true },
    { name: 'Microsoft Aria Online (Natural) - English (United States)', lang: 'en-US', localService: false },
    { name: 'Google UK English Male', lang: 'en-GB', localService: false },
    { name: 'eSpeak English', lang: 'en-US', localService: true }
  ])
  assert.match(picked.primary.name, /Aria/i, 'Primary ship AI picks natural Aria voice')
  assert.match(picked.atc.name, /UK English Male/i, 'Station ATC pairs distinct human controller voice')

  // AvionicsVoiceEngine cooldowns, phrase rotation & ducking work deterministically headless
  let duckedSec = 0
  const voice = new AvionicsVoiceEngine({ onDuck: d => { duckedSec = d } })
  assert.ok(VOICE_PERSONAS.aria && VOICE_PERSONAS.nav && VOICE_PERSONAS.atc && VOICE_PERSONAS.echo)
  assert.ok(VOICE_CATALOG.brake && VOICE_CATALOG.dock && VOICE_CATALOG['echo-fix'])
  assert.equal(voice.announce('engage'), true)
  assert.ok(duckedSec > 1, 'Voice callout ducks electro-wave score')
  assert.equal(voice.announce('engage'), false, 'Immediate duplicate suppressed by cooldown')
  voice.tick(5)
  assert.equal(voice.announce('engage'), true, 'Allowed after cooldown expires')
  assert.notEqual(voice.history[0].text, voice.history[1].text, 'Rotates natural phrasing across repeats')

  // parseRcsTelemetry handles both scalar & 6-DOF pose.rcs objects cleanly
  assert.equal(parseRcsTelemetry(0.6, -0.4).amount, 0.6)
  const objRcs = parseRcsTelemetry({ pitch: 0.2, yaw: 0.8, roll: 0, strafeX: 0.5, strafeY: 0, brake: 0 })
  assert.equal(objRcs.amount, 0.8)
  assert.ok(objRcs.pan > 0.5, 'Starboard yaw/strafe pans RCS puff right')

  // FlightAudio defaults to synthwave score + ARIA-07 voice and toggles cleanly
  const audio = new FlightAudio()
  assert.equal(audio.musicMode, 'synthwave')
  assert.equal(audio.voiceEnabled, true)
  assert.equal(audio.setMusicMode('ambient'), 'ambient')
  assert.equal(audio.setVoiceEnabled(false), false)
  audio.dispose()
})

test('Studio voice pack assets, warm vocal pocket EQ & analog tape synthwave mastering', async () => {
  const voiceAssetsSrc = fs.readFileSync(path.join(ROOT, 'src/audio/voice-assets.js'), 'utf8')
  const mp3Imports = [...voiceAssetsSrc.matchAll(/import\s+\w+\s+from\s+"([^"]+\.mp3)"/g)]
  assert.ok(mp3Imports.length >= 24, `Expected >= 24 studio MP3 voice clips wired in voice-assets.js (got ${mp3Imports.length})`)
  for (const [, relPath] of mp3Imports) {
    const abs = path.resolve(ROOT, 'src/audio', relPath)
    assert.ok(fs.existsSync(abs), `Missing studio voice MP3 on disk: ${abs}`)
    assert.ok(fs.statSync(abs).size > 4000, `Studio voice MP3 looks empty/corrupt: ${abs}`)
  }
  const audioSrc = fs.readFileSync(path.join(ROOT, 'src/audio.js'), 'utf8')
  assert.match(audioSrc, /voicePocketEq/, 'audio.js must use dynamic vocal mid-pocket EQ instead of crushing music volume')
  assert.match(audioSrc, /_triggerVoicePocket/, 'audio.js must separate gentle voice pocket from hard alert ducking')
  const synthSrc = fs.readFileSync(path.join(ROOT, 'src/audio/synthwave.js'), 'utf8')
  assert.match(synthSrc, /makeTapeCurve/, 'synthwave.js must apply warm analog tape saturation')
  const voiceSrc = fs.readFileSync(path.join(ROOT, 'src/audio/voice.js'), 'utf8')
  assert.match(voiceSrc, /_playStudioClip/, 'voice.js must play studio-recorded Web Audio AudioBuffers')
  const { AvionicsVoiceEngine } = await import('../src/audio/voice.js')
  const v = new AvionicsVoiceEngine()
  assert.equal(v.setVoicePack({ online: 'data:audio/mpeg;base64,AA==' }), 1)
  assert.equal(v.hasStudioClip('online'), true)
  assert.equal(v.hasStudioClip('nonexistent'), false)
  v.dispose()
})

test('FlightAudio.update runs cleanly with active Web Audio graph, voice pocket EQ & synthwave', async () => {
  const { FlightAudio } = await import('../src/audio.js')
  const makeParam = (v = 0) => ({
    value: v,
    setValueAtTime() {},
    linearRampToValueAtTime() {},
    exponentialRampToValueAtTime() {},
    setTargetAtTime(val) { this.value = val },
    cancelScheduledValues() {}
  })
  const makeNode = (extra = {}) => ({ connect() {}, disconnect() {}, ...extra })
  const fakeCtx = {
    state: 'running',
    currentTime: 1.0,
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
  const audio = new FlightAudio()
  audio.ctx = fakeCtx
  audio.enabled = true
  audio.build()
  // Advance across multiple frames including voice pocket & hard alert ducking
  for (let i = 0; i < 6; i++) {
    fakeCtx.currentTime += 0.05
    audio.update(0.05, 0.45, i === 2 ? 0.8 : 0, 0, false, {
      sector: 'vesper',
      airbrake: i === 4 ? 0.9 : 0,
      speedMps: 320,
      voiceActive: i === 1,
      duckMusic: i === 3,
      rcs: { pitch: 0.2, yaw: -0.5, roll: 0, strafeX: 0.3, strafeY: 0 }
    })
  }
  assert.ok(audio.voicePocketEq, 'voicePocketEq filter must be built')
  assert.ok(audio.synthwave?.tapeShaper, 'synthwave tapeShaper must be built')
  audio.dispose()
})

test('Holomap resolveLabelLayout prevents overlapping boxes in crowded Kepler clusters', async () => {
  const { resolveLabelLayout } = await import('../src/view/holomap.js')
  const crowded = [
    { id: 'arclight', anchorX: 320, anchorY: 220, w: 96, h: 18, priority: 10 },
    { id: 'meridian', anchorX: 324, anchorY: 224, w: 72, h: 16, priority: 8 },
    { id: 'gate', anchorX: 318, anchorY: 228, w: 88, h: 16, priority: 6 },
    { id: 'relay', anchorX: 322, anchorY: 216, w: 84, h: 16, priority: 4 },
    { id: 'beacon', anchorX: 326, anchorY: 222, w: 78, h: 16, priority: 3 }
  ]
  const boxes = resolveLabelLayout(crowded, 640, 440, 8)
  assert.equal(boxes.length, crowded.length)
  for (let i = 0; i < boxes.length; i++) {
    const a = boxes[i]
    assert.ok(a.x >= 8 && a.y >= 8, 'label box must stay within left/top margin')
    assert.ok(a.x + a.w <= 632 && a.y + a.h <= 432, 'label box must stay within right/bottom margin')
    for (let j = i + 1; j < boxes.length; j++) {
      const b = boxes[j]
      const overlaps = a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
      assert.equal(overlaps, false, `labels ${i} and ${j} must not overlap`)
    }
  }
})

test('FlightAudio.setSector routes arrival voice cues to the new sector immediately', async () => {
  const { FlightAudio } = await import('../src/audio.js')
  const audio = new FlightAudio()
  const announced = []
  audio.voice.announce = (id) => { announced.push(id); return true }
  audio.enabled = true

  assert.equal(audio.setSector('vesper'), 'vesper')
  audio.cue('arrive')
  assert.equal(announced.at(-1), 'arrive-vesper')

  audio.lastCue.clear()
  assert.equal(audio.setSector('umbra'), 'umbra')
  audio.cue('arrive')
  assert.equal(announced.at(-1), 'arrive-umbra')

  audio.lastCue.clear()
  assert.equal(audio.setSector('kepler'), 'kepler')
  audio.cue('arrive')
  assert.equal(announced.at(-1), 'arrive-kepler')

  audio.dispose()
})

test('Hot render loops avoid per-frame Vector3 allocations and backdrop-filter stalls', () => {
  const hudSrc = fs.readFileSync(path.join(ROOT, 'src/hud.js'), 'utf8')
  const drawBody = hudSrc.slice(hudSrc.indexOf('draw('))
  assert.equal(/new Vector3\s*\(/.test(drawBody), false, 'hud.js draw() must not allocate new Vector3 per frame')
  assert.match(hudSrc, /lastApproachHtml/, 'hud.js must cache approachHud HTML to avoid 60Hz DOM thrashing')

  const bridgeSrc = fs.readFileSync(path.join(ROOT, 'src/sim/mission-bridge.js'), 'utf8')
  const snapBody = bridgeSrc.slice(bridgeSrc.indexOf('toEchoRenderSnapshot'))
  assert.equal(/new Vector3\s*\(/.test(snapBody), false, 'toEchoRenderSnapshot must reuse scratch Vector3 instances')

  const cssSrc = fs.readFileSync(path.join(ROOT, 'src/ui.css'), 'utf8')
  assert.equal(/dialog::backdrop[^{]*\{[^}]*backdrop-filter/s.test(cssSrc), false, 'dialog::backdrop must not use backdrop-filter over WebGL')
  assert.match(cssSrc, /body\.cockpit-view\s+#actions/, 'ui.css must style recessed #actions console in cockpit view')
})

test('createTrafficPool updates billboarded wake ribbons cleanly with or without camera', async () => {
  const { createTrafficPool } = await import('../src/view/stations.js')
  const pool = createTrafficPool(2)
  const actors = [
    { active: true, role: 'courier', pos: [400, 12, -800], vel: [0, 0, -90], scale: 1 },
    { active: true, role: 'tender', pos: [-200, 40, -1400], vel: [60, 0, -30], scale: 1.2 }
  ]
  assert.doesNotThrow(() => pool.update(1.0, 0.016, actors, { position: { x: 0, y: 0, z: 0 } }))
  assert.doesNotThrow(() => pool.update(1.2, 0.016, actors))
  pool.dispose()
})

test('Asteroid dyadic CLOD pyramid guarantees exact geomorph handoffs and zero scale shift', async () => {
  const { buildAsteroidLodPyramid, ASTEROID_LOD_SPECS } = await import('../src/field.js')
  assert.equal(ASTEROID_LOD_SPECS.length, 4, 'Expected 4-tier progressive asteroid LOD ladder')

  // Verify every LOD switch band [inDist, outDist] sits strictly outside finer morphEnd and inside coarser morphStart
  for (let k = 1; k < ASTEROID_LOD_SPECS.length; k++) {
    const coarse = ASTEROID_LOD_SPECS[k - 1]
    const fine = ASTEROID_LOD_SPECS[k]
    assert.ok(fine.outDist > fine.inDist, `LOD ${k} must have hysteresis deadband`)
    assert.ok(fine.inDist > fine.morphEnd, `LOD ${k} switch-in (${fine.inDist}r) must occur while morph==1 (> morphEnd ${fine.morphEnd}r)`)
    assert.ok(fine.outDist < coarse.morphStart, `LOD ${k} switch-out (${fine.outDist}r) must occur while LOD ${k - 1} morph==0 (< morphStart ${coarse.morphStart}r)`)
  }

  for (let arch = 0; arch < 3; arch++) {
    const lods = buildAsteroidLodPyramid(arch)
    assert.equal(lods.length, 4)
    const refMaxR = lods[3].userData.refMaxR
    assert.ok(refMaxR > 0.5 && refMaxR < 2.5, `Sensible refMaxR (${refMaxR}) for archetype ${arch}`)

    for (let k = 0; k < 4; k++) {
      const geo = lods[k]
      assert.equal(geo.userData.refMaxR, refMaxR, `LOD ${k} must share exact refMaxR`)
      assert.ok(geo.boundingSphere.radius <= 1.045, `LOD ${k} hull must remain inside collision envelope`)
      if (k > 0) {
        const parentPos = lods[k - 1].getAttribute('position')
        const childPos = geo.getAttribute('position')
        const morphPos = geo.getAttribute('aMorphPos')
        assert.ok(childPos.count > parentPos.count)
        // Every inherited parent vertex must match 1:1 with zero morph delta
        for (let i = 0; i < parentPos.count; i++) {
          assert.ok(Math.abs(childPos.getX(i) - parentPos.getX(i)) < 1e-6)
          assert.ok(Math.abs(childPos.getY(i) - parentPos.getY(i)) < 1e-6)
          assert.ok(Math.abs(childPos.getZ(i) - parentPos.getZ(i)) < 1e-6)
          assert.equal(morphPos.getX(i), 0)
          assert.equal(morphPos.getY(i), 0)
          assert.equal(morphPos.getZ(i), 0)
        }
        // Midpoint vertices must carry finite non-degenerate geomorph deltas
        let nonZero = 0
        for (let i = parentPos.count; i < childPos.count; i++) {
          const dx = morphPos.getX(i), dy = morphPos.getY(i), dz = morphPos.getZ(i)
          assert.ok(Number.isFinite(dx) && Number.isFinite(dy) && Number.isFinite(dz))
          if (Math.hypot(dx, dy, dz) > 1e-5) nonZero++
        }
        assert.ok(nonZero > 0, `LOD ${k} must populate midpoint geomorph deltas`)
      }
      geo.dispose()
    }
  }

  const fieldSrc = fs.readFileSync(path.join(ROOT, 'src/field.js'), 'utf8')
  assert.match(fieldSrc, /smoothstep\(75\.0,\s*165\.0,\s*relDist\)/, 'field.js must drive bumpFade by apparent screen-size ratio relDist')
  assert.match(fieldSrc, /0\.7155/, 'field.js must calibrate cavity AO fallback/micro blend to measured mean 0.7155')
  const atmoSrc = fs.readFileSync(path.join(ROOT, 'src/view/atmosphere-fx.js'), 'utf8')
  assert.match(atmoSrc, /attribute float aRank/, 'atmosphere-fx.js must fade ring shards smoothly via aRank')
  assert.equal(/uBox\.value\s*=/.test(atmoSrc), false, 'atmosphere-fx.js must keep ring wrap box constant to prevent teleporting')
})

test('PostFX uses quarter-res Dual-Kawase bloom pyramid and GPU-class MSAA budgets for Intel UHD 620', async () => {
  const { classifyGpuRenderer } = await import('../src/view/postfx.js')
  assert.equal(classifyGpuRenderer('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)'), 'software')
  assert.equal(classifyGpuRenderer('ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0, D3D11)'), 'integrated')
  assert.equal(classifyGpuRenderer('ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 Direct3D11 vs_5_0 ps_5_0, D3D11)'), 'discrete')

  const makeFakeRenderer = (w, h) => ({
    capabilities: { isWebGL2: true, maxSamples: 4 },
    extensions: { has: () => true },
    getPixelRatio: () => 1,
    getDrawingBufferSize: out => out.set(w, h),
    getRenderTarget: () => null,
    setRenderTarget: () => {},
    render: () => {}
  })
  const fakeScene = new THREE.Scene()
  const fakeCam = new THREE.PerspectiveCamera(52, 16 / 9, 1, 1000)

  // Integrated GPU (Intel UHD 620): Balanced uses 0 MSAA + 1/4->1/8 bloom; Ultra uses 2x MSAA + 1/4->1/8->1/16 bloom
  const igpu = createPostPipeline(makeFakeRenderer(1366, 768), fakeScene, fakeCam, { tier: 'balanced', gpuClass: 'integrated' })
  assert.equal(igpu.getAllocatedSamples(), 0, 'Integrated GPU Balanced tier must avoid RGBA16F MSAA resolve bandwidth')
  assert.deepEqual(igpu.getBloomChainSizes(), {
    down: [[341, 192], [170, 96]],
    up: [[341, 192]]
  }, 'Balanced bloom chain must start at 1/4 resolution and allocate only 2 down + 1 up mips')

  igpu.setTier('ultra')
  assert.equal(igpu.getAllocatedSamples(), 2, 'Integrated GPU Ultra tier must cap MSAA at 2x')
  assert.deepEqual(igpu.getBloomChainSizes(), {
    down: [[341, 192], [170, 96], [85, 48]],
    up: [[341, 192], [170, 96]]
  }, 'Ultra bloom chain must span 1/4 -> 1/8 -> 1/16')
  igpu.dispose()

  // Discrete GPU retains full 2x/4x MSAA, while Software GL forces 0 samples
  const dgpu = createPostPipeline(makeFakeRenderer(1920, 1080), fakeScene, fakeCam, { tier: 'ultra', gpuClass: 'discrete' })
  assert.equal(dgpu.getAllocatedSamples(), 4, 'Discrete GPU Ultra tier retains 4x MSAA')
  dgpu.dispose()

  const sw = createPostPipeline(makeFakeRenderer(1366, 768), fakeScene, fakeCam, { tier: 'ultra', gpuClass: 'software' })
  assert.equal(sw.getAllocatedSamples(), 0, 'Software GL must always force 0 MSAA samples')
  sw.dispose()
})

test('Cockpit Center MFD shows ECHO mode badge and Pause Menu groups Resolution inside Display', () => {
  const ckSrc = fs.readFileSync(path.join(ROOT, 'src/cockpit.js'), 'utf8')
  assert.match(ckSrc, /modTxt = 'ECHO'/, 'cockpit.js Center MFD must display ECHO mode badge when Echo is active')

  const mainSrc = fs.readFileSync(path.join(ROOT, 'src/main.js'), 'utf8')
  const audioSecIdx = mainSrc.indexOf('Audio &amp; Avionics Voice')
  const dispSecIdx = mainSrc.indexOf('Display &amp; Accessibility')
  const resIdx = mainSrc.indexOf("menuButton('autoScale'")
  assert.ok(audioSecIdx > 0 && dispSecIdx > audioSecIdx && resIdx > dispSecIdx, 'Resolution toggle must live in Display & Accessibility, not Audio')
})

