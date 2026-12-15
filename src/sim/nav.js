import { Vector3, Quaternion, Euler } from 'three'
import { WORLD_GRAPH } from '../world/graph.js'

const _fwd = new Vector3()
const _toTarget = new Vector3()
const _localTarget = new Vector3()
const _progradeLocal = new Vector3()
const _invQ = new Quaternion()
const _euler = new Euler(0, 0, 0, 'YXZ')
const RAD2DEG = 180 / Math.PI

/**
 * Computes one authoritative, immutable navigation solution per tick.
 * Shared by HUD, compass tape, radar, 3D cockpit MFDs, and audio.
 */
export function computeNavSolution(flight, graph = WORLD_GRAPH) {
  const sector = graph.sectors[flight.sector] || graph.sectors[0]
  const gate = sector.gates[flight.targetIndex] || sector.gates[0]
  const destSector = graph.sectors[gate.toIndex] || graph.sectors[0]
  const waypoint = flight.auto && !flight.jump ? flight.autoGoal : null
  const target = waypoint || gate

  _fwd.set(0, 0, -1).applyQuaternion(flight.q)
  _invQ.copy(flight.q).invert()
  _euler.setFromQuaternion(flight.q, 'YXZ')

  _toTarget.subVectors(target.pos, flight.pos)
  const rangeM = _toTarget.length()
  let closureMps = 0
  if (rangeM > 1e-6) {
    closureMps = flight.vel.dot(_toTarget) / rangeM
  }
  const etaSec = closureMps > 1 ? rangeM / closureMps : null

  const headingDeg = (Math.atan2(_fwd.x, -_fwd.z) * RAD2DEG + 360) % 360
  const bearingDeg = (Math.atan2(_toTarget.x, -_toTarget.z) * RAD2DEG + 360) % 360

  _localTarget.copy(_toTarget)
  if (rangeM > 1e-6) _localTarget.divideScalar(rangeM)
  _localTarget.applyQuaternion(_invQ)
  const relativeBearingDeg = Math.atan2(_localTarget.x, -_localTarget.z) * RAD2DEG

  const speedMps = flight.vel.length()
  if (speedMps > 0.5) {
    _progradeLocal.copy(flight.vel).divideScalar(speedMps).applyQuaternion(_invQ)
  } else {
    _progradeLocal.set(0, 0, -1)
  }

  const flightMode = flight.jump > 0
    ? 'jump'
    : flight.auto
      ? 'auto'
      : flight.assist
        ? 'coupled'
        : 'decoupled'

  return {
    tick: flight.tickIndex || 0,
    sectorIndex: flight.sector,
    sectorId: sector.id,
    sectorName: sector.name,
    targetIndex: flight.targetIndex,
    targetId: target.id,
    targetKind: waypoint?.kind ?? 'gate',
    targetName: waypoint?.name ?? (destSector.gate + ' Gate'),
    targetGateLabel: waypoint?.name ?? destSector.gate,
    destSectorIndex: gate.toIndex,
    destSectorId: destSector.id,
    targetPos: [target.pos.x, target.pos.y, target.pos.z],
    targetScale: waypoint ? 1 : gate.scale,
    rangeM,
    closureMps,
    etaSec,
    headingDeg,
    bearingDeg,
    pitchDeg: _euler.x * RAD2DEG,
    rollDeg: (_euler.z + flight.bank) * RAD2DEG,
    relativeBearingDeg,
    speedMps,
    progradeLocal: [_progradeLocal.x, _progradeLocal.y, _progradeLocal.z],
    flightMode,
    assist: flight.assist !== false,
    blockedReason: flight.blockedReason || null
  }
}
