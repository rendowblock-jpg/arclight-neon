// Inspect the real ship, transfer, hold and banking with an isolated profile.
import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { getStationForSector } from '../src/world/expedition.js'
import { GCOIN_BEACONS } from '../src/sim/gcoin.js'

const label = process.argv[2] || 'collection'
assert.match(label,/^[a-z0-9-]+$/)
const dir = 'review/'+label
await mkdir(dir,{recursive:true})
const browser = await chromium.launch({channel:process.env.CHROME_CHANNEL || 'chrome'})
try {
  const phone = process.argv[3]!=='desktop'
  const page = await browser.newPage({offline:true,isMobile:phone,hasTouch:phone,
    viewport:phone?{width:760,height:277}:{width:1366,height:768},deviceScaleFactor:phone?2:1})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto(pathToFileURL('Arclight.html').href+'?qa=1&nosw=1')
  await page.waitForFunction(()=>window.__ARCLIGHT_QA__ && !document.querySelector('#loading'),null,{timeout:90000})
  const shot = async name=>{
    console.log(name,await page.evaluate(()=>{
      const {scene,gcoin:g} = window.__ARCLIGHT_QA__
      const stats=scene.stats()
      return [stats.width,stats.height,stats.calls,stats.triangles,g.snapshot.siphonProgress,g.state.unbankedG]
    }))
    await page.screenshot({path:dir+'/'+name+'.png'})
    assert.deepEqual(errors,[])
  }
  await page.mouse.click(360,145)
  await page.evaluate(({x,y,z})=>window.__ARCLIGHT_QA__.teleport(0,[x+90,y+22,z+140],[x,y-32,z]),GCOIN_BEACONS[0])
  await page.waitForFunction(()=>window.__ARCLIGHT_QA__.gcoin.snapshot.siphonProgress>.28)
  await shot('transfer')
  await page.waitForFunction(()=>window.__ARCLIGHT_QA__.gcoin.state.unbankedG>0)
  await page.waitForFunction(()=>+getComputedStyle(document.querySelector('#gcReceipt')).opacity>.4,null,{timeout:3000})
  await shot('reward')
  await page.waitForTimeout(1150)
  await shot('hold')
  assert.equal(await page.evaluate(()=>window.__ARCLIGHT_QA__.gcoin.state.unbankedG),120)
  await page.locator('#gcoinHud').click({timeout:5000})
  await page.waitForTimeout(260)
  await shot('vault')
  await page.locator('[data-action="fly:kepler.meridian"]').click({timeout:5000})
  await page.waitForFunction(()=>window.__ARCLIGHT_QA__.flight.auto,null,{timeout:3000})
  await page.evaluate(pos=>window.__ARCLIGHT_QA__.teleport(0,[pos[0],pos[1],pos[2]+825],pos),getStationForSector(0).pos.toArray())
  await page.locator('#gcoinBankBtn').click({timeout:5000})
  await page.waitForFunction(()=>window.__ARCLIGHT_QA__.gcoin.state.bankedG===120)
  await shot('bank')
  assert.deepEqual(await page.evaluate(()=>{
    const g = window.__ARCLIGHT_QA__.gcoin.state
    return [g.bankedG,g.unbankedG,g.receipts.length]
  }),[120,0,1])
  console.log('Transfer to ship, station autopilot and single deposit passed')
} finally {await browser.close()}
