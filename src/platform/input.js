import { clamp } from '../flight.js'
import { bindTouchDeck, isPalm, smoothTouchAxis, steerTouch } from './touch.js'

const ACTION_KEYS = {
  KeyF: 'pilot',
  F2: 'fleet',
  KeyT: 'cycle',
  KeyM: 'map',
  KeyC: 'view',
  KeyH: 'controls',
  KeyP: 'pause',
  KeyV: 'audio',
  KeyG: 'full',
  KeyR: 'reset',
  KeyJ: 'tour',
  KeyZ: 'assist',
  KeyN: 'photo',
  KeyX: 'echo',
  KeyL: 'headlight',
  KeyY: 'gear',
  Enter: 'context',
  Tab: 'journal',
  F3: 'telemetry'
}

const FLIGHT_KEYS = new Set([
  'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyQ', 'KeyE',
  'KeyU', 'KeyO', 'KeyI', 'KeyK', 'KeyB',
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
  'ShiftLeft', 'ShiftRight', 'Space'
])

function shapeAxis(raw, deadzone = 0.14) {
  const abs = Math.abs(raw)
  if (abs <= deadzone) return 0
  const norm = (abs - deadzone) / (1 - deadzone)
  return Math.sign(raw) * norm * norm
}

/**
 * B04: Explicit session, input, focus, pointer, touch, and gamepad controller.
 * Flushes all latched channels cleanly on blur, modal open, visibility hide,
 * pointer capture loss, or controller disconnect.
 */
export function shouldReleaseDeckOnResize(prevWidth, prevPortrait, nextWidth, nextHeight) {
  const nextPortrait = nextHeight > nextWidth
  return Math.abs(nextWidth - prevWidth) > 12 || prevPortrait !== nextPortrait
}

export function createInputController({
  canvas,
  dialog,
  stickEl,
  isBlocked,
  isJumping,
  isPhotoMode,
  onAction,
  onEscape,
  onWake,
  onManualTakeover,
  onWheelThrottle,
  onLookDelta,
  onBrakeCue,
  onResize,
  onVisibilityChange
}) {
  const keys = new Set()
  const pointer = { id: null, x: 0, y: 0, yaw: 0, pitch: 0, look: false }
  const drag = { x: 0, y: 0 }
  const smooth = { yaw: 0, pitch: 0, roll: 0, thrust: 0 }
  const _padOut = { yaw: 0, pitch: 0, roll: 0, thrust: 0, strafeX: 0, strafeY: 0, boost: 0, brake: 0 }
  const _controlsOut = {
    touchFlight: false,
    yaw: 0, pitch: 0, roll: 0, thrust: 0,
    strafeX: 0, strafeY: 0, boost: 0, brake: 0, matchVel: 0, thrusterTier: 0
  }
  const prevPadButtons = new Set()
  const stickKnob = stickEl?.querySelector('i')
  let deck, lastTouch = false

  function release() {
    deck?.release()
    keys.clear()
    if (pointer.id !== null && canvas.hasPointerCapture(pointer.id)) canvas.releasePointerCapture(pointer.id)
    pointer.id = null
    pointer.yaw = 0
    pointer.pitch = 0
    smooth.yaw = 0
    smooth.pitch = 0
    smooth.roll = 0
    smooth.thrust = 0
    pointer.look = false
    if (stickEl) stickEl.hidden = true
    if (stickKnob) stickKnob.style.transform = ''
  }

  function pollGamepad(inMenu = false) {
    const out = _padOut
    out.yaw = 0; out.pitch = 0; out.roll = 0; out.thrust = 0
    out.strafeX = 0; out.strafeY = 0; out.boost = 0; out.brake = 0
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return out
    const pads = navigator.getGamepads()
    let pad = null
    for (let i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) { pad = pads[i]; break }
    }
    if (!pad) {
      prevPadButtons.clear()
      return out
    }
    const ax = pad.axes || []
    const btn = pad.buttons || []
    out.yaw = shapeAxis(ax[0] || 0)
    out.pitch = -shapeAxis(ax[1] || 0)
    out.strafeX = shapeAxis(ax[2] || 0)
    out.strafeY = -shapeAxis(ax[3] || 0)
    const lb = btn[4]?.pressed ? 1 : 0
    const rb = btn[5]?.pressed ? 1 : 0
    out.roll = lb - rb
    const lt = btn[6]?.value || 0
    const rt = btn[7]?.value || 0
    out.thrust = rt - lt
    out.boost = btn[0]?.pressed ? 1 : 0 // A / Cross
    out.brake = btn[1]?.pressed ? 1 : 0 // B / Circle

    // Edge-triggered pad buttons (Y = assist toggle, X = autopilot, Start = pause, Select = camera)
    const edge = (idx, act) => {
      const pressed = Boolean(btn[idx]?.pressed)
      const was = prevPadButtons.has(idx)
      if (pressed) prevPadButtons.add(idx)
      else prevPadButtons.delete(idx)
      if (pressed && !was && act) onAction(act)
    }
    edge(2, inMenu ? null : 'pilot')
    edge(3, inMenu ? null : 'assist')
    edge(8, inMenu ? null : 'view')
    edge(9, inMenu ? 'return' : 'pause')
    return out
  }

  const held = (...codes) => +codes.some(c => keys.has(c))

  function sampleControls(dt = 0) {
    const pad = pollGamepad()
    if (pad.yaw || pad.pitch || pad.roll) lastTouch = false
    const steering = deck?.steer.active
    const rawTouchYaw = steering ? deck.steer.x : pointer.yaw
    const rawTouchPitch = steering ? deck.steer.y : pointer.pitch
    const rawTouchRoll = -(deck?.drive.x ?? 0)
    const rawTouchThrust = deck?.drive.y ?? 0
    if (lastTouch && dt > 0) {
      smooth.yaw = smoothTouchAxis(smooth.yaw, rawTouchYaw, dt)
      smooth.pitch = smoothTouchAxis(smooth.pitch, rawTouchPitch, dt)
      smooth.roll = smoothTouchAxis(smooth.roll, rawTouchRoll, dt)
      smooth.thrust = smoothTouchAxis(smooth.thrust, rawTouchThrust, dt)
    } else {
      smooth.yaw = rawTouchYaw
      smooth.pitch = rawTouchPitch
      smooth.roll = rawTouchRoll
      smooth.thrust = rawTouchThrust
    }
    _controlsOut.touchFlight = lastTouch
    _controlsOut.yaw = clamp(held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft') + smooth.yaw + pad.yaw, -1, 1)
    _controlsOut.pitch = clamp(held('ArrowUp') - held('ArrowDown') + smooth.pitch + pad.pitch, -1, 1)
    _controlsOut.roll = clamp(held('KeyQ') - held('KeyE') + pad.roll + smooth.roll, -1, 1)
    _controlsOut.thrust = clamp(held('KeyW') - held('KeyS') + pad.thrust + smooth.thrust, -1, 1)
    _controlsOut.strafeX = clamp(held('KeyO') - held('KeyU') + pad.strafeX, -1, 1)
    _controlsOut.strafeY = clamp(held('KeyI') - held('KeyK') + pad.strafeY, -1, 1)
    _controlsOut.boost = held('ShiftLeft', 'ShiftRight') || Number(deck?.holds.boost ?? false) || pad.boost
    _controlsOut.brake = held('Space') || Number(deck?.holds.brake ?? false) || pad.brake
    _controlsOut.matchVel = held('KeyB')
    return _controlsOut
  }

  function bind() {
    document.addEventListener('click', event => {
      const button = event.target.closest('[data-action]')
      if (button) {
        onAction(button.dataset.action)
        button.blur()
      }
      if (event.target === dialog) {
        const r = dialog.getBoundingClientRect()
        if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) {
          onAction('return')
        }
      }
    })

    dialog.addEventListener('cancel', event => {
      event.preventDefault()
      onAction('return')
    })

    // The simulation stops sampling controls while a modal is open. Keep the Start
    // edge detector alive until it closes, without applying any flight commands.
    if (navigator.getGamepads) {
      let request = 0
      const pollMenu = () => {
        request = 0
        if (!dialog.open) return
        if (!document.hidden && document.hasFocus()) pollGamepad(true)
        if (dialog.open) request = requestAnimationFrame(pollMenu)
      }
      new MutationObserver(() => {
        if (dialog.open && !request) request = requestAnimationFrame(pollMenu)
      }).observe(dialog, { attributes: true, attributeFilter: ['open'] })
    }

    window.addEventListener('keydown', ev => {
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return
      const k = ev.code
      if (k === 'Escape') {
        ev.preventDefault()
        if (!ev.repeat) onEscape()
        return
      }
      if (ACTION_KEYS[k]) {
        // Keep Tab & Enter normal inside open modal dialogs for keyboard accessibility.
        if (isBlocked() && (k === 'Tab' || k === 'Enter')) return
        ev.preventDefault()
        if (!ev.repeat) onAction(ACTION_KEYS[k])
        return
      }
      if (FLIGHT_KEYS.has(k) && !isBlocked() && !isJumping() && !(k === 'Space' && ev.target?.tagName === 'BUTTON')) {
        ev.preventDefault()
        if (!ev.repeat) {
          lastTouch = false
          onWake()
          onManualTakeover()
          keys.add(k)
          if (k === 'Space') onBrakeCue()
        }
      }
    })

    window.addEventListener('keyup', ev => keys.delete(ev.code))
    window.addEventListener('blur', release)
    window.addEventListener('pagehide', release)
    window.screen?.orientation?.addEventListener('change', release)
    window.addEventListener('gamepaddisconnected', () => {
      prevPadButtons.clear()
      release()
    })
    document.addEventListener('visibilitychange', () => {
      release()
      onVisibilityChange(document.hidden)
    })
    let deckWidth = innerWidth, portrait = innerHeight > innerWidth
    const resized = () => {
      // A rotating screen invalidates both pad centers and canvas drag origins,
      // whereas vertical visualViewport chrome animations keep active touch holds alive.
      if (shouldReleaseDeckOnResize(deckWidth, portrait, innerWidth, innerHeight)) {
        deck?.release()
        if (pointer.id !== null) endDrag()
        deckWidth = innerWidth
        portrait = innerHeight > innerWidth
      }
      // main.js coalesces viewport and window changes in one animation frame.
      onResize()
    }
    window.addEventListener('resize', resized)
    window.visualViewport?.addEventListener('resize', resized)
    window.visualViewport?.addEventListener('scroll', resized)

    canvas.addEventListener('contextmenu', ev => ev.preventDefault())
    canvas.addEventListener('wheel', ev => {
      if (isBlocked() || isJumping()) return
      ev.preventDefault()
      onManualTakeover()
      onWheelThrottle(Math.sign(ev.deltaY))
    }, { passive: false })

    canvas.addEventListener('pointerdown', ev => {
      if (pointer.id !== null || isBlocked() || isJumping() || isPalm(ev)) return
      if (deck?.hasPointer?.(ev.pointerId)) return
      if (ev.pointerType === 'touch' && deck?.steer.active) return
      try { canvas.setPointerCapture(ev.pointerId) } catch { return }
      lastTouch = ev.pointerType === 'touch'
      onWake()
      onManualTakeover()
      pointer.id = ev.pointerId
      pointer.x = ev.clientX
      pointer.y = ev.clientY
      pointer.look = ev.button === 2 || isPhotoMode()
      if (stickEl) {
        stickEl.style.left = pointer.x + 'px'
        stickEl.style.top = pointer.y + 'px'
        stickEl.hidden = pointer.look
      }
    })

    canvas.addEventListener('pointermove', ev => {
      if (ev.pointerId !== pointer.id) return
      if (isPalm(ev) || isBlocked() || isJumping()) return endDrag(ev)
      const x = ev.clientX - pointer.x
      const y = ev.clientY - pointer.y
      if (pointer.look) {
        onLookDelta(-x * 0.009, clamp(-y * 0.007, -1.04, 1.04))
      } else {
        if (ev.pointerType === 'touch') {
          // Slightly wider open-screen travel (~44px) avoids twitchy sky-drag turns.
          steerTouch(drag, x * 0.78, -y * 0.78)
          pointer.yaw = drag.x
          pointer.pitch = drag.y
        } else {
          const mag = Math.max(66, Math.hypot(x, y))
          pointer.yaw = x / mag
          pointer.pitch = -y / mag
        }
        if (stickKnob) {
          stickKnob.style.transform = `translate3d(${pointer.yaw * 64}px,${-pointer.pitch * 64}px,0)`
        }
      }
    })

    function endDrag(ev) {
      if (pointer.id === null || (ev && ev.pointerId !== pointer.id)) return
      if (canvas.hasPointerCapture(pointer.id)) canvas.releasePointerCapture(pointer.id)
      pointer.id = null
      pointer.yaw = pointer.pitch = 0
      pointer.look = false
      if (stickEl) stickEl.hidden = true
      if (stickKnob) stickKnob.style.transform = ''
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(type, endDrag)

    const touch = document.getElementById('touch')
    if (touch) deck = bindTouchDeck(touch, {
      blocked: () => isBlocked() || isJumping(),
      onSteerStart: () => {
        if (pointer.id !== null && !pointer.look) endDrag()
      },
      takeover: () => {
        lastTouch = true
        onWake()
        onManualTakeover()
      },
      brakeCue: onBrakeCue
    })
  }

  return {
    bind,
    release,
    sampleControls,
    isLooking: () => pointer.look,
    isTouchActive: () => Boolean((deck && deck.activeCount() > 0) || (lastTouch && pointer.id !== null))
  }
}
