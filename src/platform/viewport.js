// Dynamic visualViewport safe-inset calculator for mobile browsers.
// Tracks collapsing/expanding address bars and bottom gesture chrome without
// causing layout thrash or false resets during active multi-touch flight.

const round1 = v => Math.round(v * 10) / 10
const snapNoise = v => (v < 1 ? 0 : round1(v))

export function computeVisualViewportInsets(vv, win) {
  const layoutW = Math.max(1, Number(win?.innerWidth) || 0)
  const layoutH = Math.max(1, Number(win?.innerHeight) || 0)
  if (!vv || !Number.isFinite(vv.width) || !Number.isFinite(vv.height) || vv.width <= 0 || vv.height <= 0) {
    return { top: 0, bottom: 0, left: 0, right: 0, width: layoutW, height: layoutH, scale: 1 }
  }
  const scale = Number.isFinite(vv.scale) && vv.scale > 0 ? vv.scale : 1
  // Ignore pinch-zoom pan offsets so HUD corners never invert under page zoom.
  if (scale > 1.05) {
    return { top: 0, bottom: 0, left: 0, right: 0, width: layoutW, height: layoutH, scale: round1(scale) }
  }
  const offTop = Math.max(0, Number(vv.offsetTop) || 0)
  const offLeft = Math.max(0, Number(vv.offsetLeft) || 0)
  const rawBottom = Math.max(0, layoutH - (offTop + vv.height))
  const rawRight = Math.max(0, layoutW - (offLeft + vv.width))

  const top = Math.min(snapNoise(offTop), Math.round(layoutH * 0.35))
  const bottom = Math.min(snapNoise(rawBottom), Math.round(layoutH * 0.45))
  const left = Math.min(snapNoise(offLeft), Math.round(layoutW * 0.25))
  const right = Math.min(snapNoise(rawRight), Math.round(layoutW * 0.25))

  return {
    top,
    bottom,
    left,
    right,
    width: Math.max(240, Math.round(vv.width)),
    height: Math.max(160, Math.round(vv.height)),
    scale: round1(scale)
  }
}

export function applyVisualViewportInsets(style, insets, prev = null) {
  if (!style || !insets) return false
  const changed = !prev ||
    prev.top !== insets.top ||
    prev.bottom !== insets.bottom ||
    prev.left !== insets.left ||
    prev.right !== insets.right ||
    prev.width !== insets.width ||
    prev.height !== insets.height
  if (!changed) return false
  style.setProperty("--vv-top", insets.top + "px")
  style.setProperty("--vv-bottom", insets.bottom + "px")
  style.setProperty("--vv-left", insets.left + "px")
  style.setProperty("--vv-right", insets.right + "px")
  style.setProperty("--vv-w", insets.width + "px")
  style.setProperty("--vv-h", insets.height + "px")
  return true
}

export function bindVisualViewport(doc, win, onChange) {
  const style = doc?.documentElement?.style
  let last = null
  const sync = () => {
    const next = computeVisualViewportInsets(win?.visualViewport, win)
    const changed = applyVisualViewportInsets(style, next, last)
    last = next
    if (changed) onChange?.(next)
    return next
  }
  sync()
  const vv = win?.visualViewport
  vv?.addEventListener?.("resize", sync)
  vv?.addEventListener?.("scroll", sync)
  win?.addEventListener?.("resize", sync)
  win?.addEventListener?.("orientationchange", sync)
  return {
    getInsets: () => last,
    sync,
    dispose() {
      vv?.removeEventListener?.("resize", sync)
      vv?.removeEventListener?.("scroll", sync)
      win?.removeEventListener?.("resize", sync)
      win?.removeEventListener?.("orientationchange", sync)
    }
  }
}
