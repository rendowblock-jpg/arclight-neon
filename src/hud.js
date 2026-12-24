import { Vector3, Quaternion } from 'three'
import { WORLD_GRAPH, DURATION, distanceText } from './flight.js'
import { getStationForSector, resolveEntityWorldPos } from './world/expedition.js'
import { GCOIN_BEACONS, getEffectiveSiphonRadius, getEffectiveSiphonDuration } from './sim/gcoin.js'
import { placeStationMarker } from './view/hud-layout.js'

export const $ = s => document.querySelector(s)
const dom = Object.fromEntries([...document.querySelectorAll('[id]')].map(el => [el.id, el]))
const labels = {
  thrust: $('#instruments .thrust i'),
  power: $('#instruments .charge i'),
  pilot: $('#actions [data-action="pilot"]'),
  echoBtn: $('#actions [data-action="echo"]'),
  edge: $('#edge span'),
  arrow: $('#edge svg')
}

const v = new Vector3()
const rot = new Quaternion()
const forward = new Vector3()
const velDir = new Vector3()
const _stPos = new Vector3()
const _echoPos = new Vector3()
const _stationScrPos = new Vector3()
const _projOut = { x: 0, y: 0 }
const amber = '#ffb357'
const cyan = '#59dcff'
const emerald = '#58e09e'
const dim = 'rgba(191,218,240,.46)'
const text = (el, str) => { if (el && el.textContent !== str) el.textContent = str }

function prepare(canvas, bakeRadarBg = false) {
  const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(2, Math.max(1, devicePixelRatio || 1))
  canvas.width = Math.round(w * d)
  canvas.height = Math.round(h * d)
  const ctx = canvas.getContext('2d')
  ctx.setTransform(d, 0, 0, d, 0, 0)
  let bg = null
  if (bakeRadarBg && w > 0 && h > 0 && typeof document !== 'undefined') {
    const off = document.createElement('canvas')
    off.width = canvas.width
    off.height = canvas.height
    const c = off.getContext('2d')
    if (c) {
      c.setTransform(d, 0, 0, d, 0, 0)
      const r = w * 0.465
      const ring = (k, color, width = 1, a = 0, b = Math.PI * 2) => {
        c.beginPath()
        c.arc(0, 0, k * r, a, b)
        c.lineWidth = width
        c.strokeStyle = color
        c.stroke()
      }
      const line = (x, y, u, v2, color) => {
        c.beginPath()
        c.strokeStyle = color
        c.lineWidth = 1
        c.moveTo(x, y)
        c.lineTo(u, v2)
        c.stroke()
      }
      c.save()
      c.translate(w * 0.5, h * 0.5)
      ring(0.96, dim)
      c.fillStyle = '#06182960'
      c.fill()
      ring(0.65, '#95bcd135')
      ring(0.33, '#95bcd135')
      for (let i = 0; i < 60; i++) {
        c.rotate(Math.PI / 30)
        line(0, -0.94 * r, 0, -(i % 5 ? 0.91 : 0.84) * r, i % 5 ? '#a7c1de60' : '#d0e3f7c0')
      }
      for (let i = 0; i < 4; i++) {
        c.rotate(Math.PI / 2)
        line(0, 0.17 * r, 0, 0.77 * r, '#93b5da38')
        ring(1.018, '#bfd6edb0', 1.35, -0.13, 0.13)
      }
      const sweep = c.createRadialGradient(0, 0, 0, 0, 0, r)
      sweep.addColorStop(0, '#7ce1ff40')
      sweep.addColorStop(1, '#7ce1ff05')
      c.fillStyle = sweep
      c.beginPath()
      c.moveTo(0, 0)
      c.arc(0, 0, 0.95 * r, -2.13, -1.01)
      c.fill()
      for (const a of [-2.13, -1.01]) line(0, 0, r * Math.cos(a) * 0.95, r * Math.sin(a) * 0.95, '#7ce1ff39')
      c.restore()
      bg = off
    }
  }
  return { ctx, w, h, bg }
}

function drawCompass({ ctx, w, h }, heading, bearing) {
  if (!w) return
  ctx.clearRect(0, 0, w, h)
  const step = w / 74
  ctx.textAlign = 'center'
  ctx.font = '11px Mono, monospace'
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let i = Math.ceil((heading - 38) / 2.5) * 2.5; i < heading + 38; i += 2.5) {
    const x = (i - heading) * step + w * 0.5
    const major = i % 15 === 0
    ctx.moveTo(x, 18)
    ctx.lineTo(x, major ? 29 : i % 5 === 0 ? 24 : 21)
    if (major) {
      ctx.fillStyle = '#dde6ef'
      ctx.fillText(String((i + 360) % 360).padStart(3, '0'), x, 11)
    }
  }
  ctx.strokeStyle = '#d1e6f598'
  ctx.stroke()
  const center = w * 0.5
  const x = center + ((bearing - heading + 540) % 360 - 180) * step
  ctx.fillStyle = amber
  ctx.beginPath()
  ctx.moveTo(center - 4, 31)
  ctx.lineTo(center, 37)
  ctx.lineTo(center + 4, 31)
  ctx.fill()
  ctx.save()
  ctx.translate(x, 23)
  ctx.rotate(Math.PI / 4)
  ctx.fillRect(-2.5, -2.5, 5, 5)
  ctx.restore()
}

function drawRadar({ ctx: c, w, h, bg }, pose, graph, mission, now) {
  if (!w || !h) return
  c.clearRect(0, 0, w, h)
  const r = w * 0.465
  const line = (x, y, u, v2, color) => {
    c.beginPath()
    c.strokeStyle = color
    c.lineWidth = 1
    c.moveTo(x, y)
    c.lineTo(u, v2)
    c.stroke()
  }
  if (bg) c.drawImage(bg, 0, 0, w, h)
  c.save()
  c.translate(w * 0.5, h * 0.5)

  rot.copy(pose.q).invert()
  const rangeM = pose.nav ? pose.nav.rangeM : 10000
  const scale = Math.max(10000, Math.ceil(rangeM / 5000) * 5000)
  text(dom.scale, (scale / 1000) + ' km')

  const plotBlip = (worldPos, color, shape) => {
    v.copy(worldPos).sub(pose.pos).applyQuaternion(rot)
    const f = 0.96 * r / Math.max(scale, v.length() * 1.13)
    const x = v.x * f, y = v.z * f, elevation = v.y * f * 0.48
    c.save()
    line(x, y, x, y - elevation, dim)
    c.translate(x, y - elevation)
    if (shape === 'diamond' || shape === 'diamond-filled') {
      c.rotate(0.7854)
      c.strokeStyle = color
      c.lineWidth = 1.6
      c.strokeRect(-3.5, -3.5, 7, 7)
      if (shape === 'diamond-filled') {
        c.fillStyle = color
        c.fillRect(-2, -2, 4, 4)
      }
    } else if (shape === 'station') {
      c.strokeStyle = color
      c.lineWidth = 1.5
      c.strokeRect(-3, -3, 6, 6)
    } else {
      c.fillStyle = color
      c.beginPath()
      c.arc(0, 0, 2.8, 0, Math.PI * 2)
      c.fill()
    }
    c.restore()
  }

  // Plot sector station (zero allocation)
  const st = getStationForSector(pose.sector)
  if (st) {
    resolveEntityWorldPos(st, now, _stPos)
    plotBlip(_stPos, emerald, 'station')
  }

  // Plot active Echo signal when survey is on (zero allocation)
  if (mission?.echo?.active && mission.echo.uncertaintyEllipsoid?.center) {
    const cp = mission.echo.uncertaintyEllipsoid.center
    _echoPos.set(cp[0], cp[1], cp[2])
    plotBlip(_echoPos, cyan, 'dot')
  }

  // Plot sector gates
  const gates = graph.routes[pose.sector] || graph.routes[0]
  gates.forEach((g, i) => {
    plotBlip(g.pos, i === pose.targetIndex ? amber : '#e2edf6', i === pose.targetIndex ? 'diamond-filled' : 'diamond')
  })

  c.fillStyle = '#f3fbff'
  c.beginPath()
  c.moveTo(0, -8)
  c.lineTo(5.8, 6)
  c.lineTo(0, 3.4)
  c.lineTo(-5.8, 6)
  c.fill()
  // Active sector G Coin Vault Beacon blips (satin gold diamonds)
  const gcCd = mission?.gcoin?.cooldowns
  for (let i = 0; i < GCOIN_BEACONS.length; i++) {
    const b = GCOIN_BEACONS[i]
    if (b.sector !== pose.sector) continue
    if (gcCd && gcCd[i] > 0) continue
    v.set(b.x, b.y, b.z).sub(pose.pos).applyQuaternion(rot)
    let bx = (v.x / scale) * r * 0.88
    let by = (v.z / scale) * r * 0.88
    const bm = Math.hypot(bx, by)
    if (bm > r * 0.88) { bx = (bx / bm) * r * 0.88; by = (by / bm) * r * 0.88 }
    c.save()
    c.translate(bx, by)
    c.rotate(Math.PI * 0.25)
    c.fillStyle = '#ffd05c'
    c.fillRect(-2.7, -2.7, 5.4, 5.4)
    c.restore()
  }
  c.restore()
}

function projectToScreen(worldPos, camera, W, H) {
  v.copy(worldPos).applyMatrix4(camera.matrixWorldInverse)
  if (v.z >= 0) return null
  v.applyMatrix4(camera.projectionMatrix)
  const x = W * 0.5 * (1 + v.x)
  const y = H * 0.5 * (1 - v.y)
  if (x < 24 || x > W - 24 || y < 60 || y > H - 60) return null
  _projOut.x = x
  _projOut.y = y
  return _projOut
}

function drawTracker(pose, camera, pending, compact, local) {
  if (local) {
    dom.tracker.hidden = dom.edge.hidden = true
    return
  }
  const nav = pose.nav
  const distance = nav.rangeM
  const W = innerWidth, H = innerHeight
  v.set(nav.targetPos[0], nav.targetPos[1], nav.targetPos[2]).applyMatrix4(camera.matrixWorldInverse)
  const theta = Math.atan2(-v.y, v.x)
  const away = v.z >= 0
  v.applyMatrix4(camera.projectionMatrix)
  const x = W * 0.5 * (1 + v.x)
  const y = H * 0.5 * (1 - v.y)
  const deckTop = H > W ? H - 250 : H - 145
  const show = !away && x > 26 && x < W - 26 && y > 72 && y < (compact ? deckTop : H - 90)
  const hideTracker = !show || distance < 400
  if (dom.tracker.hidden !== hideTracker) dom.tracker.hidden = hideTracker
  if (dom.edge.hidden !== show) dom.edge.hidden = show
  if (!show) {
    const r = Math.min((W * 0.5 - 46) / Math.max(0.001, Math.abs(Math.cos(theta))), (H * 0.5 - 102) / Math.max(0.001, Math.abs(Math.sin(theta))))
    let ex = W * 0.5 + r * Math.cos(theta)
    let ey = H * 0.5 + r * Math.sin(theta)
    // Keep edge arrow clear of bottom-left speed/throttle cluster, bottom-right radar scope,
    // and bottom-center context action pill ([Enter] Land Assist / Request Clearance).
    const ctxVisible = dom.contextAction && !dom.contextAction.hidden
    if (compact) {
      ex = Math.max(46, Math.min(W - 46, ex))
      const ctxLift = ctxVisible && Math.abs(ex - W * 0.5) < 136 ? 58 : 0
      ey = Math.min(deckTop - 24 - ctxLift, Math.max(H > W ? 138 : 80, ey))
    } else {
      if (ex < 265 && ey > H - 210) ey = H - 210
      if (ex > W - 225 && ey > H - 220) ey = H - 220
      if (ctxVisible && Math.abs(ex - W * 0.5) < 196 && ey > H - 156) ey = H - 156
    }
    const edgeTf = `translate3d(${ex.toFixed(1)}px,${ey.toFixed(1)}px,0) translate(-50%,-50%)`
    if (dom.edge._tf !== edgeTf) { dom.edge._tf = edgeTf; dom.edge.style.transform = edgeTf }
    const arrowTf = `rotate(${theta.toFixed(3)}rad)`
    if (labels.arrow._tf !== arrowTf) { labels.arrow._tf = arrowTf; labels.arrow.style.transform = arrowTf }
    text(labels.edge, distanceText(distance))
    return
  }
  const radius = nav.targetScale * 100 / distance * camera.projectionMatrix.elements[5] * H * 0.5
  const left = x + Math.min(radius + 35, 215) > W - 136
  const dx = left ? -1 : 1
  const length = Math.min(Math.max(65, radius + 28), W * 0.22, 235)
  const dy = compact && y + 66 > deckTop ? -32 : y > H * 0.68 ? -38 : y < 160 ? 44 : -34
  const center = distance < 2700
  const rx = Math.round(x), ry = Math.round(y), rLen = Math.round(length)
  const trackerTf = 'translate3d(' + rx + 'px,' + ry + 'px,0)'
  if (dom.tracker._tf !== trackerTf) { dom.tracker._tf = trackerTf; dom.tracker.style.transform = trackerTf }
  const tagHidden = center || (compact && (H < 315 || ry + dy < 65 || ry + dy > deckTop - 20)) || (W < 475 && rx < W * 0.32)
  dom.tag.hidden = tagHidden
  if (!tagHidden) {
    const tagTf = 'translate3d(' + (dx * (rLen + 8)) + 'px,' + dy + 'px,0) translate(' + (left ? '-100%' : '0') + ',-50%)'
    if (dom.tag._tf !== tagTf) {
      dom.tag._tf = tagTf
      dom.tag.style.transform = tagTf
    }
    const align = left ? 'flex-end' : 'flex-start'
    if (dom.tag._align !== align) {
      dom.tag._align = align
      dom.tag.style.alignItems = align
    }
  }
  const nextD = tagHidden ? '' : 'M ' + (dx * 15) + ' 0 h ' + (dx * (rLen - 49)) + ' l ' + (dx * 34) + ' ' + dy
  if (dom.line._d !== nextD) {
    dom.line._d = nextD
    dom.line.setAttribute('d', nextD)
  }
  const targetLabel = pending && nav.targetKind === 'gate'
    ? `${nav.targetName} → ${pending.name}`
    : nav.targetName
  text(dom.targetName, targetLabel)
  const etaStr = nav.etaSec !== null && nav.etaSec < 600
    ? ` · ETA ${Math.max(1, Math.round(nav.etaSec))}s`
    : ''
  text(dom.range, distanceText(distance) + etaStr)
}

export function createHUD(flight, scene, graph = WORLD_GRAPH) {
  const touch = window.matchMedia('(pointer: coarse)')
  let lastHint = '', lastTouch = false
  let lastBank = -1, lastCargo = -1, lastMultiplier = -1, lastSectorBonus = ''
  let tape, radar, until = 0, last = 0, lastRadar = 0, lastCompassH = NaN, lastCompassB = NaN, lastApproachHtml = ''
  let lastNoticeOp = -1, lastHudOp = -1, lastHudInert = null, lastCockpit = null, lastEchoOn = null, lastPilotOn = null, lastBraking = null, lastDrift = null
  const safeRectEls = [
    '#scanner', '#instruments', '#steerPad', '#drivePad', '#rollPad',
    '[data-hold="ShiftLeft"]', '[data-hold="Space"]',
    '#actions', 'nav', '#bearing',
    '#gcoinHud', '#gcoinBankBtn', '#gcoinSiphon',
    '#contextAction', '#echoBar', '#approachHud'
  ].map(sel => document.querySelector(sel)).filter(Boolean)
  let cachedSafeRects = []
  let safeDirty = true
  let lastSafeMask = -1
  let stationSide = 'right'
  let measuredStationName = ''
  let stationMetricDirty = true
  let stationMetric = { fullWidth: 148, fullHeight: 38, compactWidth: 30, compactHeight: 30, pinOffset: 15 }

  function computeSafeMask(W, H) {
    return (
      ((W & 0x3fff) << 15) ^ (H & 0x7fff) ^
      (touch.matches ? 1 : 0) ^
      (dom.echoBar?.hidden ? 0 : 2) ^
      (dom.approachHud?.hidden ? 0 : 4) ^
      (dom.contextAction?.hidden ? 0 : 8) ^
      (dom.gcoinSiphon?.hidden ? 0 : 16) ^
      (dom.gcoinBankBtn?.hidden ? 0 : 32) ^
      (dom.gcoinHud?.hidden ? 0 : 64) ^
      (dom.gcHoldWrap?.hidden ? 0 : 128) ^
      (dom.gcSectorBonus?.hidden ? 0 : 256)
    )
  }

  function refreshSafeRects(W, H) {
    const mask = computeSafeMask(W, H)
    if (!safeDirty && mask === lastSafeMask) return
    safeDirty = false
    lastSafeMask = mask
    const next = []
    for (let i = 0; i < safeRectEls.length; i++) {
      const el = safeRectEls[i]
      if (el.hidden) continue
      const b = el.getBoundingClientRect()
      if (b.width < 2 || b.height < 2) continue
      next.push({ left: b.left, top: b.top, right: b.right, bottom: b.bottom })
    }
    cachedSafeRects = next
  }

  const resize = () => {
    tape = prepare(dom.tape, false)
    radar = prepare(dom.radar, true)
    lastCompassH = NaN
    lastCompassB = NaN
    safeDirty = true
    stationMetricDirty = true
  }
  resize()

  function notice(msg, durationMs = 2400) {
    text(dom.notice, msg)
    until = performance.now() + Math.max(1200, durationMs)
    if (lastNoticeOp !== 1) { lastNoticeOp = 1; dom.notice.style.opacity = 1 }
  }

  function draw(now, pose = flight, mission = null) {
    const { warp, jump, q, auto, assist, speed, throttle, boost, charge, nav } = pose
    if (performance.now() > until && lastNoticeOp !== 0) { lastNoticeOp = 0; dom.notice.style.opacity = 0 }
    if (dom.transit._op !== 0) { dom.transit._op = 0; dom.transit.style.opacity = 0 }
    const nextHudOp = jump ? 0 : 1
    if (lastHudOp !== nextHudOp) { lastHudOp = nextHudOp; dom.hud.style.opacity = nextHudOp }
    const nextInert = Boolean(jump) || document.body.classList.contains('touring') || scene.photoMode
    if (lastHudInert !== nextInert) { lastHudInert = nextInert; dom.hud.inert = nextInert }
    const nextCockpit = scene.view === 2
    if (lastCockpit !== nextCockpit) { lastCockpit = nextCockpit; document.body.classList.toggle('cockpit-view', nextCockpit) }
    const pending = mission?.pendingAutopilot || null
    const warpDestLabel = pending ? `${nav.sectorName} → ${pending.name}` : nav.sectorName
    text(dom.warpTitle, jump > DURATION * .71 ? warpDestLabel : '')
    if (jump) {
      if (dom.prograde) dom.prograde.hidden = true
      if (dom.echoMarker) dom.echoMarker.hidden = true
      if (dom.waypointMarker) dom.waypointMarker.hidden = true
      if (dom.stationMarker) dom.stationMarker.hidden = true
      if (dom.echoBar) dom.echoBar.hidden = true
      if (dom.contextAction) dom.contextAction.hidden = true
      return
    }

    const W = innerWidth, H = innerHeight
    text(dom.degrees, String(Math.round(nav.headingDeg) % 360).padStart(3, '0') + '°')
    const compassStep = touch.matches ? 0.05 : 0.032
    if (now - last > compassStep || now < last || !last) {
      if (Number.isNaN(lastCompassH) || Math.abs(nav.headingDeg - lastCompassH) >= 0.15 || Math.abs(nav.bearingDeg - lastCompassB) >= 0.15) {
        drawCompass(tape, nav.headingDeg, nav.bearingDeg)
        lastCompassH = nav.headingDeg
        lastCompassB = nav.bearingDeg
      }
      last = now
    }
    const radarStep = touch.matches ? 0.083 : 0.032
    if (now - lastRadar > radarStep || now < lastRadar || !lastRadar) {
      drawRadar(radar, pose, graph, mission, now)
      lastRadar = now
    }
    const surface = mission?.nacre
    const local = surface?.landed || surface?.landingAssist || (surface?.inGravityWell && surface.aglM < 350)
      || mission?.docking?.state === 'approaching' || mission?.docking?.state === 'docked' || mission?.docking?.state === 'cleared'
    drawTracker(pose, scene.camera, pending, touch.matches, local)

    // Boresight reticle
    forward.set(0, 0, -1).applyQuaternion(q)
    v.copy(forward).multiplyScalar(Math.max(1400, nav.rangeM)).add(pose.pos).project(scene.camera)
    // GPU-composited translate3d with string memoization eliminates idle DOM writes on mobile.
    const centerTf = `translate3d(${(v.x * W * 0.5).toFixed(1)}px,${(-v.y * H * 0.5).toFixed(1)}px,0) translate(-50%,-50%)`
    if (dom.center._tf !== centerTf) { dom.center._tf = centerTf; dom.center.style.transform = centerTf }
    const centerOp = scene.orbitX || scene.orbitY ? '0' : '1'
    if (dom.center._op !== centerOp) { dom.center._op = centerOp; dom.center.style.opacity = centerOp }

    // Prograde velocity vector marker
    if (dom.prograde) {
      let showPrograde = false
      if (speed > 15 && !scene.orbitX && !scene.orbitY) {
        velDir.copy(pose.vel).divideScalar(speed)
        if (velDir.dot(forward) < 0.999) {
          v.copy(velDir).multiplyScalar(Math.max(1400, nav.rangeM)).add(pose.pos).project(scene.camera)
          if (v.z < 1 && Math.abs(v.x) < 0.96 && Math.abs(v.y) < 0.92) {
            const progTf = `translate3d(${(v.x * W * 0.5).toFixed(1)}px,${(-v.y * H * 0.5).toFixed(1)}px,0) translate(-50%,-50%)`
            if (dom.prograde._tf !== progTf) { dom.prograde._tf = progTf; dom.prograde.style.transform = progTf }
            showPrograde = true
          }
        }
      }
      if (dom.prograde.hidden !== !showPrograde) dom.prograde.hidden = !showPrograde
    }

    // Echo cyberspace telemetry bar + 3D spatial signal marker (hide scan prompt during docked Meridian Finale playback)
    const echo = mission?.echo
    const showEchoBar = !mission?.finaleActive && Boolean(echo?.active || echo?.surfaceReceiverReady || (echo?.selectedState === 'located' && (echo.rangeM ?? Infinity) <= 360))
    const nextEchoOn = Boolean(echo?.active)
    if (lastEchoOn !== nextEchoOn) {
      lastEchoOn = nextEchoOn
      document.body.classList.toggle('echo-active', nextEchoOn)
      if (labels.echoBtn) labels.echoBtn.classList.toggle('on', nextEchoOn)
    }
    if (dom.echoBar) {
      dom.echoBar.hidden = !showEchoBar
      if (showEchoBar) {
        text(dom.echoSiteLabel, echo.selectedSiteName || 'Scanning sector')
        let stText = (echo.selectedState || 'SCAN').toUpperCase().replace('_', ' ')
        let holdLabel = 'LOCK'
        let holdFill = echo.holdProgress || 0
        if (echo.surfaceReceiverActive) {
          const rem = Math.max(0, ((echo.holdRequired || 240) - (echo.holdTicks || 0)) / 120)
          stText = `RX ${Math.round(holdFill * 100)}% (${rem.toFixed(1)}s)`
          holdLabel = 'RX 2s'
        } else if (echo.surfaceReceiverReady) {
          stText = 'PAD READY'
          holdLabel = touch.matches ? 'ECHO' : 'PRESS X'
          holdFill = 0
        } else if (echo.occluded) {
          stText = 'OCCLUDED'
        } else if (echo.selectedState === 'located') {
          holdLabel = 'ARC'
          holdFill = echo.inspectProgress || 0
          if (echo.inspectInZone) {
            stText = `INSPECT ${Math.round(holdFill * 100)}% · ${Math.round(echo.inspectArcDeg || 0)}°/45°`
          } else if ((echo.rangeM ?? Infinity) <= (echo.inspectDistanceM || 180)) {
            stText = `SLOW ${(echo.relSpeedMps || 0).toFixed(1)}/${echo.inspectSpeedMps || 12} m/s`
          } else {
            stText = `CLOSE ${Math.round(echo.rangeM || 0)}/${echo.inspectDistanceM || 180}m`
          }
        } else if (echo.selectedState === 'one_bearing') {
          const baseM = Math.round(echo.baselineM || 0)
          const reqM = echo.baselineRequiredM || 350
          const ang = echo.bearingAngleDeg || 0
          if (baseM < reqM) {
            stText = `BASE ${baseM}/${reqM}m`
          } else if (ang < (echo.minAngleDeg || 12) || ang > (echo.maxAngleDeg || 155)) {
            stText = `ANG ${ang.toFixed(0)}° (12–155°)`
          } else if (echo.inCone) {
            stText = `LOCK #2 ${Math.round(holdFill * 100)}%`
          } else {
            stText = `READY · ${(echo.pointingAngleDeg || 0).toFixed(0)}°`
          }
        } else if (echo.selectedState === 'available') {
          stText = echo.inCone
            ? `LOCK #1 ${Math.round(holdFill * 100)}%`
            : `AIM ${(echo.pointingAngleDeg || 0).toFixed(0)}°`
        }
        text(dom.echoStateLabel, stText)
        text(dom.echoHoldLabel, holdLabel)
        if (dom.echoSigBar) dom.echoSigBar.style.transform = `scaleX(${echo.homingStrength || 0})`
        if (dom.echoHoldBar) dom.echoHoldBar.style.transform = `scaleX(${holdFill})`
        const hint = echo.hintText || 'Aim at signal trace to acquire first bearing.'
        if (hint !== lastHint || lastTouch !== touch.matches) {
          lastHint = hint
          lastTouch = touch.matches
          text(dom.echoHint, lastTouch
            ? hint.replace('press X', 'tap Echo').replace('strafe U/O/I/K', 'fly').replace(' with U/O/I/K', '').replace(' (U/O/I/K)', '')
            : hint)
        }
      }
    }
    if (dom.echoMarker) {
      const unc = echo?.uncertaintyEllipsoid
      const suppressMarker = echo?.selectedState === 'filed' || (echo?.selectedState === 'recorded' && (unc?.radiusM ?? 0) <= 0)
      const cp = echo?.active && !suppressMarker && unc?.center
      const scr = cp && !local ? projectToScreen(_echoPos.set(cp[0], cp[1], cp[2]), scene.camera, W, H) : null
      dom.echoMarker.hidden = !scr
      if (scr) {
        dom.echoMarker.style.transform = `translate3d(${scr.x}px,${scr.y}px,0)`
        text(dom.echoTargetName, echo.selectedSiteName || 'Echo Return')
        text(dom.echoTargetMeta, `${distanceText(echo.rangeM || 0)} · ${echo.occluded ? 'OCCL' : Math.round((echo.homingStrength || 0) * 100) + '%'}`)
      }
    }

    // Tracked Expedition Waypoint reticle (Station / Site / Nacre Pad)
    // Auto-declutter inside 140 m, when docked/landed, or when #tracker already displays this exact autopilot target.
    if (dom.waypointMarker) {
      const wp = mission?.waypoint
      const wpDist = wp ? pose.pos.distanceTo(wp.pos) : Infinity
      const hideClose = wpDist < 140 || Boolean(mission?.nacre?.landed) || mission?.docking?.state === 'docked' || (auto && nav?.targetId === wp?.id)
      const scr = wp && !local && !hideClose ? projectToScreen(wp.pos, scene.camera, W, H) : null
      dom.waypointMarker.hidden = !scr
      if (scr) {
        dom.waypointMarker.style.transform = `translate3d(${scr.x}px,${scr.y}px,0)`
        text(dom.wpName, wp.name)
        text(dom.wpRange, distanceText(wpDist))
      }
    }

    // Clickable Sector Orbital Station Landmark Beacon (Meridian / Spindle / Cairn)
    if (dom.stationMarker) {
      const sectorStation = getStationForSector(pose.sector)
      const alreadyTracked = mission?.waypoint && sectorStation && mission.waypoint.id === sectorStation.id
      const dockedOrLanded = Boolean(mission?.nacre?.landed) || mission?.docking?.state === 'docked'
      let stScr = null
      let stDist = Infinity
      if (!local && sectorStation && !alreadyTracked && !dockedOrLanded) {
        resolveEntityWorldPos(sectorStation, now, _stationScrPos)
        stDist = pose.pos.distanceTo(_stationScrPos)
        if (stDist > 340 && stDist < 22000) {
          stScr = projectToScreen(_stationScrPos, scene.camera, W, H)
        }
      }
      if (stScr && sectorStation) {
        const rangeStr = distanceText(stDist)
        text(dom.stName, sectorStation.name)
        text(dom.stRange, rangeStr)
        refreshSafeRects(W, H)
        if (stationMetricDirty || measuredStationName !== sectorStation.name) {
          const wasHidden = dom.stationMarker.hidden
          const wasCompact = dom.stationMarker.classList.contains('compact')
          dom.stationMarker.hidden = false
          dom.stationMarker.classList.remove('compact')
          const fw = dom.stationMarker.offsetWidth
          const fh = dom.stationMarker.offsetHeight
          const compactSz = touch.matches ? 44 : 30
          if (fw > 20 && fh > 16) {
            stationMetric = {
              fullWidth: fw,
              fullHeight: fh,
              compactWidth: compactSz,
              compactHeight: compactSz,
              pinOffset: 15
            }
            measuredStationName = sectorStation.name
            stationMetricDirty = false
          }
          if (wasCompact) dom.stationMarker.classList.add('compact')
          if (wasHidden) dom.stationMarker.hidden = true
        }
        const placed = placeStationMarker({
          anchorX: stScr.x,
          anchorY: stScr.y,
          viewportWidth: W,
          viewportHeight: H,
          fullWidth: stationMetric.fullWidth,
          fullHeight: stationMetric.fullHeight,
          compactWidth: stationMetric.compactWidth,
          compactHeight: stationMetric.compactHeight,
          pinOffset: stationMetric.pinOffset,
          safeRects: cachedSafeRects,
          prevSide: stationSide,
          hysteresisPx: 14,
          margin: 6,
          pad: 4
        })
        stationSide = placed.side
        dom.stationMarker.hidden = !placed.visible
        if (placed.visible) {
          const isCompact = placed.mode === 'compact'
          dom.stationMarker.classList.toggle('compact', isCompact)
          dom.stationMarker.classList.toggle('side-left', !isCompact && placed.side === 'left')
          const aria = `${sectorStation.name}, ${rangeStr}. Track station`
          if (dom.stationMarker.getAttribute('aria-label') !== aria) {
            dom.stationMarker.setAttribute('aria-label', aria)
          }
          const stTf = `translate3d(${Math.round(placed.x)}px,${Math.round(placed.y)}px,0)`
          if (dom.stationMarker._tf !== stTf) { dom.stationMarker._tf = stTf; dom.stationMarker.style.transform = stTf }
        }
      } else {
        dom.stationMarker.hidden = true
      }
    }

    // Precision Docking or Nacre Surface Descent Telemetry HUD (cached HTML avoids 60-120 Hz DOM churn)
    if (dom.approachHud) {
      const dock = mission?.docking
      const nacre = mission?.nacre
      let nextHtml = ''
      if (dock && dock.state === 'docked' && mission?.finaleActive) {
        const meta = mission.finaleReplayMeta
        const tierTxt = meta?.tier === 'alternate' ? '9/9 COMPLETE CONSTELLATION' : '3/3 CRITICAL CONSTELLATION'
        const srcTxt = meta?.reconstructed ? 'RECONSTRUCTED SURVEY PATH' : `RECORDED 5 Hz · ${meta?.pointCount || 0} PTS`
        nextHtml =
          `<b>MERIDIAN FINALE · ALIGNED</b>` +
          `<div class="ok">${tierTxt}</div>` +
          `<div>${srcTxt}</div>` +
          `<div>${touch.matches ? 'TAP UNDOCK FROM BAY' : 'PRESS [ENTER] TO UNDOCK'}</div>`
      } else if (dock && (dock.state === 'cleared' || dock.state === 'approaching' || dock.state === 'docked')) {
        const envCls = dock.inEnvelope || dock.state === 'docked' ? 'ok' : ''
        nextHtml =
          `<b>DOCKING · ${dock.state.toUpperCase()}</b>` +
          `<div>AXIAL ${Math.round(dock.axialDist)} m · CLOSURE ${dock.closureMps.toFixed(1)} m/s</div>` +
          `<div class="${envCls}">LAT X ${dock.lateralX.toFixed(1)} m · Y ${dock.lateralY.toFixed(1)} m · ROLL ${dock.rollErrDeg.toFixed(0)}°</div>` +
          `<div>${dock.clearanceCaption || 'Align with bay chevrons'}</div>`
      } else if (nacre && nacre.inGravityWell) {
        const slpCls = nacre.safeSlope ? 'ok' : 'warn'
        const velWarn = !nacre.landed && nacre.aglM < 120 && (nacre.sinkRateMps > 8 || (nacre.lateralSpeedMps || 0) > 6)
        const hasSlopePreview = Boolean(mission?.echo?.worldDeltas?.includes('reveal-slope-preview'))
        const hasSurfaceGuide = Boolean(mission?.echo?.worldDeltas?.includes('activate-surface-guide'))
        const padTarget = nacre.landingAssist ? nacre.targetPadId : (mission?.waypoint?.anchor?.id || nacre.recommendedPadId || 'rim-pad')
        const padShort = padTarget === 'shadow-basin' ? 'BASIN' : 'RIM'
        const padDist = Number.isFinite(nacre.targetPadDistM) ? distanceText(nacre.targetPadDistM) : ''
        const nacreHint = nacre.landed
          ? (echo?.surfaceReceiverActive
            ? `RIM PAD LOCKED · GROUND RX ${Math.round((echo.holdProgress || 0) * 100)}%`
            : echo?.surfaceReceiverReady
              ? (touch.matches ? 'RIM PAD LOCKED · TAP ECHO FOR 2s SCAN' : 'RIM PAD LOCKED · PRESS [X] ECHO 2s')
              : 'TOUCHDOWN LOCKED')
          : nacre.warning || (nacre.landingAssist
            ? `ASSIST ${(nacre.assistPhase || 'GUIDE').toUpperCase()} · ${padShort} ${padDist}`
            : nacre.aglM >= 1200
              ? `${padShort} ${padDist} · DESCEND < 1.2 km FOR ASSIST`
              : hasSurfaceGuide && padTarget === 'rim-pad'
                ? `SURFACE GUIDE · ${padShort} ${padDist} · [ENTER]`
                : hasSlopePreview
                  ? `SLOPE PREVIEW · ${padShort} ${padDist} · [ENTER]`
                  : `${padShort} ${padDist} · [ENTER] ASSIST`)
        nextHtml =
          `<b>NACRE SURFACE · ${(nacre.padId || nacre.biome || 'ORBIT').toUpperCase()}</b>` +
          `<div class="${velWarn ? 'warn' : ''}">AGL ${Math.max(0, Math.round(nacre.aglM))} m · SINK ${nacre.sinkRateMps.toFixed(1)} · LAT ${(nacre.lateralSpeedMps || 0).toFixed(1)} m/s</div>` +
          `<div class="${slpCls}">SLOPE ${nacre.slopeDeg.toFixed(1)}° · GEAR ${Math.round(nacre.gearDeploy * 100)}%</div>` +
          `<div>${touch.matches ? nacreHint.replace('[ENTER] ASSIST', 'TAP LAND ASSIST').replace('[ENTER]', 'LAND ASSIST') : nacreHint}</div>`
      } else if (mission?.planet && (mission.planet.altitudeM < Math.min(3250, 10 * (mission.planet.orbitalFloorM || 950)) || mission.planet.inRingPlane || mission.planet.floorWarning)) {
        const pl = mission.planet
        const altTxt = pl.altitudeM >= 1000 ? `${(pl.altitudeM / 1000).toFixed(2)} km` : `${Math.max(0, Math.round(pl.altitudeM))} m`
        const floorWarn = pl.inAtmosphere ? 'warn' : 'ok'
        const gapPredicted = Boolean(mission?.echo?.worldDeltas?.includes('predict-gaps'))
        const ringMsg = gapPredicted ? 'SHEPHERD GAP PREDICTOR · CLEAR CORRIDOR' : 'FLY-THROUGH RING CORRIDOR'
        nextHtml =
          `<b>${pl.inRingPlane ? 'VESPER RING PLANE' : `ORBITAL APPROACH · ${(pl.name || 'WORLD').toUpperCase()}`}</b>` +
          `<div>ALT ${altTxt} · ${pl.inRingPlane ? `ICE DENSITY ${Math.round((pl.ringDensity || 0) * 100)}%` : `FLOOR ${Math.round(pl.orbitalFloorM || 950)} m`}</div>` +
          `<div class="${floorWarn}">${pl.inAtmosphere ? 'THERMAL LIFT ACTIVE' : pl.inRingPlane ? ringMsg : 'LOW ORBIT SKIM CLEAR'}</div>`
      }
      dom.approachHud.hidden = !nextHtml
      if (nextHtml && nextHtml !== lastApproachHtml) {
        dom.approachHud.innerHTML = nextHtml
        lastApproachHtml = nextHtml
      }
    }

    // Smart Context Action button ([Enter])
    if (dom.contextAction) {
      const ctx = mission?.contextAction
      dom.contextAction.hidden = !ctx
      if (ctx) text(dom.contextLabel, touch.matches && ctx.id === 'liftoff' ? 'Liftoff' : ctx.label)
    }

    text(dom.sector, nav.sectorName)
    const relative = surface?.landed || surface?.landingAssist
    text(dom.speedUnit, relative ? 'm/s PAD' : 'm/s')
    text(dom.speed, String(Math.round(relative ? Math.hypot(surface.sinkRateMps || 0, surface.lateralSpeedMps || 0) : speed)))
    const brakingNow = (pose.airbrake || 0) > 0.12
    const statusText = mission?.nacre?.landed
      ? 'Surface hold'
      : mission?.docking?.state === 'docked'
        ? 'Docked'
        : auto
          ? (pending ? `Autopilot → ${pending.name}` : 'Autopilot')
          : brakingNow
            ? 'Retro brake'
            : boost > 0.2
              ? 'Boost active'
              : assist === false
                ? 'Inertial drift'
                : throttle < 0
                  ? 'Reverse'
                  : 'Manual flight'
    text(dom.status, statusText)
    if (dom.assistBadge) {
      const isDrift = assist === false
      text(dom.assistBadge, isDrift ? 'DRIFT' : 'CPL')
      if (lastDrift !== isDrift) { lastDrift = isDrift; dom.assistBadge.classList.toggle('drift', isDrift) }
    }
    const thrustBar = labels.thrust
    const thrustDisplay = brakingNow ? Math.min(1, pose.airbrake || 0) : Math.abs(throttle)
    text(dom.throttle, brakingNow ? 'BRK' : (Math.round(throttle * 100) + '%'))
    text(dom.charge, Math.round(charge * 100) + '%')
    if (lastBraking !== brakingNow) { lastBraking = brakingNow; thrustBar.classList.toggle('braking', brakingNow) }
    const thrustTf = `scaleX(${thrustDisplay.toFixed(3)})`
    if (thrustBar._tf !== thrustTf) { thrustBar._tf = thrustTf; thrustBar.style.transform = thrustTf }
    if (dom.driveFill && touch.matches) {
      const rev = throttle < -0.01
      const fillMag = brakingNow ? 0 : Math.min(1, Math.abs(throttle))
      const fillTf = `scaleY(${fillMag.toFixed(2)})`
      if (dom.driveFill._rev !== rev) { dom.driveFill._rev = rev; dom.driveFill.classList.toggle('rev', rev) }
      if (dom.driveFill._tf !== fillTf) { dom.driveFill._tf = fillTf; dom.driveFill.style.transform = fillTf }
    }
    const powerTf = `scaleX(${charge.toFixed(3)})`
    if (labels.power._tf !== powerTf) { labels.power._tf = powerTf; labels.power.style.transform = powerTf }
    if (lastPilotOn !== auto) {
      lastPilotOn = auto
      labels.pilot.classList.toggle('on', auto)
      labels.pilot.setAttribute('aria-pressed', String(auto))
      text(labels.pilot.lastElementChild, auto ? 'Disengage' : 'Autopilot')
    }
    const gc = mission?.gcoin
    if (gc) {
      const nextBonus = gc.sectorHazard?.badge || ''
      if (dom.gcSectorBonus && lastSectorBonus !== nextBonus) {
        lastSectorBonus = nextBonus
        dom.gcSectorBonus.hidden = !nextBonus
        if (nextBonus) {
          text(dom.gcSectorBonus, nextBonus)
          dom.gcSectorBonus.classList.toggle('abyss', gc.sectorHazard?.sector === 2)
        }
      }
      if (lastBank !== gc.bankedG || lastCargo !== gc.unbankedG || lastMultiplier !== gc.multiplier) {
        lastBank=gc.bankedG
        lastCargo=gc.unbankedG
        lastMultiplier=gc.multiplier
        text(dom.gcBanked, gc.bankedG.toLocaleString('en-US') + ' G')
        dom.gcoinHud?.setAttribute('aria-label', 'Vault '+lastBank+' G, aboard '+lastCargo+' G. Open vault and upgrades')
        dom.gcHoldWrap.hidden = gc.unbankedG <= 0
        if (gc.unbankedG > 0) {
          text(dom.gcUnbanked, '+' + gc.unbankedG.toLocaleString('en-US') + ' G')
          text(dom.gcMult, gc.multiplier.toFixed(gc.multiplier % 1 === 0 ? 1 : 2) + '×')
        }
      }
      if (dom.gcoinSiphon) {
        dom.gcoinSiphon.hidden = !gc.siphoning
        if (gc.siphoning) {
          // Predict a missed pickup using the current velocity. Let the
          // pilot choose whether to brake without interfering with steering.
          const seconds = (1-gc.siphonProgress)*getEffectiveSiphonDuration(gc.upgrades)
          const radius = getEffectiveSiphonRadius(gc.upgrades)+(flight.craft?.reach || 0)
          const miss = v.set(gc.nearestBeaconX,gc.nearestBeaconY,gc.nearestBeaconZ)
            .sub(pose.pos).addScaledVector(pose.vel,-seconds).lengthSq()>radius*radius
          text(dom.gcSiphName, miss ? 'Brake to collect' : gc.activeBeaconName || 'Vault Beacon')
          text(dom.gcSiphReward, '+' + (gc.activeBeaconReward || 0) + ' G · ' + Math.round(gc.siphonProgress * 100) + '%')
          if (dom.gcSiphBar) dom.gcSiphBar.style.transform = 'scaleX(' + Math.max(0.02, Math.min(1, gc.siphonProgress)) + ')'
        }
      }
      if (dom.gcoinBankBtn) {
        dom.gcoinBankBtn.hidden = !gc.canBankAtStation
        if (gc.canBankAtStation) {
          text(dom.gcBankAmt, '+' + gc.unbankedG.toLocaleString('en-US') + ' G')
        }
      }
    }
  }

  return { draw, notice, resize }
}
