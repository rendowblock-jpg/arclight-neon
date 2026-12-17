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
