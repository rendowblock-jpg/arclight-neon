// Pure screen-space HUD marker placement. Zero DOM reads, Node-testable.
// Keeps the beacon glyph anchored to the exact projected world bearing while
// flipping label side, compacting, or hiding so labels never cross the radar
// or touch controls.

const DEFAULT_MARGIN = 6
const DEFAULT_PAD = 4

export function rectsOverlap(a, b, pad = 0) {
  return (
    a.left < b.right + pad &&
    a.right > b.left - pad &&
    a.top < b.bottom + pad &&
    a.bottom > b.top - pad
  )
}

function insideViewport(box, width, height, margin) {
  return (
    box.left >= margin &&
    box.right <= width - margin &&
    box.top >= margin &&
    box.bottom <= height - margin
  )
}

function makeBox(x, y, width, height) {
  return { left: x, top: y, right: x + width, bottom: y + height }
}

function hitsAny(box, rects, pad) {
  for (let i = 0; i < rects.length; i++) {
    if (rectsOverlap(box, rects[i], pad)) return true
  }
  return false
}

function minClearance(box, rects, width, height, margin) {
  let clear = Math.min(
    box.left - margin,
    width - margin - box.right,
    box.top - margin,
    height - margin - box.bottom
  )
  for (let i = 0; i < rects.length; i++) {
    const r = rects[i]
    const dx = Math.max(r.left - box.right, box.left - r.right, 0)
    const dy = Math.max(r.top - box.bottom, box.top - r.bottom, 0)
    const d = dx > 0 && dy > 0 ? Math.hypot(dx, dy) : Math.max(dx, dy)
    if (d < clear) clear = d
  }
  return clear
}

/**
 * Computes calm, collision-free screen placement for #stationMarker around its
 * exact projected world bearing (anchorX, anchorY).
 *
 * Returns:
 * - { visible: false, mode: 'hidden', side, x, y }
 * - { visible: true, mode: 'full', side: 'right' | 'left', x, y, box }
 * - { visible: true, mode: 'compact', side, x, y, box }
 */
export function placeStationMarker({
  anchorX,
  anchorY,
  viewportWidth,
  viewportHeight,
  fullWidth,
  fullHeight,
  compactWidth,
  compactHeight,
  pinOffset = 14,
  safeRects = [],
  prevSide = 'right',
  hysteresisPx = 14,
  margin = DEFAULT_MARGIN,
  pad = DEFAULT_PAD
}) {
  const sideFallback = prevSide === 'left' ? 'left' : 'right'
  if (
    !Number.isFinite(anchorX) ||
    !Number.isFinite(anchorY) ||
    viewportWidth <= 0 ||
    viewportHeight <= 0
  ) {
    return { visible: false, mode: 'hidden', side: sideFallback, x: 0, y: 0, box: null }
  }

  const clampedPin = Math.max(6, Math.min(fullWidth * 0.5, pinOffset))
  const fullTop = anchorY - fullHeight * 0.5
  const rightX = anchorX - clampedPin
  const leftX = anchorX - (fullWidth - clampedPin)

  const rightBox = makeBox(rightX, fullTop, fullWidth, fullHeight)
  const leftBox = makeBox(leftX, fullTop, fullWidth, fullHeight)

  const rightOk =
    insideViewport(rightBox, viewportWidth, viewportHeight, margin) &&
    !hitsAny(rightBox, safeRects, pad)
  const leftOk =
    insideViewport(leftBox, viewportWidth, viewportHeight, margin) &&
    !hitsAny(leftBox, safeRects, pad)

  if (rightOk && leftOk) {
    const rightClear = minClearance(rightBox, safeRects, viewportWidth, viewportHeight, margin)
    const leftClear = minClearance(leftBox, safeRects, viewportWidth, viewportHeight, margin)
    let side = sideFallback
    if (sideFallback === 'right') {
      if (leftClear > rightClear + hysteresisPx && rightClear < hysteresisPx) side = 'left'
    } else {
      if (rightClear > leftClear + hysteresisPx && leftClear < hysteresisPx) side = 'right'
    }
    const chosenBox = side === 'right' ? rightBox : leftBox
    return { visible: true, mode: 'full', side, x: chosenBox.left, y: chosenBox.top, box: chosenBox }
  }

  if (rightOk) {
    return { visible: true, mode: 'full', side: 'right', x: rightBox.left, y: rightBox.top, box: rightBox }
  }
  if (leftOk) {
    return { visible: true, mode: 'full', side: 'left', x: leftBox.left, y: leftBox.top, box: leftBox }
  }

  // Tight corridor fallback: keep the emerald beacon square locked to the exact
  // bearing without text, provided the compact target clears every safe rect.
  const cw = Math.max(18, compactWidth || fullHeight || 28)
  const ch = Math.max(18, compactHeight || fullHeight || 28)
  const compactBox = makeBox(anchorX - cw * 0.5, anchorY - ch * 0.5, cw, ch)
  if (
    insideViewport(compactBox, viewportWidth, viewportHeight, margin) &&
    !hitsAny(compactBox, safeRects, pad)
  ) {
    return { visible: true, mode: 'compact', side: sideFallback, x: compactBox.left, y: compactBox.top, box: compactBox }
  }

  return { visible: false, mode: 'hidden', side: sideFallback, x: 0, y: 0, box: null }
}
