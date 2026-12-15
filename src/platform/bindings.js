// Action-based keyboard remapping and AZERTY/QWERTY display label resolver (01-VISION.md / F01).
export const DEFAULT_BINDINGS = Object.freeze({
  throttleUp: 'KeyW',
  throttleDown: 'KeyS',
  yawLeft: 'KeyA',
  yawRight: 'KeyD',
  pitchUp: 'ArrowUp',
  pitchDown: 'ArrowDown',
  rollLeft: 'KeyQ',
  rollRight: 'KeyE',
  strafeLeft: 'KeyU',
  strafeRight: 'KeyO',
  strafeUp: 'KeyI',
  strafeDown: 'KeyK',
  boost: 'ShiftLeft',
  brake: 'Space',
  matchVel: 'KeyB',
  assist: 'KeyZ',
  echo: 'KeyX',
  context: 'Enter',
  headlight: 'KeyL',
  gear: 'KeyY',
  pilot: 'KeyF',
  cycle: 'KeyT',
  map: 'KeyM',
  view: 'KeyC',
  photo: 'KeyN',
  controls: 'KeyH',
  pause: 'KeyP',
  audio: 'KeyV',
  full: 'KeyG',
  reset: 'KeyR',
  tour: 'KeyJ'
})

const RESERVED_CODES = new Set(['Escape', 'Tab', 'F1', 'F5', 'F11', 'F12', 'MetaLeft', 'MetaRight'])
const STORAGE_KEY = 'arclight.bindings.v1'

export function createBindingsStore() {
  const bindings = { ...DEFAULT_BINDINGS }
  let layoutMap = null

  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') {
        for (const [act, code] of Object.entries(parsed)) {
          if (act in DEFAULT_BINDINGS && typeof code === 'string' && !RESERVED_CODES.has(code)) {
            bindings[act] = code
          }
        }
      }
    }
  } catch {
    // Graceful fallback under file:// or blocked storage.
  }

  async function detectLayout() {
    try {
      if (typeof navigator !== 'undefined' && navigator.keyboard?.getLayoutMap) {
        layoutMap = await navigator.keyboard.getLayoutMap()
      }
    } catch {
      layoutMap = null
    }
  }

  function labelForCode(code) {
    if (!code) return '—'
    if (layoutMap && layoutMap.has(code)) {
      const ch = layoutMap.get(code)
      if (ch && ch.trim()) return ch.toUpperCase()
    }
    if (code.startsWith('Key')) return code.slice(3)
    if (code.startsWith('Digit')) return code.slice(5)
    if (code === 'Space') return 'Space'
    if (code === 'ShiftLeft' || code === 'ShiftRight') return 'Shift'
    if (code === 'ArrowUp') return '↑'
    if (code === 'ArrowDown') return '↓'
    if (code === 'ArrowLeft') return '←'
    if (code === 'ArrowRight') return '→'
    return code
  }

  function setBinding(action, code) {
    if (!(action in DEFAULT_BINDINGS) || RESERVED_CODES.has(code)) return false
    bindings[action] = code
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(bindings))
      }
    } catch {
      // Session-only fallback.
    }
    return true
  }

  function resetAll() {
    Object.assign(bindings, DEFAULT_BINDINGS)
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore.
    }
  }

  return {
    bindings,
    detectLayout,
    labelForCode,
    labelForAction: act => labelForCode(bindings[act]),
    setBinding,
    resetAll
  }
}
