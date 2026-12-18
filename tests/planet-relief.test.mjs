import test from 'node:test'
import assert from 'node:assert/strict'
import { LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat } from 'three'
import { createPlanets } from '../src/view/planets.js'

test('one periodic volume preserves stellar noise and encodes signed slopes on all six faces', () => {
  const view = createPlanets(null)
  try {
    const tex = view.lattice
    const { data, width, height, depth } = tex.image
    assert.deepEqual([width,height,depth], [64,64,64])
    assert.equal(tex.format, RGBAFormat)
    assert.equal(data.byteLength, 1024 * 1024)
    assert.ok(tex.generateMipmaps && tex.minFilter === LinearMipmapLinearFilter)
    assert.ok([tex.wrapS,tex.wrapT,tex.wrapR].every(mode => mode === RepeatWrapping))
    const index = (x,y,z) => 4 * ((x & 63) + (y & 63)*64 + (z & 63)*4096)
    const heightAt = (x,y,z) => data[index(x,y,z)]
    let seed = 0x2c713bad
    for (let i = 0; i < data.length; i += 4) {
      seed ^= seed << 13
      seed ^= seed >>> 17
      seed ^= seed << 5
      if (data[i] !== seed >>> 24) assert.fail('the shared sky signal changed')
    }
    for (const x of [0,1,29,62,63]) for (const y of [0,13,63]) for (const z of [0,61,63]) {
      const i = index(x,y,z)
      const expected = [
        heightAt(x+1,y,z) - heightAt(x-1,y,z),
        heightAt(x,y+1,z) - heightAt(x,y-1,z),
        heightAt(x,y,z+1) - heightAt(x,y,z-1)
      ]
      expected.forEach((delta,axis) => assert.ok(Math.abs(data[i+1+axis] * 2 - 255 - delta) <= 1))
    }
  } finally { view.dispose() }
})

test('each cloud layer shares the surface frame and shader resources across quality changes', () => {
  const view = createPlanets(null)
  try {
    const draws = []
    view.group.traverse(node => { if (node.isMesh) draws.push(node) })
    assert.equal(draws.length, 8 + 3 + 3 + 1) // bodies, atmospheres, weather, ring
    view.group.updateMatrixWorld(true)
    for (const name of ['Kepler','Vesper','Umbra']) {
      const planet = view.group.getObjectByName('Planet_' + name + '_Surface')
      const shell = view.group.getObjectByName(name === 'Kepler' ? 'Planet_Kepler_Clouds' : name + '_weather')
      assert.ok(planet.matrixWorld.equals(shell.matrixWorld))
      assert.ok(shell.geometry.parameters.radius > planet.geometry.parameters.radius)
      const base = planet.material.uniforms
      const air = shell.material.uniforms
      if (name === 'Kepler') {
        assert.equal(base.uWeather.value, air.uWeather.value)
        assert.ok(base.uSunLocalDir.value.equals(air.uSunLocalDir.value))
      } else if (name === 'Vesper') {
        assert.ok(base.uRingAxis.value.equals(air.uRingAxis.value))
      }
      for (const detail of [true,false]) {
        view.setDetail(detail)
        view.update(detail ? 24 : 42)
        assert.equal(base.uTime.value, air.uTime.value)
        assert.equal(air.uDetail.value, detail)
        assert.equal(air.uLattice.value, view.lattice)
        assert.equal(base.uLattice.value, view.lattice)
      }
    }
  } finally { view.dispose() }
})
