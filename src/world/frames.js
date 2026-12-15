import { Vector3 } from 'three'

export const REBASE_THRESHOLD_M = 4096

/**
 * D05: Floating-origin and hierarchical frame manager.
 * Keeps GPU float32 scene vertices tightly centered near [0,0,0] while
 * simulation positions run in full double-precision sector metres.
 */
export class FloatingOrigin {
  constructor(thresholdM = REBASE_THRESHOLD_M) {
    this.thresholdM = thresholdM
    this.origin = new Vector3()
    this.rebaseCount = 0
    this.sector = 0
  }

  reset(sector = 0) {
    this.sector = sector
    this.origin.set(0, 0, 0)
  }

  /**
   * Checks if double-precision focus position exceeded rebase threshold.
   * Returns true if an atomic origin shift occurred.
   */
  update(focusPos, sector) {
    if (sector !== this.sector) {
      this.reset(sector)
      return true
    }
    const dx = focusPos.x - this.origin.x
    const dy = focusPos.y - this.origin.y
    const dz = focusPos.z - this.origin.z
    if (dx * dx + dy * dy + dz * dz > this.thresholdM * this.thresholdM) {
      // Quantize origin to 256 m grid increments to preserve pattern stability.
      this.origin.set(
        Math.round(focusPos.x / 256) * 256,
        Math.round(focusPos.y / 256) * 256,
        Math.round(focusPos.z / 256) * 256
      )
      this.rebaseCount++
      return true
    }
    return false
  }

  toRender(worldPos, out = new Vector3()) {
    return out.set(
      worldPos.x - this.origin.x,
      worldPos.y - this.origin.y,
      worldPos.z - this.origin.z
    )
  }
}
