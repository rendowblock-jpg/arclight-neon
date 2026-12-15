// Deterministic 32-bit LCG shared by asset-free world catalogs and sky layers.
export function randStream(seed) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}
