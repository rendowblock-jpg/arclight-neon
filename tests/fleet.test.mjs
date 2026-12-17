import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gzipSync } from 'three/examples/jsm/libs/fflate.module.js'
import { decodeDataUrlToBuffer } from '../src/view/glb-loader.js'
import { FLEET, LEGACY, getCraft } from '../src/world/fleet.js'
import { Flight, SIM_DT } from '../src/flight.js'
import { createGCoinSystem, GCOIN_BEACONS } from '../src/sim/gcoin.js'

test('Five independent Blender hulls retain working drive and equipment anchors through offline packaging',()=>{
  assert.deepEqual(FLEET.map(p=>p.id),['07','03','04','09','12'])
  assert.equal(getCraft('classic'),LEGACY)
  assert.equal(getCraft('unknown'),FLEET[0])
  const seen=new Set()
  for(const craft of FLEET) {
    const b=readFileSync(new URL('../assets/models/fleet/'+craft.id+'.glb',import.meta.url))
    const payload=gzipSync(new Uint8Array(b),{level:8,mtime:0})
    assert.ok(payload.byteLength < b.length*.4)
    assert.deepEqual(Buffer.from(decodeDataUrlToBuffer('data:application/gzip;base64,'+Buffer.from(payload).toString('base64'))),b)
    assert.equal(b.toString('ascii',0,4),'glTF')
    assert.equal(b.readUInt32LE(8),b.length)
    const json=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
    const attributes=name=>{
      const node=json.nodes.find(n=>n.name===name)
      assert.ok(node,craft.name+' missing '+name)
      const mesh=json.meshes[node.mesh]
      assert.equal(mesh.primitives.length,1)
      const {attributes}=mesh.primitives[0]
      assert.ok(Number.isInteger(attributes.COLOR_0))
      return json.accessors[attributes.POSITION]
    }
    const shell=attributes('Shell')
    seen.add(shell.count)
    for (const key of ['Siphon','Overdrive','Shield','Glass','Glow']) attributes(key)
    const engine=attributes('Burn')
    assert.ok(Math.abs(engine.max[2]-craft.drive[1])<.5)
    assert.ok(Math.abs(engine.max[0]-craft.drive[0])<craft.drive[2])
    assert.ok(Math.abs(shell.max[0]-shell.min[0]-craft.span)<.18)
    if(craft.jaw) for(const side of ['Left','Right']) for(const arm of ['Inner','Outer']) attributes(side+arm)
  }
  assert.equal(seen.size,5)
})

test('Handling changes manual response, preserves identity on reset and leaves assisted navigation invariant',()=>{
  const response={}
  let baseline=null
  for(const craft of FLEET){
    const f=new Flight(undefined,{craftId:craft.id})
    for(let i=0;i<90;i++) f.tick(SIM_DT,{yaw:1,boost:true})
    response[craft.id]=[Math.abs(f.rate.y),f.speed]
    f.reset(0)
    assert.equal(f.craft,craft)
    f.autopilot(true)
    for(let i=0;i<90;i++)f.tick(SIM_DT)
    baseline??=f.pos.clone()
    assert.ok(f.pos.distanceTo(baseline)<1e-6)
  }
  assert.ok(response['04'][0]>response['03'][0])
  assert.ok(response['03'][1]>response['07'][1])
  assert.ok(response['09'][0]<response['07'][0])
  assert.ok(response['12'][1]<response['07'][1])
})

test('Harvester reach follows the selected ship. Breaking lock stops collection without a false reward',()=>{
  const b=GCOIN_BEACONS[0], sys=createGCoinSystem(), events=[]
  let time=0
  const tick=(craftId,dist)=>sys.tick(.1,time+=.1,0,{x:b.x+dist,y:b.y,z:b.z},0,null,false,e=>events.push(e),getCraft(craftId))
  assert.equal(tick('07',570).siphoning,false)
  assert.equal(tick('12',570).siphoning,true)
  assert.equal(tick('12',615).siphoning,false)
  assert.equal(tick('09',615).siphoning,true)
  assert.equal(tick('09',680).siphoning,false)
  assert.equal(sys.snapshot.unbankedG,0)
  for(let i=0;i<35;i++)tick('09',615)
  assert.equal(sys.snapshot.unbankedG,b.baseReward)
  assert.equal(sys.snapshot.activeBeaconId,null)
  assert.equal(events.filter(e=>e.type==='beacon-siphoned').length,1)
})
