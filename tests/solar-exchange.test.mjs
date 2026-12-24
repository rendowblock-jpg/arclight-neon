import fs from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { PLANET_BODIES, getPlanetProximity } from '../src/view/planets.js'
import { WORLD_GRAPH } from '../src/world/graph.js'
import { createSolarExchange } from '../src/view/stations.js'
import { DEFAULT_ROCK_CATALOG } from '../src/world/rocks.js'

test('companion worlds and collectors stay off the six primary flight paths', () => {
  const station = createSolarExchange()
  assert.equal(station.group.children.length, 2)
  for (const [i,id] of ['iole','lyra','oros'].entries()) {
    station.update(i,7)
    const world = PLANET_BODIES.byId[id]
    const edge = world.center.clone().add(new Vector3(0,0,world.orbitalFloorRadiusM))
    assert.equal(getPlanetProximity(i,edge).bodyId,id)
    const rocks = DEFAULT_ROCK_CATALOG.forSector(i).rocks
    assert.ok(rocks.filter(r=>r.pos.length()<2300 && r.pos.z<0).length>12)
    for(const gate of WORLD_GRAPH.sectors[i].gates){
      const axis = gate.pos.clone().normalize()
      for(const [p,radius] of [[world.center,world.orbitalFloorRadiusM],[station.group.position,220]]){
        const nearest = axis.clone().multiplyScalar(Math.max(0,Math.min(gate.pos.length(),p.dot(axis))))
        assert.ok(nearest.distanceTo(p)>radius+200)
      }
    }
  }
  for(const mesh of station.group.children){
    mesh.geometry.dispose()
    mesh.material.dispose()
  }
})

test('Solar Exchange is an Astra-grade PBR megastructure + volumetric FX in 2 draws with per-sector variation', () => {
  const ex = createSolarExchange()
  try {
    assert.equal(ex.group.children.length, 2)
    assert.equal(ex.isHeroLoaded(), true)
    const hull = ex.group.children.find(c => c.name === 'solar_exchange_hull')
    const fx = ex.group.children.find(c => c.name === 'solar_exchange_fx')
    assert.ok(hull && hull.geometry.getAttribute('aHabitable') && hull.geometry.getAttribute('aSpinSlot'), 'hull must include Astra micro-window habitable + GPU-spin part attributes')
    assert.ok(hull.geometry.getAttribute('position').count > 4000, 'hull must have rich industrial lattice/dish/array detail')
    assert.ok(fx && fx.material.uniforms.uTime && fx.material.uniforms.uTint, 'fx mesh must carry volumetric shader uniforms uTime + uTint')

    const colors = []
    const positions = []
    for (let s = 0; s < 3; s++) {
      ex.update(s, 12.5)
      colors.push(fx.material.uniforms.uTint.value.getHex())
      positions.push(ex.group.position.toArray().join(','))
    }
    assert.equal(new Set(colors).size, 3, 'each Jump sector must have a distinct Solar Exchange FX signature tint')
    assert.equal(new Set(positions).size, 3, 'each Jump sector must place Solar Exchange at its own orbital coordinates')
    assert.ok(fx.material.uniforms.uTime.value === 12.5)
  } finally {
    ex.dispose()
  }
})

test('Solar Exchange Mk.III uses dense gap-free aerospace hull, restrained aerospace lighting, and triplanar pruning', () => {
  const ex = createSolarExchange(null)
  try {
    const hull = ex.group.getObjectByName('solar_exchange_hull')
    const fx = ex.group.getObjectByName('solar_exchange_fx')
    assert.ok(hull.geometry.attributes.position.count > 10000, `expected dense aerospace hull (>10k verts), got ${hull.geometry.attributes.position.count}`)
    assert.ok(fx.geometry.attributes.position.count <= 160, `expected restrained aerospace FX (<=160 verts, no neon disco spam), got ${fx.geometry.attributes.position.count}`)
  } finally {
    ex.dispose()
  }
  const stSrc = fs.readFileSync(new URL('../src/view/stations.js', import.meta.url), 'utf8')
  assert.ok(stSrc.includes('if (stTriW.x > 0.001)'), 'makeHullMaterial must prune zero-weight triplanar texture fetches')
  assert.ok(stSrc.includes('if (abs(stWinHeightM) > 1e-5)'), 'makeHullMaterial must skip screen-space dFdx/dFdy bevels on flat armor')
})
