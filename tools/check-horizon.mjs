// Offline repeatable orbital passes. Run alone for meaningful timing.
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { PLANET_BODIES } from '../src/view/planets.js'

const label = process.argv[2] || 'candidate'
assert.match(label,/^[a-zA-Z0-9_-]+$/)
const phone = process.argv[3] !== 'desktop'
const path = 'review/orbit-'+label
await mkdir(path,{ recursive:true })
const browser = await chromium.launch({channel:process.env.CHROME_CHANNEL || 'chrome'})
try {
  const page = await browser.newPage({viewport:phone ? {width:760,height:277} : {width:1366,height:768},
    deviceScaleFactor:phone ? 2 : 1,isMobile:phone,hasTouch:phone,offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto(pathToFileURL(process.argv[4] || 'Arclight.html').href+'?qa=1')
  await page.waitForFunction(()=>window.__ARCLIGHT_QA__ && !document.getElementById('loading'),null,{timeout:90000})
  const snap=async(name,sector,eye,target)=>{
    await page.evaluate(({sector,eye,target})=>window.__ARCLIGHT_QA__.teleport(sector,eye,target),{sector,eye,target})
    await page.waitForTimeout(420)
    await page.screenshot({path:path+'/'+name+'.png'})
    console.log(name,await page.evaluate(()=>{const q=window.__ARCLIGHT_QA__, s=q.scene.stats()
      return [s.width,s.height,s.calls,s.triangles,q.scene.tier]}))
    assert.deepEqual(errors,[])
  }
  await snap('depart',0,[0,0,0],[0,0,-1000])
  for(const body of PLANET_BODIES.all){
    const R=body.surfaceRadiusM
    const n=body.sunDir.clone().addScaledVector(new Vector3(0,1,0),1.6).normalize()
    const tangent=new Vector3().crossVectors(n,new Vector3(0,1,0)).normalize()
    const alt=body.orbitalFloorM*1.18
    const eye=body.center.clone().addScaledVector(n,R+alt)
    const direction=tangent.clone().addScaledVector(n,-Math.sqrt(alt*(2*R+alt))/R-.06)
    await snap(body.id,body.sectorIndex,eye.toArray(),eye.clone().addScaledVector(direction,1200).toArray())
  }
  await snap('exchange',0,[950,20,-1130],[840,-80,-1500])
  await snap('beyond',0,[0,0,-13500],[0,0,-16000])
  await page.evaluate(()=>{const {flight}=window.__ARCLIGHT_QA__;flight.throttle=1;flight.vel.set(0,0,-680)})
  const timing=await page.evaluate(()=>new Promise(resolve=>{
    const times=[]
    const start=performance.now()
    function frame(t){
      times.push(t)
      if(t-start<6000)return requestAnimationFrame(frame)
      const dt=times.slice(1).map((v,i)=>v-times[i]).sort((a,b)=>a-b)
      const canvas=document.getElementById('space')
      resolve({fps:Math.round(1000*dt.length/(t-times[0])),p95:dt[Math.floor(.95*dt.length)],buffer:[canvas.width,canvas.height]})
    }
    requestAnimationFrame(frame)
  }))
  console.log('open space',timing)
  await page.screenshot({path:path+'/horizon.png'})
  assert.deepEqual(errors,[])
} finally { await browser.close() }
