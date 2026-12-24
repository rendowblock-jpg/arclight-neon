import * as T from 'three'
import { clamp, damp } from '../flight.js'

const _offset = new T.Vector3()
const _local = new T.Quaternion()
const _orient = new T.Quaternion()
const _euler = new T.Euler(0, 0, 0, 'YXZ')

// Exact exponential follower for a target moving linearly between samples.
// Using only the end sample overstates a turn or boost during a missed frame.
function track(value, previous, target, rate, dt) {
  const u = rate * dt
  const gain = -Math.expm1(-u)
  return value + (previous - value) * gain + (target - previous) * (1 - gain / u)
}

/**
 * Spring-damped dynamic chase & cockpit head-inertia camera controller.
 * At rest (speed === 0, rate === 0), offsets are exact zero so the canonical
 * opening sunrise composition matches guide/kepler.png pixel-for-pixel.
 */
export function createCameraRig(camera) {
  const frame = { far: false, fp: false, bob: 0, portrait: 0 }
  const previous = { lagX: 0, lagY: 0, lagZ: 0, headX: 0, headY: 0, headZ: 0, yaw: 0, pitch: 0, fov: 0 }
  let primed = false
  let lastSector
  let dynamicFov = 0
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
    headPitch: 0,
    prevSpeed: 0,
    accelKick: 0,
    prevComp: 0,
    thumpY: 0
  }

  function clearMotion() {
    rig.lagX = rig.lagY = rig.lagZ = 0
    rig.headX = rig.headY = rig.headZ = 0
    rig.headYaw = rig.headPitch = 0
    rig.prevSpeed = rig.accelKick = rig.prevComp = rig.thumpY = 0
    dynamicFov = 0
  }

  rig.reset = () => {
    primed = false
    rig.orbitX = rig.orbitY = 0
    clearMotion()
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

    const compNow = env?.gearCompression || 0
    // Handovers replace the ship velocity at the centre of a gate. They
    // must not read as a brake impulse. A resumed tab can also have dt=0.
    if (!motion) clearMotion()
    if (primed && motion && pose.sector === lastSector && dt > 0) {
      const accelRaw = clamp((speed - rig.prevSpeed) / (dt * 420), -1.4, 1.4)
      rig.accelKick = damp(rig.accelKick, accelRaw, 5.2, dt)
      const compDelta = Math.max(0, compNow - rig.prevComp)
      if (compDelta > 0.015) {
        rig.thumpY = clamp(rig.thumpY - compDelta * 0.72, -0.65, 0)
      }
      rig.thumpY = damp(rig.thumpY, 0, 7.5, dt)
    }
    rig.prevSpeed = speed
    rig.prevComp = compNow
    lastSector = pose.sector

    // Dynamic chase spring: ship shifts subtly into turns and compresses/pulls back on boost, accel kick & brake.
    const speedFactor = clamp(speed / 680)
    const brakeKinetic = (airbrake || 0) * (0.28 + 0.72 * clamp(speed / 260))
    const rcsX = pose.rcs?.strafeX || 0
    const rcsY = pose.rcs?.strafeY || 0
    const rcsBrake = pose.rcs?.brake || 0
    const lagScale = env?.handheld ? 0.72 : 1
    const targetLagX = motion * lagScale * clamp(-rate.y * 2.15 - rcsX * 0.85, -2.8, 2.8)
    const targetLagY = motion * lagScale * clamp(rate.x * 1.45 - rcsY * 0.65 - brakeKinetic * 0.48, -2.1, 1.9)
    const targetLagZ = motion * (boost * 4.1 + rig.accelKick * 2.35 - brakeKinetic * 3.9 + speedFactor * 1.05)

    // Cockpit head-inertia: gentle seat-back on boost/accel, forward lean on brake/RCS, apex look-into-turn.
    const targetHeadX = motion * clamp(rate.y * 0.055 - rcsX * 0.032, -0.09, 0.09)
    const targetHeadY = motion * clamp(-rate.x * 0.035 - rcsY * 0.024, -0.06, 0.06)
    const targetHeadZ = motion * clamp(boost * 0.14 + rig.accelKick * 0.08 - (airbrake || 0) * 0.09 - rcsBrake * 0.045, -0.14, 0.20)
    const targetHeadYaw = motion * clamp(rate.y * 0.04, -0.055, 0.055)
    const targetHeadPitch = motion * clamp(rate.x * 0.03 - brakeKinetic * 0.018, -0.045, 0.045)

    const targetFov = motion * (boost * 10.8 + warp * (20 - 13 * portrait) - brakeKinetic * 3.8)
    if (!primed) {
      dynamicFov = targetFov
      primed = true
    } else if (motion && dt > 0) {
      rig.lagX = track(rig.lagX, previous.lagX, targetLagX, 4.6, dt)
      rig.lagY = track(rig.lagY, previous.lagY, targetLagY, 4.6, dt)
      rig.lagZ = track(rig.lagZ, previous.lagZ, targetLagZ, 3.8, dt)
      rig.headX = track(rig.headX, previous.headX, targetHeadX, 6.5, dt)
      rig.headY = track(rig.headY, previous.headY, targetHeadY, 6.5, dt)
      rig.headZ = track(rig.headZ, previous.headZ, targetHeadZ, 5.5, dt)
      rig.headYaw = track(rig.headYaw, previous.yaw, targetHeadYaw, 5.5, dt)
      rig.headPitch = track(rig.headPitch, previous.pitch, targetHeadPitch, 5.5, dt)
      dynamicFov = track(dynamicFov, previous.fov, targetFov, 5, dt)
    }
    previous.lagX = targetLagX
    previous.lagY = targetLagY
    previous.lagZ = targetLagZ
    previous.headX = targetHeadX
    previous.headY = targetHeadY
    previous.headZ = targetHeadZ
    previous.yaw = targetHeadYaw
    previous.pitch = targetHeadPitch
    previous.fov = targetFov

    _orient.copy(q).multiply(_local.setFromEuler(_euler.set(rig.orbitY, rig.orbitX, 0)))

    // Proximity slipstream tremor near rocks, upper-atmosphere skimming, and low Nacre thruster wash.
    const proximity = nearestRockDist < 55 ? clamp(1 - nearestRockDist / 55) * speedFactor * 0.038 : 0
    const atmoBuffet = (env?.atmoIntensity || 0) * (0.015 + speedFactor * 0.055)
    const groundWash = (env?.dustIntensity || 0) * 0.032
    const brakeBuffet = (airbrake || 0) * clamp(speed / 260) * 0.026
    const vibration = motion * (env?.handheld ? 0.45 : 1) * (0.027 * boost + 0.28 * shake + 0.07 * warp + proximity + atmoBuffet + groundWash + brakeBuffet)

    if (fp) {
      _offset.set(
        Math.sin(time * 53) * vibration + rig.headX,
        1.6 + Math.sin(time * 78) * vibration + rig.headY + rig.thumpY * 0.22,
        -4 + rig.headZ
      )
    } else {
      _offset.set(
        Math.sin(time * 53) * vibration + rig.lagX * (far ? 1.25 : 1),
        (far ? 14.2 : 9.45) * zoom + bob * 0.37 + rig.lagY + rig.thumpY * 1.15 + Math.sin(time * 78) * vibration + portrait * (-1.9 + 5.3 * clamp((height - 650) / 190)),
        (far ? 49 : 31) * zoom + rig.lagZ * (far ? 1.2 : 1)
      )
    }

    // Short screens lose most of the rear deck to the scale of the chase view.
    // Bring the lens forward along the same sightline. Leave wide/cockpit intact.
    const landscape = env?.handheld && !far && !fp && !rig.photoMode
      ? clamp((camera.aspect - 1.6) / .65) * clamp((540 - height) / 160) : 0
    if (env?.handheld && !fp && !rig.photoMode) _offset.y -= portrait * (far ? 11 : 7.8)
    if (!fp) _offset.multiplyScalar((env?.cameraScale || 1) * (1 - .13 * landscape))
    else _offset.x += env?.pilotOffset || 0
    camera.position.copy(pos).add(_offset.applyQuaternion(_orient))
    camera.quaternion.copy(_orient).multiply(
      _local.setFromEuler(_euler.set(
        fp ? rig.headPitch : (far ? -0.12 : -0.086 - .046 * landscape) + rig.headPitch * 0.45,
        fp ? rig.headYaw : rig.headYaw * 0.65,
        motion * bank * (fp ? 0.14 : 0.22)
      ))
    )

    // Reframe immediately on rotation; skip redundant matrix rebuilds when FOV is steady.
    const nextFov = 52 + portrait * 38 + dynamicFov
    if (Math.abs(nextFov - camera.fov) > 0.005) {
      camera.fov = nextFov
      camera.updateProjectionMatrix()
    }
    camera.updateMatrixWorld()
    frame.far = far
    frame.fp = fp
    frame.bob = bob
    frame.portrait = portrait
    return frame
  }

  return rig
}
