import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { computeVisualViewportInsets, applyVisualViewportInsets, bindVisualViewport } from '../src/platform/viewport.js'
import { bindTouchDeck } from '../src/platform/touch.js'
import { shouldReleaseDeckOnResize } from '../src/platform/input.js'

function makeTouchRig(rectHeight = 100) {
  const nodes = {}
  let blocked = false
  let claims = 0
  let brakes = 0
  const deck = bindTouchDeck({
    querySelector(selector) {
      const events = {}
      let owner = null
      const classes = new Set()
      return nodes[selector] = {
        querySelector: () => ({ style: {} }),
        classList: {
          add: c => classes.add(c),
          remove: c => classes.delete(c),
          has: c => classes.has(c)
        },
        addEventListener: (event, cb) => { events[event] = cb },
        setPointerCapture: id => { owner = id },
        hasPointerCapture: id => owner === id,
        releasePointerCapture: () => { owner = null },
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: rectHeight }),
        dispatch(type, id, x, y, extra) {
          events[type]?.({
            pointerType: 'touch',
            pointerId: id,
            button: 0,
            clientX: x,
            clientY: y,
            preventDefault() {},
            ...extra
          })
        }
      }
    }
  }, {
    blocked: () => blocked,
    takeover: () => claims++,
    brakeCue: () => brakes++
  })
  return {
    deck,
    steer: nodes['#steerPad'],
    throttle: nodes['#drivePad'],
    roll: nodes['#rollPad'],
    boost: nodes['[data-hold="ShiftLeft"]'],
    brake: nodes['[data-hold="Space"]'],
    claims: () => claims,
    brakes: () => brakes,
    block: () => { blocked = true }
  }
}

test('computeVisualViewportInsets falls back cleanly when visualViewport is absent', () => {
  const out = computeVisualViewportInsets(null, { innerWidth: 1280, innerHeight: 720 })
  assert.deepEqual(out, { top: 0, bottom: 0, left: 0, right: 0, width: 1280, height: 720, scale: 1 })
})

test('computeVisualViewportInsets tracks collapsing/expanding mobile chrome and gesture bars', () => {
  // Portrait phone with expanded bottom toolbar (64px)
  const bottomBar = computeVisualViewportInsets(
    { width: 390, height: 780, offsetTop: 0, offsetLeft: 0, scale: 1 },
    { innerWidth: 390, innerHeight: 844 }
  )
  assert.equal(bottomBar.top, 0)
  assert.equal(bottomBar.bottom, 64)
  assert.equal(bottomBar.height, 780)

  // Top address bar (48px) + bottom gesture bar (60px)
  const both = computeVisualViewportInsets(
    { width: 390, height: 736, offsetTop: 48, offsetLeft: 0, scale: 1 },
    { innerWidth: 390, innerHeight: 844 }
  )
  assert.equal(both.top, 48)
  assert.equal(both.bottom, 60)

  // Landscape side safe offsets + subpixel noise snapping
  const land = computeVisualViewportInsets(
    { width: 756, height: 390, offsetTop: 0.4, offsetLeft: 44, scale: 1 },
    { innerWidth: 844, innerHeight: 390 }
  )
  assert.equal(land.top, 0)
  assert.equal(land.left, 44)
  assert.equal(land.right, 44)

  // Pinch zoom (> 1.05) zeroes edge insets so HUD corners never invert
  const zoomed = computeVisualViewportInsets(
    { width: 260, height: 500, offsetTop: 120, offsetLeft: 80, scale: 1.5 },
    { innerWidth: 390, innerHeight: 844 }
  )
  assert.equal(zoomed.top, 0)
  assert.equal(zoomed.bottom, 0)
  assert.equal(zoomed.left, 0)
  assert.equal(zoomed.right, 0)
})

test('bindVisualViewport deduplicates CSS custom property writes and listens to resize & scroll', () => {
  const props = new Map()
  let writes = 0
  const doc = {
    documentElement: {
      style: {
        setProperty(k, v) { props.set(k, v); writes++ }
      }
    }
  }
  const vvHandlers = {}
  const winHandlers = {}
  const vv = {
    width: 390, height: 844, offsetTop: 0, offsetLeft: 0, scale: 1,
    addEventListener: (e, fn) => { vvHandlers[e] = fn },
    removeEventListener: (e) => { delete vvHandlers[e] }
  }
  const win = {
    innerWidth: 390, innerHeight: 844, visualViewport: vv,
    addEventListener: (e, fn) => { winHandlers[e] = fn },
    removeEventListener: (e) => { delete winHandlers[e] }
  }
  let changeCalls = 0
  const binding = bindVisualViewport(doc, win, () => { changeCalls++ })
  assert.equal(writes, 6)
  assert.equal(changeCalls, 1)
  assert.equal(props.get('--vv-bottom'), '0px')
  assert.equal(props.get('--vv-h'), '844px')

  // Repeating identical values must NOT trigger extra DOM writes
  vvHandlers.scroll()
  assert.equal(writes, 6)
  assert.equal(changeCalls, 1)

  // Browser chrome expands by 56px at bottom -> updates --vv-bottom and --vv-h
  vv.height = 788
  vvHandlers.resize()
  assert.equal(writes, 12)
  assert.equal(changeCalls, 2)
  assert.equal(props.get('--vv-bottom'), '56px')
  assert.equal(props.get('--vv-h'), '788px')

  // Helper direct deduplication check
  assert.equal(applyVisualViewportInsets(doc.documentElement.style, binding.getInsets(), binding.getInsets()), false)

  binding.dispose()
  assert.equal(vvHandlers.resize, undefined)
  assert.equal(vvHandlers.scroll, undefined)
  assert.equal(winHandlers.resize, undefined)
  assert.equal(winHandlers.orientationchange, undefined)
})

test('multi-touch deck isolates 5 simultaneous pointers without cross-channel stealing', () => {
  const { deck, steer, throttle, roll, boost, brake } = makeTouchRig()

  // Engage all 5 channels simultaneously with distinct pointer IDs
  steer.dispatch('pointerdown', 1, 50, 50)
  steer.dispatch('pointermove', 1, 86, 50)
  throttle.dispatch('pointerdown', 2, 50, 12)
  roll.dispatch('pointerdown', 3, 88, 50)
  boost.dispatch('pointerdown', 4, 50, 50)
  brake.dispatch('pointerdown', 5, 50, 50)

  assert.equal(deck.activeCount(), 5)
  for (const id of [1, 2, 3, 4, 5]) assert.equal(deck.hasPointer(id), true)
  assert.equal(deck.steer.x, 1)
  assert.ok(deck.drive.y > 0.8)
  assert.ok(deck.drive.x > 0.8)
  assert.equal(deck.holds.boost, true)
  assert.equal(deck.holds.brake, true)

  // Attempting to reuse pointerId 1 (owned by steer) on throttle after throttle releases must be rejected
  throttle.dispatch('lostpointercapture', 2)
  assert.equal(deck.activeCount(), 4)
  assert.equal(deck.hasPointer(2), false)
  assert.equal(deck.drive.y, 0)
  assert.equal(deck.steer.x, 1, 'lost capture on throttle must not drop steer')
  assert.ok(deck.drive.x > 0.8, 'lost capture on throttle must not drop roll')
  assert.equal(deck.holds.boost, true, 'lost capture on throttle must not drop boost')
  assert.equal(deck.holds.brake, true, 'lost capture on throttle must not drop brake')

  // Cross-channel collision guard: pointerId 1 is still owned by steerPad
  throttle.dispatch('pointerdown', 1, 50, 12)
  assert.equal(deck.drive.y, 0, 'already-owned pointerId must not hijack another touch control')
  assert.equal(deck.activeCount(), 4)

  // Clean full release resets all 5 channels & active pointer set
  deck.release()
  assert.equal(deck.activeCount(), 0)
  for (const id of [1, 2, 3, 4, 5]) assert.equal(deck.hasPointer(id), false)
  assert.equal(deck.steer.active, false)
  assert.equal(deck.drive.active, false)
  assert.equal(deck.holds.boost, false)
  assert.equal(deck.holds.brake, false)
})

test('ultra-short touch rocker never produces NaN values during viewport transitions', () => {
  const { deck, throttle } = makeTouchRig(10)
  throttle.dispatch('pointerdown', 9, 50, 2)
  throttle.dispatch('pointermove', 9, 50, 0)
  assert.ok(Number.isFinite(deck.drive.y), 'throttle axis must remain finite on tiny rect')
  throttle.dispatch('pointerup', 9)
  assert.equal(deck.drive.y, 0)
})

test('shouldReleaseDeckOnResize preserves active touch holds across vertical chrome animations', () => {
  // Portrait address bar hide/show
  assert.equal(shouldReleaseDeckOnResize(390, true, 390, 780), false)
  assert.equal(shouldReleaseDeckOnResize(390, true, 390, 844), false)
  // Landscape address bar hide/show (844x390 and 760x277)
  assert.equal(shouldReleaseDeckOnResize(844, false, 844, 336), false)
  assert.equal(shouldReleaseDeckOnResize(760, false, 760, 245), false)
  // Minor width jitter <= 12px
  assert.equal(shouldReleaseDeckOnResize(390, true, 398, 844), false)
  // Genuine rotation or large width change MUST release
  assert.equal(shouldReleaseDeckOnResize(390, true, 844, 390), true)
  assert.equal(shouldReleaseDeckOnResize(844, false, 390, 844), true)
  assert.equal(shouldReleaseDeckOnResize(390, true, 430, 844), true)
})

test('Priority #5 wiring & CSS invariants across main.js, input.js, ui.css, and preview.mjs', () => {
  const mainSrc = fs.readFileSync(new URL('../src/main.js', import.meta.url), 'utf8')
  const inputSrc = fs.readFileSync(new URL('../src/platform/input.js', import.meta.url), 'utf8')
  const cssSrc = fs.readFileSync(new URL('../src/ui.css', import.meta.url), 'utf8')
  const previewSrc = fs.readFileSync(new URL('../tools/preview.mjs', import.meta.url), 'utf8')

  assert.ok(mainSrc.includes('bindVisualViewport'), 'main.js must bind dynamic visualViewport insets')
  assert.ok(inputSrc.includes('deck?.hasPointer'), 'input.js must isolate canvas drags from touch deck pointers')
  assert.ok(inputSrc.includes("addEventListener('scroll', resized)"), 'input.js must listen to visualViewport scroll')
  assert.ok(cssSrc.includes('--vv-bottom') && cssSrc.includes('--vv-top') && cssSrc.includes('--vv-h'), 'ui.css must incorporate dynamic visualViewport inset vars')
  assert.ok(cssSrc.includes('position:sticky') && cssSrc.includes('#overlay .sheetHead'), 'mobile modal header must stay sticky while scrolling')
  assert.ok(cssSrc.includes('#hud #gcoinHud:has(.gc-bonus:not([hidden]))'), 'portrait mobile HUD must cleanly lay out sector yield bonus chip')
  assert.ok(previewSrc.includes('--all-sheets') && previewSrc.includes('assertOverlaySheet'), 'preview.mjs must support --all-sheets modal bounds verification')
})
