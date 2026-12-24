// Use the same physical gesture in CSS pixels on the dial and in open space.
// The origin stays at first contact until release, even near the dial rim.
const TRAVEL = 34
const DEAD_ZONE = .09

export function steerTouch(out, dx, dy) {
  const radius = Math.hypot(dx, dy) / TRAVEL
  if (radius <= DEAD_ZONE) {
    out.x = out.y = 0
    return
  }
  // Suppress ~7 degrees of cross-axis thumb drift. Renormalize after the
  // taper so diagonals and cardinals have the same total authority.
  const x = Math.sign(dx) * Math.max(0, Math.abs(dx) - .12 * Math.abs(dy))
  const y = Math.sign(dy) * Math.max(0, Math.abs(dy) - .12 * Math.abs(dx))
  const t = Math.min(1, (radius - DEAD_ZONE) / (1 - DEAD_ZONE))
  const gain = t ** 1.55 / Math.hypot(x, y)
  out.x = x * gain
  out.y = y * gain
}

// Frame-rate-independent touch stick smoothing eliminates 30-60 Hz touchscreen
// quantization jitter while keeping thumb release crisp and zero-drift.
export function smoothTouchAxis(current, target, dt) {
  if (!Number.isFinite(dt) || dt <= 0) return target
  const rate = Math.abs(target) < 1e-4 ? 24 : 18
  const next = current + (target - current) * (1 - Math.exp(-rate * Math.min(0.05, dt)))
  return Math.abs(next) < 1e-4 && Math.abs(target) < 1e-4 ? 0 : next
}

// Reject broad palm contact when a device reports contact geometry. A stylus
// or an ordinary secondary finger must still be able to own another channel.
export function isPalm(event) {
  return event.pointerType === 'touch' && event.width > 52 && event.height > 52
}

export function bindTouchDeck(root, { blocked, takeover, brakeCue, onSteerStart }) {
  const controls = []
  // Shared pointer registry guarantees strict 1-pointer-to-1-channel isolation
  // across simultaneous steer, throttle, roll, boost, and brake contacts.
  const activePointers = new Set()

  function own(el, move, reset) {
    let owner = null
    function end(event) {
      if (owner === null || (event && owner !== event.pointerId)) return
      const id = owner
      owner = null
      activePointers.delete(id)
      el.classList.remove('engaged')
      reset()
      if (el.hasPointerCapture(id)) el.releasePointerCapture(id)
    }
    el.addEventListener('pointerdown', event => {
      if (owner !== null || activePointers.has(event.pointerId) || event.button !== 0 || blocked() || isPalm(event)) return
      event.preventDefault()
      // A system gesture can retire the pointer before capture is granted.
      try { el.setPointerCapture(event.pointerId) } catch { return }
      owner = event.pointerId
      activePointers.add(owner)
      el.classList.add('engaged')
      move(event, true)
    })
    el.addEventListener('pointermove', event => {
      if (owner !== event.pointerId) return
      if (blocked() || isPalm(event)) end(event)
      else move(event, false)
    })
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(type, end)
    el.addEventListener('contextmenu', event => event.preventDefault())
    controls.push(end)
  }

  const steer = { x: 0, y: 0, active: false }
  const dial = root.querySelector('#steerPad')
  const puck = dial.querySelector('i')
  let cx, cy, reach, steering
  own(dial, (event, start) => {
    if (start) {
      onSteerStart?.()
      cx = event.clientX
      cy = event.clientY
      reach = dial.getBoundingClientRect().width * .30
      steering = false
      steer.active = true
      return
    }
    steerTouch(steer, event.clientX - cx, cy - event.clientY)
    if (!steering && (steer.x || steer.y)) {
      steering = true
      takeover()
      if (!steer.active) return
    }
    puck.style.transform = `translate3d(${steer.x * reach}px,${-steer.y * reach}px,0)`
  }, () => {
    steer.x = steer.y = 0
    steer.active = false
    puck.style.transform = ''
  })

  // A rocker controls only one channel for its entire capture, even when
  // the thumb slides over a neighbor. Releasing throttle zeros its rate.
  const drive = { x: 0, y: 0, active: false }
  let heldAxes = 0
  function rocker(id, axis) {
    const el = root.querySelector(id)
    const knob = el.querySelector('i')
    const vertical = axis === 'y'
    let origin, travel, claimed
    own(el, (event, start) => {
      const pos = vertical ? -event.clientY : event.clientX
      if (start) {
        const rect = el.getBoundingClientRect()
        const span = Math.max(24, vertical ? rect.height : rect.width)
        const center = vertical ? -rect.top - span / 2 : rect.left + span / 2
        // Resting on the grip is neutral. End marks allow a direct hold.
        origin = Math.abs(pos - center) < span * .20 ? pos : center
        travel = Math.max(8, span * .32)
        claimed = false
        heldAxes++
        drive.active = true
      }
      const delta = pos - origin
      const dead = Math.min(5, travel * .14)
      const t = Math.min(1, Math.max(0, (Math.abs(delta) - dead) / Math.max(1, travel - dead)))
      const value = Math.sign(delta) * t * (.35 + .65 * t)
      drive[axis] = value
      if (value && !claimed) {
        claimed = true
        takeover()
        if (!drive.active) return
      }
      knob.style.transform = vertical ? `translate3d(0,${-value * travel}px,0)` : `translate3d(${value * travel}px,0,0)`
    }, () => {
      drive[axis] = 0
      drive.active = --heldAxes > 0
      knob.style.transform = ''
    })
  }
  rocker('#drivePad', 'y')
  rocker('#rollPad', 'x')

  const holds = { boost: false, brake: false }
  function bindHold(key, name) {
    own(root.querySelector(`[data-hold="${key}"]`), (_, start) => {
      if (!start) return
      holds[name] = true
      takeover()
      if (name === 'brake') brakeCue()
    }, () => { holds[name] = false })
  }
  bindHold('ShiftLeft', 'boost')
  bindHold('Space', 'brake')

  return {
    steer, drive, holds,
    hasPointer: id => activePointers.has(id),
    activeCount: () => activePointers.size,
    release() { for (const end of controls) end() }
  }
}
