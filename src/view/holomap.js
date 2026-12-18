import { Vector3 } from 'three'
import { getStationById, getSiteById, resolveEntityWorldPos } from '../world/expedition.js'
import { WORLD_GRAPH } from '../world/graph.js'
import {
  NACRE_CENTER,
  NACRE_RADIUS,
  NACRE_HANDOVER_ALT,
  NACRE_ANCHORS,
  nacreLocalToSector
} from '../world/nacre-terrain.js'

const DEG2RAD = Math.PI / 180
const RAD2DEG = 180 / Math.PI
const _tmpVec = new Vector3()

// Authoritative expedition catalog aligned with handoff/expedition.json & nacre-terrain.js
const AUTHORED_SECTORS = Object.freeze({
  kepler: {
    scenicBody: {
      id: 'body.kepler',
      name: 'Kepler',
      subtitle: 'Ocean World',
      classification: 'SCENIC BODY',
      landable: false,
      color: '#70cfff',
      accent: '#2473c2',
      pos: [0, -7600, -17500],
      visualRadiusM: 4600,
      safeEnvelopeM: 6400,
      hasRings: false
    },
    station: {
      id: 'kepler.meridian',
      name: 'Meridian',
      subtitle: 'Truss Observatory · Dockable',
      pos: [-3360, 1460, -7940]
    },
    sites: [
      {
        id: 'kepler.silent-relay',
        name: 'Silent Relay',
        pos: [2400, 360, -3900],
        main: true,
        action: 'Resolve two bearings and inspect split timestamps',
        effect: 'repair-relay'
      },
      {
        id: 'kepler.mirror-orchard',
        name: 'Mirror Orchard',
        pos: [-14970, -195, 6450],
        main: false,
        action: 'Match drift and isolate the moving mirror return',
        effect: 'open-mirror-lane'
      },
      {
        id: 'kepler.nightline',
        name: 'Nightline Array',
        pos: [3100, 1700, 22000],
        main: false,
        action: 'Observe the array from behind station shadow',
        effect: 'unlock-night-record'
      }
    ]
  },
  vesper: {
    scenicBody: {
      id: 'body.vesper',
      name: 'Vesper',
      subtitle: 'Ringed Giant',
      classification: 'SCENIC BODY',
      landable: false,
      color: '#ffc17f',
      accent: '#d98a3c',
      pos: [9500, -6400, -19200],
      visualRadiusM: 5400,
      safeEnvelopeM: 8600,
      hasRings: true
    },
    station: {
      id: 'vesper.spindle',
      name: 'Spindle',
      subtitle: 'Ice Stream Berth · Dockable',
      pos: [-6400, -920, -10200]
    },
    sites: [
      {
        id: 'vesper.shepherd-gap',
        name: 'Shepherd Gap',
        pos: [-7000, 1400, -23800],
        main: true,
        action: 'Time passage through the moving ice stream',
        effect: 'predict-gaps'
      },
      {
        id: 'vesper.glass-wake',
        name: 'Glass Wake',
        pos: [5400, 1500, 16700],
        main: false,
        action: 'Follow a tender through reflected trails',
        effect: 'unlock-tender-line'
      },
      {
        id: 'vesper.long-shadow',
        name: 'Long Shadow',
        pos: [13210, 3700, -12090],
        main: false,
        action: 'Locate quiet receiver in the rotating lee',
        effect: 'reveal-shadow-track'
      }
    ]
  },
  umbra: {
    scenicBody: {
      id: 'body.umbra',
      name: 'Umbra',
      subtitle: 'Iron Desert Primary',
      classification: 'SCENIC BODY',
      landable: false,
      color: '#ef8b88',
      accent: '#b84038',
      pos: [14800, -7200, -21000],
      visualRadiusM: 5200,
      safeEnvelopeM: 7600,
      hasRings: false
    },
    landableBody: {
      id: 'body.nacre',
      name: 'Nacre',
      subtitle: 'Continuous Airless Moon',
      classification: 'LANDABLE BODY',
      landable: true,
      color: '#c7d5e8',
      accent: '#73e7ff',
      pos: [NACRE_CENTER.x, NACRE_CENTER.y, NACRE_CENTER.z],
      radiusM: NACRE_RADIUS,
      handoverAltM: NACRE_HANDOVER_ALT
    },
    station: {
      id: 'umbra.cairn',
      name: 'Cairn',
      subtitle: 'Low-Orbit Descent Depot · Dockable',
      nacreAnchor: 'orbital-depot'
    },
    sites: [
      {
        id: 'umbra.dust-choir',
        name: 'Dust Choir',
        pos: [13225, 5571, -15092],
        main: false,
        action: 'Separate drifting dust echo from ground return',
        effect: 'reveal-slope-preview'
      },
      {
        id: 'umbra.rim',
        name: 'Rim Observatory',
        nacreAnchor: 'rim-pad',
        landablePad: true,
        main: true,
        action: 'Land on Nacre rim pad and transmit ground return',
        effect: 'activate-surface-guide'
      },
      {
        id: 'umbra.basin',
        name: 'Shadow Basin',
        nacreAnchor: 'shadow-basin',
        landablePad: true,
        main: false,
        action: 'Fly canyon below receiver horizon and triangulate',
        effect: 'record-basin-return'
      }
    ]
  }
})

// System overview 3D layout positions (schematic astronomical constellation)
const SYSTEM_NODE_POS = Object.freeze({
  kepler: [-6200, 800, 2600],
  vesper: [5600, 1400, -3400],
  umbra: [400, -1200, -6800]
})

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v))
}

function resolveAnchorPos(anchorId, simTime = 0) {
  const anchor = NACRE_ANCHORS[anchorId]
  if (!anchor) return [NACRE_CENTER.x, NACRE_CENTER.y, NACRE_CENTER.z]
  nacreLocalToSector(anchor.localPos, simTime, _tmpVec)
  return [_tmpVec.x, _tmpVec.y, _tmpVec.z]
}

/**
 * Builds the complete, normalized tactical catalog for all sectors from WORLD_GRAPH,
 * authored expedition stations/sites, and live Nacre rotating surface pads.
 */
export function buildExpeditionCatalog(graph = WORLD_GRAPH, simTime = 0, signalStates = {}) {
  const sectors = new Map()
  const allTargets = new Map()

  for (const sec of graph.sectors) {
    const auth = AUTHORED_SECTORS[sec.id] || {}
    const targets = []

    // Gates
    for (let i = 0; i < sec.gates.length; i++) {
      const g = sec.gates[i]
      const destSec = graph.sectors[g.toIndex]
      const target = {
        id: g.id,
        kind: 'gate',
        name: `${destSec ? destSec.gate : g.to} Gate`,
        shortLabel: destSec ? `${destSec.gate.toUpperCase()} GATE` : g.id.toUpperCase(),
        subtitle: `Jump corridor → ${destSec ? destSec.name : g.to}`,
        sectorId: sec.id,
        sectorIndex: sec.index,
        gateIndex: i,
        toSectorId: g.to,
        toSectorIndex: g.toIndex,
        pos: [g.pos.x, g.pos.y, g.pos.z],
        yaw: g.yaw,
        scale: g.scale,
        color: destSec ? destSec.color : '#73e7ff',
        bodyClass: null,
        dockable: false,
        landable: false
      }
      targets.push(target)
      allTargets.set(target.id, target)
    }

    // Dockable station
    if (auth.station) {
      const station = getStationById(auth.station.id)
      const pos = station ? resolveEntityWorldPos(station, simTime).toArray() : auth.station.nacreAnchor
        ? resolveAnchorPos(auth.station.nacreAnchor, simTime)
        : auth.station.pos.slice()
      const target = {
        id: auth.station.id,
        kind: 'station',
        name: auth.station.name,
        shortLabel: auth.station.name.toUpperCase(),
        subtitle: auth.station.subtitle || 'Dockable station',
        sectorId: sec.id,
        sectorIndex: sec.index,
        pos,
        nacreAnchor: auth.station.nacreAnchor || null,
        color: '#ffb357',
        bodyClass: auth.station.nacreAnchor ? 'LANDABLE BODY ORBIT' : 'ORBITAL STATION',
        dockable: true,
        landable: false
      }
      targets.push(target)
      allTargets.set(target.id, target)
    }

    // Echo survey sites & Nacre landable pads
    if (Array.isArray(auth.sites)) {
      for (const s of auth.sites) {
        const entity = getSiteById(s.id)
        const pos = entity ? resolveEntityWorldPos(entity, simTime).toArray() : s.nacreAnchor ? resolveAnchorPos(s.nacreAnchor, simTime) : s.pos.slice()
        const sigInfo = signalStates[s.id] || {}
        const sigState = sigInfo.state || 'available'
        const target = {
          id: s.id,
          kind: s.landablePad ? 'pad' : 'site',
          name: s.name,
          shortLabel: s.name.toUpperCase(),
          subtitle: s.landablePad ? 'Nacre Surface Pad · Landable' : (s.main ? 'Primary Echo Lead' : 'Echo Survey Site'),
          action: s.action || '',
          effect: s.effect || '',
          main: Boolean(s.main),
          sectorId: sec.id,
          sectorIndex: sec.index,
          pos,
          nacreAnchor: s.nacreAnchor || null,
          signalState: sigState,
          uncertaintyM: typeof sigInfo.uncertaintyM === 'number'
            ? sigInfo.uncertaintyM
            : (sigState === 'available' ? 1400 : ['one_bearing','one-bearing'].includes(sigState) ? 680 : 0),
          color: s.landablePad ? '#8ef5c8' : '#73e7ff',
          bodyClass: s.landablePad ? 'LANDABLE BODY' : null,
          dockable: false,
          landable: Boolean(s.landablePad)
        }
        targets.push(target)
        allTargets.set(target.id, target)
      }
    }

    const bodies = []
    if (auth.scenicBody) {
      bodies.push({ ...auth.scenicBody, sectorId: sec.id })
    }
    if (auth.landableBody) {
      bodies.push({ ...auth.landableBody, sectorId: sec.id })
    }

    sectors.set(sec.id, {
      id: sec.id,
      index: sec.index,
      name: sec.name,
      gateLabel: sec.gate,
      code: sec.code,
      type: sec.type,
      color: sec.color,
      systemPos: SYSTEM_NODE_POS[sec.id] || [sec.index * 5000 - 5000, 0, 0],
      bodies,
      targets
    })
  }

  return { sectors, allTargets }
}

/**
 * Formats range with unit hysteresis to prevent rapid `m` <-> `km` flicker near 1 km.
 * - Switches from `km` down to `m` only below 850 m.
 * - Switches from `m` up to `km` only above 1250 m.
 */
export function formatRangeWithHysteresis(meters, currentUnit = 'km') {
  const m = Math.max(0, Number.isFinite(meters) ? meters : 0)
  let unit = currentUnit === 'm' ? 'm' : 'km'
  if (unit === 'km' && m < 850) unit = 'm'
  else if (unit === 'm' && m > 1250) unit = 'km'
  const text = unit === 'km'
    ? `${(m / 1000).toFixed(m >= 100000 ? 1 : 2)} km`
    : `${Math.round(m)} m`
  return { text, unit }
}

/**
 * Formats ETA in MM:SS or explicit unknown/hold readout.
 */
export function formatEta(etaSec) {
  if (etaSec === null || etaSec === undefined || !Number.isFinite(etaSec) || etaSec < 0) {
    return 'NO CLOSURE'
  }
  if (etaSec > 3599) return '> 60m'
  const total = Math.round(etaSec)
  const mins = Math.floor(total / 60)
  const secs = total % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

/**
 * Computes true 3D range, signed closure rate (m/s), and ETA from ship to target.
 */
export function computeTargetTelemetry(ship, target, navSolution = null) {
  if (!target) {
    return { rangeM: null, closureMps: 0, etaSec: null, remoteSector: false }
  }
  if (navSolution && navSolution.targetId === target.id && Number.isFinite(navSolution.rangeM)) {
    return {
      rangeM: navSolution.rangeM,
      closureMps: navSolution.closureMps ?? 0,
      etaSec: navSolution.etaSec ?? null,
      remoteSector: false
    }
  }
  const shipSector = ship?.sectorId || 'kepler'
  if (target.sectorId && target.sectorId !== shipSector) {
    return { rangeM: null, closureMps: 0, etaSec: null, remoteSector: true }
  }
  const sp = ship?.pos || [0, 0, 0]
  const sv = ship?.vel || [0, 0, 0]
  const tp = target.pos || [0, 0, 0]
  const dx = tp[0] - sp[0]
  const dy = tp[1] - sp[1]
  const dz = tp[2] - sp[2]
  const rangeM = Math.hypot(dx, dy, dz)
  const closureMps = rangeM > 1e-6 ? (sv[0] * dx + sv[1] * dy + sv[2] * dz) / rangeM : 0
  const etaSec = closureMps > 1 ? rangeM / closureMps : null
  return { rangeM, closureMps, etaSec, remoteSector: false }
}

/**
 * Projects a 3D world point `[x, y, z]` into 2D canvas coordinates using either
 * custom 3D perspective projection (`camera.orthoBlend < 0.99`) or top-down flat
 * orthographic projection (`camera.orthoBlend >= 0.99`).
 */
export function projectHolomapPoint(worldPos, camera, width, height) {
  const dx = worldPos[0] - camera.focus[0]
  const dy = worldPos[1] - camera.focus[1]
  const dz = worldPos[2] - camera.focus[2]

  const cy = Math.cos(camera.yaw)
  const sy = Math.sin(camera.yaw)
  // Yaw around world +Y
  const x1 = dx * cy - dz * sy
  const z1 = dx * sy + dz * cy
  const y1 = dy

  // Pitch around camera X (pitch = 0 -> horizontal; pitch = PI/2 -> top-down)
  const cp = Math.cos(camera.pitch)
  const sp = Math.sin(camera.pitch)
  const y2 = y1 * cp - z1 * sp
  const z2 = y1 * sp + z1 * cp

  // Camera sits at +distance along rotated Z looking toward origin
  const camZ = camera.distance - z2
  const minDim = Math.min(width, height)
  const fovRad = (camera.fovDeg ?? 44) * DEG2RAD
  const focal = (minDim * 0.52) / Math.tan(fovRad * 0.5)

  const orthoScale = focal / Math.max(200, camera.distance)
  const blend = clamp(camera.orthoBlend ?? 0, 0, 1)

  if (blend < 0.995 && camZ <= 20) {
    return { x: width * 0.5, y: height * 0.5, depth: camZ, scale: 0, visible: false }
  }

  const perspScale = focal / Math.max(20, camZ)
  const scale = perspScale * (1 - blend) + orthoScale * blend

  const sx = width * 0.5 + x1 * scale
  const syScreen = height * 0.5 - y2 * scale

  return {
    x: sx,
    y: syScreen,
    depth: camZ,
    scale,
    visible: Number.isFinite(sx) && Number.isFinite(syScreen) && scale > 0
  }
}

// ---------------------------------------------------------------------------
// Scoped CSS (injected ONLY inside containerEl — never touches document.head)
// ---------------------------------------------------------------------------

const SCOPED_CSS = `
.al-holo-root{position:relative;display:flex;flex-direction:column;width:100%;height:auto;min-height:0;background:radial-gradient(ellipse at 50% 42%,#0c1f35 0%,#050d1a 62%,#02060e 100%);border:1px solid rgba(115,231,255,.26);border-radius:12px;overflow:hidden;color:#f2f8ff;font-family:Sans,'Space Grotesk',system-ui,sans-serif;user-select:none}
.al-holo-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;background:rgba(4,12,24,.88);border-bottom:1px solid rgba(115,231,255,.18);flex-wrap:wrap;z-index:2}
.al-holo-tabs,.al-holo-tools{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.al-holo-btn{appearance:none;background:rgba(16,36,58,.68);border:1px solid rgba(135,176,210,.28);color:#cbe0f5;border-radius:6px;padding:5px 9px;font:600 11px/1 Mono,'IBM Plex Mono',monospace;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:border-color .15s,background .15s,color .15s}
.al-holo-btn:hover{border-color:rgba(255,179,87,.72);color:#ffb357;background:rgba(30,52,78,.85)}
.al-holo-btn:focus-visible{outline:2px solid #ffb357;outline-offset:2px}
.al-holo-btn[aria-selected="true"],.al-holo-btn[aria-pressed="true"]{background:rgba(255,179,87,.18);border-color:#ffb357;color:#ffb357}
.al-holo-dot{width:7px;height:7px;border-radius:50%;display:inline-block}
.al-holo-stage{position:relative;flex:1 0 clamp(228px,35vh,360px);min-height:0;overflow:hidden}
.al-holo-canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}
.al-holo-canvas.dragging{cursor:grabbing}
.al-holo-canvas.hovering{cursor:pointer}
.al-holo-footer{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:5px 10px;background:rgba(3,9,18,.9);border-top:1px solid rgba(115,231,255,.14);flex-wrap:wrap;z-index:2}
.al-holo-legend{pointer-events:none;font:500 10px/1.2 Mono,'IBM Plex Mono',monospace;letter-spacing:.05em;color:rgba(186,212,235,.82);white-space:nowrap}
.al-holo-hint{pointer-events:none;font:500 10px/1.2 Mono,'IBM Plex Mono',monospace;letter-spacing:.04em;color:rgba(160,192,220,.7);white-space:nowrap}
.al-holo-inspector{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;background:rgba(4,12,24,.94);border-top:1px solid rgba(115,231,255,.2);flex-wrap:wrap;z-index:2}
.al-holo-info{display:flex;flex-direction:column;gap:4px;min-width:200px;flex:1 1 240px}
.al-holo-title-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.al-holo-name{font:700 14px/1.2 Sans,sans-serif;color:#f2f8ff}
.al-holo-badge{font:600 10px/1 Mono,monospace;letter-spacing:.08em;text-transform:uppercase;padding:3px 6px;border-radius:4px;border:1px solid rgba(115,231,255,.35);color:#73e7ff;background:rgba(115,231,255,.1)}
.al-holo-badge.landable{border-color:rgba(142,245,200,.55);color:#8ef5c8;background:rgba(142,245,200,.14)}
.al-holo-badge.scenic{border-color:rgba(255,193,127,.45);color:#ffc17f;background:rgba(255,193,127,.1)}
.al-holo-badge.blocked{border-color:rgba(255,112,112,.7);color:#ff8f8f;background:rgba(255,80,80,.16)}
.al-holo-metrics{display:flex;gap:12px;flex-wrap:wrap;font:500 11px/1.3 Mono,monospace;color:#b4c6d6}
.al-holo-metrics strong{color:#f2f8ff;font-weight:600}
.al-holo-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.al-holo-cta{appearance:none;background:#ffb357;color:#111922;border:1px solid #ffb357;border-radius:6px;padding:7px 12px;font:700 11px/1 Mono,monospace;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}
.al-holo-cta:hover{background:#ffca86;border-color:#ffca86}
.al-holo-cta:focus-visible{outline:2px solid #73e7ff;outline-offset:2px}
.al-holo-sec-btn{appearance:none;background:rgba(115,231,255,.1);color:#d8f4ff;border:1px solid rgba(115,231,255,.34);border-radius:6px;padding:7px 10px;font:600 11px/1 Mono,monospace;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}
.al-holo-sec-btn:hover{border-color:#ffb357;color:#ffb357}
@media(max-width:650px){
  .al-holo-inspector{padding:9px;gap:8px}
  .al-holo-hint,.al-holo-dot,.al-holo-title-row .scenic{display:none}
  .al-holo-bar{padding:7px;gap:6px}
  .al-holo-btn{padding:7px 6px;font-size:10px;letter-spacing:.02em}
  .al-holo-metrics{gap:4px 10px;font-size:10px}
  .al-holo-actions{width:100%}
  .al-holo-actions button{font-size:10px;letter-spacing:.04em;padding:10px 6px;flex:auto;justify-content:center}
  .al-holo-footer{padding:6px 8px}.al-holo-legend{white-space:normal;font-size:9px}
}
.al-holo-abort-btn{appearance:none;background:rgba(255,95,95,.18);color:#ffb0b0;border:1px solid rgba(255,110,110,.55);border-radius:6px;padding:7px 10px;font:600 11px/1 Mono,monospace;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}
`

// ---------------------------------------------------------------------------
// Interactive 3D Holographic Tactical Star Chart Factory
// ---------------------------------------------------------------------------

/**
 * Mounts an interactive 3D Holographic Tactical Star Chart strictly inside `containerEl`.
 * Never mutates DOM outside `containerEl`.
 *
 * @param {HTMLElement} containerEl
 * @param {object} [options]
 */
/**
 * Pure deterministic 2D screen-space label de-overlapping solver.
 * Places rectangular callout cards around their anchors without intersecting
 * previously placed labels, clamping strictly within the canvas safe margin.
 */
export function resolveLabelLayout(items, width, height, margin = 8) {
  const placed = []
  const pad = 4
  const overlaps = (a, b) =>
    a.x < b.x + b.w + pad &&
    a.x + a.w + pad > b.x &&
    a.y < b.y + b.h + pad &&
    a.y + a.h + pad > b.y

  const sorted = items.map((item, idx) => ({ ...item, _idx: idx }))
    .sort((a, b) => (b.priority || 0) - (a.priority || 0))

  const results = new Array(items.length)
  for (const it of sorted) {
    const bw = it.w
    const bh = it.h
    const ax = it.anchorX
    const ay = it.anchorY
    const candidates = [
      [ax + 13, ay - bh * 0.5],
      [ax - 13 - bw, ay - bh * 0.5],
      [ax + 13, ay - bh - 8],
      [ax + 13, ay + 10],
      [ax - 13 - bw, ay - bh - 8],
      [ax - 13 - bw, ay + 10],
      [ax - bw * 0.5, ay - bh - 16],
      [ax - bw * 0.5, ay + 16],
      [ax + 24, ay - bh - 26],
      [ax + 24, ay + 26],
      [ax - 24 - bw, ay - bh - 26],
      [ax - 24 - bw, ay + 26],
      [ax - bw * 0.5, ay - bh - 44],
      [ax - bw * 0.5, ay + 44]
    ]
    let chosen = null
    let bestScore = Infinity
    for (let i = 0; i < candidates.length; i++) {
      const cx = clamp(candidates[i][0], margin, Math.max(margin, width - bw - margin))
      const cy = clamp(candidates[i][1], margin, Math.max(margin, height - bh - margin))
      const box = { x: cx, y: cy, w: bw, h: bh }
      let hitCount = 0
      for (let j = 0; j < placed.length; j++) {
        if (overlaps(box, placed[j])) hitCount++
      }
      const distPenalty = Math.hypot((cx + bw * 0.5) - ax, (cy + bh * 0.5) - ay) * 0.015
      const score = hitCount * 1000 + i * 2 + distPenalty
      if (score < bestScore) {
        bestScore = score
        chosen = { ...box, nudged: i > 1 }
        if (hitCount === 0 && i <= 1) break
      }
    }
    placed.push(chosen)
    results[it._idx] = { ...it, x: chosen.x, y: chosen.y, nudged: chosen.nudged }
  }
  return results
}

export function createHolomap(containerEl, options = {}) {
  if (!containerEl || typeof containerEl.appendChild !== 'function') {
    throw new TypeError('createHolomap requires a valid DOM container element')
  }

  const graph = options.graph || WORLD_GRAPH
  const reducedMotion = Boolean(options.reducedMotion)
  const onSelect = typeof options.onSelect === 'function' ? options.onSelect : null
  const onConfirm = options.onConfirm || onSelect
  const onAutopilot = typeof options.onAutopilot === 'function' ? options.onAutopilot : null
  const onAbortRoute = typeof options.onAbortRoute === 'function' ? options.onAbortRoute : null
  const onTabChange = typeof options.onTabChange === 'function' ? options.onTabChange : null

  const initialSectorId = typeof options.initialSector === 'number'
    ? (graph.sectors[options.initialSector]?.id || 'kepler')
    : (options.initialSector || 'kepler')

  let activeTab = options.initialTab || initialSectorId
  let viewMode = options.initialMode === 'flat' ? 'flat' : '3d'
  let simTime = 0
  let gridUnit = 'km'
  let rangeUnit = 'km'
  let disposed = false
  let rafId = 0

  let state = {
    ship: {
      sectorId: initialSectorId,
      pos: [0, 0, 0],
      vel: [0, 0, 0],
      headingDeg: 0
    },
    nav: null,
    echo: {
      bearings: [],
      sites: {},
      constellations: [],
      activeSignalId: null
    },
    traffic: [],
    blockedRoute: null,
    pendingRoute: null
  }

  let catalog = buildExpeditionCatalog(graph, simTime, state.echo.sites)
  let selectedTargetId = options.initialTargetId || catalog.sectors.get(initialSectorId)?.targets[0]?.id || null
  let hoveredHit = null
  let hitList = []
  let placedBoxes = []

  // Camera state (current + target for smooth damping)
  const defaultCameraFor = (tab, mode) => {
    const isFlat = mode === 'flat'
    if (tab === 'system') {
      return {
        yaw: isFlat ? 0 : -0.34,
        pitch: isFlat ? Math.PI * 0.5 : 0.62,
        distance: 20500,
        focus: [0, 0, -2500],
        orthoBlend: isFlat ? 1 : 0,
        fovDeg: 44
      }
    }
    return {
      yaw: isFlat ? 0 : -0.46,
      pitch: isFlat ? Math.PI * 0.5 : 0.58,
      distance: 28000,
      focus: [0, 0, -4500],
      orthoBlend: isFlat ? 1 : 0,
      fovDeg: 44
    }
  }

  const cam = defaultCameraFor(activeTab, viewMode)
  const camTarget = { ...cam, focus: cam.focus.slice() }

  // Clear container and build scoped UI strictly inside containerEl
  containerEl.innerHTML = ''
  const styleEl = containerEl.ownerDocument.createElement('style')
  styleEl.textContent = SCOPED_CSS

  const root = containerEl.ownerDocument.createElement('div')
  root.className = 'al-holo-root'
  root.setAttribute('role', 'region')
  root.setAttribute('aria-label', '3D Holographic Tactical Star Chart')

  // Top toolbar
  const bar = containerEl.ownerDocument.createElement('div')
  bar.className = 'al-holo-bar'

  const tabsWrap = containerEl.ownerDocument.createElement('div')
  tabsWrap.className = 'al-holo-tabs'
  tabsWrap.setAttribute('role', 'tablist')

  const tabButtons = new Map()
  const makeTab = (id, label, dotColor = null) => {
    const btn = containerEl.ownerDocument.createElement('button')
    btn.type = 'button'
    btn.className = 'al-holo-btn'
    btn.setAttribute('role', 'tab')
    btn.dataset.tab = id
    if (dotColor) {
      const dot = containerEl.ownerDocument.createElement('span')
      dot.className = 'al-holo-dot'
      dot.style.background = dotColor
      btn.appendChild(dot)
    }
    btn.appendChild(containerEl.ownerDocument.createTextNode(label))
    btn.addEventListener('click', () => setTab(id))
    tabsWrap.appendChild(btn)
    tabButtons.set(id, btn)
  }

  makeTab('system', 'System', '#73e7ff')
  for (const sec of graph.sectors) {
    makeTab(sec.id, sec.gate, sec.color)
  }

  const toolsWrap = containerEl.ownerDocument.createElement('div')
  toolsWrap.className = 'al-holo-tools'

  const modeBtn = containerEl.ownerDocument.createElement('button')
  modeBtn.type = 'button'
  modeBtn.className = 'al-holo-btn'
  modeBtn.title = 'Toggle 3D Perspective / Flat 2D Orthographic Chart'
  modeBtn.addEventListener('click', () => setMode(viewMode === '3d' ? 'flat' : '3d'))

  const zoomOutBtn = containerEl.ownerDocument.createElement('button')
  zoomOutBtn.type = 'button'
  zoomOutBtn.className = 'al-holo-btn'
  zoomOutBtn.textContent = '−'
  zoomOutBtn.title = 'Zoom out'
  zoomOutBtn.setAttribute('aria-label', 'Zoom out')
  zoomOutBtn.addEventListener('click', () => zoomBy(1.28))

  const zoomInBtn = containerEl.ownerDocument.createElement('button')
  zoomInBtn.type = 'button'
  zoomInBtn.className = 'al-holo-btn'
  zoomInBtn.textContent = '+'
  zoomInBtn.title = 'Zoom in'
  zoomInBtn.setAttribute('aria-label', 'Zoom in')
  zoomInBtn.addEventListener('click', () => zoomBy(0.78))

  const fitBtn = containerEl.ownerDocument.createElement('button')
  fitBtn.type = 'button'
  fitBtn.className = 'al-holo-btn'
  fitBtn.textContent = 'Fit'
  fitBtn.title = 'Reset chart camera'
  fitBtn.addEventListener('click', () => resetCamera())

  toolsWrap.append(modeBtn, zoomOutBtn, zoomInBtn, fitBtn)
  bar.append(tabsWrap, toolsWrap)

  // Stage & Canvas
  const stage = containerEl.ownerDocument.createElement('div')
  stage.className = 'al-holo-stage'

  const canvas = containerEl.ownerDocument.createElement('canvas')
  canvas.className = 'al-holo-canvas'
  canvas.tabIndex = 0
  canvas.setAttribute('aria-label', 'Interactive tactical star chart canvas')
  const ctx = canvas.getContext('2d')

  const footer = containerEl.ownerDocument.createElement('div')
  footer.className = 'al-holo-footer'

  const legend = containerEl.ownerDocument.createElement('div')
  legend.className = 'al-holo-legend'
  legend.textContent = '◇ GATE  □ STATION  △ ECHO  ▽ PAD  ▲ SHIP'

  const hint = containerEl.ownerDocument.createElement('div')
  hint.className = 'al-holo-hint'
  hint.textContent = 'Drag orbit · Scroll zoom · Click select'

  footer.append(legend, hint)
  stage.append(canvas)

  // Inspector Strip
  const inspector = containerEl.ownerDocument.createElement('div')
  inspector.className = 'al-holo-inspector'

  const infoBox = containerEl.ownerDocument.createElement('div')
  infoBox.className = 'al-holo-info'
  const titleRow = containerEl.ownerDocument.createElement('div')
  titleRow.className = 'al-holo-title-row'
  const nameEl = containerEl.ownerDocument.createElement('span')
  nameEl.className = 'al-holo-name'
  const kindBadge = containerEl.ownerDocument.createElement('span')
  kindBadge.className = 'al-holo-badge'
  const bodyBadge = containerEl.ownerDocument.createElement('span')
  bodyBadge.className = 'al-holo-badge'
  bodyBadge.hidden = true
  const blockedBadge = containerEl.ownerDocument.createElement('span')
  blockedBadge.className = 'al-holo-badge blocked'
  blockedBadge.hidden = true
  titleRow.append(nameEl, kindBadge, bodyBadge, blockedBadge)

  const metricsEl = containerEl.ownerDocument.createElement('div')
  metricsEl.className = 'al-holo-metrics'
  infoBox.append(titleRow, metricsEl)

  const actionsWrap = containerEl.ownerDocument.createElement('div')
  actionsWrap.className = 'al-holo-actions'

  const selectBtn = containerEl.ownerDocument.createElement('button')
  selectBtn.type = 'button'
  selectBtn.className = 'al-holo-sec-btn'
  selectBtn.textContent = 'Set Target'
  selectBtn.addEventListener('click', () => {
    const t = getSelectedTarget()
    if (t && onConfirm) onConfirm(t)
  })

  const autoBtn = containerEl.ownerDocument.createElement('button')
  autoBtn.type = 'button'
  autoBtn.className = 'al-holo-cta'
  autoBtn.textContent = 'Engage Autopilot'
  autoBtn.addEventListener('click', () => {
    const t = getSelectedTarget()
    if (t && onAutopilot) onAutopilot(t)
  })

  const abortBtn = containerEl.ownerDocument.createElement('button')
  abortBtn.type = 'button'
  abortBtn.className = 'al-holo-abort-btn'
  abortBtn.textContent = 'Abort Route'
  abortBtn.hidden = true
  abortBtn.addEventListener('click', () => {
    const t = getSelectedTarget()
    if (onAbortRoute) onAbortRoute(t)
  })

  actionsWrap.append(abortBtn, selectBtn, autoBtn)
  inspector.append(infoBox, actionsWrap)

  root.append(bar, stage, footer, inspector)
  containerEl.append(styleEl, root)

  // -------------------------------------------------------------------------
  // Helpers & State Updates
  // -------------------------------------------------------------------------

  let width = 640
  let height = 360
  let dpr = 1

  function syncToolbar() {
    for (const [id, btn] of tabButtons.entries()) {
      btn.setAttribute('aria-selected', id === activeTab ? 'true' : 'false')
    }
    modeBtn.textContent = viewMode === '3d' ? 'View: 3D' : 'View: Flat'
    modeBtn.setAttribute('aria-pressed', viewMode === 'flat' ? 'true' : 'false')
    hint.textContent = options.touch
      ? (viewMode === '3d' ? 'Drag to orbit · Pinch to zoom · Two fingers to pan' : 'Drag to pan · Pinch to zoom')
      : viewMode === '3d'
      ? 'Drag orbit · Shift-drag pan · Scroll zoom · Click select'
      : 'Flat 2D · Drag pan · Scroll zoom · Click select'
  }

  function resetCamera() {
    const def = defaultCameraFor(activeTab, viewMode)
    camTarget.yaw = def.yaw
    camTarget.pitch = def.pitch
    camTarget.distance = def.distance
    camTarget.focus = def.focus.slice()
    camTarget.orthoBlend = def.orthoBlend
    if (reducedMotion) snapCamera()
    scheduleRender()
  }

  function snapCamera() {
    cam.yaw = camTarget.yaw
    cam.pitch = camTarget.pitch
    cam.distance = camTarget.distance
    cam.focus[0] = camTarget.focus[0]
    cam.focus[1] = camTarget.focus[1]
    cam.focus[2] = camTarget.focus[2]
    cam.orthoBlend = camTarget.orthoBlend
  }

  function zoomBy(factor) {
    const minDist = activeTab === 'system' ? 6000 : 1200
    const maxDist = activeTab === 'system' ? 46000 : 88000
    camTarget.distance = clamp(camTarget.distance * factor, minDist, maxDist)
    if (reducedMotion) cam.distance = camTarget.distance
    scheduleRender()
  }

  function setMode(mode) {
    const next = mode === 'flat' ? 'flat' : '3d'
    if (next === viewMode) return
    viewMode = next
    if (viewMode === 'flat') {
      camTarget.pitch = Math.PI * 0.5
      camTarget.yaw = 0
      camTarget.orthoBlend = 1
    } else {
      camTarget.pitch = 0.58
      camTarget.yaw = -0.44
      camTarget.orthoBlend = 0
    }
    if (reducedMotion) snapCamera()
    syncToolbar()
    scheduleRender()
  }

  function setTab(tabId) {
    if (tabId !== 'system' && !catalog.sectors.has(tabId)) return
    if (activeTab === tabId) return
    activeTab = tabId
    // Preserve chosen target across level/tab switches (docs/01-VISION.md)
    resetCamera()
    syncToolbar()
    updateInspector()
    if (onTabChange) onTabChange(activeTab)
    scheduleRender()
  }

  function getSelectedTarget() {
    if (selectedTargetId && catalog.allTargets.has(selectedTargetId)) {
      return catalog.allTargets.get(selectedTargetId)
    }
    const sec = catalog.sectors.get(state.ship.sectorId) || catalog.sectors.values().next().value
    return sec?.targets[0] || null
  }

  function selectTarget(targetId, { notify = true } = {}) {
    if (!catalog.allTargets.has(targetId)) return null
    selectedTargetId = targetId
    const target = catalog.allTargets.get(targetId)
    updateInspector()
    scheduleRender()
    if (notify && onSelect) onSelect(target)
    return target
  }

  function nearestSafeStoppingPoint(sectorId, shipPos) {
    const sec = catalog.sectors.get(sectorId)
    if (!sec) return null
    const station = sec.targets.find(t => t.kind === 'station')
    if (station) return station
    let best = null
    let bestD = Infinity
    for (const t of sec.targets) {
      if (t.kind === 'gate') {
        const d = Math.hypot(t.pos[0] - shipPos[0], t.pos[1] - shipPos[1], t.pos[2] - shipPos[2])
        if (d < bestD) { bestD = d; best = t }
      }
    }
    return best
  }

  function getPendingRouteInfo() {
    const pr = state.pendingRoute
    if (!pr) return null
    const destSec = pr.sectorId
      ? catalog.sectors.get(pr.sectorId)
      : (typeof pr.sectorIndex === 'number'
          ? Array.from(catalog.sectors.values()).find(s => s.index === pr.sectorIndex)
          : null)
    const gateTarget = pr.gateId ? catalog.allTargets.get(pr.gateId) : null
    const gateLabel = pr.gateLabel || destSec?.gateLabel || gateTarget?.name?.replace(/\s+Gate$/i, '') || 'Jump'
    return {
      ...pr,
      gateLabel,
      destSectorId: pr.sectorId || destSec?.id || gateTarget?.toSectorId || null,
      name: pr.name || catalog.allTargets.get(pr.targetId)?.name || pr.targetId || 'Destination'
    }
  }

  function updateInspector() {
    const target = getSelectedTarget()
    if (!target) {
      nameEl.textContent = 'No Target Selected'
      kindBadge.textContent = 'STANDBY'
      bodyBadge.hidden = true
      blockedBadge.hidden = true
      metricsEl.textContent = 'Select a gate, station, Echo site, or surface pad on the chart.'
      return
    }

    const sec = catalog.sectors.get(target.sectorId)
    const tel = computeTargetTelemetry(state.ship, target, state.nav)
    autoBtn.textContent = tel.remoteSector
      ? 'Route via ' + (sec?.gateLabel || sec?.name?.split(' ')[0] || 'Jump') + ' Gate'
      : 'Engage Autopilot'
    const blocked = state.blockedRoute && (!state.blockedRoute.targetId || state.blockedRoute.targetId === target.id)
      ? state.blockedRoute
      : null
    const pendingRoute = getPendingRouteInfo()

    nameEl.textContent = `${target.name} · ${sec ? sec.code : target.sectorId.toUpperCase()}`
    kindBadge.textContent = target.kind === 'gate'
      ? 'JUMP GATE'
      : target.kind === 'station'
        ? 'DOCKABLE STATION'
        : target.kind === 'pad'
          ? 'LANDABLE PAD'
          : `ECHO · ${(target.signalState || 'available').replace('_', ' ').toUpperCase()}`

    if (target.landable || target.sectorId === 'umbra' && target.nacreAnchor) {
      bodyBadge.hidden = false
      bodyBadge.className = 'al-holo-badge landable'
      bodyBadge.textContent = 'LANDABLE BODY · NACRE'
    } else if (sec?.bodies?.[0]) {
      bodyBadge.hidden = false
      bodyBadge.className = 'al-holo-badge scenic'
      bodyBadge.textContent = `${sec.bodies[0].classification} · ${sec.bodies[0].name}`
    } else {
      bodyBadge.hidden = true
    }

    if (blocked) {
      blockedBadge.hidden = false
      blockedBadge.textContent = `BLOCKED · ${blocked.reason}`
      abortBtn.hidden = false
      abortBtn.textContent = pendingRoute ? 'Cancel Route' : 'Abort Route'
    } else if (pendingRoute) {
      blockedBadge.hidden = true
      abortBtn.hidden = false
      abortBtn.textContent = 'Cancel Route'
    } else {
      blockedBadge.hidden = true
      abortBtn.hidden = true
      abortBtn.textContent = 'Abort Route'
    }

    metricsEl.textContent = ''
    const addMetric = (label, value) => {
      const span = containerEl.ownerDocument.createElement('span')
      span.appendChild(containerEl.ownerDocument.createTextNode(`${label} `))
      const strong = containerEl.ownerDocument.createElement('strong')
      strong.textContent = value
      span.appendChild(strong)
      metricsEl.appendChild(span)
    }

    if (tel.remoteSector) {
      addMetric('ROUTE', `CROSS-SECTOR (${sec?.name || target.sectorId})`)
    } else if (tel.rangeM !== null) {
      const formatted = formatRangeWithHysteresis(tel.rangeM, rangeUnit)
      rangeUnit = formatted.unit
      const sign = tel.closureMps >= 0 ? '+' : ''
      addMetric('RANGE', formatted.text)
      addMetric('CLOSURE', `${sign}${Math.round(tel.closureMps)} m/s`)
      addMetric('ETA', formatEta(tel.etaSec))
    }
    if (pendingRoute) {
      addMetric('QUEUED', `${pendingRoute.gateLabel} → ${pendingRoute.name}`)
    }
    if (target.uncertaintyM > 0) {
      const u = formatRangeWithHysteresis(target.uncertaintyM, 'km')
      addMetric('UNCERTAINTY', `±${u.text}`)
    }
    const safeStop = nearestSafeStoppingPoint(target.sectorId, state.ship.pos)
    if (safeStop) {
      addMetric('SAFE STOP', safeStop.name)
    }
    if (blocked?.stagingPoint) {
      addMetric('STAGING', String(blocked.stagingPoint))
    }
  }

  // -------------------------------------------------------------------------
  // Canvas Drawing Primitives (3D Perspective + Flat 2D Tactical Star Chart)
  // -------------------------------------------------------------------------

  function drawPill(x, y, text, { bg = 'rgba(3,10,20,0.84)', border = 'rgba(115,231,255,0.45)', fg = '#e9f6ff', font = '600 9px Mono, monospace' } = {}) {
    ctx.save()
    ctx.font = font
    const tw = ctx.measureText(text).width
    const pw = tw + 10
    const ph = 15
    const rx = Math.round(x - pw * 0.5)
    const ry = Math.round(y - ph * 0.5)
    ctx.fillStyle = bg
    ctx.strokeStyle = border
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.roundRect ? ctx.roundRect(rx, ry, pw, ph, 4) : ctx.rect(rx, ry, pw, ph)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = fg
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, x, y + 0.5)
    placedBoxes.push({ x: rx, y: ry, w: pw, h: ph })
    ctx.restore()
  }

  function placeLabelBox(ax, ay, bw, bh) {
    const pad = 4
    const hits = (b) => {
      let c = 0
      for (let i = 0; i < placedBoxes.length; i++) {
        const o = placedBoxes[i]
        if (b.x < o.x + o.w + pad && b.x + b.w + pad > o.x && b.y < o.y + o.h + pad && b.y + b.h + pad > o.y) c++
      }
      return c
    }
    const candidates = [
      [ax + 13, ay - bh * 0.5],
      [ax - 13 - bw, ay - bh * 0.5],
      [ax + 13, ay - bh - 9],
      [ax + 13, ay + 11],
      [ax - 13 - bw, ay - bh - 9],
      [ax - 13 - bw, ay + 11],
      [ax - bw * 0.5, ay - bh - 16],
      [ax - bw * 0.5, ay + 16],
      [ax + 24, ay - bh - 26],
      [ax + 24, ay + 26],
      [ax - 24 - bw, ay - bh - 26],
      [ax - 24 - bw, ay + 26],
      [ax - bw * 0.5, ay - bh - 44],
      [ax - bw * 0.5, ay + 44]
    ]
    let best = null
    let bestScore = Infinity
    for (let i = 0; i < candidates.length; i++) {
      const cx = clamp(candidates[i][0], 8, Math.max(8, width - bw - 8))
      const cy = clamp(candidates[i][1], 8, Math.max(8, height - bh - 8))
      const box = { x: cx, y: cy, w: bw, h: bh, nudged: i > 1 }
      const score = hits(box) * 1000 + i * 2 + Math.hypot((cx + bw * 0.5) - ax, (cy + bh * 0.5) - ay) * 0.015
      if (score < bestScore) {
        bestScore = score
        best = box
        if (score < 10) break
      }
    }
    placedBoxes.push(best)
    return best
  }

  function drawLabel(x, y, title, sub = '', color = '#f2f8ff', selected = false) {
    ctx.save()
    ctx.font = selected ? '700 11px Sans, sans-serif' : '600 10px Sans, sans-serif'
    const w1 = ctx.measureText(title).width
    ctx.font = '500 9px Mono, monospace'
    const w2 = sub ? ctx.measureText(sub).width : 0
    const bw = Math.max(w1, w2) + 12
    const bh = sub ? 27 : 17
    const placed = placeLabelBox(x, y, bw, bh)
    const drawX = placed.x
    const drawY = placed.y

    if (placed.nudged) {
      const targetX = clamp(x, drawX, drawX + bw)
      const targetY = clamp(y, drawY, drawY + bh)
      ctx.strokeStyle = selected ? 'rgba(255, 179, 87, 0.72)' : 'rgba(135, 200, 240, 0.42)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(targetX, targetY)
      ctx.stroke()
    }

    ctx.fillStyle = selected ? 'rgba(18, 30, 46, 0.94)' : 'rgba(4, 12, 24, 0.86)'
    ctx.strokeStyle = selected ? '#ffb357' : 'rgba(115, 231, 255, 0.28)'
    ctx.lineWidth = selected ? 1.25 : 1
    ctx.beginPath()
    ctx.roundRect ? ctx.roundRect(drawX, drawY, bw, bh, 4) : ctx.rect(drawX, drawY, bw, bh)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = selected ? '#ffb357' : color
    ctx.font = selected ? '700 11px Sans, sans-serif' : '600 10px Sans, sans-serif'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'top'
    ctx.fillText(title, drawX + 6, drawY + 3)

    if (sub) {
      ctx.fillStyle = '#9bb6cf'
      ctx.font = '500 9px Mono, monospace'
      ctx.fillText(sub, drawX + 6, drawY + 15)
    }
    ctx.restore()
  }

  function drawDropStem(worldPos, projected, color = 'rgba(115,231,255,0.28)') {
    if (cam.orthoBlend > 0.96 || Math.abs(worldPos[1]) < 40) return
    const foot = projectHolomapPoint([worldPos[0], 0, worldPos[2]], cam, width, height)
    if (!foot.visible) return
    ctx.save()
    ctx.strokeStyle = color
    ctx.lineWidth = 1
    ctx.setLineDash([2, 3])
    ctx.beginPath()
    ctx.moveTo(projected.x, projected.y)
    ctx.lineTo(foot.x, foot.y)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(foot.x, foot.y, 2, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  function drawEclipticGrid() {
    // Pick clean ring spacing from camera distance with unit hysteresis
    const rawStep = cam.distance / 4.2
    const steps = [250, 500, 1000, 2000, 5000, 10000, 20000]
    let stepM = steps[steps.length - 1]
    for (const s of steps) {
      if (s >= rawStep * 0.65) { stepM = s; break }
    }
    if (gridUnit === 'km' && stepM < 850) gridUnit = 'm'
    else if (gridUnit === 'm' && stepM > 1250) gridUnit = 'km'

    const ringCount = 5
    const maxR = stepM * ringCount

    // Subtle polar spokes
    ctx.save()
    ctx.strokeStyle = 'rgba(115, 231, 255, 0.09)'
    ctx.lineWidth = 1
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      const p0 = projectHolomapPoint([0, 0, 0], cam, width, height)
      const p1 = projectHolomapPoint([Math.cos(a) * maxR, 0, Math.sin(a) * maxR], cam, width, height)
      if (p0.visible && p1.visible) {
        ctx.beginPath()
        ctx.moveTo(p0.x, p0.y)
        ctx.lineTo(p1.x, p1.y)
        ctx.stroke()
      }
    }

    // Concentric range rings on y = 0 ecliptic plane
    for (let rIdx = 1; rIdx <= ringCount; rIdx++) {
      const r = rIdx * stepM
      ctx.strokeStyle = rIdx === ringCount ? 'rgba(115, 231, 255, 0.22)' : 'rgba(115, 231, 255, 0.12)'
      ctx.beginPath()
      const segs = 64
      let started = false
      for (let s = 0; s <= segs; s++) {
        const ang = (s / segs) * Math.PI * 2
        const pt = projectHolomapPoint([Math.cos(ang) * r, 0, Math.sin(ang) * r], cam, width, height)
        if (!pt.visible) { started = false; continue }
        if (!started) { ctx.moveTo(pt.x, pt.y); started = true }
        else ctx.lineTo(pt.x, pt.y)
      }
      ctx.stroke()

      const lblPt = projectHolomapPoint([r * 0.707, 0, r * 0.707], cam, width, height)
      if (lblPt.visible && lblPt.x > 16 && lblPt.x < width - 16 && lblPt.y > 16 && lblPt.y < height - 16) {
        const txt = gridUnit === 'km' ? `${(r / 1000).toFixed(r < 1000 ? 1 : 0)} km` : `${r} m`
        ctx.fillStyle = 'rgba(148, 186, 216, 0.56)'
        ctx.font = '500 9px Mono, monospace'
        ctx.textAlign = 'left'
        ctx.textBaseline = 'middle'
        ctx.fillText(txt, lblPt.x + 4, lblPt.y)
      }
    }
    ctx.restore()
  }

  function drawScenicBody(body) {
    const p = projectHolomapPoint(body.pos, cam, width, height)
    if (!p.visible) return
    const r = clamp(body.visualRadiusM * p.scale, 18, 92)
    const envR = clamp(body.safeEnvelopeM * p.scale, r + 10, r * 1.55)

    ctx.save()
    // Safe orbital approach envelope
    ctx.strokeStyle = 'rgba(255, 193, 127, 0.26)'
    ctx.lineWidth = 1
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.arc(p.x, p.y, envR, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])

    // Ringed giant graphic (Vesper)
    if (body.hasRings) {
      ctx.strokeStyle = 'rgba(255, 193, 127, 0.42)'
      ctx.lineWidth = 2.2
      ctx.beginPath()
      ctx.ellipse(p.x, p.y, r * 1.72, r * 0.48, -0.32, 0, Math.PI * 2)
      ctx.stroke()
    }

    // Hatched / translucent holographic sphere
    const grad = ctx.createRadialGradient(p.x - r * 0.35, p.y - r * 0.35, r * 0.12, p.x, p.y, r)
    grad.addColorStop(0, body.color + '88')
    grad.addColorStop(0.65, body.accent + '44')
    grad.addColorStop(1, 'rgba(5, 12, 24, 0.72)')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
    ctx.fill()

    ctx.strokeStyle = body.color + '99'
    ctx.lineWidth = 1.25
    ctx.stroke()

    // Explicit SCENIC BODY pill badge (never advertises landing!)
    drawPill(p.x, p.y - r - 12, `${body.name.toUpperCase()} · ${body.classification}`, {
      bg: 'rgba(18, 15, 10, 0.86)',
      border: 'rgba(255, 193, 127, 0.52)',
      fg: '#ffc17f'
    })
    ctx.restore()
  }

  function drawNacreLandableBody(body) {
    const p = projectHolomapPoint(body.pos, cam, width, height)
    if (!p.visible) return
    const r = clamp(body.radiusM * p.scale, 16, 120)
    const handoverR = clamp((body.radiusM + body.handoverAltM) * p.scale, r + 10, r * 2.15)

    drawDropStem(body.pos, p, 'rgba(142, 245, 200, 0.3)')

    ctx.save()
    // Orbital handover boundary ring
    ctx.strokeStyle = 'rgba(142, 245, 200, 0.34)'
    ctx.lineWidth = 1
    ctx.setLineDash([5, 4])
    ctx.beginPath()
    ctx.arc(p.x, p.y, handoverR, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])

    // Solid contoured moon body
    const grad = ctx.createRadialGradient(p.x - r * 0.3, p.y - r * 0.3, r * 0.1, p.x, p.y, r)
    grad.addColorStop(0, 'rgba(205, 232, 248, 0.52)')
    grad.addColorStop(0.6, 'rgba(84, 130, 168, 0.34)')
    grad.addColorStop(1, 'rgba(8, 22, 36, 0.86)')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
    ctx.fill()

    // Meridian & latitude contour arcs (visual distinction for physical terrain body)
    ctx.strokeStyle = 'rgba(142, 245, 200, 0.38)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(p.x, p.y, r, r * 0.35, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(p.x, p.y, r * 0.42, r, 0, 0, Math.PI * 2)
    ctx.stroke()

    drawPill(p.x, p.y + r + 14, 'NACRE · LANDABLE BODY', {
      bg: 'rgba(6, 28, 24, 0.92)',
      border: 'rgba(142, 245, 200, 0.72)',
      fg: '#8ef5c8'
    })
    ctx.restore()
  }

  function drawEchoLayers(sectorId) {
    const bearings = Array.isArray(state.echo?.bearings) ? state.echo.bearings : []
    const constellations = Array.isArray(state.echo?.constellations) ? state.echo.constellations : []

    ctx.save()
    // Constellation lines (dotted inferred vs solid verified)
    for (const link of constellations) {
      if (link.sectorId && link.sectorId !== sectorId) continue
      const a = projectHolomapPoint(link.from, cam, width, height)
      const b = projectHolomapPoint(link.to, cam, width, height)
      if (!a.visible || !b.visible) continue
      ctx.strokeStyle = link.verified ? 'rgba(115, 231, 255, 0.75)' : 'rgba(255, 179, 87, 0.55)'
      ctx.lineWidth = link.verified ? 1.8 : 1.25
      ctx.setLineDash(link.verified ? [] : [4, 5])
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
      ctx.stroke()
    }

    // Recorded 3D bearing rays
    for (const ray of bearings) {
      if (ray.sectorId && ray.sectorId !== sectorId) continue
      if (!Array.isArray(ray.origin) || !Array.isArray(ray.dir)) continue
      const len = ray.lengthM || 11000
      const dLen = Math.hypot(ray.dir[0], ray.dir[1], ray.dir[2]) || 1
      const end = [
        ray.origin[0] + (ray.dir[0] / dLen) * len,
        ray.origin[1] + (ray.dir[1] / dLen) * len,
        ray.origin[2] + (ray.dir[2] / dLen) * len
      ]
      const p0 = projectHolomapPoint(ray.origin, cam, width, height)
      const p1 = projectHolomapPoint(end, cam, width, height)
      if (!p0.visible || !p1.visible) continue

      drawDropStem(ray.origin, p0, 'rgba(115, 231, 255, 0.25)')

      ctx.strokeStyle = 'rgba(115, 231, 255, 0.85)'
      ctx.lineWidth = 1.6
      ctx.setLineDash([7, 4])
      ctx.beginPath()
      ctx.moveTo(p0.x, p0.y)
      ctx.lineTo(p1.x, p1.y)
      ctx.stroke()
      ctx.setLineDash([])

      // Sample origin diamond pip
      ctx.fillStyle = '#73e7ff'
      ctx.beginPath()
      ctx.arc(p0.x, p0.y, 3.2, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  function drawTargetMarker(target, p, selected, hovered) {
    drawDropStem(target.pos, p, selected ? 'rgba(255,179,87,0.45)' : 'rgba(115,231,255,0.22)')

    ctx.save()
    const col = selected ? '#ffb357' : target.color

    // Echo uncertainty circle for unresolved sites
    if (target.kind === 'site' && target.uncertaintyM > 0 && target.signalState !== 'filed' && target.signalState !== 'located' && target.signalState !== 'recorded') {
      const uR = clamp(target.uncertaintyM * p.scale, 11, 56)
      ctx.strokeStyle = selected ? 'rgba(255, 179, 87, 0.65)' : 'rgba(115, 231, 255, 0.45)'
      ctx.lineWidth = 1.2
      ctx.setLineDash([4, 4])
      ctx.beginPath()
      ctx.arc(p.x, p.y, uR, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])
    }

    // Selection / hover tactical reticle
    if (selected || hovered) {
      ctx.strokeStyle = selected ? '#ffb357' : 'rgba(255, 255, 255, 0.7)'
      ctx.lineWidth = selected ? 1.6 : 1
      ctx.beginPath()
      ctx.arc(p.x, p.y, selected ? 14 : 11, 0, Math.PI * 2)
      ctx.stroke()
    }

    ctx.strokeStyle = col
    ctx.fillStyle = col
    ctx.lineWidth = 1.8

    if (target.kind === 'gate') {
      // Double diamond gate aperture (distinct shape for colorblind legibility)
      const s = 7.5
      ctx.beginPath()
      ctx.moveTo(p.x, p.y - s)
      ctx.lineTo(p.x + s, p.y)
      ctx.lineTo(p.x, p.y + s)
      ctx.lineTo(p.x - s, p.y)
      ctx.closePath()
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(p.x, p.y, 2.3, 0, Math.PI * 2)
      ctx.fill()
    } else if (target.kind === 'station') {
      // Framed docking bay square + inner cross
      const s = 6.5
      ctx.strokeRect(p.x - s, p.y - s, s * 2, s * 2)
      ctx.beginPath()
      ctx.moveTo(p.x - 3.5, p.y)
      ctx.lineTo(p.x + 3.5, p.y)
      ctx.moveTo(p.x, p.y - 3.5)
      ctx.lineTo(p.x, p.y + 3.5)
      ctx.stroke()
    } else if (target.kind === 'pad') {
      // Downward chevron over landing pad bar
      ctx.beginPath()
      ctx.moveTo(p.x - 6, p.y - 5)
      ctx.lineTo(p.x, p.y + 2)
      ctx.lineTo(p.x + 6, p.y - 5)
      ctx.moveTo(p.x - 7, p.y + 6)
      ctx.lineTo(p.x + 7, p.y + 6)
      ctx.stroke()
    } else {
      // Echo survey site triangle (filled if filed/recorded, outlined if lead)
      const s = 7
      ctx.beginPath()
      ctx.moveTo(p.x, p.y - s)
      ctx.lineTo(p.x + s * 0.9, p.y + s * 0.7)
      ctx.lineTo(p.x - s * 0.9, p.y + s * 0.7)
      ctx.closePath()
      if (target.signalState === 'filed' || target.signalState === 'recorded') {
        ctx.fillStyle = col + '55'
        ctx.fill()
      }
      ctx.stroke()
    }
    ctx.restore()

    const sigState = target.signalState || 'available'
    const echoSub = sigState === 'filed'
      ? 'ECHO · FILED'
      : sigState === 'recorded'
        ? 'ECHO · RECORDED'
        : sigState === 'located'
          ? 'ECHO · LOCATED'
          : (sigState === 'one_bearing' || sigState === 'one-bearing')
            ? 'ECHO · 1 BEARING'
            : 'ECHO LEAD'

    const sub = target.kind === 'gate'
      ? 'GATE'
      : target.kind === 'station'
        ? 'STATION · DOCK'
        : target.kind === 'pad'
          ? 'SURFACE PAD'
          : echoSub

    drawLabel(p.x, p.y, target.name, sub, col, selected)
  }

  function drawTraffic(sectorId) {
    const traffic = Array.isArray(state.traffic) ? state.traffic : []
    ctx.save()
    for (const actor of traffic) {
      if (actor.sectorId && actor.sectorId !== sectorId) continue
      if (!Array.isArray(actor.pos)) continue
      const p = projectHolomapPoint(actor.pos, cam, width, height)
      if (!p.visible) continue

      // Short wake trail behind velocity vector
      if (Array.isArray(actor.vel)) {
        const speed = Math.hypot(actor.vel[0], actor.vel[1], actor.vel[2])
        if (speed > 2) {
          const tailPos = [
            actor.pos[0] - (actor.vel[0] / speed) * 900,
            actor.pos[1] - (actor.vel[1] / speed) * 900,
            actor.pos[2] - (actor.vel[2] / speed) * 900
          ]
          const ptTail = projectHolomapPoint(tailPos, cam, width, height)
          if (ptTail.visible) {
            ctx.strokeStyle = 'rgba(205, 232, 255, 0.35)'
            ctx.lineWidth = 1.2
            ctx.beginPath()
            ctx.moveTo(ptTail.x, ptTail.y)
            ctx.lineTo(p.x, p.y)
            ctx.stroke()
          }
        }
      }

      // Directional wedge marker
      ctx.fillStyle = '#d6ecff'
      ctx.beginPath()
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2)
      ctx.fill()

      if (actor.name) {
        ctx.fillStyle = 'rgba(204, 228, 250, 0.72)'
        ctx.font = '500 9px Mono, monospace'
        ctx.textAlign = 'left'
        ctx.textBaseline = 'middle'
        ctx.fillText(actor.name, p.x + 6, p.y)
      }
    }
    ctx.restore()
  }

  function drawShipAndRoute(sectorId) {
    if (state.ship.sectorId !== sectorId) return
    const shipPos = state.ship.pos || [0, 0, 0]
    const pShip = projectHolomapPoint(shipPos, cam, width, height)
    const target = getSelectedTarget()

    const pendingRoute = getPendingRouteInfo()
    let activePendingGate = null
    if (pendingRoute && pendingRoute.destSectorId && pendingRoute.destSectorId !== sectorId && pShip.visible) {
      const sec = catalog.sectors.get(sectorId)
      activePendingGate = sec?.targets.find(t =>
        t.kind === 'gate' && (t.id === pendingRoute.gateId || t.toSectorId === pendingRoute.destSectorId)
      ) || null
      if (activePendingGate) {
        const pGate = projectHolomapPoint(activePendingGate.pos, cam, width, height)
        if (pGate.visible) {
          ctx.save()
          const grad = ctx.createLinearGradient(pShip.x, pShip.y, pGate.x, pGate.y)
          grad.addColorStop(0, '#73e7ff')
          grad.addColorStop(1, '#ffb357')
          ctx.strokeStyle = grad
          ctx.lineWidth = 2.6
          ctx.setLineDash([])
          ctx.beginPath()
          ctx.moveTo(pShip.x, pShip.y)
          ctx.lineTo(pGate.x, pGate.y)
          ctx.stroke()
          ctx.restore()

          drawPill((pShip.x + pGate.x) * 0.5, (pShip.y + pGate.y) * 0.5, `NEXT → ${pendingRoute.name}`, {
            bg: 'rgba(18, 28, 42, 0.92)',
            border: 'rgba(255, 179, 87, 0.78)',
            fg: '#ffb357'
          })
        }
      }
    }

    // Route ribbon to selected target (or to outbound gate if target is in another sector)
    if (target) {
      let routeTarget = target
      if (target.sectorId !== sectorId) {
        const sec = catalog.sectors.get(sectorId)
        routeTarget = sec?.targets.find(t => t.kind === 'gate' && t.toSectorId === target.sectorId) || null
      }
      if (routeTarget && routeTarget !== activePendingGate && pShip.visible) {
        const pTgt = projectHolomapPoint(routeTarget.pos, cam, width, height)
        if (pTgt.visible) {
          const isBlocked = Boolean(state.blockedRoute && (!state.blockedRoute.targetId || state.blockedRoute.targetId === target.id))
          ctx.save()
          const grad = ctx.createLinearGradient(pShip.x, pShip.y, pTgt.x, pTgt.y)
          grad.addColorStop(0, '#73e7ff')
          grad.addColorStop(1, isBlocked ? '#ff7070' : '#ffb357')
          ctx.strokeStyle = grad
          ctx.lineWidth = 2.2
          ctx.setLineDash(isBlocked ? [4, 4] : [8, 5])
          ctx.beginPath()
          ctx.moveTo(pShip.x, pShip.y)
          ctx.lineTo(pTgt.x, pTgt.y)
          ctx.stroke()
          ctx.setLineDash([])
          ctx.restore()
        }
      }
    }

    if (!pShip.visible) return
    drawDropStem(shipPos, pShip, 'rgba(255, 255, 255, 0.45)')

    // Compute projected heading direction
    const hRad = (state.ship.headingDeg || 0) * DEG2RAD
    const noseWorld = [
      shipPos[0] + Math.sin(hRad) * 1400,
      shipPos[1],
      shipPos[2] - Math.cos(hRad) * 1400
    ]
    const pNose = projectHolomapPoint(noseWorld, cam, width, height)
    const ang = pNose.visible ? Math.atan2(pNose.y - pShip.y, pNose.x - pShip.x) : -Math.PI * 0.5

    ctx.save()
    ctx.translate(pShip.x, pShip.y)
    ctx.rotate(ang)
    // Heading sight line
    ctx.strokeStyle = 'rgba(255, 179, 87, 0.52)'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(8, 0)
    ctx.lineTo(28, 0)
    ctx.stroke()
    // Swept Arclight delta silhouette
    ctx.fillStyle = '#ffffff'
    ctx.strokeStyle = '#ffb357'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(10, 0)
    ctx.lineTo(-7, -6.5)
    ctx.lineTo(-4, 0)
    ctx.lineTo(-7, 6.5)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.restore()

    drawPill(pShip.x, pShip.y - 16, 'ARCLIGHT 07', {
      bg: 'rgba(10, 22, 36, 0.9)',
      border: 'rgba(255, 255, 255, 0.6)',
      fg: '#ffffff'
    })
  }

  function drawOffscreenIndicator(target) {
    if (!target || target.sectorId !== activeTab) return
    const p = projectHolomapPoint(target.pos, cam, width, height)
    const pad = 26
    const inside = p.visible && p.x >= pad && p.x <= width - pad && p.y >= pad && p.y <= height - pad
    if (inside) return
    const cx = width * 0.5
    const cy = height * 0.5
    const dx = (p.visible ? p.x : width - p.x) - cx
    const dy = (p.visible ? p.y : height - p.y) - cy
    const ang = Math.atan2(dy, dx)
    const ex = clamp(cx + Math.cos(ang) * (width * 0.5 - pad), pad, width - pad)
    const ey = clamp(cy + Math.sin(ang) * (height * 0.5 - pad), pad, height - pad)
    ctx.save()
    ctx.translate(ex, ey)
    ctx.rotate(ang)
    ctx.fillStyle = '#ffb357'
    ctx.beginPath()
    ctx.moveTo(7, 0)
    ctx.lineTo(-5, -5)
    ctx.lineTo(-5, 5)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  function renderSystemOverview() {
    drawEclipticGrid()

    const secList = Array.from(catalog.sectors.values())
    const projected = new Map()
    for (const sec of secList) {
      projected.set(sec.id, projectHolomapPoint(sec.systemPos, cam, width, height))
    }

    // Draw all 6 directed inter-sector jump corridors
    const selectedTarget = getSelectedTarget()
    const pendingRoute = getPendingRouteInfo()
    let pendingMidPill = null
    ctx.save()
    for (const sec of secList) {
      const pFrom = projected.get(sec.id)
      if (!pFrom?.visible) continue
      for (const t of sec.targets) {
        if (t.kind !== 'gate') continue
        const pTo = projected.get(t.toSectorId)
        if (!pTo?.visible) continue
        const isPendingCorridor = Boolean(
          pendingRoute &&
          sec.id === state.ship.sectorId &&
          (t.id === pendingRoute.gateId || t.toSectorId === pendingRoute.destSectorId)
        )
        const isSelectedGate = selectedTarget && selectedTarget.id === t.id
        const mx = (pFrom.x + pTo.x) * 0.5 + (pTo.y - pFrom.y) * 0.08
        const my = (pFrom.y + pTo.y) * 0.5 - (pTo.x - pFrom.x) * 0.08
        ctx.strokeStyle = (isPendingCorridor || isSelectedGate) ? '#ffb357' : 'rgba(115, 231, 255, 0.34)'
        ctx.lineWidth = isPendingCorridor ? 2.8 : isSelectedGate ? 2.4 : 1.3
        ctx.setLineDash((isPendingCorridor || isSelectedGate) ? [] : [5, 5])
        ctx.beginPath()
        ctx.moveTo(pFrom.x, pFrom.y)
        ctx.quadraticCurveTo(mx, my, pTo.x, pTo.y)
        ctx.stroke()
        if (isPendingCorridor) {
          pendingMidPill = {
            x: 0.25 * pFrom.x + 0.5 * mx + 0.25 * pTo.x,
            y: 0.25 * pFrom.y + 0.5 * my + 0.25 * pTo.y,
            text: `NEXT → ${pendingRoute.name}`
          }
        }
      }
    }
    ctx.setLineDash([])
    ctx.restore()
    if (pendingMidPill) {
      drawPill(pendingMidPill.x, pendingMidPill.y, pendingMidPill.text, {
        bg: 'rgba(18, 28, 42, 0.92)',
        border: 'rgba(255, 179, 87, 0.78)',
        fg: '#ffb357'
      })
    }

    // Draw sector hubs (clickable to enter local chart or pick sector gate)
    const sorted = secList
      .map(sec => ({ sec, p: projected.get(sec.id) }))
      .filter(item => item.p?.visible)
      .sort((a, b) => b.p.depth - a.p.depth)

    for (const { sec, p } of sorted) {
      drawDropStem(sec.systemPos, p, sec.color + '44')
      const isCurrent = sec.id === state.ship.sectorId
      const isHovered = hoveredHit?.id === `sector:${sec.id}`
      const r = isCurrent ? 22 : 18

      ctx.save()
      if (isCurrent) {
        ctx.strokeStyle = '#ffb357'
        ctx.lineWidth = 1.6
        ctx.beginPath()
        ctx.arc(p.x, p.y, r + 8, 0, Math.PI * 2)
        ctx.stroke()
      }
      const grad = ctx.createRadialGradient(p.x - 5, p.y - 5, 2, p.x, p.y, r)
      grad.addColorStop(0, sec.color)
      grad.addColorStop(1, '#081322')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = isHovered ? '#ffffff' : sec.color
      ctx.lineWidth = isHovered ? 2 : 1.3
      ctx.stroke()

      const hasLandable = sec.bodies.some(b => b.landable)
      const sites = sec.targets.filter(t => t.kind === 'site' || t.kind === 'pad')
      const filedCount = sites.filter(s => s.signalState === 'filed').length

      drawPill(p.x, p.y - r - 12, hasLandable ? 'SCENIC + LANDABLE MOON (NACRE)' : 'SCENIC BODY', {
        bg: hasLandable ? 'rgba(6, 28, 24, 0.9)' : 'rgba(18, 15, 10, 0.86)',
        border: hasLandable ? 'rgba(142, 245, 200, 0.65)' : 'rgba(255, 193, 127, 0.45)',
        fg: hasLandable ? '#8ef5c8' : '#ffc17f'
      })

      drawLabel(
        p.x + r * 0.4,
        p.y + 2,
        `${sec.name} (${sec.code})`,
        `${isCurrent ? 'CURRENT · ' : ''}ECHO ${filedCount}/${sites.length}`,
        sec.color,
        isCurrent
      )
      ctx.restore()

      hitList.push({
        id: `sector:${sec.id}`,
        kind: 'sector',
        sectorId: sec.id,
        x: p.x,
        y: p.y,
        radius: r + 10,
        depth: p.depth
      })
    }
  }

  function renderSectorChart(sectorId) {
    const sec = catalog.sectors.get(sectorId)
    if (!sec) return

    drawEclipticGrid()

    // Draw planetary bodies first (back-to-front)
    for (const body of sec.bodies) {
      if (body.landable) drawNacreLandableBody(body)
      else drawScenicBody(body)
    }

    // Echo 3D bearing rays & constellation links
    drawEchoLayers(sectorId)

    // Living traffic markers
    drawTraffic(sectorId)

    // Selected route ribbon & ship marker
    drawShipAndRoute(sectorId)

    // Depth-sorted interactive targets (gates, stations, Echo sites, Nacre landing pads)
    const projectedTargets = sec.targets
      .map(target => ({ target, p: projectHolomapPoint(target.pos, cam, width, height) }))
      .filter(item => item.p.visible)
      .sort((a, b) => b.p.depth - a.p.depth)

    for (const { target, p } of projectedTargets) {
      const isSelected = target.id === selectedTargetId
      const isHovered = hoveredHit?.id === target.id
      drawTargetMarker(target, p, isSelected, isHovered)
      hitList.push({
        id: target.id,
        kind: target.kind,
        target,
        x: p.x,
        y: p.y,
        radius: 17,
        depth: p.depth
      })
    }

    const sel = getSelectedTarget()
    if (sel) drawOffscreenIndicator(sel)
  }

  function render() {
    if (disposed || !ctx) return
    hitList = []
    placedBoxes = []

    ctx.save()
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)

    // Subtle holographic scanline grid backdrop
    const bg = ctx.createRadialGradient(width * 0.5, height * 0.45, 20, width * 0.5, height * 0.5, Math.max(width, height) * 0.72)
    bg.addColorStop(0, 'rgba(18, 46, 74, 0.28)')
    bg.addColorStop(1, 'rgba(2, 7, 15, 0.1)')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, width, height)

    if (activeTab === 'system') renderSystemOverview()
    else renderSectorChart(activeTab)

    ctx.restore()
  }

  // Smooth camera transition ticker (runs ONLY while animating camera target)
  function tickCamera() {
    rafId = 0
    if (disposed) return
    const k = reducedMotion ? 1 : 0.22
    let moving = false
    const lerpProp = (key, eps = 1e-3) => {
      const diff = camTarget[key] - cam[key]
      if (Math.abs(diff) > eps) {
        cam[key] += diff * k
        moving = true
      } else {
        cam[key] = camTarget[key]
      }
    }
    lerpProp('yaw', 1e-3)
    lerpProp('pitch', 1e-3)
    lerpProp('distance', 1)
    lerpProp('orthoBlend', 1e-3)
    for (let i = 0; i < 3; i++) {
      const diff = camTarget.focus[i] - cam.focus[i]
      if (Math.abs(diff) > 1) {
        cam.focus[i] += diff * k
        moving = true
      } else {
        cam.focus[i] = camTarget.focus[i]
      }
    }
    render()
    if (moving && typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(tickCamera)
    }
  }

  function scheduleRender() {
    if (disposed) return
    if (typeof requestAnimationFrame === 'function') {
      if (!rafId) rafId = requestAnimationFrame(tickCamera)
    } else {
      snapCamera()
      render()
    }
  }

  // -------------------------------------------------------------------------
  // Pointer, Wheel & Keyboard Interaction (strictly confined to containerEl)
  // -------------------------------------------------------------------------

  let drag = null
  const touches = new Map()
  // Invert the chart's projection at its focus plane. Keep the same point
  // under the midpoint through both zoom and pan, including after a yaw.
  function panFromTo(x0,y0,x1,y1,oldDistance) {
    const focal = Math.max(1,Math.min(width,height)) * .52 / Math.tan(camTarget.fovDeg * DEG2RAD * .5)
    const pitch = camTarget.pitch
    const sp = Math.sin(pitch), cp = Math.cos(pitch)
    const c = Math.cos(camTarget.yaw), s = Math.sin(camTarget.yaw)
    x0 -= width*.5
    x1 -= width*.5
    y0 -= height*.5
    y1 -= height*.5
    // Bound the ray-plane intersection near the horizon of a tilted map.
    const z0 = y0 * oldDistance / Math.max(focal*.22, focal*sp+y0*cp)
    const z1 = y1 * camTarget.distance / Math.max(focal*.22, focal*sp+y1*cp)
    const dx = (x0*(oldDistance-z0*cp) - x1*(camTarget.distance-z1*cp)) / focal
    const dz = z0-z1
    camTarget.focus[0] += dx*c + dz*s
    camTarget.focus[2] += dz*c - dx*s
    if (reducedMotion) snapCamera()
  }

  function findHit(cx, cy) {
    let best = null
    let bestScore = Infinity
    for (let i = hitList.length - 1; i >= 0; i--) {
      const h = hitList[i]
      const d = Math.hypot(cx - h.x, cy - h.y)
      if (d <= h.radius && d < bestScore) {
        bestScore = d
        best = h
      }
    }
    return best
  }

  function canvasCoords(e) {
    const rect = canvas.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  function onPointerDown(e) {
    const { x, y } = canvasCoords(e)
    if (e.pointerType === 'touch') {
      if (touches.size >= 2) return
      touches.set(e.pointerId,{x,y})
      if (touches.size === 2) {
        canvas.setPointerCapture?.(e.pointerId)
        drag.moved = true
        return
      }
    } else if (touches.size) return
    drag = {
      id: e.pointerId,
      startX: x,
      startY: y,
      lastX: x,
      lastY: y,
      moved: false,
      pan: viewMode === 'flat' || e.shiftKey || e.button === 2
    }
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId) } catch { /* ignore synthetic pointer */ }
    }
    canvas.classList.add('dragging')
  }

  function onPointerMove(e) {
    const { x, y } = canvasCoords(e)
    if (e.pointerType === 'touch') {
      const finger = touches.get(e.pointerId)
      if (!finger) return
      const dx = x-finger.x, dy = y-finger.y
      finger.x=x
      finger.y=y
      if (touches.size === 2) {
        for (const other of touches.values()) {
          if (other === finger) continue
          const sx = x-other.x, sy = y-other.y
          const before = Math.max(12,Math.hypot(sx-dx,sy-dy))
          const distance = camTarget.distance
          const mx = (x+other.x)*.5, my = (y+other.y)*.5
          zoomBy(before/Math.max(12,Math.hypot(sx,sy)))
          panFromTo(mx-dx*.5,my-dy*.5,mx,my,distance)
        }
        return
      }
    }
    if (drag && drag.id === e.pointerId) {
      const dx = x - drag.lastX
      const dy = y - drag.lastY
      drag.lastX = x
      drag.lastY = y
      if (Math.hypot(x - drag.startX, y - drag.startY) > 5) drag.moved = true

      if (drag.pan) {
        panFromTo(x-dx,y-dy,x,y,camTarget.distance)
      } else {
        camTarget.yaw -= dx * 0.0085
        camTarget.pitch = clamp(camTarget.pitch + dy * 0.0075, 0.14, Math.PI * 0.495)
      }
      scheduleRender()
      return
    }

    const hit = findHit(x, y)
    if ((hit?.id || null) !== (hoveredHit?.id || null)) {
      hoveredHit = hit
      canvas.classList.toggle('hovering', Boolean(hit))
      scheduleRender()
    }
  }

  function onPointerUp(e) {
    if (touches.delete(e.pointerId) && touches.size && drag) {
      // Rebase on the survivor. Neither lifting nor losing capture after a
      // pinch can select a destination or snap the camera to the old origin.
      const [id,p] = touches.entries().next().value
      Object.assign(drag,{id,startX:p.x,startY:p.y,lastX:p.x,lastY:p.y,moved:true})
      return
    }
    if (!drag || drag.id !== e.pointerId) return
    const wasClick = !drag.moved && e.type === 'pointerup'
    const { x, y } = canvasCoords(e)
    drag = null
    canvas.classList.remove('dragging')

    if (wasClick) {
      const hit = findHit(x, y)
      if (!hit) return
      if (hit.kind === 'sector') {
        setTab(hit.sectorId)
      } else if (hit.target) {
        selectTarget(hit.target.id, { notify: true })
      }
    }
  }

  function onDblClick(e) {
    const { x, y } = canvasCoords(e)
    const hit = findHit(x, y)
    if (!hit) return
    if (hit.kind === 'sector') {
      setTab(hit.sectorId)
    } else if (hit.target) {
      selectTarget(hit.target.id, { notify: true })
      if (onAutopilot) onAutopilot(hit.target)
    }
  }

  function onWheel(e) {
    e.preventDefault()
    const factor = e.deltaY > 0 ? 1.15 : 0.87
    zoomBy(factor)
  }

  function onContextMenu(e) {
    e.preventDefault()
  }

  function onKeyDown(e) {
    if (e.key === '+' || e.key === '=') { zoomBy(0.82); e.preventDefault() }
    else if (e.key === '-' || e.key === '_') { zoomBy(1.22); e.preventDefault() }
    else if (e.key === 'ArrowLeft') { camTarget.yaw += 0.14; scheduleRender(); e.preventDefault() }
    else if (e.key === 'ArrowRight') { camTarget.yaw -= 0.14; scheduleRender(); e.preventDefault() }
    else if (e.key === 'ArrowUp') { camTarget.pitch = clamp(camTarget.pitch + 0.1, 0.14, Math.PI * 0.495); scheduleRender(); e.preventDefault() }
    else if (e.key === 'ArrowDown') { camTarget.pitch = clamp(camTarget.pitch - 0.1, 0.14, Math.PI * 0.495); scheduleRender(); e.preventDefault() }
    else if (e.key === 'Enter') {
      const t = getSelectedTarget()
      if (t && onAutopilot) onAutopilot(t)
    }
  }

  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointermove', onPointerMove)
  canvas.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('pointercancel', onPointerUp)
  canvas.addEventListener('lostpointercapture', onPointerUp)
  canvas.addEventListener('dblclick', onDblClick)
  canvas.addEventListener('wheel', onWheel, { passive: false })
  canvas.addEventListener('contextmenu', onContextMenu)
  canvas.addEventListener('keydown', onKeyDown)

  // HiDPI resize handling strictly via ResizeObserver on stage
  function resize() {
    if (disposed) return
    const rect = stage.getBoundingClientRect()
    width = Math.max(240, Math.round(rect.width || containerEl.clientWidth || 640))
    height = Math.max(180, Math.round(rect.height || 320))
    dpr = Math.min(typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1, 2)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    render()
  }

  let resizeObserver = null
  if (typeof ResizeObserver === 'function') {
    resizeObserver = new ResizeObserver(() => resize())
    resizeObserver.observe(stage)
  }

  /**
   * Updates live telemetry, ship pose, Echo bearings/sites, traffic, and Nacre rotation.
   */
  function update(snapshot = {}) {
    if (disposed) return
    if (typeof snapshot.simTime === 'number' && Number.isFinite(snapshot.simTime)) {
      simTime = snapshot.simTime
    }
    if (snapshot.ship) {
      const s = snapshot.ship
      const secId = typeof s.sector === 'number'
        ? (graph.sectors[s.sector]?.id || state.ship.sectorId)
        : (s.sectorId || s.sector || state.ship.sectorId)
      state.ship = {
        sectorId: secId,
        pos: Array.isArray(s.pos) ? s.pos.slice(0, 3) : (s.pos?.toArray ? s.pos.toArray() : state.ship.pos),
        vel: Array.isArray(s.vel) ? s.vel.slice(0, 3) : (s.vel?.toArray ? s.vel.toArray() : state.ship.vel),
        headingDeg: Number.isFinite(s.headingDeg) ? s.headingDeg : state.ship.headingDeg
      }
    }
    if (snapshot.nav !== undefined) state.nav = snapshot.nav
    if (snapshot.echo) {
      state.echo = {
        bearings: snapshot.echo.bearings ?? state.echo.bearings,
        sites: snapshot.echo.sites ?? state.echo.sites,
        constellations: snapshot.echo.constellations ?? state.echo.constellations,
        activeSignalId: snapshot.echo.activeSignalId ?? state.echo.activeSignalId
      }
    }
    if (Array.isArray(snapshot.traffic)) state.traffic = snapshot.traffic
    if (snapshot.blockedRoute !== undefined) state.blockedRoute = snapshot.blockedRoute
    if (snapshot.pendingRoute !== undefined) state.pendingRoute = snapshot.pendingRoute

    // Refresh rotating Nacre pads & live Echo site states
    catalog = buildExpeditionCatalog(graph, simTime, state.echo.sites)
    if (snapshot.selectedTargetId && catalog.allTargets.has(snapshot.selectedTargetId)) {
      selectedTargetId = snapshot.selectedTargetId
    }

    updateInspector()
    scheduleRender()
  }

  function dispose() {
    if (disposed) return
    disposed = true
    if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
    if (resizeObserver) resizeObserver.disconnect()
    canvas.removeEventListener('pointerdown', onPointerDown)
    canvas.removeEventListener('pointermove', onPointerMove)
    canvas.removeEventListener('pointerup', onPointerUp)
    canvas.removeEventListener('pointercancel', onPointerUp)
    canvas.removeEventListener('lostpointercapture', onPointerUp)
    touches.clear()
    canvas.removeEventListener('dblclick', onDblClick)
    canvas.removeEventListener('wheel', onWheel)
    canvas.removeEventListener('contextmenu', onContextMenu)
    canvas.removeEventListener('keydown', onKeyDown)
    containerEl.innerHTML = ''
  }

  // Initial mount paint
  syncToolbar()
  updateInspector()
  resize()

  return {
    update,
    setMode,
    getMode: () => viewMode,
    cameraState: () => ({ distance:camTarget.distance, yaw:camTarget.yaw, selectedTargetId, contacts:touches.size }),
    setTab,
    getTab: () => activeTab,
    selectTarget,
    getSelectedTarget,
    getTargets: (sectorId) => sectorId
      ? (catalog.sectors.get(sectorId)?.targets.slice() || [])
      : Array.from(catalog.allTargets.values()),
    projectPoint: (pos3d) => projectHolomapPoint(pos3d, cam, width, height),
    zoomBy,
    resetCamera,
    resize,
    render,
    dispose
  }
}
