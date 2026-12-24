import { Vector3 as THREE_V, Matrix4 as THREE_M4 } from 'three'
import { Flight, WORLD_GRAPH, worlds, clamp, damp, distanceText } from './flight.js'
import { SimulationClock } from './sim/clock.js'
import { MissionBridge } from './sim/mission-bridge.js'
import { DEFAULT_ROCK_CATALOG } from './world/rocks.js'
import { createScene } from './scene.js'
import { createFrameBudget } from './view/frame-budget.js'
import { FlightAudio } from './audio.js'
import { VOICE_PACK_URLS } from './audio/voice-assets.js'
import { createHUD, $ } from './hud.js'
import { createInputController } from './platform/input.js'
import { bindVisualViewport } from './platform/viewport.js'
import { MAX_SAVE_BYTES, VoyageStore } from './platform/storage.js'
import { createCaptionFeed } from './platform/captions.js'
import { createSettingsStore, DEFAULT_SETTINGS } from './platform/accessibility.js'
import { createHolomap } from './view/holomap.js'
import { getStationForSector, WORLD_DELTA_COPY } from './world/expedition.js'
import { renderJournalHTML } from './view/journal.js'
import { createGCoinSystem, GCOIN_UPGRADES, getSectorHazardProfile, getUpgradeCost, loadGCoinFromStorage, saveGCoinToStorage } from './sim/gcoin.js'
import { createCloudSync, escapeHtml } from './sim/cloud-sync.js'

import { designation, savedCraft, rememberCraft, getCraft } from './world/fleet.js'
import { openHangar } from './view/hangar.js'
const settings = createSettingsStore()
const touch = window.matchMedia('(pointer: coarse)')
const audio = new FlightAudio()
audio.setVoicePack(VOICE_PACK_URLS)
const captions = createCaptionFeed($('#captions'))
const flight = new Flight(name => {
  if (name === 'touchdown' || name === 'liftoff') return
  if (name === 'arrive') audio.setSector(flight.sector)
  if (name === 'bump' || name === 'impact') gcoin.onHullCollision(flight.speed || 0, onGCoinEvent, flight.craft, flight.sector)
  audio.cue(name)
}, {
  graph: WORLD_GRAPH,
  onEvent: ev => {
    if (ev?.kind === 'arrive-waypoint') {
      arrivedWaypointThisFrame = true
      const nm = ev.payload?.name || 'Waypoint'
      const hint = ev.payload?.kind === 'station' ? (touch.matches ? ' · Request docking clearance' : ' — press Enter for docking clearance') : ev.payload?.kind === 'pad' ? ' — Nacre entry ready' : ''
      hud?.notice(`Arrived · ${nm}${hint}`, 3600)
    }
  }
})
flight.craft = savedCraft()
// Cap catch-up ticks on touch phones so a single GPU hitch never cascades into a 12-step CPU spiral.
const clock = new SimulationClock(flight, { maxSteps: touch.matches ? 4 : 12 })
const voyageStore = new VoyageStore({ validSectors: new Set(WORLD_GRAPH.sectors.map(s => s.id)) })
const slot = 'pilot-01'
let pendingSave = Promise.resolve()
let journalNotice = ''

let saveStatus = { mode: 'session-only', revision: 0, reason: 'initializing' }
let mission = null
let activeHolomap = null

const viewNames = ['Chase camera', 'Wide camera', 'Pilot view']
const tiers = ['compat', 'balanced', 'ultra']
const tierLabels = { compat: 'Compatibility (UHD 620)', balanced: 'Balanced (HDR Bloom)', ultra: 'Ultra 2027 (Full)' }
const canvas = $('#space')
const dialog = $('#overlay')
const sheet = $('#sheet')
const telemetryEl = $('#telemetry')
const importInput = $('#importFile')
const icons = { next: '<svg><use href="#next"/></svg>' }

let scene, hud, inputCtrl
let section = null
let sound = true
let chosen = 0
let lastNow = 0
let hidden = false
let tour = null
let showTelemetry = false
let missionSnapshot = null
const gcoin = createGCoinSystem(loadGCoinFromStorage())
let gcoinSnapshot = gcoin.snapshot
const cloudSync = createCloudSync({
  pilotId: gcoin.state.pilotId,
  onLedger(ledger) {
    if (gcoin.applyAuthoritativeLedger(ledger)) {
      saveGCoinToStorage(gcoin.serialize())
      if (section === 'vault') showVault()
    }
  },
  onStatusChange() {
    if (section === 'vault') showVault()
  }
})
function pulseGCoinHud(amount=0) {
  const el = $('#gcoinHud')
  const receipt = $('#gcReceipt')
  if (!el || !receipt) return
  const motion = !settings.state.reducedMotion && typeof el.animate === 'function'
  if (amount) receipt.textContent = '+'+amount.toLocaleString('en-US')+' G  ·  ABOARD'
  if (!motion) return
  // One projection and layout read per actual award. The physical coin
  // stream terminates at the wing pods before the HUD acknowledges it.
  requestAnimationFrame(() => {
    const rect = el.getBoundingClientRect()
    if (!rect.width || section || tour) return
    if (amount) {
      const p = flight.pos.clone().project(scene.camera)
      const x = scene.view===2 ? innerWidth*.5 : Math.max(68,Math.min(innerWidth-68,(1+p.x)*innerWidth*.5))
      const y = scene.view===2 ? innerHeight*.55 : Math.max(66,Math.min(innerHeight-48,(1-p.y)*innerHeight*.5-38))
      const at = (x,y,s) => 'translate('+x+'px,'+y+'px) translate(-50%,-50%) scale('+s+')'
      receipt.animate([
        {transform:at(x,y+9,.75),opacity:0},
        {transform:at(x,y,1),opacity:1,offset:.16},
        {transform:at(x,y-8,1),opacity:1,offset:.52},
        {transform:at(rect.left+rect.width*.5,rect.top+rect.height*.5,.35),opacity:0}
      ],{duration:940,easing:'ease-in-out'})
    }
    el.animate([{filter:'brightness(1)'},{filter:'brightness(1.75)'},{filter:'brightness(1)'}],
      {duration:380,delay:amount?670:0})
  })
}
function onGCoinEvent(ev) {
  if (!ev) return
  if (ev.type === 'siphon-start') {
    audio.cue('claw-lock', { craft: flight.craft, silentCaption: true })
  } else if (ev.type === 'siphon-cancel') {
    audio.cue('claw-release', { craft: flight.craft, silentCaption: true })
  } else if (ev.type === 'beacon-siphoned') {
    pulseGCoinHud(ev.rewardG)
    if (settings.state.reducedMotion) hud?.notice('+'+ev.rewardG+' G aboard')
    audio.cue('gcoin')
    saveGCoinToStorage(gcoin.serialize())
  } else if (ev.type === 'vault-banked') {
    pulseGCoinHud()
    hud?.notice(`VAULT BANKED +${ev.amountG} G · TOTAL ${ev.bankedG.toLocaleString('en-US')} G`, 4200)
    audio.cue('deposit')
    saveGCoinToStorage(gcoin.serialize())
    if (ev.receipt) cloudSync.enqueueBankClaim(ev.receipt)
    if (section === 'vault') showVault()
  } else if (ev.type === 'hold-damaged') {
    hud?.notice(`HULL IMPACT · -${ev.lostG} UNBANKED G LOST`, 3200)
  }
}
let arrivedWaypointThisFrame = false

function onMissionEvent(ev) {
  if (!ev) return
  if (ev.kind === 'echo-toggle') {
    if (!mission.finaleActive) audio.cue('echo-scan', { active: Boolean(ev.payload?.active) })
  } else if (ev.kind === 'echo-sample') {
    if (ev.payload?.bearingIndex === 0) {
      audio.cue('echo-lock')
      hud?.notice('Bearing #1 recorded — move laterally ≥ 350 m', 3400)
    }
  } else if (ev.kind === 'echo-fix') {
    audio.cue('echo-fix')
    hud?.notice('Signal triangulated — fly within 180 m to inspect', 3600)
    checkpointSave('echo-fix').catch(() => {})
  } else if (ev.kind === 'echo-recorded') {
    audio.cue('echo-recorded')
    hud?.notice(`${ev.payload?.siteName || 'Echo'} record captured — return to station to file`, 3800)
    checkpointSave('echo-recorded').catch(() => {})
  } else if (ev.kind === 'echo-filed') {
    const deltaCopy = ev.payload?.delta ? WORLD_DELTA_COPY[ev.payload.delta] : null
    const msg = deltaCopy ? `Filed · ${deltaCopy.notice}` : `${ev.payload?.siteName || 'Discovery'} filed — world updated`
    audio.cue('echo-filed', { caption: msg })
    hud?.notice(msg, 4800)
  } else if (ev.kind === 'echo-finale') {
    if (ev.payload?.completed) {
      audio.cue('echo-finale', { tier: ev.payload.tier })
      const msg = ev.payload.tier === 'alternate'
        ? (ev.payload.replay ? 'Full constellation replay projected' : 'All nine paths aligned · Full constellation ribbon projected')
        : (ev.payload.replay ? 'Constellation replay projected' : 'Constellation aligned · Flight ribbon projected')
      hud?.notice(msg, 5200)
    } else if (ev.payload?.available) {
      audio.cue('echo-ready')
      hud?.notice(ev.payload.tier === 'alternate'
        ? 'All nine records filed — return to Meridian for complete constellation'
        : 'Three critical paths filed — return to Meridian to align receiver', 5200)
    }
  } else if (ev.kind === 'autopilot-resumed') {
    audio.cue('autopilot-resumed')
    hud?.notice(`Arrival · ${worlds[flight.sector].name} — continuing to ${ev.payload?.name || 'target'}`, 3400)
  } else if (ev.kind === 'dock-cleared') {
    audio.cue('clearance', { caption: ev.payload?.caption || 'Station docking bay cleared.' })
  } else if (ev.kind === 'dock-assist') {
    if (ev.payload?.active) {
      audio.cue('engage', { noVoice: true, caption: 'Docking assist engaged' })
      hud?.notice('Dock assist engaged — manual input aborts')
    } else {
      audio.cue('disengage', { noVoice: true, caption: 'Docking assist disengaged' })
    }
  } else if (ev.kind === 'dock-aborted') {
    audio.cue('disengage', { noVoice: true, caption: 'Docking approach aborted' })
    hud?.notice('Dock approach aborted — manual flight')
  } else if (ev.kind === 'dock-rejected') {
    const caption = ev.payload?.caption || mission.docking.clearanceCaption || 'Docking wave-off'
    audio.cue('warning', { noVoice: true, caption })
    hud?.notice(caption, 3600)
  } else if (ev.kind === 'dock-captured') {
    audio.cue('dock')
    hud?.notice(touch.matches ? 'Docked · Use the highlighted flight action' : 'Docked — press Enter to transmit or undock', 3600)
    checkpointSave('docked').catch(() => {})
  } else if (ev.kind === 'dock-undock-start') {
    audio.cue('unclamp')
  } else if (ev.kind === 'dock-undocked') {
    audio.cue('undock')
    hud?.notice('Undocked — clear of bay')
  } else if (ev.kind === 'touchdown') {
    audio.cue('touchdown', { sinkRateMps: ev.payload?.sinkRateMps })
    const rimState = mission.echo.getSiteState('umbra.rim')?.state
    const needRimScan = ev.payload?.padId === 'rim-pad' && rimState !== 'recorded' && rimState !== 'filed'
    hud?.notice(needRimScan ? 'Rim Observatory · Keep Echo active for 2 s to record' : 'Nacre touchdown locked', 3600)
    checkpointSave('nacre-touchdown').catch(() => {})
  } else if (ev.kind === 'liftoff') {
    audio.cue('liftoff')
    hud?.notice('Liftoff — ascending to Nacre orbit')
  }
}

mission = new MissionBridge({ onEvent: onMissionEvent })

function notifySave(text) {
  journalNotice = text
  if (section === 'journal') showJournal()
  else hud?.notice(text)
}

function restoreCheckpoint(state) {
  const time = state.worldTick * clock.dt
  mission.hydrateVoyage(state, flight, time)
  clock.simTime = time
  clock.totalTicks = state.worldTick
  clock.snap()
  audio.setSector(flight.sector)
  scene?.rig?.reset?.()
  missionSnapshot = null
  saveStatus.revision = voyageStore.getKnownRevision(slot)
}

async function initPersistence() {
  try {
    const { mode, reason } = await voyageStore.init()
    saveStatus = { mode, revision: 0, reason }
    const rec = await voyageStore.recover(slot)
    if (rec.state) {
      restoreCheckpoint(rec.state)
      journalNotice = rec.recovered ? 'Recovered an earlier valid checkpoint' : 'Checkpoint restored'
    }
  } catch {
    journalNotice = 'Recovery failed. Export your flight before reloading.'
  }
}

// Serialize overlapping checkpoints. Only advance the expected revision after readback.
function queueSave(operation) {
  const result = pendingSave.then(operation)
  pendingSave = result.catch(() => {})
  return result
}

function checkpointSave(reason = 'manual') {
  return queueSave(async () => {
    try {
      const data = mission.serializeVoyage(flight)
      const res = await voyageStore.save(slot, data, { expectedRevision: saveStatus.revision })
      saveStatus.revision = res.revision
      if (reason === 'manual') notifySave(saveStatus.mode === 'durable'
        ? 'Checkpoint saved · Rev ' + res.revision
        : 'Checkpoint in memory · Export JSON to keep it')
      return true
    } catch (err) {
      notifySave('Checkpoint failed · ' + (err.code || 'Storage unavailable') + ' · Export JSON')
      return false
    }
  })
}

let arrivalSaveTimer = 0
function scheduleArrivalCheckpoint() {
  clearTimeout(arrivalSaveTimer)
  arrivalSaveTimer = setTimeout(() => {
    arrivalSaveTimer = 0
    if (!tour) checkpointSave('arrival').catch(() => {})
  }, 180)
}

const frameBudget = createFrameBudget()
const intervalRing = []
let telemetryDue = 0

function holdAdaptiveScale(ms = 1200) {
  frameBudget.hold(performance.now(), ms)
  intervalRing.length = 0
}

let pendingTouchQuality = null
let touchHotSince = 0
function updateDynamicResolution(frameMs, now, touchActive = false) {
  if (showTelemetry) {
    intervalRing.push(frameMs)
    if (intervalRing.length > 90) intervalRing.shift()
  }
  if (!settings.state.autoScale || flight.jump > 0) return
  if (touch.matches && !touchActive && pendingTouchQuality !== null) {
    const deferred = pendingTouchQuality
    pendingTouchQuality = null
    touchHotSince = 0
    if (deferred !== scene.quality) {
      scene.quality = deferred
      scene.resize()
      holdAdaptiveScale(1800)
      return
    }
  }
  const next = frameBudget.sample(frameMs, now, scene, touch.matches)
  if (next === scene.quality) return
  // Never reallocate the WebGL MSAA backing buffer upward mid-touch maneuver (eliminates steering/throttle hitches).
  if (touch.matches && touchActive && next > scene.quality) return
  // Also defer downward resizes while thumbs are steering/throttling unless thermal pressure persists > 2.6s.
  if (touch.matches && touchActive && next < scene.quality) {
    if (!touchHotSince) touchHotSince = now
    pendingTouchQuality = next
    if (now - touchHotSince < 2600) return
    pendingTouchQuality = null
    touchHotSince = 0
  }
  scene.quality = next
  scene.resize()
}

// Persistent zero-allocation scratch records for the 60-120 Hz render loop.
const _renderMission = {}
const _audioOpts = {
  cockpit: false, craft: null, thrusterTier: 0, sector: 0,
  echoSignal: 0, echoPan: 0, proximity: 0, airbrake: 0, speedMps: 0,
  depleted: false, atmoIntensity: 0, echoActive: false, docked: false,
  landed: false, nacreAglM: undefined, nacreDust: 0, nacreInWell: false,
  nacreGearDeploy: 0, rcs: null
}
function onSimTick(simDt, simT, cmd) {
  missionSnapshot = mission.tick(simDt, flight, cmd, DEFAULT_ROCK_CATALOG, simT, Boolean(tour))
  const activeSt = getStationForSector(flight.sector)
  gcoinSnapshot = gcoin.tick(
    simDt,
    simT,
    flight.sector,
    flight.pos,
    flight.speed,
    activeSt?.pos || null,
    missionSnapshot?.docking?.state === 'docked',
    onGCoinEvent,
    flight.craft
  )
}

function updateTelemetryOverlay(now) {
  if (!showTelemetry || !telemetryEl || !scene || now < telemetryDue) return
  telemetryDue = now + 250
  const stats = scene.stats()
  const sorted = [...intervalRing].sort((a, b) => a - b)
  const p50 = sorted.length ? sorted[Math.floor(sorted.length * 0.5)] : 16.7
  const p95 = sorted.length ? sorted[Math.ceil(sorted.length * 0.95) - 1] : 16.7
  const p99 = sorted.length ? sorted[Math.ceil(sorted.length * 0.99) - 1] : 16.7
  const avg = sorted.length ? sorted.reduce((s, x) => s + x, 0) / sorted.length : 16.7
  const fps = avg > 0 ? 1000 / avg : 60
  telemetryEl.textContent =
    `FPS ${fps.toFixed(1)} | p50 ${p50.toFixed(1)}ms | p95 ${p95.toFixed(1)}ms | p99 ${p99.toFixed(1)}ms | ${stats.width}x${stats.height} | ${stats.tier} | calls ${stats.calls} | tris ${stats.triangles} | tick ${clock.totalTicks}`
}

// B04: Isolated J tour preserves and restores the pilot's active voyage state.
function stopTour(restoreVoyage = true) {
  if (!tour) return
  document.body.classList.remove('touring')
  $('#tour').hidden = true
  const saved = tour
  tour = null
  scene.view = saved.view
  scene.orbitX = 0
  scene.orbitY = 0
  if (restoreVoyage && saved.voyage) {
    flight.restoreState(saved.voyage)
    scene.rig?.reset?.()
    clock.snap()
  } else if (flight.auto) {
    flight.autopilot(false)
    flight.throttle = 0
  }
  holdAdaptiveScale(1200)
}

function startTour() {
  menu(null)
  if (scene.photoMode) {
    scene.photoMode = false
    document.body.classList.remove('photo')
  }
  const voyage = flight.cloneState()
  tour = {
    voyage,
    end: flight.jumps + 3,
    view: scene.view,
    start: clock.simTime,
    launched: false
  }
  scene.view = 0
  document.body.classList.add('touring')
  $('#tour').hidden = false
  if (flight.auto) flight.autopilot(false)
  flight.throttle = 0
  flight.select(0)
  clock.snap()
}

function directTour(dt, arrived) {
  if (arrived) {
    if (flight.jumps === tour.end) {
      stopTour(true)
      hud.notice('Tour complete  ·  ' + worlds[flight.sector].name)
      return
    }
    tour.launched = false
    tour.start = clock.simTime
  }
  const t = clock.simTime - tour.start
  if (t > 2.5 && !tour.launched && !flight.jump) {
    flight.autopilot(true)
    tour.launched = true
  }
  const arc = Math.sin(clamp(t / 10.7) * Math.PI) ** 2 * clamp((flight.distance - 1400) / 2100)
  const direction = [0.64, 0.83, -0.78][flight.sector] ?? 0.64
  scene.orbitX = damp(scene.orbitX, direction * arc, 3, dt)
  scene.orbitY = damp(scene.orbitY, ([-0.11, 0.18, 0.14][flight.sector] ?? 0) * arc, 3, dt)
  const title = $('#tour strong')
  if (title.textContent !== worlds[flight.sector].name) title.textContent = worlds[flight.sector].name
  $('#tour>div').style.opacity = t < 4.1 && !flight.jump ? 1 : 0
}

function wake() {
  if (sound && !audio.enabled) audio.setEnabled(true)
}

function setIcon(actionName, icon, title) {
  const btn = $('nav [data-action="' + actionName + '"]')
  if (!btn) return
  btn.firstElementChild.firstElementChild.setAttribute('href', '#' + icon)
  btn.title = title
  btn.setAttribute('aria-label', title)
}

function menuButton(task, name, extra = '') {
  if (touch.matches && ['map','journal','controls','reset','tour'].includes(task)) extra = ''
  return '<button class="item" data-action="' + task + '"><span>' + name + '</span>' + (extra ? '<span>' + extra + '</span>' : icons.next) + '</button>'
}

function primary(task, name) {
  return '<button class="primary" data-action="' + task + '">' + name + icons.next + '</button>'
}

function disposeHolomap() {
  if (activeHolomap) {
    try { activeHolomap.dispose() } catch {}
    activeHolomap = null
  }
}

function showMap() {
  disposeHolomap()
  const gates = flight.gates
  const a = worlds[flight.dest(0)]
  const b = worlds[flight.dest(1)]
  sheet.innerHTML =
    '<div class="holomap-wrap" id="holoStage"></div>' +
    '<div class="quick-routes">' +
      `<button data-action="route0" class="${chosen === 0 ? 'selected' : ''}"><span>${a.gate} Gate</span><span>${distanceText(gates[0].pos.distanceTo(flight.pos))}</span></button>` +
      `<button data-action="route1" class="${chosen === 1 ? 'selected' : ''}"><span>${b.gate} Gate</span><span>${distanceText(gates[1].pos.distanceTo(flight.pos))}</span></button>` +
    '</div>' +
    menuButton('tour', 'Launch cinematic orbital tour', 'J') +
    (touch.matches
      ? '<p class="help">Tap a destination to set a target or engage autopilot. Drag to orbit. Pinch to zoom or slide two fingers to pan.</p>'
      : '<p class="help">Select a destination, then set your target or engage autopilot. Drag to orbit and scroll to zoom.</p>')

  const stage = $('#holoStage')
  if (stage) {
    activeHolomap = createHolomap(stage, {
      graph: WORLD_GRAPH,
      touch: touch.matches,
      initialTab: flight.sectorInfo.id,
      initialSector: flight.sector,
      reducedMotion: settings.state.reducedMotion,
      initialTargetId: mission.pendingAutopilot?.targetId || missionSnapshot?.waypoint?.id || flight.gate.id,
      onAbortRoute: () => action('cancel-route'),
      onSelect: target => {
        const idx = gates.findIndex(g => g.id === target.id)
        if (idx >= 0) chosen = idx
        sheet.querySelectorAll('.quick-routes button').forEach((btn, i) => btn.classList.toggle('selected', i === idx))
      },
      onConfirm: target => {
        const idx = target.sectorIndex === flight.sector
          ? gates.findIndex(g => g.id === target.id)
          : gates.findIndex((_, i) => flight.dest(i) === target.sectorIndex)
        if (idx >= 0) {
          chosen = idx
          return action('plot')
        }
        action('track:' + target.id)
      },
      onAutopilot: target => {
        const gIdx = gates.findIndex(g => g.id === target.id)
        if (gIdx >= 0) {
          mission.clearPendingAutopilot()
          chosen = gIdx
          action('go')
        } else if (target.kind === 'gate' && target.sectorIndex !== flight.sector) {
          action('jump-sector:' + target.sectorIndex)
        } else {
          const plan = mission.planAutopilot(flight, target.id, clock.simTime)
          menu(null)
          if (plan.ok && plan.mode === 'direct') {
            hud.notice('Autopilot · ' + plan.goal.name)
          } else if (plan.ok && plan.mode === 'cross-sector') {
            hud.notice(`Autopilot · ${worlds[plan.goal.sectorIndex].name} → ${plan.goal.name}`, 3600)
          } else {
            mission.trackEntityById(target.id, clock.simTime)
            hud.notice('Tracking · ' + target.name)
          }
        }
      }
    })
    activeHolomap.update(mission.toHolomapSnapshot(clock.renderPose, clock.simTime))
  }
}

function showJournal() {
  disposeHolomap()
  sheet.innerHTML = renderJournalHTML(mission.toJournalProps(saveStatus, flight.sector), touch.matches)
  if (journalNotice) {
    const line = document.createElement('strong')
    line.setAttribute('role', 'status')
    line.textContent = journalNotice
    sheet.querySelector('.j-save-meta')?.append(line)
  }
}

function showControls() {
  disposeHolomap()
  if (touch.matches) {
    sheet.innerHTML = `<div class="touch-guide">
      <h2>Left thumb · Steer</h2><p>Touch anywhere on the left pad to set your center. Slide to pitch and turn. Small movements give finer control. Lift to steady your aim.</p>
      <h2>Right thumb · Power and roll</h2><p>Hold + to accelerate or − to slow down and reverse. Slide the grip for finer adjustments. Release to keep your speed setting. Use the separate roll bar to bank. Hold Boost for a burst or Brake to stop.</p>
      <h2>Navigate</h2><p>Tap a gate to engage autopilot. Choose a station in the journal and tap Fly to Dock. Follow the highlighted action when you arrive.</p>
      <h2>Explore</h2><p>Tap Camera to change views. Use Echo to find signals. Open the hangar to change ships.</p>
      </div>` + primary('return', 'Resume flight')
    return
  }
  const entries = [
    ['Throttle / Reverse', 'W S'],
    ['Turn / Pitch / Roll', 'A D ↑ ↓ Q E'],
    ['6-DOF RCS Strafe & Hover', 'U O I K'],
    ['Flight Assist / Match Velocity', 'Z B'],
    ['Echo Survey / Context Action', 'X Enter'],
    ['Searchlight / Landing Gear', 'L Y'],
    ['Boost / Brake', 'Shift Space'],
    ['Autopilot / Next Gate', 'F T'],
    ['3D Star Map / Journal', 'M Tab'],
    ['Camera / Photo Mode / Tour', 'C N J'],
    ['Pause / Audio / Fullscreen / Reset', 'P V G R']
  ]
  sheet.innerHTML =
    entries.map(([desc, key]) => '<div class="info"><span>' + desc + '</span><span>' + key.split(' ').map(k => '<kbd>' + k + '</kbd>').join('') + '</span></div>').join('') +
    '<p class="help">Press X for Echo cyberspace survey, Enter near stations or Nacre for contextual clearance/docking/landing assist, and Z for Newtonian drift. Gamepad controls work automatically.</p>' +
    primary('return', 'Resume flight')
}

function showMixer() {
  const labels = { music: 'Score', alerts: 'Voice & alerts', engine: 'Engines', foley: 'Mechanics', echo: 'Echo', ui: 'Interface' }
  sheet.innerHTML = '<div class="mix">' + Object.entries(labels).map(([bus,label]) => {
    const percent = Math.round(100 * settings.state.volumes[bus])
    return `<label><span>${label}</span><input type="range" min="0" max="100" value="${percent}" data-bus="${bus}" aria-label="${label}"><output>${percent}%</output></label>`
  }).join('') + '</div>' + menuButton('mix-reset', 'Restore mix defaults') + primary('mix-back', 'Back to flight settings')
}

sheet.addEventListener('input', event => {
  const bus = event.target.dataset.bus
  if (!Object.hasOwn(settings.state.volumes, bus)) return
  const volume = Number(event.target.value) / 100
  settings.state.volumes[bus] = audio.setBusVolume(bus, volume)
  event.target.nextElementSibling.textContent = event.target.value + '%'
  settings.save()
})

function showVault() {
  disposeHolomap()
  const st = gcoin.state
  const canBank = gcoinSnapshot?.canBankAtStation && st.unbankedG > 0
  const upgHtml = GCOIN_UPGRADES.map(u => {
    const lv = st.upgrades[u.id] || 0
    const cost = getUpgradeCost(u.id, lv)
    const disabled = cost === null || st.bankedG < cost
    const btnLabel = cost === null ? 'MAXED' : `${cost} G · LV ${lv + 1}`
    return `<div class="gc-upg"><div><h3>${u.name} <small style="color:#73e7ff;font-family:Mono">LV ${lv}/${u.maxLevel}</small></h3><p>${u.desc}</p></div><button data-action="buy-upg:${u.id}" ${disabled ? 'disabled' : ''}>${btnLabel}</button></div>`
  }).join('')
  const station = getStationForSector(flight.sector)
  const latest = st.receipts.slice(-3).reverse().map(r =>
    `<div><b>+${Number(r.bankedG).toLocaleString('en-US')} G</b> · ${r.checkpoints?.length || 0} beacons · ${Number(r.elapsedSec)} s</div>`
  ).join('')
  const action = canBank ? primary('bank-gcoin',`Secure ${st.unbankedG.toLocaleString('en-US')} G`)
    : st.unbankedG && station ? primary('fly:'+station.id,'Fly to '+station.name) : ''
  sheet.innerHTML =
    `<div class="gc-vault-stats">
      <div class="gc-stat"><small>VAULT</small><strong>${st.bankedG.toLocaleString('en-US')} G</strong></div>
      <div class="gc-stat"><small>ABOARD</small><strong>${st.unbankedG.toLocaleString('en-US')} G</strong></div>
      <div class="gc-stat"><small>NEXT PICKUP</small><strong>${Number(st.multiplier.toFixed(2))}×</strong></div>
    </div>
    <p class="gc-guide">${(() => {
      const hz = getSectorHazardProfile(flight.sector)
      const hazardNote = hz.rewardMult > 1 ? ` ${hz.label}: +${Math.round((hz.rewardMult - 1) * 100)}% extraction bonus, higher impact stakes.` : ''
      return (st.unbankedG ? 'Secure your cargo within 1.2 km of a station. Hard impacts can cost you coins.' : 'Follow the gold diamonds on radar. Stay near a seal until the transfer completes. Dock to bank your haul.') + hazardNote
    })()}</p>` +
    action +
    `<div class="pause-sec">Ship upgrades</div>
    <div class="gc-upg-list">${upgHtml}</div>
    <div class="gc-receipts">Recent deposits${latest || '<div>No deposits yet</div>'}</div>` +
    (cloudSync.enabled ? (() => {
      const cs = cloudSync.getStatus()
      const label = cs.syncing
        ? 'Syncing ledger…'
        : cs.pendingCount > 0
          ? `${cs.pendingCount} pending sync`
          : cs.lastSyncedAt
            ? 'Cloud ledger synced'
            : 'Cloud ledger ready'
      return `<div class="gc-upg"><div><h3>Cloud Ledger</h3><p>${escapeHtml(label)}</p></div><button data-action="sync-vault" ${cs.syncing ? 'disabled' : ''}>${cs.syncing ? 'SYNCING' : 'SYNC NOW'}</button></div>`
    })() : '') +
    (action ? '' : primary('return','Resume flight'))
}
function showPause() {
  disposeHolomap()
  const tierShort = { compat: 'Compat', balanced: 'Balanced', ultra: 'Ultra' }[settings.state.graphicsTier] || 'Compat'
  const scoreShort = settings.state.musicMode === 'synthwave' ? 'Electro-Wave' : settings.state.musicMode === 'ambient' ? 'Ambient' : 'Off'
  sheet.innerHTML =
    primary('return', 'Resume flight') +
    '<div class="pause-grid">' +
      '<div class="pause-sec">Navigation &amp; Flight</div>' +
      menuButton('fleet', 'Fleet hangar', flight.craft.name + (touch.matches ? '' : ' · F2')) +
      menuButton('map', '3D Star chart', 'M') +
      menuButton('journal', 'Expedition journal', 'Tab') +
      menuButton('vault', 'G Coin Vault', gcoin.state.bankedG.toLocaleString('en-US') + ' G') +
      menuButton('controls', 'Flight controls', 'H') +
      menuButton('assist', 'Flight assist', flight.assist ? 'Coupled' : 'Drift') +
      (touch.matches ? menuButton('touch-light', 'Toggle searchlight') + menuButton('touch-gear', 'Toggle landing gear') : '') +
      '<div class="pause-sec">Audio &amp; Avionics Voice</div>' +
      menuButton('musicMode', 'Score', scoreShort) +
      menuButton('voiceToggle', 'Flight voice', settings.state.voiceComms ? 'ARIA-07' : 'Off') +
      menuButton('audio', 'Master sound', sound ? 'On' : 'Muted') +
      menuButton('monoToggle', 'Mono mix', settings.state.monoAudio ? 'On' : 'Off') +
      '<button class="item span-2" data-action="mixer"><span>Audio mixer</span><span>6 channels</span></button>' +
      '<div class="pause-sec">Display &amp; Accessibility</div>' +
      menuButton('quality', 'Graphics', tierShort) +
      menuButton('autoScale', 'Resolution', settings.state.autoScale ? 'Adaptive' : 'Fixed') +
      menuButton('captionsToggle', 'Captions', settings.state.captions ? 'On' : 'Off') +
      menuButton('motion', 'Reduced motion', settings.state.reducedMotion ? 'On' : 'Off') +
      menuButton('highContrast', 'High contrast', settings.state.highContrast ? 'On' : 'Off') +
      menuButton('largeType', 'Large type', settings.state.largeType ? 'On' : 'Off') +
      menuButton('telemetry', 'Perf HUD', showTelemetry ? 'On' : 'Off') +
      menuButton('reset', 'Reset ship', 'R') +
    '</div>' +
    '<div class="credits">ARCLIGHT ' + designation(flight.craft) + ' &nbsp; / &nbsp; ' + flight.jumps + ' transit' + (flight.jumps === 1 ? '' : 's') +
    ' · Planet maps adapted from <a target="_blank" rel="noopener" href="https://www.solarsystemscope.com/textures/">Solar System Scope</a> (<a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>)</div>'
}

let closeHangar = null
function mountAirframe(next) {
  const changed = next !== scene.activeShip
  if (!scene.mountCraft(next)) return
  flight.craft = next.craft
  audio.setCraft(next.craft)
  const saved = rememberCraft(next.craft)
  menu(null)
  if (changed) {
    scene.rig.reset()
    scene.view = 0
    audio.cue('select')
    hud.notice(next.craft.name + '  ·  ' + (saved ? 'Flight ready' : 'Session only'))
  }
}
function menu(name) {
  closeHangar?.()
  closeHangar = null
  dialog.classList.toggle('hangar',name === 'fleet')
  inputCtrl?.release()
  disposeHolomap()
  section = name
  dialog.classList.toggle('wide', name === 'map' || name === 'journal')
  if (!name) {
    if (dialog.open) dialog.close()
    document.activeElement?.blur()
    lastNow = 0
    holdAdaptiveScale()
    return
  }
  chosen = flight.targetIndex
  $('#dialogTitle').textContent = ({
    fleet: 'Fleet hangar',
    pause: 'Flight paused',
    mixer: 'Audio mixer',
    map: '3D Star chart',
    journal: 'Expedition journal',
    controls: 'Flight controls',
    vault: 'G Coin Vault'
  })[name]
  $('#eyebrow').textContent = name === 'fleet' ? 'Active  /  ' + flight.craft.name : name === 'map' || name === 'journal' ? worlds[flight.sector].name : 'Arclight   /   ' + designation(flight.craft)
  if (name === 'map') showMap()
  if (name === 'journal') showJournal()
  if (name === 'pause') showPause()
  if (name === 'mixer') showMixer()
  if (name === 'controls') showControls()
  if (name === 'vault') showVault()
  if (name === 'fleet') closeHangar = openHangar(sheet, scene, gcoin.state.upgrades, mountAirframe)
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
}

async function exportVoyageFile() {
  try {
    await pendingSave
    const data = mission.serializeVoyage(flight)
    data.revision = saveStatus.revision
    const { json: jsonText } = await voyageStore.exportSnapshot(data)
    const blob = new Blob([jsonText], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `arclight-voyage-rev${saveStatus.revision}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    notifySave('Voyage exported · ' + a.download)
  } catch (err) {
    notifySave('Export failed · ' + (err.code || err.message))
  }
}

function action(name) {
  if (!scene) return
  if (name !== 'audio' && name !== 'telemetry') wake()
  if (name.startsWith('track:')) {
    const id = name.slice(6)
    const wp = mission.trackEntityById(id, clock.simTime)
    menu(null)
    if (wp) hud.notice('Tracking  ·  ' + wp.name)
    return
  }
  if (name.startsWith('fly:')) {
    const id = name.slice(4)
    const plan = mission.planAutopilot(flight, id, clock.simTime)
    menu(null)
    if (plan.ok && plan.mode === 'direct') {
      hud.notice('Autopilot · ' + plan.goal.name)
    } else if (plan.ok && plan.mode === 'cross-sector') {
      hud.notice(`Autopilot · ${worlds[plan.goal.sectorIndex].name} → ${plan.goal.name}`)
    }
    return
  }
  if (name === 'fleet') {
    if (flight.jump || tour) {
      if (section) menu(null)
      hud.notice('Hangar available after transit or tour')
      return
    }
    audio.cue('click')
    return menu(section === 'fleet' ? null : 'fleet')
  }
  if (name === 'vault') {
    menu(section === 'vault' ? null : 'vault')
    return
  }
  if (name === 'bank-gcoin') {
    const activeSt = getStationForSector(flight.sector)
    if (gcoinSnapshot?.canBankAtStation && gcoin.state.unbankedG > 0) {
      gcoin.bankUnbanked(clock.simTime, activeSt?.id || 'relay', onGCoinEvent)
      if (section === 'vault') showVault()
    } else {
      hud.notice('Approach Meridian, Spindle, or Cairn Station (< 1.2 km) to bank unbanked G Coin')
    }
    return
  }
  if (name === 'sync-vault') {
    if (cloudSync.enabled) {
      cloudSync.flush({ force: true }).then(r => {
        hud.notice(r.ok ? 'Vault ledger synced' : 'Offline — changes queued locally')
        if (section === 'vault') showVault()
      })
    }
    return
  }
  if (name.startsWith('buy-upg:')) {
    const id = name.slice(8)
    const res = gcoin.buyUpgrade(id)
    if (res.ok) {
      saveGCoinToStorage(gcoin.serialize())
      if (res.nonce) {
        cloudSync.enqueueUpgradeSpend({ pilotId: gcoin.state.pilotId, upgradeId: id, expectedLevel: res.level, nonce: res.nonce })
      }
      pulseGCoinHud()
      hud.notice('Upgrade installed · LV ' + res.level)
      if (section === 'vault') showVault()
    } else {
      hud.notice(res.reason)
    }
    return
  }
  if (name === 'save-now') {
    checkpointSave('manual')
    return
  }
  if (name === 'save-export') {
    exportVoyageFile()
    return
  }
  if (name === 'save-import') {
    importInput?.click()
    return
  }
  if (name === 'cancel-route') {
    mission.clearPendingAutopilot()
    if (flight.auto) flight.autopilot(false)
    missionSnapshot = mission.tick(0, flight, {}, DEFAULT_ROCK_CATALOG, clock.simTime, Boolean(tour))
    if (section === 'journal') showJournal()
    else if (section === 'map' && activeHolomap) {
      activeHolomap.update(mission.toHolomapSnapshot(clock.renderPose, clock.simTime))
    }
    hud.notice('Route cancelled')
    return
  }
  if (name === 'finale') {
    const ready = mission.getContextAction(flight, clock.simTime)?.id === 'finale'
    menu(null)
    if (ready) action('context')
    else if (mission.finaleActive) hud.notice('Constellation replay active')
    else {
      const plan = mission.planAutopilot(flight, 'kepler.meridian', clock.simTime)
      if (plan.ok && plan.mode === 'cross-sector') {
        hud.notice('Autopilot · Kepler → Meridian Station (dock to align)', 3800)
      } else if (plan.ok) {
        hud.notice('Autopilot · Meridian Station (dock to align)', 3600)
      } else {
        mission.trackEntityById('kepler.meridian', clock.simTime)
        hud.notice('Meridian selected · Dock to align constellation', 3600)
      }
    }
    return
  }
  if (name === 'telemetry') {
    showTelemetry = !showTelemetry
    if (telemetryEl) telemetryEl.hidden = !showTelemetry
    audio.cue('click')
    if (section === 'pause') showPause()
    return
  }
  if (name === 'track-station') {
    if (section || tour || flight.jump) return
    const st = getStationForSector(flight.sector)
    if (st) {
      const wp = mission.trackEntityById(st.id, clock.simTime)
      audio.cue('select')
      missionSnapshot = mission.tick(0, flight, {}, DEFAULT_ROCK_CATALOG, clock.simTime, Boolean(tour))
      if (wp) hud.notice('Station locked  ·  ' + wp.name)
    }
    return
  }
  if (name.startsWith('jump-sector:')) {
    const destIdx = Number(name.slice(12))
    const routeIdx = flight.gates.findIndex((g, idx) => flight.dest(idx) === destIdx)
    if (routeIdx >= 0) {
      mission.clearPendingAutopilot()
      chosen = routeIdx
      mission.trackEntityById(null)
      if (flight.auto) flight.autopilot(false, { silent: true })
      flight.select(routeIdx)
      menu(null)
      flight.autopilot(true)
      hud.notice('Autopilot  ·  ' + worlds[destIdx].gate + ' Gate')
    }
    return
  }
  if (name === 'echo') {
    if (section || tour || flight.jump) return
    const on = mission.toggleEcho()
    missionSnapshot = mission.tick(0, flight, {}, DEFAULT_ROCK_CATALOG, clock.simTime, Boolean(tour))
    hud.notice(on ? 'Echo cyberspace  ·  Active' : 'Echo cyberspace  ·  Standby')
    return
  }
  if (name === 'context') {
    if (section || tour || flight.jump) return
    const res = mission.executeContextAction(flight, clock.simTime)
    missionSnapshot = mission.tick(0, flight, {}, DEFAULT_ROCK_CATALOG, clock.simTime, Boolean(tour))
    if (res?.id === 'transmit' && res.saveNeeded) checkpointSave('echo-filed').catch(() => {})
    if (res?.id === 'finale' && res.saveNeeded) checkpointSave('finale').catch(() => {})
    if (res && res.result && !res.result.ok && (res.result.caption || res.result.reason)) {
      hud.notice(res.result.caption || res.result.reason)
    }
    return
  }
  if (name === 'headlight') {
    if (section || flight.jump) return
    const on = mission.toggleHeadlight()
    audio.cue('click')
    hud.notice(on ? 'Searchlight  ·  On' : 'Searchlight  ·  Auto')
    return
  }
  if (name === 'touch-light' || name === 'touch-gear') {
    menu(null)
    return action(name === 'touch-light' ? 'headlight' : 'gear')
  }
  if (name === 'gear') {
    if (section || flight.jump) return
    const wasDeployed = (mission.lastNacreSnap?.gearDeploy ?? 0) > 0.5
    const on = mission.toggleGear()
    if (mission.lastNacreSnap?.landed && on && wasDeployed) {
      audio.cue('click')
      hud.notice('Landing gear locked on surface')
      return
    }
    audio.cue('gear', { deployed: on })
    audio.announce(on ? 'gear-down' : 'gear-up')
    hud.notice(on ? 'Landing gear  ·  Deployed' : 'Landing gear  ·  Retracted')
    return
  }
  if (name === 'photo') {
    if (section || tour || flight.jump) return
    scene.photoMode = !scene.photoMode
    document.body.classList.toggle('photo', scene.photoMode)
    audio.cue('click')
    if (!scene.photoMode) hud.notice('HUD restored')
    return
  }
  if (name === 'audio') {
    sound = !sound
    audio.setEnabled(sound)
    if (sound) audio.cue('click')
    setIcon(name, sound ? 'speaker' : 'mute', sound ? 'Mute sound (V)' : 'Enable sound (V)')
    if (section === 'pause') showPause()
    return
  }
  if (name === 'full') {
    const request = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()
    request?.catch(() => hud.notice('Fullscreen unavailable'))
    return
  }
  if (name === 'motion') {
    settings.set('reducedMotion', !settings.state.reducedMotion)
    scene.reducedMotion = settings.state.reducedMotion
    audio.cue('click')
    if (section === 'pause') showPause()
    return
  }
  if (name === 'largeType') {
    settings.set('largeType', !settings.state.largeType)
    audio.cue('click')
    if (section === 'pause') showPause()
    return
  }
  if (name === 'highContrast') {
    settings.set('highContrast', !settings.state.highContrast)
    audio.cue('click')
    if (section === 'pause') showPause()
    return
  }
  if (name === 'captionsToggle') {
    settings.set('captions', !settings.state.captions)
    if (!settings.state.captions) captions.clear()
    audio.cue('click')
    if (section === 'pause') showPause()
    return
  }
  if (name === 'mixer') return menu('mixer')
  if (name === 'mix-back') return menu('pause')
  if (name === 'mix-reset') {
    for (const [bus, level] of Object.entries(DEFAULT_SETTINGS.volumes)) {
      settings.state.volumes[bus] = audio.setBusVolume(bus, level)
    }
    settings.save()
    return showMixer()
  }
  if (name === 'autoScale') {
    settings.set('autoScale', !settings.state.autoScale)
    holdAdaptiveScale()
    scene.quality = 1
    scene.resize()
    return showPause()
  }
  if (name === 'musicMode') {
    const order = ['synthwave', 'ambient', 'off']
    const next = order[(order.indexOf(settings.state.musicMode) + 1) % order.length]
    settings.set('musicMode', next)
    audio.setMusicMode(next)
    audio.cue('click')
    if (section === 'pause') showPause()
    return
  }
  if (name === 'voiceToggle') {
    settings.set('voiceComms', !settings.state.voiceComms)
    audio.setVoiceEnabled(settings.state.voiceComms)
  audio.setCraft(flight.craft)
    audio.cue('click')
    if (settings.state.voiceComms) audio.announce('online', { force: true })
    if (section === 'pause') showPause()
    return
  }
  if (name === 'monoToggle') {
    settings.set('monoAudio', !settings.state.monoAudio)
    audio.setMono(settings.state.monoAudio)
    audio.cue('click')
    if (section === 'pause') showPause()
    return
  }
  if (name === 'assist') {
    if (flight.jump) return
    flight.setAssist(!flight.assist)
    audio.cue('click')
    audio.announce(flight.assist ? 'assist-on' : 'assist-off', { force: Boolean(section) })
    if (section === 'pause') showPause()
    else hud.notice(flight.assist ? 'Flight assist  ·  Coupled' : 'Flight assist  ·  Inertial drift')
    return
  }
  if (name === 'tour') {
    if (tour) stopTour(true)
    else if (!flight.jump) startTour()
    return
  }
  if (tour && ['pilot', 'cycle', 'controls', 'map', 'journal', 'reset', 'view'].includes(name)) {
    stopTour(true)
    if (name === 'pilot') return
  }
  if (name === 'pause' || name === 'controls' || name === 'map' || name === 'journal') {
    if (flight.jump && name !== 'pause') return
    audio.cue('click')
    return menu(section === name ? null : name)
  }
  if (name === 'return') {
    audio.cue('click')
    return menu(null)
  }
  if (name === 'quality') {
    const idx = (tiers.indexOf(settings.state.graphicsTier) + 1) % tiers.length
    const nextTier = tiers[idx]
    settings.set('graphicsTier', nextTier)
    scene.quality = 1
    holdAdaptiveScale()
    scene.setTier(nextTier)
    showPause()
    audio.cue('click')
    return
  }
  if (name === 'reset') {
    mission.clearPendingAutopilot()
    mission.finaleActive = false
    mission.finaleReplay = null
    flight.reset()
    mission.docking.reset()
    mission.nacre.reset()
    clock.snap()
    scene.rig.reset()
    menu(null)
    audio.cue('select')
    hud.notice('Position reset')
    return
  }
  if (flight.jump) return
  if (name === 'route0' || name === 'route1') {
    chosen = Number(name.slice(-1))
    sheet.querySelectorAll('.quick-routes button').forEach((btn, idx) => btn.classList.toggle('selected', idx === chosen))
    if (activeHolomap && flight.gates[chosen]) {
      activeHolomap.setTab(flight.sectorInfo.id)
      activeHolomap.selectTarget(flight.gates[chosen].id, { notify: false })
    }
    audio.cue('select')
    return
  }
  if (name === 'plot' || name === 'go') {
    mission.clearPendingAutopilot()
    mission.trackEntityById(null)
    if (flight.auto) flight.autopilot(false, { silent: true })
    flight.select(chosen)
    menu(null)
    if (name === 'go') flight.autopilot(true)
    return hud.notice((name === 'go' ? 'Autopilot  ·  ' : 'Target  ·  ') + worlds[flight.dest()].gate + ' Gate')
  }
  if (section) return
  if (name === 'view') {
    scene.view = (scene.view + 1) % 3
    scene.orbitX = scene.orbitY = 0
    audio.cue('click')
    hud.notice(viewNames[scene.view])
  }
  if (name === 'pilot') {
    inputCtrl.release()
    if (flight.auto) mission.clearPendingAutopilot()
    flight.autopilot(!flight.auto)
    hud.notice(flight.auto ? 'Autopilot engaged' : 'Manual flight')
  }
  if (name === 'cycle') {
    mission.clearPendingAutopilot()
    flight.select((flight.targetIndex + 1) % flight.gates.length)
    hud.notice('Target  ·  ' + worlds[flight.dest()].gate + ' Gate')
  }
}

function scheduleNextFrame() {
  if (!scene?.isSoftwareGl) {
    requestAnimationFrame(frame)
    return
  }
  const gl = scene.renderer.getContext()
  if (!gl || typeof gl.fenceSync !== 'function') {
    setTimeout(() => requestAnimationFrame(frame), 70)
    return
  }
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
  if (!sync) {
    setTimeout(() => requestAnimationFrame(frame), 70)
    return
  }
  gl.flush()
  const poll = () => {
    const status = gl.clientWaitSync(sync, 0, 0)
    if (status === gl.TIMEOUT_EXPIRED) {
      setTimeout(poll, 25)
      return
    }
    gl.deleteSync(sync)
    setTimeout(() => requestAnimationFrame(frame), 70)
  }
  poll()
}

function frame(now) {
  const frameMs = lastNow ? Math.max(0, now - lastNow) : 0
  const elapsed = lastNow ? Math.min(0.1, frameMs * 0.001) : 0
  lastNow = now
  captions.tick()

  if (section || hidden) {
    audio.update(elapsed, 0, 0, 0, true)
    requestAnimationFrame(frame)
    return
  }

  const touchActive = inputCtrl.isTouchActive()
  if (frameMs > 0) updateDynamicResolution(frameMs, now, touchActive)

  const stepDt = touch.matches ? Math.min(0.05, elapsed) : elapsed
  const input = inputCtrl.sampleControls(stepDt)
  input.thrusterTier = gcoin.state.upgrades.thruster_overdrive || 0
  const wasAuto = flight.auto
  const wasWarp = flight.jump > 0
  arrivedWaypointThisFrame = false

  const stepInfo = clock.advance(stepDt, input, onSimTick)
  if (!missionSnapshot) {
    missionSnapshot = mission.tick(0, flight, input, DEFAULT_ROCK_CATALOG, stepInfo.simTime, Boolean(tour))
  }

  if (wasAuto && !flight.auto && !flight.jump && !arrivedWaypointThisFrame) {
    mission.clearPendingAutopilot()
    hud.notice('Manual flight')
  }
  if (!wasWarp && flight.jump) inputCtrl.release()
  if (wasWarp && !flight.jump) {
    holdAdaptiveScale(1200)
    if (!flight.autoGoal) hud.notice('Arrival  ·  ' + worlds[flight.sector].name)
    if (!tour) scheduleArrivalCheckpoint()
  }

  if (tour) {
    directTour(elapsed, wasWarp && !flight.jump)
  } else if (!inputCtrl.isLooking() && !scene.photoMode) {
    for (const k of ['orbitX', 'orbitY']) {
      scene[k] = damp(scene[k], 0, 8, elapsed)
      if (Math.abs(scene[k]) < 0.001) scene[k] = 0
    }
  }

  const pose = stepInfo.pose
  const renderMission = Object.assign(_renderMission, missionSnapshot)
  renderMission.headlight = mission.headlight
  renderMission.echoRender = mission.toEchoRenderSnapshot(pose, stepInfo.simTime)
  renderMission.gcoin = gcoinSnapshot

  const visualDt = Math.min(0.05, elapsed)
  scene.draw(stepInfo.simTime, visualDt, pose, renderMission)
  hud.draw(stepInfo.simTime, pose, renderMission)

  try {
    const proximity = pose.nearestRockDist < 85 ? clamp(1 - pose.nearestRockDist / 85) * clamp(pose.speed / 450) : 0
    _audioOpts.cockpit = scene.view === 2
    _audioOpts.craft = flight.craft
    _audioOpts.thrusterTier = gcoin.state.upgrades.thruster_overdrive || 0
    _audioOpts.sector = pose.sector
    _audioOpts.echoSignal = missionSnapshot?.echo?.active ? (missionSnapshot.echo.homingStrength || 0) : 0
    _audioOpts.echoPan = missionSnapshot?.echo?.stereoPan || 0
    _audioOpts.proximity = proximity
    _audioOpts.airbrake = pose.airbrake || 0
    _audioOpts.speedMps = pose.speed || 0
    _audioOpts.depleted = Boolean(pose.depleted)
    _audioOpts.atmoIntensity = missionSnapshot?.planet?.atmoIntensity || 0
    _audioOpts.echoActive = Boolean(missionSnapshot?.echo?.active)
    _audioOpts.docked = missionSnapshot?.docking?.state === 'docked'
    _audioOpts.landed = Boolean(missionSnapshot?.nacre?.landed)
    _audioOpts.nacreAglM = missionSnapshot?.nacre?.aglM
    _audioOpts.nacreDust = missionSnapshot?.nacre?.dustIntensity || 0
    _audioOpts.nacreInWell = Boolean(missionSnapshot?.nacre?.inGravityWell)
    _audioOpts.nacreGearDeploy = missionSnapshot?.nacre?.gearDeploy || 0
    _audioOpts.rcs = pose.rcs
    audio.update(visualDt, clamp(pose.speed / 1650), pose.boost, pose.warp, false, _audioOpts)
  } catch (err) {
    if (!frame._audioErrLogged) {
      frame._audioErrLogged = true
      console.error("Audio update error:", err)
    }
  }
  updateTelemetryOverlay(now)
  scheduleNextFrame()
}

async function launch() {
  settings.applyDOM()
  audio.setMono(settings.state.monoAudio)
  for (const [bus, volume] of Object.entries(settings.state.volumes)) audio.setBusVolume(bus, volume)
  audio.setMusicMode(settings.state.musicMode)
  audio.setVoiceEnabled(settings.state.voiceComms)
  audio.setCaptionHandler((entry, meta) => {
    if (!settings.state.captions || !entry) return
    const text = typeof entry === 'string' ? entry : entry.text
    if (!text) return
    const bus = typeof entry === 'object' ? (entry.bus || entry.kind || 'AUDIO') : (meta?.tag || 'AUDIO')
    const isWarn = typeof entry === 'object'
      ? (entry.priority === 'critical' || entry.priority === 'warning' || entry.cue === 'alert' || entry.cue === 'warning')
      : (meta?.kind === 'warn')
    const dedupeKey = typeof entry === 'object' ? (entry.cue || entry.text) : (meta?.key || null)
    captions.push(text, {
      tag: String(bus).toUpperCase(),
      kind: isWarn ? 'warn' : 'info',
      dedupeKey
    })
  })

  await initPersistence()
  scene = await createScene(canvas, flight, WORLD_GRAPH, { tier: settings.state.graphicsTier })
  if (!scene.activeShip.isHeroLoaded() && flight.craft.id !== '07') {
    const fallback = scene.prepareCraft(getCraft())
    if (await fallback.ready && scene.mountCraft(fallback)) {
      flight.craft = fallback.craft
      audio.setCraft(fallback.craft)
    }
  }
  scene.reducedMotion = settings.state.reducedMotion
  await document.fonts.ready
  hud = createHUD(flight, scene, WORLD_GRAPH)

  if (importInput) {
    importInput.addEventListener('change', async () => {
      const f = importInput.files?.[0]
      importInput.value = ''
      if (!f) return
      try {
        if (f.size > MAX_SAVE_BYTES) throw new Error('File exceeds 4 MiB')
        const txt = await f.text()
        await queueSave(async () => {
          const options = { targetSlot: slot, expectedRevision: saveStatus.revision }
          const preview = await voyageStore.importSave(txt, { ...options, previewOnly: true })
          new MissionBridge().hydrateVoyage(preview.state)
          const imported = await voyageStore.importSave(txt, options)
          restoreCheckpoint(imported.state)
          $('#eyebrow').textContent = worlds[flight.sector].name
          notifySave(imported.state.anchor.kind === 'docked'
            ? 'Voyage restored at station'
            : imported.state.anchor.kind === 'surface'
              ? 'Voyage restored on Nacre landing pad'
              : 'Voyage restored at safe sector entry')
        })
      } catch (err) {
        notifySave('Import rejected · ' + (err?.message || 'Invalid file'))
      }
    })
  }

  inputCtrl = createInputController({
    canvas,
    dialog,
    stickEl: $('#stick'),
    isBlocked: () => Boolean(section),
    isJumping: () => Boolean(flight.jump),
    isPhotoMode: () => Boolean(scene.photoMode),
    onAction: action,
    onEscape: () => {
      if (scene.photoMode) {
        scene.photoMode = false
        document.body.classList.remove('photo')
      } else if (tour && !section) {
        stopTour(true)
      } else {
        menu(section === 'mixer' ? 'pause' : section ? null : 'pause')
      }
    },
    onWake: wake,
    onManualTakeover: () => { if (tour) stopTour(true) },
    onWheelThrottle: dir => {
      if (flight.auto) flight.autopilot(false)
      flight.throttle = clamp(flight.throttle - dir * 0.05, -0.32, 1)
    },
    onLookDelta: (ox, oy) => {
      scene.orbitX = ox
      scene.orbitY = oy
    },
    onBrakeCue: () => audio.cue('brake'),
    onResize: (() => {
      let resizeRaf = 0
      const scheduleResize = () => {
        holdAdaptiveScale(1200)
        if (resizeRaf) return
        resizeRaf = requestAnimationFrame(() => {
          resizeRaf = 0
          holdAdaptiveScale(1200)
          scene.resize()
          hud.resize()
        })
      }
      bindVisualViewport(document, window, scheduleResize)
      return scheduleResize
    })(),
    onVisibilityChange: isHidden => {
      hidden = isHidden
      lastNow = 0
      if (!isHidden) holdAdaptiveScale(1200)
    }
  })

  inputCtrl.bind()
  document.addEventListener('fullscreenchange', () => {
    const full = Boolean(document.fullscreenElement)
    setIcon('full', full ? 'collapse' : 'expand', full ? 'Exit fullscreen (G)' : 'Fullscreen (G)')
  })

  clock.snap()
  missionSnapshot = mission.tick(0, flight, {}, DEFAULT_ROCK_CATALOG, clock.simTime, false)
  const initMission = { ...missionSnapshot, gcoin:gcoinSnapshot, headlight: mission.headlight, echoRender: mission.toEchoRenderSnapshot(clock.renderPose, clock.simTime) }
  scene.draw(clock.simTime, 0, clock.renderPose, initMission)
  hud.draw(0, clock.renderPose, initMission)
  if (touch.matches) {
    canvas.setAttribute('aria-label', 'Steer on the left pad. Hold plus for throttle. Bank with the roll bar. Open Pause for flight controls.')
    $('#gcoinBankBtn').lastChild.textContent = ''
    hud.notice('Left steers  ·  Hold + to fly', 3800)
  }

  const loading = $('#loading')
  loading.style.opacity = 0
  loading.style.pointerEvents = 'none'
  setTimeout(() => loading.remove(), 550)
  if (typeof location !== 'undefined' && location.search.includes('qa=1')) {
    window.__ARCLIGHT_QA__ = {
      get mapCamera() { return activeHolomap?.cameraState() },
      gcoin,
      cloudSync,
      flight,
      mission,
      scene,
      clock,
      audio,
      async selectCraft(id) {
        const next = scene.prepareCraft(getCraft(id))
        const ok = await next.ready
        if (!ok || !scene.mountCraft(next)) return false
        flight.craft = next.craft
        audio.setCraft(next.craft)
        return true
      },
      teleport(sectorIdx, posArr, lookAtArr) {
        if (typeof sectorIdx === 'number' && sectorIdx !== flight.sector) flight.reset(sectorIdx)
        flight.auto = false
        flight.autoGoal = null
        flight.jump = 0
        flight.warp = 0
        flight.throttle = 0
        flight.vel.set(0, 0, 0)
        flight.pos.fromArray(posArr)
        if (Array.isArray(lookAtArr)) {
          const dir = flight.pos.clone().sub(flight.pos).set(
            lookAtArr[0] - posArr[0],
            lookAtArr[1] - posArr[1],
            lookAtArr[2] - posArr[2]
          )
          if (dir.lengthSq() > 1e-6) {
            dir.normalize()
            const up = Math.abs(dir.y) > 0.96 ? new THREE_V(1, 0, 0) : new THREE_V(0, 1, 0)
            const m = new THREE_M4().lookAt(new THREE_V(0, 0, 0), dir, up)
            flight.q.setFromRotationMatrix(m).normalize()
          }
        }
        clock.snap()
      }
    }
  }
  document.body.dataset.ready = 'true'
  requestAnimationFrame(frame)
}

launch().catch(error => {
  console.error(error)
  $('#message').textContent = 'Flight systems could not start. Open the file in Chrome or Edge with hardware acceleration and WebGL 2 enabled.'
})
