import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { Flight } from '../src/flight.js'
import { bindTouchDeck } from '../src/platform/touch.js'
import { pixelBudget } from '../src/view/orbit.js'
import { createPlanets, PLANET_BODIES } from '../src/view/planets.js'

test('touch counter-thrust arrests a released turn within .15 seconds', () => {
  const coast = touchFlight => {
    const ship = new Flight()
    for (let i=0;i<60;i++) ship.tick(1/120,{yaw:.8,touchFlight})
    const rate = ship.rate.y
    for (let i=0;i<18;i++) ship.tick(1/120,{touchFlight})
    return ship.rate.y / rate
  }
  assert.ok(coast(true) < .11)
  assert.ok(coast(false) > .28)
})

test('resting on a puck is neutral and a vertical power stroke tolerates sideways drift', () => {
  const nodes = new Map()
  const root = {querySelector(id) {
    const events = {}
    nodes.set(id,events)
    return { querySelector:()=>({style:{}}), classList:{add(){},remove(){}},
      addEventListener:(event,fn)=>{events[event]=fn},
      setPointerCapture(){},hasPointerCapture:()=>false,
      getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}) }
  }}
  let claims = 0
  const deck = bindTouchDeck(root,{blocked:()=>false,takeover:()=>claims++})
  const drive = nodes.get('#drivePad')
  drive.pointerdown({pointerId:1,button:0,clientX:56,clientY:48,preventDefault(){}})
  assert.equal(claims,0)
  assert.equal(deck.drive.x,0)
  drive.pointermove({pointerId:1,clientX:63,clientY:18})
  assert.equal(claims,1)
  assert.equal(deck.drive.x,0)
  assert.ok(deck.drive.y > .7)
  drive.pointercancel({pointerId:1})
  assert.equal(deck.drive.y,0)
  assert.equal(deck.drive.active,false)
})

test('dense phone resolution scales smoothly and remains bounded', () => {
  const ratio = q => pixelBudget(760,277,3,1.25,2100000,q,true)
  assert.equal(ratio(1),1.8)
  assert.equal(Number(ratio(.92).toFixed(4)),1.656)
  assert.equal(Number(ratio(.72).toFixed(4)),1.296)
  assert.equal(pixelBudget(760,277,3,1.25,2100000,1,false),1.25)
})

test('lunar relief clears flight floors and close weather is sector-local', () => {
  const view = createPlanets(null)
  try {
    for (const id of ['tide','rime']) {
      const body = PLANET_BODIES.byId[id]
      const moon = view.group.getObjectByName('Moon_'+body.name)
      const p = new Vector3()
      const attr = moon.geometry.attributes.position
      let low = 0, high = 0
      for (let i=0;i<attr.count;i++) {
        const h = p.fromBufferAttribute(attr,i).length()-body.surfaceRadiusM
        low = Math.min(low,h)
        high = Math.max(high,h)
      }
      assert.ok(low < -1 && high > .5 && high < body.orbitalFloorM*.04)
    }
    for (const id of ['vesper','umbra']) {
      const body = PLANET_BODIES.byId[id]
      const deck = view.group.getObjectByName(body.name+'_weather')
      const pose = {sector:body.sectorIndex,pos:body.center.clone().add(new Vector3(0,body.orbitalFloorRadiusM,0))}
      view.update(1,0,pose)
      assert.ok(deck.visible)
      assert.equal(deck.material.uniforms.uFade.value,1)
      pose.pos.y += 10000
      view.update(2,0,pose)
      assert.equal(deck.visible,false)
    }
  } finally { view.dispose() }
})
