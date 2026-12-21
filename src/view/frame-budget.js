import { computeAdaptiveLateThresholdMs } from './mesh-batch.js'

// Evaluate in wall time. A struggling phone shouldn't have to deliver 60
// frames before it can ask for help. One long JS task is never enough.
export function createFrameBudget() {
  let holdUntil = 0
  let elapsed = 0, count = 0, late = 0
  let hot = 0, cool = 0

  function hold(now, ms = 1200) {
    holdUntil = Math.max(holdUntil, now + ms)
    hot = cool = elapsed = count = late = 0
  }

  function sample(frameMs, now, scene, touch) {
    const scale = scene.quality
    if (!Number.isFinite(frameMs) || !Number.isFinite(now) || now < holdUntil || frameMs <= 0) return scale
    const compat = scene.tier === 'compat'
    count++
    elapsed += Math.min(80, frameMs)
    if (frameMs > computeAdaptiveLateThresholdMs(scene.tier, scene.gpuClass)) late++
    if (elapsed < 800 || count < 12) return scale

    const load = late / count
    hot = load > (touch ? 0.16 : 0.105) ? hot + elapsed : 0
    cool = load < 0.025 ? cool + elapsed : 0
    elapsed = count = late = 0

    let next = scale
    // Keep phones razor-sharp (never collapsing below ~1.37x DPR + MSAA) while still shedding load smoothly,
    // and require a longer calm window on touch so backing buffers never ping-pong mid-flight.
    const floor = touch ? (compat ? 0.80 : 0.76) : (compat ? 0.72 : 0.66)
    const coolWindow = touch ? 11000 : 7600
    if (load >= 0.42 || hot >= 1600) {
      // Skip a second framebuffer reallocation under very heavy load.
      const step = load >= 0.55 ? 0.16 : 0.08
      next = Math.max(floor, scale - step)
    } else if (cool >= coolWindow) {
      next = Math.min(1, scale + 0.06)
    }
    next = Math.round(next * 100) / 100
    if (next !== scale) hold(now, touch ? 1800 : 900)
    return next
  }
  return { hold, sample }
}
