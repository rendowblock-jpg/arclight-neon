import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Matrix4, PerspectiveCamera, Vector3 } from 'three'
import { FLEET } from '../src/world/fleet.js'
import { GCOIN_BEACONS } from '../src/sim/gcoin.js'
import { createGCoinBeaconField } from '../src/view/gcoin-beacons.js'

test('banked ships collect at their own two wing pods with bounded batches', () => {
  const field = createGCoinBeaconField()
  const b = GCOIN_BEACONS[0]
  const mount = new Group()
  mount.position.set(b.x,b.y,b.z+190)
  mount.rotation.set(.16,-.18,.48)
  const camera = new PerspectiveCamera(54,1.8,.1,10000)
  camera.position.copy(mount.position)
  camera.position.z += 32
  camera.updateMatrixWorld()
  const frame = {pos:mount.position,jump:0}
  const snapshot = {activeBeaconId:b.id, siphoning:true, siphonProgress:.49, cooldowns:new Float32Array(9)}
  const halos = field.group.getObjectByName('GCoinBeaconHalos')
  const seals = field.group.getObjectByName('VaultSeals')
  const matrix = new Matrix4()
  const center = new Vector3()
  const update = (pod,reduced=false) => field.update(2,1/60,frame,snapshot,mount,pod,camera,reduced)
  for (const {pod} of FLEET) {
    update(pod)
    assert.equal(field.group.children.length,3)
    for (const mesh of field.group.children) {
      assert.ok(mesh.count<=mesh.instanceMatrix.count)
      assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
    }
    for (const side of [-1,1]) {
      halos.getMatrixAt(halos.count-(side===1?1:3),matrix)
      center.setFromMatrixPosition(matrix)
      const goal = new Vector3(side*pod[0],pod[1]+.38,pod[2]).applyQuaternion(mount.quaternion).add(mount.position)
      assert.ok(center.distanceTo(goal)<.001)
    }
    const active = seals.count
    update(pod,true)
    assert.equal(active-seals.count,8)
  }
  const idle = seals.count
  snapshot.siphoning=false
  update(FLEET[0].pod)
  assert.equal(seals.count,idle,'contact break must stop the streams')
  snapshot.cooldowns[0]=90
  update(FLEET[0].pod)
  assert.equal(seals.count,idle-1,'collected seal must stay empty during cooldown')
  snapshot.cooldowns[0]=0
  update(FLEET[0].pod)
  assert.equal(seals.count,idle)
})
