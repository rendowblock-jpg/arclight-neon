import test from 'node:test'
import assert from 'node:assert/strict'
import { bindTouchDeck, steerTouch } from '../src/platform/touch.js'
import { Flight } from '../src/flight.js'

function rig() {
  const nodes = {}
  let claims = 0, blocked = false
  const deck = bindTouchDeck({
    querySelector(selector) {
      const events = {}, grip = { style: {} }
      let owner = null
      return nodes[selector] = {
        querySelector: () => grip,
        classList: { add() {}, remove() {} },
        addEventListener: (event, callback) => { events[event] = callback },
        setPointerCapture: id => { owner = id },
        hasPointerCapture: id => owner === id,
        releasePointerCapture: () => { owner = null },
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
        dispatch(type, id, x, y, extra) {
          events[type]({ pointerType: 'touch', pointerId: id, button: 0, clientX: x, clientY: y,
            preventDefault() {}, ...extra })
        }
      }
    }
  }, { blocked: () => blocked, takeover: () => claims++, brakeCue() {} })
  return {
    deck, steer: nodes['#steerPad'], roll: nodes['#rollPad'], throttle: nodes['#drivePad'],
    boost: nodes['[data-hold="ShiftLeft"]'], brake: nodes['[data-hold="Space"]'],
    claims: () => claims, block: () => { blocked = true }
  }
}

test('steering has a radial dead zone, precision center, cardinal tolerance and circular limit', () => {
  const s = {}
  steerTouch(s, 2, 2)
  assert.deepEqual(s, { x: 0, y: 0 })
  let previous = 0
  for (let i = 4; i <= 34; i++) {
    steerTouch(s, i, 0)
    assert.ok(s.x > previous && s.x <= 1)
    if (i === 17) assert.ok(s.x > .24 && s.x < .32)
    previous = s.x
  }
  steerTouch(s, -45, 5)
  assert.equal(s.x, -1)
  assert.equal(s.y, 0)
  steerTouch(s, -55, 55)
  assert.ok(Math.abs(Math.hypot(s.x, s.y) - 1) < 1e-10)
  assert.equal(s.x, -s.y)
})

test('every steering contact is neutral until moved and a displaced start produces the same turn', () => {
  const { deck, steer, claims } = rig()
  let last
  for (const x of [50, 9, 85]) {
    steer.dispatch('pointerdown', 3, x, 50)
    assert.equal(deck.steer.x, 0)
    steer.dispatch('pointermove', 3, x + 18, 51)
    assert.ok(deck.steer.x > 0 && !deck.steer.y)
    if (last) assert.equal(deck.steer.x, last)
    last = deck.steer.x
    steer.dispatch('pointerup', 3)
  }
  assert.equal(claims(), 3)
  assert.equal(deck.steer.active, false)
})

test('independent rockers hold cruise through a bank and release only their own axis', () => {
  const { deck, throttle, roll } = rig()
  const ship = new Flight()
  const tick = () => ship.tick(1 / 120, { thrust: deck.drive.y, roll: -deck.drive.x, touchFlight: true })
  throttle.dispatch('pointerdown', 1, 50, 15)
  throttle.dispatch('pointermove', 1, -125, 15)
  assert.equal(deck.drive.y, 1)
  assert.equal(deck.drive.x, 0)
  roll.dispatch('pointerdown', 2, 15, 50)
  roll.dispatch('pointermove', 2, 15, 190)
  for (let i = 0; i < 60; i++) tick()
  assert.ok(ship.throttle > 0 && ship.rcs.roll === 1)
  const cruise = ship.throttle
  throttle.dispatch('pointerup', 1)
  assert.equal(deck.drive.active, true)
  for (let i = 0; i < 60; i++) tick()
  assert.equal(ship.throttle, cruise)
  assert.equal(ship.rcs.roll, 1)
  roll.dispatch('pointercancel', 2)
  tick()
  assert.equal(Math.abs(ship.rcs.roll), 0)
  assert.equal(deck.drive.active, false)
})

test('a second contact, palm, lost capture or interrupted hold cannot strand any flight channel', () => {
  const { deck, steer, throttle, brake, boost, claims, block } = rig()
  const palm = { width: 70, height: 68 }
  brake.dispatch('pointerdown', 11, 50, 50, palm)
  assert.equal(claims(), 0)
  assert.equal(deck.holds.brake, false)
  steer.dispatch('pointerdown', 1, 50, 50)
  steer.dispatch('pointermove', 1, 86, 50)
  steer.dispatch('pointerdown', 2, 10, 50)
  steer.dispatch('pointermove', 2, 1, 50)
  steer.dispatch('lostpointercapture', 2)
  assert.equal(deck.steer.x, 1)
  throttle.dispatch('pointerdown', 3, 50, 12)
  boost.dispatch('pointerdown', 4, 50, 50)
  assert.equal(deck.holds.boost, true)
  throttle.dispatch('lostpointercapture', 3)
  assert.equal(deck.drive.y, 0)
  assert.equal(deck.steer.x, 1)
  boost.dispatch('pointermove', 4, 50, 50, palm)
  assert.equal(deck.holds.boost, false)
  block()
  steer.dispatch('pointermove', 1, 80, 50)
  brake.dispatch('pointerdown', 5, 50, 50)
  assert.equal(deck.steer.active, false)
  assert.equal(deck.holds.brake, false)
  deck.release()
  deck.release()
  assert.equal(deck.steer.x, 0)
  assert.equal(deck.drive.active, false)
})
