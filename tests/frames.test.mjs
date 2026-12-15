import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { FloatingOrigin } from '../src/world/frames.js'

test('D05: FloatingOrigin keeps render-relative coordinates tightly bounded across 25 km crossings', () => {
  const fo = new FloatingOrigin(4096)
  const worldPos = new Vector3(0, 0, 0)
  const rel = new Vector3()

  // Fly outward to 25 km in reverse and boost, then return
  for (let km = 0; km <= 25; km += 1) {
    worldPos.set(km * 700, km * 120, -km * 1000)
    fo.update(worldPos, 0)
    fo.toRender(worldPos, rel)
    assert.ok(rel.length() <= 4096 + 256, `render offset too large at ${km} km: ${rel.length()}`)
    // Centimetre-precision round-trip check
    const reconstructed = rel.clone().add(fo.origin)
    assert.ok(reconstructed.distanceTo(worldPos) < 1e-9)
  }
  assert.ok(fo.rebaseCount >= 5)

  // Sector transition atomically resets floating origin to [0,0,0]
  const shifted = fo.update(new Vector3(10, 0, 0), 1)
  assert.equal(shifted, true)
  assert.deepEqual(fo.origin.toArray(), [0, 0, 0])
})
