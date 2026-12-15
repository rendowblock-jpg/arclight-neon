import { Vector3 } from 'three'
import { ROCK_RADIUS_FACTOR, SHIP_COLLISION_MARGIN } from '../world/rocks.js'

const EPS = 1e-6
const TANGENT_EPS = 1e-9
const _m = new Vector3()
const _d = new Vector3()
const _hit = new Vector3()
const _tmp = new Vector3()
const _n = new Vector3()

/**
 * Continuous segment [p0 -> p1] vs. sphere (center, radius).
 * Returns { t, normal: Vector3, overlap: boolean } or null when clear or strictly separating.
 */
export function sweepSegmentSphere(p0, p1, center, radius) {
  _m.subVectors(p0, center)
  _d.subVectors(p1, p0)

  const a = _d.lengthSq()
  const r2 = radius * radius
  const m2 = _m.lengthSq()
  const c = m2 - r2

  // Case 1: Starting inside or on the sphere surface.
  if (c <= EPS * Math.max(1, r2)) {
    const dist = Math.sqrt(m2)
    if (dist < EPS) {
      // Exact center coincidence: deterministic finite outward normal.
      if (a > 1e-12) {
        _n.copy(_d).normalize().negate()
      } else {
        _n.set(0, 0, 1)
      }
      return { t: 0, normal: _n.clone(), overlap: true }
    }
    _n.copy(_m).divideScalar(dist)
    // Strictly separating motion exits cleanly without trapping or firing a spurious hit.
    if (a > 1e-12 && _d.dot(_n) > EPS) {
      return null
    }
    return { t: 0, normal: _n.clone(), overlap: true }
  }

  // Case 2: Stationary outside sphere.
  if (a <= 1e-12) return null

  const b = _m.dot(_d)
  // Moving away or perpendicular while strictly outside.
  if (b >= 0) return null

  const disc = b * b - a * c
  if (disc < -TANGENT_EPS * a) return null

  const sqrtDisc = Math.sqrt(Math.max(0, disc))
  const t = (-b - sqrtDisc) / a
  if (t < 0 || t > 1) return null

  _hit.copy(p0).addScaledVector(_d, t)
  _n.subVectors(_hit, center)
  const nLen = _n.length()
  if (nLen < EPS) {
    _n.copy(_d).normalize().negate()
  } else {
    _n.divideScalar(nLen)
  }
  return { t, normal: _n.clone(), overlap: false }
}

/**
 * Continuous segment [p0 -> p1] vs. a transit gate (aperture plane + annular rim).
 * Preserves exact 73*scale aperture and [73, 102)*scale rim bounds within |axial| < 16*scale.
 */
export function sweepSegmentGate(p0, p1, gate, gateIndex) {
  const d0 = _tmp.subVectors(p0, gate.pos).dot(gate.axis)
  const d1 = _tmp.subVectors(p1, gate.pos).dot(gate.axis)
  const slab = gate.rimHalfDepth ?? 16 * gate.scale
  const maxAxial = 23 * gate.scale

  if (Math.abs(d0) > maxAxial && Math.abs(d1) > maxAxial && d0 * d1 > 0) {
    return null
  }

  // 1. Exact aperture crossing at the gate mid-plane.
  if (d0 * d1 <= 0 && d0 !== d1) {
    const tPlane = d0 / (d0 - d1)
    if (tPlane >= 0 && tPlane <= 1) {
      _hit.lerpVectors(p0, p1, tPlane)
      const radial = _hit.distanceTo(gate.pos) / gate.scale
      if (radial < 73) {
        return {
          kind: 'gate-jump',
          t: tPlane,
          gateIndex,
          id: gate.id || `gate.${gateIndex}`,
          normal: gate.axis.clone().multiplyScalar(d0 < 0 ? -1 : 1)
        }
      }
      if (radial < 102) {
        // Compute entry into the axial rim slab rather than waiting for the mid-plane.
        const delta = d1 - d0
        const sideSign = d0 < 0 ? -1 : 1
        const tEntry = Math.abs(d0) <= slab ? 0 : Math.max(0, Math.min(1, (sideSign * slab - d0) / delta))
        return {
          kind: 'gate-rim',
          t: tEntry,
          gateIndex,
          id: gate.id || `gate.${gateIndex}`,
          sideSign,
          normal: gate.axis.clone().multiplyScalar(sideSign)
        }
      }
    }
  }

  // 2. Swept rim slab check (catches rim strikes that enter |axial| < slab without crossing d = 0).
  const delta = d1 - d0
  let tMin = 0
  let tMax = 1
  if (Math.abs(delta) < 1e-12) {
    if (Math.abs(d0) >= slab) return null
  } else {
    const tA = (-slab - d0) / delta
    const tB = (slab - d0) / delta
    tMin = Math.max(0, Math.min(tA, tB))
    tMax = Math.min(1, Math.max(tA, tB))
    if (tMin > tMax) return null
  }

  // Evaluate radial distance across the slab interval (endpoints + closest approach to axis).
  const checkT = t => {
    _hit.lerpVectors(p0, p1, t)
    const axial = _tmp.subVectors(_hit, gate.pos).dot(gate.axis)
    const radial = _tmp.addScaledVector(gate.axis, -axial).length() / gate.scale
    return radial
  }

  const sideSign = d0 < 0 ? -1 : 1
  // Check earliest point in slab first, then end of slab.
  const rStart = checkT(tMin)
  if (rStart >= 73 && rStart < 102) {
    // Only trigger rim if not already strictly moving out of the slab.
    if (!(tMin === 0 && sideSign * delta > EPS)) {
      return {
        kind: 'gate-rim',
        t: tMin,
        gateIndex,
        id: gate.id || `gate.${gateIndex}`,
        sideSign,
        normal: gate.axis.clone().multiplyScalar(sideSign)
      }
    }
  }
  const rEnd = checkT(tMax)
  if (rEnd >= 73 && rEnd < 102) {
    // Binary refine earliest entry into [73, 102) if moving inward radially.
    let lo = tMin
    let hi = tMax
    for (let k = 0; k < 10; k++) {
      const mid = (lo + hi) * 0.5
      const rMid = checkT(mid)
      if (rMid >= 73 && rMid < 102) hi = mid
      else lo = mid
    }
    return {
      kind: 'gate-rim',
      t: hi,
      gateIndex,
      id: gate.id || `gate.${gateIndex}`,
      sideSign,
      normal: gate.axis.clone().multiplyScalar(sideSign)
    }
  }

  return null
}

/**
 * Unified earliest-event query across rock candidates and sector gates.
 * Deterministic tie-breaking: gate-jump > rock > gate-rim at equal t, then lexicographic ID.
 */
export function findEarliestContact(p0, p1, rockCandidates, gates, options = {}) {
  const radiusFactor = options.radiusFactor ?? ROCK_RADIUS_FACTOR
  const shipMargin = options.shipMargin ?? SHIP_COLLISION_MARGIN
  let best = null

  const consider = candidate => {
    if (!candidate) return
    if (!best || candidate.t < best.t - 1e-9) {
      best = candidate
      return
    }
    if (Math.abs(candidate.t - best.t) <= 1e-9) {
      if (String(candidate.id) < String(best.id)) {
        best = candidate
      }
    }
  }

  if (rockCandidates) {
    for (let i = 0; i < rockCandidates.length; i++) {
      const rock = rockCandidates[i]
      const r = rock.collisionRadius ?? (rock.r * radiusFactor + shipMargin)
      const hit = sweepSegmentSphere(p0, p1, rock.pos, r)
      if (hit) {
        consider({
          kind: 'rock',
          t: hit.t,
          id: rock.id || `rock.${i}`,
          normal: hit.normal,
          overlap: hit.overlap,
          rock,
          radius: r
        })
      }
    }
  }

  if (gates) {
    for (let i = 0; i < gates.length; i++) {
      const hit = sweepSegmentGate(p0, p1, gates[i], i)
      if (hit) consider(hit)
    }
  }

  return best
}
