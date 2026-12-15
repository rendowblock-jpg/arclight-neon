// Independent player settings & accessibility preferences (separate from voyage saves).
const SETTINGS_KEY = 'arclight.settings.v1'

export const DEFAULT_SETTINGS = Object.freeze({
  graphicsTier: 'compat', // 'compat' | 'balanced' | 'ultra'
  autoScale: true,
  reducedMotion: false,
  largeType: false,
  highContrast: false,
  captions: false,
  monoAudio: false,
  musicMode: 'synthwave', // 'synthwave' | 'ambient' | 'off'
  voiceComms: true,
  volumes: {
    engine: 0.85,
    foley: 0.85,
    echo: 0.9,
    music: 0.75,
    alerts: 0.95,
    ui: 0.8
  }
})

export function createSettingsStore() {
  const state = {
    ...DEFAULT_SETTINGS,
    volumes: { ...DEFAULT_SETTINGS.volumes }
  }

  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(SETTINGS_KEY) : null
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') {
        if (['compat', 'balanced', 'ultra'].includes(parsed.graphicsTier)) state.graphicsTier = parsed.graphicsTier
        if (['synthwave', 'ambient', 'off'].includes(parsed.musicMode)) state.musicMode = parsed.musicMode
        for (const k of ['autoScale', 'reducedMotion', 'largeType', 'highContrast', 'captions', 'monoAudio', 'voiceComms']) {
          if (typeof parsed[k] === 'boolean') state[k] = parsed[k]
        }
        if (parsed.volumes && typeof parsed.volumes === 'object') {
          for (const bus of Object.keys(state.volumes)) {
            const v = parsed.volumes[bus]
            if (typeof v === 'number' && Number.isFinite(v)) {
              state.volumes[bus] = Math.max(0, Math.min(1, v))
            }
          }
        }
      }
    }
  } catch {
    // Graceful session-only settings under restricted storage.
  }

  // Respect OS prefers-reduced-motion on first launch if no explicit preference saved.
  try {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      if (typeof localStorage === 'undefined' || !localStorage.getItem(SETTINGS_KEY)) {
        state.reducedMotion = true
      }
    }
  } catch {
    // Ignore.
  }

  function save() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(state))
      }
    } catch {
      // Ignore.
    }
  }

  function applyDOM() {
    if (typeof document === 'undefined' || !document.body) return
    document.body.classList.toggle('large-type', state.largeType)
    document.body.classList.toggle('high-contrast', state.highContrast)
    document.body.classList.toggle('reduced-motion', state.reducedMotion)
  }

  function set(key, value) {
    if (key in state && key !== 'volumes') {
      state[key] = value
      applyDOM()
      save()
    }
  }

  return { state, set, save, applyDOM }
}
