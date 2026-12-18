// Fixed thumb decks. Keep each pointer's capture and channels independent from
// keyboard state, the free-drag canvas and the other thumb. No DOM work per tick.
function axis(distance, deadzone) {
  const t = Math.min(1, (Math.abs(distance) - deadzone) / (1 - deadzone))
  return t <= 0 ? 0 : Math.sign(distance) * t * (0.44 + 0.56 * t)
}

export function bindTouchDeck(root, { blocked, takeover, brakeCue }) {
  const controls = []

  function own(el, move, reset) {
    let owner = null
    function end(event) {
      if (owner === null || (event && owner !== event.pointerId)) return
      const id = owner
      owner = null
      el.classList.remove('engaged')
      reset()
      if (el.hasPointerCapture(id)) el.releasePointerCapture(id)
    }
    el.addEventListener('pointerdown', event => {
      if (owner !== null || event.button !== 0 || blocked()) return
      event.preventDefault()
      el.setPointerCapture(event.pointerId)
      owner = event.pointerId
      el.classList.add('engaged')
      move(event, true)
    })
    el.addEventListener('pointermove', event => {
      if (owner === event.pointerId) move(event, false)
    })
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(type, end)
    el.addEventListener('contextmenu', event => event.preventDefault())
    controls.push(end)
  }

  function stick(id, drive) {
    const el = root.querySelector(id)
    const knob = el.querySelector('i')
    const state = { x: 0, y: 0, active: false }
    let cx, cy, travel, captured
    own(el, (event, start) => {
      if (start) {
        const rect = el.getBoundingClientRect()
        cx = rect.left + rect.width * 0.5
        cy = rect.top + rect.height * 0.5
        travel = Math.max(1, rect.width * 0.35)
        // Resting a thumb anywhere on the puck must be neutral. Outer
        // compass marks remain direct presses, including throttle +/-.
        if (Math.hypot(event.clientX-cx, event.clientY-cy) < travel*.55) {
          cx = event.clientX
          cy = event.clientY
        }
        captured = false
        state.active = true
      }
      const dx = (event.clientX - cx) / travel
      const dy = (cy - event.clientY) / travel
      const factor = 1 / Math.max(1, Math.hypot(dx, dy))
      // Keep a vertical power stroke straight even with sideways thumb
      // drift. A diagonal stroke still gives both axes proportionally.
      const x = dx * factor, y = dy * factor
      state.x = axis(x, drive ? .16 + Math.abs(y)*.22 : .09)
      state.y = axis(y, drive ? .12 + Math.abs(x)*.18 : .09)
      if (!captured && (state.x || state.y)) {
        captured = true
        takeover()
        if (!state.active) return
      }
      knob.style.transform = `translate(${dx * factor * travel}px,${-dy * factor * travel}px)`
    }, () => {
      state.x = state.y = 0
      state.active = false
      knob.style.transform = ''
    })
    return state
  }

  const steer = stick('#steerPad', false)
  const drive = stick('#drivePad', true)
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
    release() { for (const end of controls) end() }
  }
}
