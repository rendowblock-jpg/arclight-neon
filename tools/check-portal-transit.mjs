// Position the ship upstream, then let actual 120 Hz contacts trigger travel.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { chromium } from 'playwright-core'

const dir = 'review/portal'
await mkdir(dir, { recursive: true })
const url = pathToFileURL(resolve(process.argv[2] || 'Arclight.html'))
url.search = 'qa=1&nosw=1'
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, offline: true })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('request', r => { if (/^https?:/.test(r.url())) errors.push(r.url()) })
  await page.goto(url.href, { timeout: 90000 })
  await page.waitForFunction(() => window.__ARCLIGHT_QA__ && !document.querySelector('#loading'), null, { timeout: 90000 })
  await page.mouse.click(400, 300)
  // Order includes a second jump from the previous sector without resetting the game.
  for (const [source, index, mode] of [
    [0,0,'manual'], [1,0,'auto'], [2,0,'reverse'], [0,1,'pause'], [2,1,'cockpit'], [1,1,'calm']
  ]) {
    const target = await page.evaluate(([sector, i, mode]) => {
      const qa = window.__ARCLIGHT_QA__
      const { flight: f, scene } = qa
      scene.reducedMotion = mode === 'calm'
      scene.view = mode === 'cockpit' ? 2 : 0
      const g = f.graph.sectors[sector].gates[i]
      const dist = mode === 'manual' ? 2300 : mode === 'reverse' ? -700 : 800
      qa.teleport(sector,g.pos.clone().addScaledVector(g.axis,dist).toArray(),g.pos.toArray())
      f.select(i)
      f.vel.copy(g.axis).multiplyScalar(-Math.sign(dist)*620)
      f.throttle = .92
      qa.clock.snap()
      return { sector: f.dest(), jumps: f.jumps+1 }
    }, [source,index,mode])
    if (mode === 'auto') await page.keyboard.press('f')
    if (mode === 'reverse') await page.keyboard.down('Shift')
    const shot = label => page.screenshot({path:dir+'/'+label+'.png'})
    if (mode === 'manual') await shot('entry')
    await page.waitForFunction(() => window.__ARCLIGHT_QA__.flight.jump > .15)
    if (mode === 'reverse') await page.keyboard.up('Shift')
    if (mode === 'pause') {
      await page.keyboard.press('p')
      const dialog = page.locator('dialog[open]')
      await dialog.waitFor({ state:'visible' })
      const time = () => page.evaluate(() => window.__ARCLIGHT_QA__.flight.jump)
      const before = await time()
      await page.waitForTimeout(350)
      assert.ok(before > 0)
      assert.equal(await time(),before)
      await dialog.locator('[data-action="return"]').first().click()
      await dialog.waitFor({ state:'hidden' })
    }
    await page.waitForFunction(() => window.__ARCLIGHT_QA__.flight.jump > .84)
    await shot(mode)
    await page.waitForFunction(t => {
      const f = window.__ARCLIGHT_QA__.flight
      return f.sector === t.sector && f.jumps === t.jumps && !f.jump && !document.querySelector('#hud').inert
    }, target, { timeout: 12000 })
    assert.deepEqual(errors,[])
    assert.notEqual(source,target.sector)
    console.log(source,'->',target.sector,mode,'passed')
  }
  await page.keyboard.down('w')
  await page.waitForFunction(() => window.__ARCLIGHT_QA__.flight.throttle > .15)
  await page.keyboard.up('w')
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
}
