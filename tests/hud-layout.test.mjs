import test from 'node:test'
import assert from 'node:assert/strict'
import { placeStationMarker, rectsOverlap } from '../src/view/hud-layout.js'

const PHONE_760x277_RECTS = [
  { left: 142, top: 141, right: 193, bottom: 192 }, // #scanner
  { left: 8, top: 184, right: 136, bottom: 269 },   // #steerPad
  { left: 618, top: 162, right: 752, bottom: 269 }, // #drivePad + #rollPad
  { left: 8, top: 6, right: 205, bottom: 86 },      // #instruments
  { left: 260, top: 222, right: 500, bottom: 271 }, // #actions
  { left: 530, top: 6, right: 752, bottom: 50 }     // nav
]

const PHONE_844x390_RECTS = [
  { left: 158, top: 236, right: 222, bottom: 300 }, // #scanner
  { left: 12, top: 254, right: 144, bottom: 378 },  // #steerPad
  { left: 690, top: 244, right: 832, bottom: 378 }, // #drivePad + #rollPad
  { left: 12, top: 10, right: 220, bottom: 96 },    // #instruments
  { left: 290, top: 332, right: 554, bottom: 382 }, // #actions
  { left: 600, top: 10, right: 832, bottom: 54 }    // nav
]

test('placeStationMarker keeps exact bearing anchor aligned in right, left, and compact modes', () => {
  const anchorX = 360
  const anchorY = 138
  const fullWidth = 148
  const fullHeight = 44
  const pinOffset = 15

  const r = placeStationMarker({
    anchorX, anchorY, viewportWidth: 760, viewportHeight: 277,
    fullWidth, fullHeight, compactWidth: 44, compactHeight: 44, pinOffset,
    safeRects: PHONE_760x277_RECTS, prevSide: 'right'
  })
  assert.equal(r.visible, true)
  assert.equal(r.mode, 'full')
  assert.equal(r.side, 'right')
  assert.equal(r.x + pinOffset, anchorX, 'right-side glyph stays centered on bearing X')
  assert.equal(r.y + fullHeight / 2, anchorY, 'glyph stays centered on bearing Y')

  // Near right edge / drivePad -> flips to left while keeping glyph on exact bearing
  const l = placeStationMarker({
    anchorX: 590, anchorY: 160, viewportWidth: 760, viewportHeight: 277,
    fullWidth, fullHeight, compactWidth: 44, compactHeight: 44, pinOffset,
    safeRects: PHONE_760x277_RECTS, prevSide: 'right'
  })
  assert.equal(l.visible, true)
  assert.equal(l.mode, 'full')
  assert.equal(l.side, 'left')
  assert.equal(l.x + (fullWidth - pinOffset), 590, 'left-side glyph stays centered on bearing X')
  assert.equal(l.y + fullHeight / 2, 160)
})

test('placeStationMarker never overlaps #scanner or touch controls across full horizontal/vertical sweeps', () => {
  for (const [W, H, rects] of [
    [760, 277, PHONE_760x277_RECTS],
    [844, 390, PHONE_844x390_RECTS]
  ]) {
    let side = 'right'
    let fullCount = 0
    let hiddenCount = 0
    for (let y = 20; y < H - 20; y += 16) {
      for (let x = 20; x < W - 20; x += 6) {
        const res = placeStationMarker({
          anchorX: x, anchorY: y, viewportWidth: W, viewportHeight: H,
          fullWidth: 148, fullHeight: 44, compactWidth: 44, compactHeight: 44,
          pinOffset: 15, safeRects: rects, prevSide: side
        })
        side = res.side
        if (res.visible) {
          if (res.mode === 'full') fullCount++
          assert.ok(res.box.left >= 6 && res.box.right <= W - 6, 'stays inside horizontal viewport')
          assert.ok(res.box.top >= 6 && res.box.bottom <= H - 6, 'stays inside vertical viewport')
          for (const obstacle of rects) {
            assert.equal(rectsOverlap(res.box, obstacle, 0), false,
              `overlap at (${x},${y}) in ${W}x${H}: ${JSON.stringify(res.box)} vs ${JSON.stringify(obstacle)}`)
          }
        } else {
          hiddenCount++
        }
      }
    }
    assert.ok(fullCount > 100, 'marker displays full label across open sky')
    assert.ok(hiddenCount > 0, 'marker hides cleanly when bearing passes behind controls/radar')
  }
})

test('placeStationMarker falls back to compact icon in narrow clear corridors and hides on radar collision', () => {
  const rects = [
    { left: 100, top: 100, right: 200, bottom: 200 },
    { left: 266, top: 100, right: 366, bottom: 200 }
  ]
  // 66 px corridor centered at x=233: too narrow for 148 px full label, roomy for 44 px compact icon
  const compact = placeStationMarker({
    anchorX: 233, anchorY: 150, viewportWidth: 760, viewportHeight: 277,
    fullWidth: 148, fullHeight: 44, compactWidth: 44, compactHeight: 44,
    pinOffset: 15, safeRects: rects
  })
  assert.equal(compact.visible, true)
  assert.equal(compact.mode, 'compact')
  assert.equal(compact.x + 22, 233)
  assert.equal(compact.y + 22, 150)

  // Directly over radar center -> hidden cleanly
  const hidden = placeStationMarker({
    anchorX: 168, anchorY: 166, viewportWidth: 760, viewportHeight: 277,
    fullWidth: 148, fullHeight: 44, compactWidth: 44, compactHeight: 44,
    pinOffset: 15, safeRects: PHONE_760x277_RECTS
  })
  assert.equal(hidden.visible, false)
  assert.equal(hidden.mode, 'hidden')
})

test('placeStationMarker side hysteresis prevents chatter under +/-6 px anchor jitter', () => {
  let side = 'right'
  let flips = 0
  for (let i = 0; i < 40; i++) {
    const jitter = (i % 2 === 0 ? 1 : -1) * 5
    const res = placeStationMarker({
      anchorX: 380 + jitter, anchorY: 120, viewportWidth: 760, viewportHeight: 277,
      fullWidth: 148, fullHeight: 44, compactWidth: 44, compactHeight: 44,
      pinOffset: 15, safeRects: PHONE_760x277_RECTS, prevSide: side, hysteresisPx: 14
    })
    if (res.side !== side) flips++
    side = res.side
  }
  assert.equal(flips, 0, 'hysteresis prevents side oscillation')
})
