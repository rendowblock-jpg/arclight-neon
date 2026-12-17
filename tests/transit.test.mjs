import test from 'node:test'
import assert from 'node:assert/strict'
import { Flight, DURATION } from '../src/flight.js'
import { capturePose, interpolatePose, SIM_DT } from '../src/sim/clock.js'
import { createGate } from '../src/gate.js'
import { createPassage, portalTexture } from '../src/view/transit.js'

test('transit interpolation never replays the tunnel on exit or bridges sector origins', () => {
  const flight = new Flight()
  flight.pos.copy(flight.gate.pos)
  const idle = capturePose(flight)
  flight.autopilot(true)
  flight.tick(SIM_DT)
  const entry = capturePose(flight)
  assert.ok(entry.jump > 0)
  assert.equal(interpolatePose(idle,entry,.01).jump,entry.jump)
  let prev = entry
  for (let i=0; i<Math.ceil(DURATION/SIM_DT)+2 && flight.jump; i++) {
    flight.tick(SIM_DT)
    const next = capturePose(flight)
    const pose = interpolatePose(prev,next,.37)
    if (prev.sector !== next.sector) {
      assert.ok(pose.pos.equals(next.pos))
      assert.equal(pose.jumps,1)
    }
    if (next.jump === 0) {
      assert.equal(pose.jump,0)
      assert.equal(pose.warp,0)
    } else assert.ok(pose.jump >= prev.jump)
    prev = next
  }
  assert.equal(flight.jump,0)
  assert.equal(flight.jumps,1)
})

test('both faces of the aperture share one mip chain with the closed passage', () => {
  const gate = createGate()
  const passage = createPassage()
  const u = gate.group.getObjectByName('gate_aperture_veil').material.uniforms
  assert.equal(u.mist.value,portalTexture())
  assert.equal(u.mist.value,passage.mesh.material.uniforms.mist.value)
  assert.ok(u.mist.value.generateMipmaps)
  gate.update(10000,.02,1,1000)
  assert.ok(u.recess.value<0)
  const phase = u.phase.value
  gate.update(10001,.02,.5,-1000,true)
  assert.ok(u.recess.value>0)
  assert.equal(u.phase.value,phase)
  passage.update(DURATION/2,true)
  assert.equal(passage.mesh.material.uniforms.progress.value,.5)
  assert.ok(passage.mesh.visible)
  passage.update(0,false)
  assert.equal(passage.mesh.visible,false)
  passage.mesh.geometry.dispose()
  passage.mesh.material.dispose()
  gate.dispose()
})
