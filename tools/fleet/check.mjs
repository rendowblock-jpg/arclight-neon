import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const url=process.argv[2] || pathToFileURL(resolve('Arclight.html')).href
const offline=url.startsWith('file:')
const dir='review/fleet-'+(offline?'offline':'server')
await mkdir(dir,{recursive:true})
const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true})
const errors=[]
const page=await browser.newPage({viewport:{width:1366,height:768},deviceScaleFactor:1,offline})
page.on('pageerror',e=>{errors.push(e.message);console.log('pageerror',e.message.slice(0,160))})
page.on('console',m=>{if(m.type()==='error'||/Shader Error|INVALID_OPERATION|CONTEXT_LOST/.test(m.text())){errors.push(m.text());console.log(m.text().slice(0,330))}})
page.on('request',r=>{if(offline && /^https?:/.test(r.url())) errors.push(r.url())})
const shot=async name=>page.screenshot({path:dir+'/'+name+'.png',timeout:25000})
const qa=fn=>page.evaluate(fn)
const boot=()=>page.waitForFunction(()=>document.body.dataset.ready==='true' && window.__ARCLIGHT_QA__!=null,null,{timeout:60000})
const choose=async id=>{
  await page.keyboard.press('F2')
  await page.locator('[data-craft="'+(id==='classic'?'07':id)+'"]').click()
  if(id==='classic') await page.locator('#craftTrim').click()
  await page.waitForFunction(()=>!document.querySelector('#craftFly')?.disabled)
  await shot(id+'-hangar')
  await page.locator('.craft-flip').click()
  await page.locator('[aria-label="Zoom in"]').click()
  await shot(id+'-front')
  await page.locator('#craftFly').click()
  await page.waitForFunction(key=>{const q=window.__ARCLIGHT_QA__;return !document.querySelector('dialog').open&&q.flight.craft.id===key&&q.scene.activeShip.craft.id===key&&q.scene.activeShip.isHeroLoaded()},id)
}
try {
  await page.goto(url+'?qa=1')
  await boot()
  await page.waitForTimeout(850)
  for(const id of ['07','03','04','09','12','classic']) {
    await choose(id)
    await page.waitForTimeout(370)
    await shot(id+'-chase')
    console.log(id,await qa(()=>{const {scene}=window.__ARCLIGHT_QA__;return [scene.renderer.info.render.calls,scene.renderer.info.render.triangles,scene.renderer.domElement.width]}))
  }
  await page.setViewportSize({width:390,height:844})
  await page.locator('nav [data-action=pause]').click()
  await page.locator('#sheet [data-action=fleet]').click()
  await page.locator('[data-craft="09"]').click()
  await page.locator('#craftFly:enabled').waitFor()
  await shot('mobile')
  await page.locator('#craftFly').click()
  await page.setViewportSize({width:1366,height:768})
  await page.reload()
  await boot()
  await page.waitForTimeout(650)
  assert.equal(await qa(()=>window.__ARCLIGHT_QA__.flight.craft.id),'09')
  await qa(()=>window.__ARCLIGHT_QA__.teleport(0,[-190,65,-201],[-190,65,-780]))
  await page.waitForFunction(()=>window.__ARCLIGHT_QA__.gcoin.snapshot.siphoning)
  await shot('capture')
  console.log('siphon calls',await qa(()=>window.__ARCLIGHT_QA__.scene.stats().calls))
  await page.waitForFunction(()=>window.__ARCLIGHT_QA__.gcoin.snapshot.unbankedG===120)
  await page.keyboard.down('w')
  await page.waitForFunction(()=>window.__ARCLIGHT_QA__.flight.speed>120)
  await page.keyboard.up('w')
  await page.keyboard.down('Space')
  await page.waitForTimeout(370)
  await shot('braking')
  await page.keyboard.up('Space')
  await page.keyboard.press('y')
  await page.waitForTimeout(1500)
  await shot('gear')
  assert.deepEqual(errors,[])
  console.log('Fleet checks passed',dir)
}finally{await browser.close()}
