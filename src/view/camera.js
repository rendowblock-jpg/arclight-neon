import * as T from 'three'
import { clamp, damp } from '../flight.js'

const _offset = new T.Vector3()
const _local = new T.Quaternion()
const _orient = new T.Quaternion()
const _euler = new T.Euler(0, 0, 0, 'YXZ')

/**
 * Spring-damped dynamic chase & cockpit head-inertia camera controller.
 * At rest (speed === 0, rate === 0), offsets are exact zero so the canonical
 * opening sunrise composition matches guide/kepler.png pixel-for-pixel.
 */
export function createCameraRig(camera) {
  const rig = {
    view: 0, // 0: Chase, 1: Wide, 2: Cockpit
    orbitX: 0,
    orbitY: 0,
    reducedMotion: false,
    photoMode: false,
    // Smoothed dynamic spring state
    lagX: 0,
    lagY: 0,
    lagZ: 0,
    headX: 0,
    headY: 0,
    headZ: 0,
    headYaw: 0,
    headPitch: 0
  }

  rig.reset = () => {
    rig.orbitX = rig.orbitY = 0
    rig.lagX = rig.lagY = rig.lagZ = 0
    rig.headX = rig.headY = rig.headZ = 0
    rig.headYaw = rig.headPitch = 0
    camera.fov = 52
  }

  rig.update = (pose, time, dt, width, height, env = null) => {
    const { pos, q, rate, speed, boost, bank, warp, shake, airbrake, nearestRockDist } = pose
    const far = rig.view === 1
    const fp = rig.view === 2
    const motion = rig.reducedMotion ? 0 : 1

    const bob = motion * (Math.sin(time * 0.85) * 0.115 + Math.cos(time * 0.97) * 0.045)
    const portrait = clamp((1.03 - camera.aspect) / 0.57)
    const zoom = clamp(1.56 / camera.aspect, 1, 1.55) - portrait * 0.24

    // Dynamic chase spring: ship shifts subtly into turns and compresses/pulls back on boost & brake.
    const speedFactor = clamp(speed / 680)
    const brakeKinetic = (airbrake || 0) * (0.28 + 0.72 * clamp(speed / 260))
    const targetLagX = motion * clamp(-rate.y * 2.15 - (pose.rcs?.strafeX || 0) * 0.85, -2.8, 2.8)
    const targetLagY = motion * clamp(rate.x * 1.45 - (pose.rcs?.strafeY || 0) * 0.65 - brakeKinetic * 0.48, -2.1, 1.9)
    const targetLagZ = motion * (boost * 3.4 - brakeKinetic * 3.9 + speedFactor * 0.9)

    // Cockpit head-inertia: gentle seat-back on boost, forward lean on brake, apex look-into-turn.
    const targetHeadX = motion * clamp(rate.y * 0.055, -0.08, 0.08)
    const targetHeadY = motion * clamp(-rate.x * 0.035, -0.05, 0.05)
    const targetHeadZ = motion * (boost * 0.14 - (airbrake || 0) * 0.09)
    const targetHeadYaw = motion * clamp(rate.y * 0.04, -0.055, 0.055)
    const targetHeadPitch = motion * clamp(rate.x * 0.03, -0.04, 0.04)

    if (dt > 0) {
      rig.lagX = damp(rig.lagX, targetLagX, 4.6, dt)
      rig.lagY = damp(rig.lagY, targetLagY, 4.6, dt)
      rig.lagZ = damp(rig.lagZ, targetLagZ, 3.8, dt)
      rig.headX = damp(rig.headX, targetHeadX, 6.5, dt)
      rig.headY = damp(rig.headY, targetHeadY, 6.5, dt)
      rig.headZ = damp(rig.headZ, targetHeadZ, 5.5, dt)
      rig.headYaw = damp(rig.headYaw, targetHeadYaw, 5.5, dt)
      rig.headPitch = damp(rig.headPitch, targetHeadPitch, 5.5, dt)
    } else {
      rig.lagX = rig.lagY = rig.lagZ = 0
      rig.headX = rig.headY = rig.headZ = rig.headYaw = rig.headPitch = 0
    }

    _orient.copy(q).multiply(_local.setFromEuler(_euler.set(rig.orbitY, rig.orbitX, 0)))

    // Proximity slipstream tremor near rocks, upper-atmosphere skimming, and low Nacre thruster wash.
    const proximity = nearestRockDist < 55 ? clamp(1 - nearestRockDist / 55) * speedFactor * 0.038 : 0
    const atmoBuffet = (env?.atmoIntensity || 0) * (0.015 + speedFactor * 0.055)
    const groundWash = (env?.dustIntensity || 0) * 0.032
    const brakeBuffet = (airbrake || 0) * clamp(speed / 260) * 0.026
    const vibration = motion * (0.027 * boost + 0.28 * shake + 0.07 * warp + proximity + atmoBuffet + groundWash + brakeBuffet)

    if (fp) {
      _offset.set(
        Math.sin(time * 53) * vibration + rig.headX,
        1.6 + Math.sin(time * 78) * vibration + rig.headY,
        -4 + rig.headZ
      )
    } else {
      _offset.set(
        Math.sin(time * 53) * vibration + rig.lagX * (far ? 1.25 : 1),
        (far ? 14.2 : 9.45) * zoom + bob * 0.37 + rig.lagY + Math.sin(time * 78) * vibration + portrait * (height < 751 ? -1.9 : 3.4),
        (far ? 49 : 31) * zoom + rig.lagZ * (far ? 1.2 : 1)
      )
    }

    camera.position.copy(pos).add(_offset.applyQuaternion(_orient))
    camera.quaternion.copy(_orient).multiply(
      _local.setFromEuler(_euler.set(
        fp ? rig.headPitch : (far ? -0.12 : -0.086),
        fp ? rig.headYaw : 0,
        motion * bank * (fp ? 0.14 : 0.22)
      ))
    )

    const fov = 52 + portrait * 38 + motion * (boost * 9.5 + warp * 28 - brakeKinetic * 3.8)
    camera.fov = dt ? damp(camera.fov, fov, 5, dt) : fov
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    return { far, fp, bob, portrait }
  }

  return rig
}
