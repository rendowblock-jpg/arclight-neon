// Optional QA reel. Isolated mobile Chrome profile. The capture includes
// WebGL and the final game mix, excluding the HTML flight instruments.
// The starting poses are staged. Flight and the gate crossing run in real time.
import { chromium } from 'playwright-core'
import { mkdir, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { GCOIN_BEACONS } from '../src/sim/gcoin.js'
import { PLANET_BODIES } from '../src/view/planets.js'

const browser = await chromium.launch({channel:process.env.CHROME_CHANNEL || 'chrome'})
try {
  await mkdir('review',{recursive:true})
  const page = await browser.newPage({
    isMobile:true, hasTouch:true, offline:true,
    viewport:{width:800,height:360}, deviceScaleFactor:1.5
  })
  const errors = []
  page.on('pageerror',error=>errors.push(error.message))
  page.on('console',msg=>{ if (msg.type()==='error') errors.push(msg.text()) })
  await page.addInitScript(()=>{
    localStorage.setItem('arclight.settings.v1',JSON.stringify({autoScale:false,graphicsTier:'compat'}))
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function(...args) {
      if (args[0]===this.context.destination && !window.mix) {
        window.mix = this.context.createMediaStreamDestination()
        connect.call(this,window.mix)
      }
      return connect.apply(this,args)
    }
  })
  await page.goto(pathToFileURL(process.argv[2] || 'Arclight.html').href+'?qa=1&nosw=1')
  await page.waitForFunction(()=>window.__ARCLIGHT_QA__ && !document.querySelector('#loading'),null,{timeout:90000})
  await page.touchscreen.tap(400,155)
  await page.waitForFunction(()=>window.mix?.context.state==='running')
  const shots = ['collect','kepler','gate','vesper','rime','umbra','iole','cruise'].map(id=>{
    if (id==='collect') {
      const {x,y,z}=GCOIN_BEACONS[0]
      return {id,sector:0,eye:[x+90,y+22,z+182],aim:[x,y-15,z],speed:15,seconds:3.4}
    }
    if (id==='cruise') return {id,sector:0,eye:[0,0,-13500],aim:[0,0,-16000],speed:680,seconds:4}
    if (id==='gate') return {id,seconds:6}
    const body = PLANET_BODIES.byId[id]
    const n = body.sunDir.clone().addScaledVector(new Vector3(0,1,0),1.6).normalize()
    const tangent = new Vector3().crossVectors(n,new Vector3(0,1,0)).normalize()
    const r = body.surfaceRadiusM
    const h = body.orbitalFloorM*1.42
    const pos = body.center.clone().addScaledVector(n,r+h)
    const dir = tangent.addScaledVector(n,-Math.sqrt(h*(2*r+h))/r-.05).normalize()
    return {id,sector:body.sectorIndex,eye:pos.toArray(),aim:pos.addScaledVector(dir,1200).toArray(),
      speed:r>2000?570:132,seconds:r>2000?4:3}
  })
  // Transfer individual muxed chunks to avoid one large base64 string.
  const chunks=[]
  await page.exposeFunction('savePart',data=>{ chunks.push(Buffer.from(data,'base64')) })
  const result = await page.evaluate(async shots=>{
    const qa = window.__ARCLIGHT_QA__, f = qa.flight
    const wait = ms=>new Promise(resolve=>setTimeout(resolve,ms))
    const stream = document.querySelector('#space').captureStream(30)
    stream.addTrack(window.mix.stream.getAudioTracks()[0])
    const recorder = new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8,opus',videoBitsPerSecond:7000000})
    let pending = Promise.resolve()
    recorder.ondataavailable = e=>{
      pending = pending.then(async()=>{
        if (!e.data.size) return
        const bytes = new Uint8Array(await e.data.arrayBuffer())
        let text = ''
        for(let i=0;i<bytes.length;i+=8192) text+=String.fromCharCode(...bytes.subarray(i,i+8192))
        await window.savePart(btoa(text))
      })
    }
    let arrival = -1, pickup = 0
    for(const shot of shots) {
      if (shot.id==='gate') {
        const g=f.gates[0]
        qa.teleport(0,g.pos.clone().addScaledVector(g.axis,1330).toArray(),g.pos.toArray())
        f.select(0)
        f.vel.copy(g.axis).multiplyScalar(-620)
        f.throttle=.92
      } else {
        qa.teleport(shot.sector,shot.eye,shot.aim)
        f.vel.set(0,0,-shot.speed).applyQuaternion(f.q)
        f.throttle=shot.speed/680
      }
      qa.clock.snap()
      if (recorder.state==='inactive') recorder.start()
      await wait(shot.seconds*1000)
      if (shot.id==='collect') pickup=qa.gcoin.state.unbankedG
      if (shot.id==='gate') arrival=f.sector
    }
    const stopped = new Promise(resolve=>{recorder.onstop=resolve})
    recorder.stop()
    await stopped
    await pending
    return {arrival,pickup, size:stream.getVideoTracks()[0].getSettings().width}
  },shots)
  await writeFile('review/orbit.webm',Buffer.concat(chunks))
  console.log(result)
  assert.deepEqual(errors,[])
  assert.equal(result.arrival,1)
  assert.equal(result.pickup,120)
} finally { await browser.close() }
