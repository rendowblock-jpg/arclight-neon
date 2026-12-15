/**
 * Accessible audio-parity caption queue (01-VISION.md / F01).
 * Surfaces radio clearances, Echo homing cues, docking states, and hazard warnings visually.
 */
export function createCaptionFeed(containerEl) {
  const active = []
  let seq = 0

  function render() {
    if (!containerEl) return
    if (!active.length) {
      containerEl.hidden = true
      containerEl.textContent = ''
      return
    }
    containerEl.hidden = false
    containerEl.innerHTML = active
      .map(item => `<div class="cap-line ${item.kind || 'info'}"><span>${item.tag}</span>${item.text}</div>`)
      .join('')
  }

  function push(text, { tag = 'COMMS', kind = 'info', durationMs = 3400, dedupeKey = null } = {}) {
    if (!text) return
    const now = performance.now()
    if (dedupeKey) {
      const existing = active.find(i => i.dedupeKey === dedupeKey)
      if (existing) {
        existing.text = text
        existing.expires = now + durationMs
        render()
        return
      }
    }
    active.push({ id: ++seq, tag, text, kind, dedupeKey, expires: now + durationMs })
    while (active.length > 3) active.shift()
    render()
  }

  function tick() {
    if (!active.length) return
    const now = performance.now()
    let changed = false
    for (let i = active.length - 1; i >= 0; i--) {
      if (active[i].expires <= now) {
        active.splice(i, 1)
        changed = true
      }
    }
    if (changed) render()
  }

  function clear() {
    active.length = 0
    render()
  }

  return { push, tick, clear }
}
